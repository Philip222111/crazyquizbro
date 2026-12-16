import { createHash, randomBytes, randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { Injectable } from "@nestjs/common";
import { asLocale, type Locale } from "@mindclash/shared";
import {
  coreMatchRules,
  onlineGameConfigSchema,
  gameLimits,
  initialRating,
  pyramidGameConfigSchema,
  pyramidRules,
  teamCapacities,
  type CoreLobby,
  type LobbyMode,
  type OnlineGameConfig,
  type PyramidGameConfig,
  type QueueState,
} from "@mindclash/shared/game";
import { ApiException } from "../common/errors.js";
import { lockMatchmaking } from "../database/matchmaking-lock.js";
import { PrismaService } from "../database/prisma.service.js";
import { activeMemberships, createMatch, matchLimit } from "./creation.js";
import { stateConflict } from "./domain.js";
import { startCreatedMatch } from "./lifecycle.js";
import {
  gameLanguage,
  sharedDuelPool,
  trainingAvailability,
} from "./questions.js";
import {
  account,
  databaseClock,
  gameNotFound,
  lockMatch,
  ownParticipant,
  plus,
  readMatch,
  record,
  storedConfig,
  type GameActor,
  type Tx,
} from "./store.js";

const waitMs = 3 * 60_000;
const rankedGap = 250;
export const activePlayer = {
  status: "ACTIVE",
  emailVerified: true,
  profile: { isNot: null },
} as const;
const rankedPlayer = {
  ...activePlayer,
  guest: false,
  settings: { profileVisibility: "PUBLIC" },
} as const;
export const friendKey = (one: string, other: string) =>
  [one, other].sort().join(":");

export async function blockedPairs(
  tx: Tx,
  ids: string[],
  others: string[] = ids,
) {
  const rows = await tx.coreBlock.findMany({
    where: {
      OR: [
        { userId: { in: ids }, blockedId: { in: others } },
        { userId: { in: others }, blockedId: { in: ids } },
      ],
    },
    select: { userId: true, blockedId: true },
  });
  return new Set(
    rows.map(({ userId, blockedId }) => friendKey(userId, blockedId)),
  );
}

export async function requireFriend(tx: Tx, id: string, userId: string) {
  const friendship = await tx.coreFriendship.findUnique({
    where: { id: friendKey(id, userId) },
  });
  if (
    !friendship?.accepted ||
    (await blockedPairs(tx, [id], [userId])).size ||
    !(await tx.user.count({ where: { ...activePlayer, id: userId } }))
  )
    throw gameNotFound();
}

function onlineConfig(
  mode: OnlineGameConfig["mode"],
  capacity: number,
  lobby = false,
) {
  return onlineGameConfigSchema.parse({
    mode,
    capacity,
    lobby,
    teams: true,
    ...coreMatchRules,
  });
}
function pyramidConfig() {
  return pyramidGameConfigSchema.parse({
    mode: "PYRAMID",
    capacity: pyramidRules.maxPlayers,
    lobby: true,
    questionCount: pyramidRules.tiers.length * pyramidRules.questionsPerTier,
    answerMs: pyramidRules.answerMs,
    difficulties: pyramidRules.tiers.map(({ difficulty }) => difficulty),
  });
}
const idle = { status: "idle" } as const;
const matched = (matchId: string) => ({ status: "matched", matchId }) as const;
const lobbyView = ({ matchId, code }: CoreLobby) => ({ matchId, code });
function activeOnlineMatch(tx: Tx, id: string) {
  return tx.matchParticipant.findFirst({
    where: {
      playerId: id,
      match: {
        mode: { in: ["UNRANKED", "RANKED", "PYRAMID"] },
        gameDueAt: { not: null },
      },
    },
    select: { matchId: true },
    orderBy: { joinedAt: "desc" },
  });
}

// Mirror activeOnlineMatch and activeMemberships in one query per page, including
// invited online players but excluding invitations from the membership quota.
async function unavailablePlayers(tx: Tx, ids: string[]) {
  const rows = await tx.$queryRaw<{ playerId: string }[]>`
    SELECT p."playerId" FROM "MatchParticipant" p JOIN "Match" m ON m.id=p."matchId"
    WHERE m."gameDueAt" IS NOT NULL AND p."playerId" IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
    GROUP BY p."playerId"
    HAVING bool_or(m.mode IN ('UNRANKED', 'RANKED', 'PYRAMID'))
      OR count(*) FILTER (WHERE m."gamePhase" IS NOT NULL AND p."gamePhase" <> 'INVITED')
         >= ${gameLimits.activePerParticipant}`;
  return new Set(rows.map(({ playerId }) => playerId));
}

const pageSize = 64;
const pageLimit = 4;

// Keyset pagination bounds time under the shared lock. Team constraints must
// include players chosen on earlier pages, including mutual blocks and languages.
export async function selectOpponents(
  tx: Tx,
  now: Date,
  id: string,
  rating: number,
  config: OnlineGameConfig,
  language: Locale,
) {
  const { mode, capacity } = config;
  const members = [id];
  const choices = new Map<string, Locale>([[id, language]]);
  let facts: string[] | undefined;
  let lowest = rating;
  let highest = rating;
  let cursor: { userId: string; queuedAt: Date } | undefined;
  for (let page = 0; page < pageLimit; page++) {
    const pool: {
      userId: string;
      rating: number;
      language: string;
      queuedAt: Date;
    }[] = await tx.coreQueue.findMany({
      where: {
        userId: { not: id },
        mode,
        capacity,
        matchId: null,
        expiresAt: { gt: now },
        user: mode === "RANKED" ? rankedPlayer : activePlayer,
        ...(cursor
          ? {
              OR: [
                { queuedAt: { gt: cursor.queuedAt } },
                { queuedAt: cursor.queuedAt, userId: { gt: cursor.userId } },
              ],
            }
          : {}),
        ...(mode === "RANKED"
          ? { rating: { gte: rating - rankedGap, lte: rating + rankedGap } }
          : {}),
      },
      orderBy: [{ queuedAt: "asc" }, { userId: "asc" }],
      take: pageSize,
      select: { userId: true, rating: true, language: true, queuedAt: true },
    });
    if (!pool.length) break;
    cursor = pool.at(-1);
    const ids = pool.map((row) => row.userId);
    const blocked = await blockedPairs(tx, [...members, ...ids]);
    const unavailable = await unavailablePlayers(tx, ids);
    const eligible = pool.filter(
      ({ userId }) =>
        !unavailable.has(userId) && !blocked.has(friendKey(id, userId)),
    );
    const available = new Set([
      ...choices.values(),
      ...eligible.map((row) => asLocale(row.language)),
    ]);
    const shared =
      available.size > 1 ? await sharedDuelPool(tx, now, [...available]) : null;
    for (const {
      userId,
      rating: candidate,
      language: preference,
    } of eligible) {
      if (members.some((other) => blocked.has(friendKey(other, userId))))
        continue;
      if (
        mode === "RANKED" &&
        Math.max(highest, candidate) - Math.min(lowest, candidate) > rankedGap
      )
        continue;
      const code = asLocale(preference);
      const languages = new Set(choices.values());
      if (!languages.has(code) && shared) {
        const common = shared(languages.add(code));
        if (common.length < config.questionCount) continue;
        facts = common;
      }
      members.push(userId);
      choices.set(userId, code);
      lowest = Math.min(lowest, candidate);
      highest = Math.max(highest, candidate);
      if (members.length === capacity) return { members, choices, facts };
    }
    if (pool.length < pageSize) break;
  }
  return { members, choices, facts };
}

@Injectable()
export class CoreOnline {
  constructor(private readonly prisma: PrismaService) {}

  async shopWrite<T>(
    actor: GameActor,
    change: (tx: Tx, id: string) => Promise<T>,
  ) {
    return this.prisma.db.$transaction(
      async (tx) => {
        // Serialize purchases per account, without taking the matchmaking lock.
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${actor.user.id}::uuid FOR UPDATE`;
        await account(tx, actor, await databaseClock(tx), true);
        return change(tx, actor.user.id);
      },
      { isolationLevel: "ReadCommitted" },
    );
  }

  publicLeaderboard<T>(read: (tx: Tx) => Promise<T>) {
    return this.prisma.db.$transaction(read);
  }

  read<T>(
    actor: GameActor,
    action: (tx: Tx, now: Date, id: string) => Promise<T>,
    allowGuest = false,
  ) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const now = await databaseClock(tx);
        await account(tx, actor, now, allowGuest);
        return action(tx, now, actor.user.id);
      },
      { isolationLevel: "RepeatableRead" },
    );
  }

  write<T>(
    actor: GameActor,
    action: (tx: Tx, now: Date, id: string) => Promise<T>,
  ) {
    // Pair selection, social blocks and private lobby membership are serialized.
    return this.prisma.db.$transaction(
      async (tx) => {
        await lockMatchmaking(tx);
        const now = await databaseClock(tx);
        await account(tx, actor, now);
        return action(tx, now, actor.user.id);
      },
      { timeout: 12_000, maxWait: 3_000 },
    );
  }

  private create(
    tx: Tx,
    now: Date,
    host: string,
    config: OnlineGameConfig | PyramidGameConfig,
    invited: string[] = [],
    choices?: Map<string, Locale>,
    facts?: string[],
  ) {
    return createMatch(
      tx,
      now,
      host,
      config,
      invited,
      randomBytes(24).toString("hex"),
      randomInt,
      choices,
      facts,
    );
  }

  private queueState = async (
    tx: Tx,
    now: Date,
    id: string,
  ): Promise<QueueState> => {
    const active = await activeOnlineMatch(tx, id);
    if (active) return matched(active.matchId);
    const row = await tx.coreQueue.findUnique({ where: { userId: id } });
    if (!row) return idle;
    if (
      !row.matchId &&
      row.expiresAt > now &&
      teamCapacities.some((capacity) => capacity === row.capacity) &&
      (row.mode === "UNRANKED" ||
        (row.mode === "RANKED" &&
          (await tx.user.count({ where: { ...rankedPlayer, id } })) > 0))
    )
      return {
        status: "waiting",
        mode: row.mode,
        capacity: row.capacity,
        language: asLocale(row.language),
        expiresAt: row.expiresAt.toISOString(),
      };
    return idle;
  };

  queue(actor: GameActor) {
    return this.read(actor, this.queueState);
  }

  cancelQueue(actor: GameActor) {
    return this.write(actor, async (tx, now, id) => {
      await tx.coreQueue.deleteMany({
        where: {
          userId: id,
          OR: [{ matchId: null }, { match: { gameDueAt: null } }],
        },
      });
      return this.queueState(tx, now, id);
    });
  }

  enqueue(
    actor: GameActor,
    mode: OnlineGameConfig["mode"],
    capacity: number,
    requestedLanguage?: Locale,
  ) {
    return this.write(actor, async (tx, now, id): Promise<QueueState> => {
      if (
        mode === "RANKED" &&
        !(await tx.user.count({ where: { ...rankedPlayer, id } }))
      )
        throw new ApiException("RANKED_PUBLIC_REQUIRED", 403);
      const own = await this.queueState(tx, now, id);
      if (own.status === "matched") return own;
      const rules = onlineConfig(mode, capacity);
      const language = requestedLanguage ?? (await gameLanguage(tx, rules, id));
      const config = { ...rules, language };
      if ((await activeMemberships(tx, id)) >= gameLimits.activePerCreator)
        throw matchLimit();
      if (!(await trainingAvailability(tx, config, now, id)).canStart)
        throw new ApiException("GAME_POOL_INSUFFICIENT", 409);
      const rating =
        (await tx.coreRating.findUnique({ where: { userId: id } }))?.value ??
        initialRating;
      const expiresAt = plus(now, waitMs);
      const data = {
        mode,
        capacity: config.capacity,
        language,
        rating,
        expiresAt,
        matchId: null,
      };
      await tx.coreQueue.deleteMany({
        where: { matchId: null, expiresAt: { lte: now } },
      });
      await tx.coreQueue.upsert({
        where: { userId: id },
        create: { userId: id, ...data, queuedAt: now },
        update: {
          ...data,
          ...(own.status === "waiting" &&
          own.mode === mode &&
          own.capacity === config.capacity &&
          own.language === language
            ? {}
            : { queuedAt: now }),
        },
      });
      const { members, choices, facts } = await selectOpponents(
        tx,
        now,
        id,
        rating,
        config,
        language,
      );
      if (members.length < config.capacity)
        return {
          status: "waiting",
          mode,
          capacity: config.capacity,
          language,
          expiresAt: expiresAt.toISOString(),
        };

      // Recheck the selected players while the matchmaking lock is still held.
      const fresh = await databaseClock(tx);
      const eligible = await tx.coreQueue.count({
        where: {
          userId: { in: members },
          matchId: null,
          mode,
          capacity: config.capacity,
          expiresAt: { gt: fresh },
          user: mode === "RANKED" ? rankedPlayer : activePlayer,
        },
      });
      if (
        eligible !== members.length ||
        (await unavailablePlayers(tx, members)).size
      )
        return this.queueState(tx, fresh, id);
      const created = await this.create(
        tx,
        now,
        id,
        config,
        members.slice(1),
        choices,
        facts,
      );
      const match = await readMatch(tx, created.matchId);
      await startCreatedMatch(tx, match, now);
      await tx.coreQueue.updateMany({
        where: { userId: { in: members } },
        data: { matchId: match.id },
      });
      return matched(match.id);
    });
  }

  createLobby(
    actor: GameActor,
    capacity: number,
    requestId: string,
    mode: LobbyMode,
    language?: Locale,
    inviteUserId?: string,
  ) {
    return this.write(actor, async (tx, now, id) => {
      const key = { actorId_requestId: { actorId: id, requestId } };
      const digest = createHash("sha256")
        .update(
          (mode === "PYRAMID" ? "pyramid-lobby:" : "core-lobby:") +
            capacity +
            (language ? ":" + language : "") +
            (inviteUserId ? ":invite:" + inviteUserId : ""),
        )
        .digest("hex");
      const previous = await tx.gameCommand.findUnique({ where: key });
      if (previous && previous.digest !== digest)
        throw new ApiException("GAME_REQUEST_CONFLICT", 409);
      if (previous) {
        const lobby = await tx.coreLobby.findUniqueOrThrow({
          where: { matchId: previous.matchId },
        });
        return lobbyView(lobby);
      }
      if (await activeOnlineMatch(tx, id)) throw stateConflict();
      if (inviteUserId) {
        if (mode !== "UNRANKED" || capacity !== 2) throw stateConflict();
        await requireFriend(tx, id, inviteUserId);
        if (await activeOnlineMatch(tx, inviteUserId)) throw stateConflict();
      }
      const rules =
        mode === "PYRAMID"
          ? pyramidConfig()
          : onlineConfig("UNRANKED", capacity, true);
      const ack = await this.create(tx, now, id, { ...rules, language });
      const lobby = await tx.coreLobby.create({
        data: {
          matchId: ack.matchId,
          code: randomBytes(5).toString("hex").toUpperCase(),
        },
      });
      if (inviteUserId) {
        await tx.coreInvite.create({
          data: { matchId: ack.matchId, userId: inviteUserId },
        });
      }
      await tx.gameCommand.create({
        data: { actorId: id, requestId, digest, ...ack },
      });
      await tx.coreQueue.deleteMany({ where: { userId: id } });
      return lobbyView(lobby);
    });
  }

  private async join(tx: Tx, now: Date, id: string, matchId: string) {
    const match = await lockMatch(tx, matchId);
    const current = await tx.matchParticipant.findUnique({
      where: { matchId_playerId: { matchId, playerId: id } },
    });
    if (current && match.gameDueAt && match.gameDueAt > now) return { matchId };
    const config = storedConfig(match);
    if (
      (config.mode !== "UNRANKED" && config.mode !== "PYRAMID") ||
      !config.lobby ||
      !match.gameDueAt ||
      match.gameDueAt <= now ||
      match.gamePhase !== "WAITING_FOR_PLAYERS"
    )
      throw gameNotFound();
    const people = await tx.matchParticipant.findMany({
      where: { matchId },
      select: { playerId: true },
    });
    if (people.length >= config.capacity) throw matchLimit();
    if (
      (
        await blockedPairs(
          tx,
          [id],
          people.flatMap(({ playerId }) => (playerId ? [playerId] : [])),
        )
      ).size
    )
      throw gameNotFound();
    if ((await activeMemberships(tx, id)) >= gameLimits.activePerParticipant)
      throw matchLimit();
    if (await activeOnlineMatch(tx, id)) throw stateConflict();
    await tx.matchParticipant.create({
      data: {
        matchId,
        playerId: id,
        gamePhase: "JOINED",
        joinedAt: now,
        lastSeenAt: now,
      },
    });
    await tx.coreQueue.deleteMany({ where: { userId: id } });
    await tx.coreInvite.deleteMany({
      where:
        people.length + 1 >= config.capacity
          ? { matchId }
          : { matchId, userId: id },
    });
    await record(tx, match, now, {}, [{ type: "PARTICIPANT_JOINED" }]);
    return { matchId };
  }

  joinCode(actor: GameActor, code: string) {
    return this.write(actor, async (tx, now, id) => {
      const lobby = await tx.coreLobby.findUnique({ where: { code } });
      if (!lobby) throw gameNotFound();
      return this.join(tx, now, id, lobby.matchId);
    });
  }

  joinInvite(actor: GameActor, matchId: string) {
    return this.write(actor, async (tx, now, id) => {
      const invite = await tx.coreInvite.findUnique({
        where: { matchId_userId: { matchId, userId: id } },
      });
      if (!invite) await ownParticipant(tx, matchId, id);
      return this.join(tx, now, id, matchId);
    });
  }

  lobby(actor: GameActor, matchId: string) {
    return this.read(actor, async (tx, now, id) => {
      const lobby = await tx.coreLobby.findUnique({
        where: { matchId },
        include: { match: true },
      });
      if (
        lobby?.match.creatorId !== id ||
        !lobby.match.gameDueAt ||
        lobby.match.gameDueAt <= now ||
        lobby.match.gamePhase !== "WAITING_FOR_PLAYERS"
      )
        throw gameNotFound();
      return lobbyView(lobby);
    });
  }

  rematch(actor: GameActor, previousId: string) {
    return this.write(actor, async (tx, now, id) => {
      const previous = await readMatch(tx, previousId, [
        "UNRANKED",
        "RANKED",
        "PYRAMID",
      ]);
      if (previous.gamePhase !== "COMPLETED") throw stateConflict();
      await ownParticipant(tx, previousId, id);
      const existing = await tx.coreLobby.findUnique({
        where: { rematchOf: previousId },
        include: { match: { select: { gameDueAt: true, gamePhase: true } } },
      });
      if (existing?.match.gameDueAt && existing.match.gameDueAt > now) {
        if (existing.match.gamePhase === "WAITING_FOR_PLAYERS")
          return this.join(tx, now, id, existing.matchId);
        await ownParticipant(tx, existing.matchId, id);
        return { matchId: existing.matchId };
      }
      if (existing)
        await tx.coreLobby.update({
          where: { matchId: existing.matchId },
          data: { rematchOf: null },
        });
      if (await activeOnlineMatch(tx, id)) throw stateConflict();
      const prior = storedConfig(previous);
      if (
        prior.mode !== "UNRANKED" &&
        prior.mode !== "RANKED" &&
        prior.mode !== "PYRAMID"
      )
        throw gameNotFound();
      const people = await tx.matchParticipant.findMany({
        where: {
          matchId: previousId,
          playerId: { not: id },
          player: { user: activePlayer },
        },
        select: { playerId: true },
      });
      const others = people.flatMap(({ playerId }) =>
        playerId ? [playerId] : [],
      );
      const blocked = await blockedPairs(tx, [id], others);
      const eligible = others.filter(
        (other) => !blocked.has(friendKey(id, other)),
      );
      if (!eligible.length) throw stateConflict();
      const ack = await this.create(
        tx,
        now,
        id,
        prior.mode === "PYRAMID"
          ? prior
          : {
              ...prior,
              mode: "UNRANKED",
              capacity: prior.teams ? prior.capacity : eligible.length + 1,
              lobby: true,
            },
      );
      await tx.coreLobby.create({
        data: {
          matchId: ack.matchId,
          rematchOf: previousId,
          code: randomBytes(5).toString("hex").toUpperCase(),
          invites: { create: eligible.map((userId) => ({ userId })) },
        },
      });
      await tx.coreQueue.deleteMany({ where: { userId: id } });
      return { matchId: ack.matchId };
    });
  }
}

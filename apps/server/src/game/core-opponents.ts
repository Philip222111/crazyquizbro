import { Prisma } from "@prisma/client";
import { asLocale, supportedLocales, type Locale } from "@mindclash/shared";
import { gameLimits, type OnlineGameConfig } from "@mindclash/shared/game";
import {
  activePlayer,
  blockedPairs,
  friendKey,
  rankedPlayer,
} from "./online-membership.js";
import { sharedDuelPool } from "./questions.js";
import type { Tx } from "./store.js";

const rankedGap = 250;
// Mirror activeOnlineMatch and activeMemberships in one query per page, including
// invited online players but excluding invitations from the membership quota.
export async function unavailablePlayers(tx: Tx, ids: string[]) {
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
  let shared: Awaited<ReturnType<typeof sharedDuelPool>> | undefined;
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
      if (!languages.has(code)) {
        // At most one full catalogue read per queue selection, even if a
        // later page introduces another language. Match creation rechecks
        // the chosen releases in this transaction.
        shared ??= await sharedDuelPool(tx, now, [...supportedLocales]);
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

import { asLocale } from "@mindclash/shared";
import { pinTranslations, type DuelLanguages } from "./duel-languages.js";
import type { Prisma } from "@prisma/client";
import { gameLimits } from "@mindclash/shared/game";
import { ApiException } from "../common/errors.js";
import { assignBots } from "./bots/rules.js";
import { gameRulesets } from "./domain.js";
import {
  gameLanguage,
  selectGameQuestions,
  sharedDuelPool,
  trainingAvailability,
} from "./questions.js";
import { currentScoringVersion } from "./scoring/rules.js";
import { plus, record, type EngineConfig, type Tx } from "./store.js";

const active = { gamePhase: { not: null }, gameDueAt: { not: null } } as const;
export const matchLimit = () => new ApiException("GAME_LIMIT_REACHED", 409);
export function activeMemberships(tx: Tx, playerId: string) {
  return tx.matchParticipant.count({
    where: { playerId, gamePhase: { not: "INVITED" }, match: active },
  });
}
export async function createMatch(
  tx: Tx,
  now: Date,
  creatorId: string,
  selection: EngineConfig,
  invitees: string[],
  salt: string,
  pick: (max: number) => number,
  choices?: DuelLanguages,
  facts?: string[],
  excludeMatch?: string,
) {
  const config = {
    ...selection,
    language: await gameLanguage(tx, selection, creatorId),
  };
  const members = [creatorId, ...invitees];
  const [eligible, created, memberships] = await Promise.all([
    tx.playerProfile.count({
      where: {
        userId: { in: members },
        user: {
          status: "ACTIVE",
          OR: [
            { emailVerified: true, guest: false },
            ...(config.mode === "TRAINING"
              ? [{ id: creatorId, guest: true }]
              : []),
          ],
        },
      },
    }),
    tx.match.count({ where: { creatorId, ...active } }),
    activeMemberships(tx, creatorId),
  ]);
  if (eligible !== members.length)
    throw new ApiException("VALIDATION_FAILED", 400);
  if (
    created >= gameLimits.activePerCreator ||
    memberships >= gameLimits.activePerParticipant
  )
    throw matchLimit();
  // Guests of a private lobby are only known when everyone is ready.
  const deferred = config.mode === "UNRANKED" && config.lobby;
  if (
    deferred &&
    !(await trainingAvailability(tx, config, now, creatorId)).canStart
  )
    throw new ApiException("GAME_POOL_INSUFFICIENT", 409);
  const questions = deferred
    ? []
    : await selectGameQuestions(
        tx,
        config,
        now,
        salt,
        pick,
        creatorId,
        members,
        facts,
        excludeMatch,
      );
  const people: Prisma.MatchParticipantUncheckedCreateWithoutMatchInput[] =
    members.map((playerId) => ({
      playerId,
      gamePhase: playerId === creatorId ? "JOINED" : "INVITED",
      joinedAt: playerId === creatorId ? now : null,
    }));
  if (config.mode === "TRAINING")
    people.push(
      ...assignBots(config.bots, pick).map((botSpec) => ({
        kind: "BOT" as const,
        botSpec,
        gamePhase: "READY" as const,
        joinedAt: now,
        readyAt: now,
      })),
    );
  const match = await tx.match.create({
    data: {
      mode: config.mode,
      ranked: config.mode === "RANKED",
      ruleVersion: gameRulesets[config.mode].version,
      createdAt: now,
      creatorId,
      gamePhase: "WAITING_FOR_PLAYERS",
      gameConfig: config,
      scoringVersion: currentScoringVersion(config.scoringStrategy),
      gameDueAt: plus(now, gameLimits.waitingMs),
      participants: { create: people },
      rounds: {
        create: roundSlots(questions, config.answerMs),
      },
    },
  });
  if (choices)
    await pinTranslations(
      tx,
      match.id,
      now,
      config.language,
      choices,
      config.questionCount,
    );
  return record(
    tx,
    { ...match, creatorId, gamePhase: "WAITING_FOR_PLAYERS" },
    now,
    {},
    [{ type: "MATCH_CREATED" }, { type: "PARTICIPANT_JOINED" }],
  );
}

function roundSlots(
  questions: Awaited<ReturnType<typeof selectGameQuestions>>,
  answerMs: number,
): Prisma.MatchRoundUncheckedCreateWithoutMatchInput[] {
  return questions.map(
    ({ id, version, categoryId, difficulty, optionOrder }, index) => ({
      number: index + 1,
      categoryId,
      gamePhase: "PENDING",
      questions: {
        create: [
          {
            questionId: id,
            questionVersion: version,
            difficulty,
            optionOrder,
            position: 0,
            timeLimitMs: answerMs,
            snapshot: {},
          },
        ],
      },
    }),
  );
}

export async function preparePrivateDuel(
  tx: Tx,
  matchId: string,
  creatorId: string,
  config: EngineConfig,
  now: Date,
  salt: string,
  pick: (max: number) => number,
) {
  // Older rooms already have immutable slots.
  if (await tx.matchRound.count({ where: { matchId } })) return;
  const people = await tx.matchParticipant.findMany({
    where: { matchId },
    select: { playerId: true },
  });
  const members = people.flatMap(({ playerId }) =>
    playerId ? [playerId] : [],
  );
  const base = await gameLanguage(tx, config, creatorId);
  const settings = await tx.userSettings.findMany({
    where: { userId: { in: members } },
    select: { userId: true, language: true },
  });
  const choices: DuelLanguages = new Map(
    settings.map((row) => [
      row.userId,
      asLocale(row.language.toLowerCase().split("-")[0]),
    ]),
  );
  choices.set(creatorId, base);
  // The requester of a rematch need not be the previous host. Preserve
  // each returning player's question language even when their UI differs.
  const returning = await tx.$queryRaw<
    { playerId: string; language: string }[]
  >`
    SELECT DISTINCT p."playerId", coalesce(d.language, m."gameConfig"->>'language') AS language
    FROM "CoreLobby" room JOIN "Match" m ON m.id=room."rematchOf"
    JOIN "MatchParticipant" p ON p."matchId"=m.id
    LEFT JOIN "DuelTranslation" d ON d."matchId"=m.id AND d."participantId"=p.id
    WHERE room."matchId"=${matchId}::uuid AND p."playerId" IS NOT NULL`;
  for (const row of returning) {
    if (row.language && members.includes(row.playerId))
      choices.set(row.playerId, asLocale(row.language));
  }
  const languages = new Set([base, ...choices.values()]);
  let facts: string[] | undefined;
  if (languages.size > 1) {
    const shared = await sharedDuelPool(tx, now, [...languages]);
    facts = shared(languages);
    // Private invitations retain the room's explicit language when no
    // complete shared set exists. Public queues never use this fallback.
    if (facts.length < config.questionCount) {
      facts = undefined;
      choices.clear();
    }
  }
  const questions = await selectGameQuestions(
    tx,
    config,
    now,
    salt,
    pick,
    creatorId,
    members,
    facts,
  );
  await tx.match.update({
    where: { id: matchId },
    data: { rounds: { create: roundSlots(questions, config.answerMs) } },
  });
  await pinTranslations(tx, matchId, now, base, choices, config.questionCount);
}

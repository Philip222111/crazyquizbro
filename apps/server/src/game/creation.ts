import type { Prisma } from "@prisma/client";
import { gameLimits } from "@mindclash/shared/game";
import { ApiException } from "../common/errors.js";
import { assignBots } from "./bots/rules.js";
import { gameRulesets } from "./domain.js";
import { gameLanguage, selectGameQuestions } from "./questions.js";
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
            ...(config.mode === "TRAINING" ? [{ id: creatorId, guest: true }] : []),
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
  const questions = await selectGameQuestions(
    tx,
    config,
    now,
    salt,
    pick,
    creatorId,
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
        create: questions.map(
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
                  timeLimitMs: config.answerMs,
                  snapshot: {},
                },
              ],
            },
          }),
        ),
      },
    },
  });
  return record(
    tx,
    { ...match, creatorId, gamePhase: "WAITING_FOR_PLAYERS" },
    now,
    {},
    [{ type: "MATCH_CREATED" }, { type: "PARTICIPANT_JOINED" }],
  );
}

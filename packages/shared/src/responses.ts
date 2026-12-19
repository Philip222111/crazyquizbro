import { z } from "./schema-runtime.js";
import { supportedLocales } from "./locales.js";
import {
  gameLimits,
  reviewSchema,
  roundPhases,
  participantPhases,
  matchPhases,
  gameEndReasons,
  slots,
  type GameSnapshot,
  type GameResult,
} from "./game.js";
import { questionDifficulties } from "./questions.js";
import {
  roundScoreSchema,
  participantScoreSchema,
  scoringOutcomeSchema,
  scoringStrategies,
  scoringVersions,
} from "./scoring.js";
import {
  botPersonalities,
  botDifficulties,
  botBehaviors,
  trainingModes,
  trainingConfigSchema,
  savedTrainingPresetsSchema,
  trainingPresets,
  type TrainingStatistics,
} from "./training.js";
import { profileAccents, profileFields } from "./player-profile.js";

const count = z.int().nonnegative(),
  text = z.string(),
  key = text.min(1),
  flag = z.boolean(),
  time = z.iso.datetime({ offset: true }),
  locale = z.enum(supportedLocales);
const outcome = z.enum(["SOLO", "WON", "DRAW", "LOST"]);
const version = { schemaVersion: z.literal(1).optional() };
const topic = z.object({ id: key, name: text, slug: text });
const pyramid = z.object({
  cleared: count,
  points: count,
  roundCleared: flag.nullable(),
});
export const ackResponseSchema = z.object({
  ...version,
  matchId: key,
  version: count,
});
export const resultResponseSchema = z.object({
  ...ackResponseSchema.shape,
  startedAt: time,
  endedAt: time,
  durationMs: count,
  own: z.object({ correct: count, incorrect: count, timeout: count }),
  review: reviewSchema.optional(),
  practiceEnabled: flag.optional(),
  coins: count.optional(),
  ratingBefore: count.optional(),
  ratingAfter: count.optional(),
  ratingDelta: z.int().optional(),
  pyramid: pyramid.optional(),
  scoring: z
    .object({
      own: participantScoreSchema,
      rounds: z.array(roundScoreSchema),
      standings: z.array(
        z.object({
          participantId: key,
          placement: count,
          outcome,
          total: count,
          correct: count,
          timeout: count,
          correctTimeSumMs: count,
        }),
      ),
      winnerParticipantId: key.nullable(),
    })
    .nullable(),
}) satisfies z.ZodType<GameResult>;
const category = z.object({
  id: key,
  name: text,
  slug: text.optional(),
  rootSlug: text,
});
const difficulty = z.enum(questionDifficulties);
export const snapshotSchema = z.object({
  ...ackResponseSchema.shape,
  phase: z.enum(matchPhases),
  ruleVersion: key,
  serverTime: time,
  ownPhase: z.enum(participantPhases),
  participantCount: count,
  totalRounds: count,
  startedAt: time.nullable(),
  endedAt: time.nullable(),
  endReason: z.enum(gameEndReasons).nullable(),
  scoring: z
    .object({
      participantId: key,
      strategy: z.enum(scoringStrategies),
      version: z.enum(scoringVersions),
      total: count,
      combo: count,
      longestCombo: count,
      round: roundScoreSchema.nullable(),
    })
    .nullable(),
  presentation: z.object({
    mode: z.enum(["REFERENCE", "TRAINING", "RANKED", "UNRANKED", "PYRAMID"]),
    trainingMode: z.enum(trainingModes).optional(),
    reviewMistakes: flag.optional(),
    lobby: z.object({ capacity: count, host: flag }).optional(),
    pyramid: pyramid.optional(),
    teamSize: count.optional(),
    ownParticipantId: key,
    canStart: flag,
    canCancel: flag,
    participants: z.array(
      z.object({
        id: key,
        name: text,
        avatar: text,
        banner: text,
        accent: text,
        phase: z.enum(participantPhases),
        total: count,
        team: z.enum(["A", "B"]).optional(),
        outfit: z.partialRecord(z.enum(slots), text).optional(),
        host: flag.optional(),
        bot: z
          .object({
            personality: z.enum(botPersonalities),
            difficulty: z.enum(botDifficulties),
            behavior: z.enum(botBehaviors),
            answered: flag,
          })
          .optional(),
      }),
    ),
    categories: z.array(category),
    difficulties: z.array(difficulty),
    answerMs: count,
    comboMultiplierBps: count,
    history: z.array(
      z.object({ number: count, outcome: scoringOutcomeSchema }),
    ),
  }),
  round: z
    .object({
      id: key,
      number: count,
      phase: z.enum(roundPhases),
      opensAt: time.nullable(),
      deadlineAt: time.nullable(),
      revealUntil: time.nullable(),
      category: category.nullable(),
      submitted: flag,
      myOptionId: key.nullable(),
      question: z
        .object({
          type: z.literal("MULTIPLE_CHOICE"),
          text: key,
          categoryId: key,
          difficulty,
          options: z.array(z.object({ id: key, text: key })).min(2),
        })
        .nullable(),
      resolution: z
        .object({
          outcome: scoringOutcomeSchema,
          responseTimeMs: count.nullable(),
          selectedOptionId: key.nullable(),
          correctOptionId: key,
          explanation: text,
          language: locale.optional(),
        })
        .nullable(),
    })
    .refine(
      (r) => !r.resolution || r.phase === "RESOLVED" || r.phase === "COMPLETED",
    )
    .nullable(),
}) satisfies z.ZodType<GameSnapshot>;

export function availabilitySchema(requested: number) {
  return z
    .object({
      ...version,
      available: count,
      maximum: count.optional(),
      canStart: flag.optional(),
    })
    .transform(({ available, maximum, canStart }) => ({
      available,
      maximum: maximum ?? Math.min(available, gameLimits.questions),
      canStart: canStart ?? available >= requested,
    }))
    .refine(
      (v) =>
        v.canStart === v.available >= requested &&
        v.maximum === Math.min(v.available, gameLimits.questions),
    );
}
const accuracy = z.number().min(0).max(1);
export const statisticsResponseSchema = z.object({
  ...version,
  matches: count,
  correct: count,
  incorrect: count,
  timeout: count,
  accuracy: accuracy.nullable(),
  averageMs: count.nullable(),
  bestScore: count,
  longestCombo: count,
  wins: count,
  losses: count,
  draws: count,
  duels: count,
  recommendation: z.enum(["harder", "easier"]).nullable(),
  latest: z
    .object({ matchId: key, total: count, accuracy, endedAt: time, outcome })
    .nullable(),
  lastConfig: trainingConfigSchema.nullable(),
  categories: z.array(topic.extend({ correct: count, total: count })),
  difficulties: z.array(z.object({ difficulty, correct: count, total: count })),
}) satisfies z.ZodType<TrainingStatistics>;
export const catalogSchema = z.object({
  ...version,
  bots: z.array(
    z.object({
      id: z.enum(botPersonalities),
      name: key,
      description: text,
      avatar: text,
      accent: text,
      strengths: z.array(text),
      weaknesses: z.array(text),
      behavior: z.enum(botBehaviors),
    }),
  ),
  presets: z
    .array(z.object({ name: key, config: z.record(text, z.unknown()) }))
    .refine(
      (rows) =>
        rows.length === trainingPresets.length &&
        rows.every(
          (r, i) =>
            r.name === trainingPresets[i]?.name &&
            JSON.stringify(r.config) ===
              JSON.stringify(trainingPresets[i]?.config),
        ),
    )
    .transform(() => trainingPresets),
});
const accent = z.enum(
  Object.keys(profileAccents) as (keyof typeof profileAccents)[],
);
export const profileResponseSchema = z.looseObject({
  ...version,
  id: key,
  username: key,
  displayName: text,
  avatar: text,
  banner: text,
  accent,
  revision: count,
  email: text,
  emailVerified: flag,
  pendingEmail: text.nullish(),
  joinedAt: time.optional(),
  updatedAt: time.optional(),
  visibilityChosen: flag.optional(),
  complete: count.optional(),
  trainingPresets: savedTrainingPresetsSchema.optional(),
  edit: z
    .object({
      displayName: text,
      bio: text,
      avatar: text.nullable(),
      banner: text.nullable(),
      accent,
    })
    .partial(),
  privacy: z.partialRecord(z.enum(profileFields), flag),
  settings: z.object({
    language: locale,
    showInterestsOnDashboard: flag.optional(),
  }),
  knowledge: z.object({
    favorites: z.array(key),
    loadout: z.array(key),
    interests: z.array(key),
  }),
  interestTopics: z.array(topic),
});

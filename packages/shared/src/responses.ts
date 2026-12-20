import { z } from "./schema-runtime.js";
import { supportedLocales } from "./locales.js";
import {
  gameLimits,
  gameConfigSchema,
  onlineGameConfigSchema,
  pyramidGameConfigSchema,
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
const identitySchema = z.object({
  ...version,
  id: key,
  username: key,
  displayName: text,
  avatar: text,
  banner: text,
  accent,
});
export const publicProfileSchema = identitySchema
  .extend({
    bio: text.optional(),
    joinedAt: time.optional(),
    interests: z.array(topic).optional(),
    signature: z.array(topic).optional(),
  })
  .nullable();
export const profileResponseSchema = identitySchema.extend({
  revision: count,
  email: text,
  emailVerified: flag,
  pendingEmail: text.nullish(),
  joinedAt: time,
  updatedAt: time,
  visibilityChosen: flag,
  complete: count.max(6),
  trainingPresets: savedTrainingPresetsSchema,
  edit: z.object({
    displayName: text,
    bio: text,
    avatar: text.nullable(),
    banner: text.nullable(),
    accent,
  }),
  privacy: z.record(z.enum(profileFields), flag),
  settings: z.object({
    language: locale,
    showInterestsOnDashboard: flag,
  }),
  knowledge: z.object({
    favorites: z.array(key),
    loadout: z.array(key),
    interests: z.array(key),
  }),
  interestTopics: z.array(topic),
});

export const deletedProfileSchema = z.object({
  ...version,
  deleted: z.literal(true),
});
const matchRef = z.object({
  id: key,
  gameConfig: z
    .union([
      trainingConfigSchema,
      gameConfigSchema,
      onlineGameConfigSchema,
      pyramidGameConfigSchema,
    ])
    .nullable(),
  gamePhase: key.nullable(),
  createdAt: time,
  endedAt: time.nullable(),
});
const exportedParticipation = z.object({
  score: z.int(),
  correctCount: count,
  wrongCount: count,
  timeoutCount: count,
  longestCombo: count,
  outcome: key,
  match: matchRef,
});
const created = z.object({ createdAt: time });
const exportedMatch = exportedParticipation.extend({
  averageTimeMs: count.nullable(),
  placement: count.nullable(),
  team: text.nullable(),
  joinedAt: time.nullable(),
  match: matchRef.extend({ mode: key, ranked: flag }),
  results: z.array(
    z.object({
      outcome: key,
      placement: count.nullable(),
      experience: z.int(),
      ratingDelta: z.int(),
      scoreSummary: participantScoreSchema.nullable(),
    }),
  ),
  answers: z.array(
    z.object({
      matchQuestionId: key,
      attempt: count,
      answer: z.object({ optionId: z.uuid() }).nullable(),
      answeredAt: time,
      responseTimeMs: count,
      correct: flag.nullable(),
      gameOutcome: key.nullable(),
      points: z.int(),
      scoreBreakdown: roundScoreSchema.nullable(),
    }),
  ),
});
export const profileExportSchema = z.object({
  ...version,
  version: z.literal(1),
  exportedAt: time,
  account: profileResponseSchema,
  training: z.array(exportedParticipation),
  trainingStatistics: statisticsResponseSchema,
  shop: z.object({
    entries: z.array(created.extend({ reference: key, amount: z.int() })),
    equipment: z.array(z.object({ slot: key, item: key })),
  }),
  matches: z.array(exportedMatch),
  quizshowHistory: z.array(z.object({ canonical: key, seenAt: time })),
  quizshow: z.array(
    z.object({
      roomId: key,
      name: text,
      avatar: text,
      results: z.array(
        z.object({
          run: count,
          endedAt: time,
          id: key,
          status: key,
          reached: count,
          secured: count,
          correct: count,
          averageMs: z.number().nullable(),
          used: z.array(key),
        }),
      ),
    }),
  ),
  questionReports: z.array(
    created.extend({
      id: key,
      language: key,
      questionVersion: count,
      reason: key,
      status: key,
    }),
  ),
  multiplayer: z.object({
    queue: z
      .object({
        mode: key,
        language: key,
        capacity: count,
        rating: z.int(),
        queuedAt: time,
        expiresAt: time,
        matchId: key.nullable(),
      })
      .nullable(),
    matchInvites: z.array(z.object({ matchId: key, userId: key })),
    showInvites: z.array(z.object({ roomId: key, hostId: key, userId: key })),
    rating: z.object({ value: z.int(), matches: count }).nullable(),
    relationships: z.array(
      z.object({ requesterId: key, recipientId: key, accepted: flag }),
    ),
    blocks: z.array(z.object({ blockedId: key })),
  }),
  activity: z.object({
    status: key,
    role: key,
    emailVerifiedAt: time.nullable(),
    sessions: z.array(
      created.extend({ lastSeenAt: time, expiresAt: time, remembered: flag }),
    ),
    submittedReports: z.array(
      created.extend({ reason: key, status: key, updatedAt: time }),
    ),
    auditEntries: z.array(created.extend({ action: key, result: key })),
    authoredQuestions: z.array(created.extend({ id: key })),
    editedQuestions: z.array(z.object({ id: key, updatedAt: time })),
    reviews: z.array(
      z.object({ version: count, status: key, reviewedAt: time }),
    ),
    questionImports: z.array(created),
    createdGameMatches: z.array(created.extend({ id: key })),
  }),
  usernames: z.array(z.object({ name: key, claimedAt: time })),
  securityEvents: z.array(created.extend({ type: key })),
});

import { z } from "./schema-runtime.js";
export * from "./shop.js";
import { supportedLocales, type Locale } from "./locales.js";
import { API_V1 } from "./api.js";
import { questionDifficulties } from "./questions.js";
import type {
  BotBehavior,
  BotDifficulty,
  BotPersonality,
  TrainingMode,
} from "./training.js";
import {
  scoringEventTypes,
  scoringStrategies,
  type MatchScoreProgress,
  type MatchScoreSummary,
  type PublicScoreEvent,
} from "./scoring.js";

export const GAME_PATH = API_V1 + "/matches";
export const CORE_PATH = API_V1 + "/play";
export const initialRating = 1000;
export const teamCapacities = [2, 4, 6, 8] as const;
export const coreMatchRules = {
  questionCount: 10,
  answerMs: 15_000,
  difficulties: ["EASY", "MEDIUM", "HARD", "EXPERT"],
} as const;
export type CoreQuestionLanguages = {
  training: Locale[];
  online: Locale[];
  pyramid: Locale[];
};
export const lobbyModes = ["UNRANKED", "PYRAMID"] as const;
export type LobbyMode = (typeof lobbyModes)[number];
export const pyramidRules = {
  minPlayers: 2,
  maxPlayers: 10,
  answerMs: 20_000,
  questionsPerTier: 2,
  tiers: [
    { difficulty: "EASY", points: 100 },
    { difficulty: "MEDIUM", points: 300 },
    { difficulty: "HARD", points: 600 },
    { difficulty: "EXPERT", points: 1000 },
  ],
} as const;
export type PyramidProgress = {
  cleared: number;
  points: number;
  roundCleared: boolean | null;
};
export type MatchTeam = "A" | "B";
export const invitationCountSchema = z.object({
  count: z.number().int().nonnegative(),
});
export const queueStateSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("idle") }),
  z.object({
    status: z.literal("waiting"),
    mode: z.enum(["RANKED", "UNRANKED"]),
    capacity: z
      .number()
      .refine((n) => teamCapacities.some((size) => size === n)),
    language: z.enum(supportedLocales),
    expiresAt: z.iso.datetime(),
  }),
  z.object({ status: z.literal("matched"), matchId: z.uuid() }),
]);
export type QueueState = z.infer<typeof queueStateSchema>;
export const playFeaturesSchema = z.object({
  training: z.boolean(),
  online: z.boolean(),
});
export type CorePlayer = { id: string; username: string; displayName: string };
export type CoreLobby = { matchId: string; code: string };
export type CoreFriend = CorePlayer & {
  details?: {
    avatar: string;
    level: number;
    status: "online" | "busy" | "offline";
  };
};
export type LobbyKind = "match" | "show";
export type LobbyFriend = CoreFriend & { invited: boolean };
export type CoreSocial = {
  friends: CoreFriend[];
  incoming: CorePlayer[];
  outgoing: CorePlayer[];
  blocked: CorePlayer[];
  invitations: (
    { matchId: string; host: string } | { roomId: string; host: string }
  )[];
};
export type DailyPuzzle = {
  day: number;
  kind:
    | "collect"
    | "share"
    | "laps"
    | "calendar"
    | "queue"
    | "triangle"
    | "doubling";
  a: number;
  b: number;
  options: number[];
};
export type DailyReveal = { correct: number; equation: string };
const coreRankSchema = z.object({
  position: z.int().positive(),
  value: z.int(),
  matches: z.int().positive(),
});
export type CoreRank = z.infer<typeof coreRankSchema>;
const outcomesSchema = z.object({
  wins: z.int().nonnegative(),
  draws: z.int().nonnegative(),
  losses: z.int().nonnegative(),
});
const leaderboardRow = coreRankSchema
  .extend({
    id: z.uuid(),
    username: z.string().min(1),
    displayName: z.string().min(1),
    winRate: z.number().min(0).max(1).nullable(),
    outcomes: outcomesSchema.nullable(),
  })
  .refine(({ winRate, outcomes }) => {
    if (outcomes === null) return winRate === null;
    const count = outcomes.wins + outcomes.draws + outcomes.losses;
    return (
      count > 0 &&
      winRate !== null &&
      Math.abs(winRate - outcomes.wins / count) < 1e-9
    );
  });
export const leaderboardSchema = z.array(leaderboardRow).max(100);
export type CoreLeaderboard = z.infer<typeof leaderboardSchema>;
export const seasonSchema = z
  .object({
    start: z.iso.datetime(),
    end: z.iso.datetime(),
    rows: leaderboardSchema,
  })
  .refine(({ start, end }) => Date.parse(start) < Date.parse(end));
export const personalSeasonSchema = seasonSchema.safeExtend({
  own: leaderboardRow.nullable(),
});
const modeStatsSchema = z.object({
  matches: z.int().nonnegative(),
  wins: z.int().nonnegative(),
  losses: z.int().nonnegative(),
  accuracy: z.int().min(0).max(100).nullable(),
});
export type ModeStats = z.infer<typeof modeStatsSchema>;
export const progressSummarySchema = modeStatsSchema.extend({
  rank: coreRankSchema.nullable(),
  savedRating: z.int().nonnegative().nullable(),
  byMode: z.object({ ranked: modeStatsSchema, unranked: modeStatsSchema }),
});
export type ProgressSummary = z.infer<typeof progressSummarySchema>;
export const categorySampleSize = 10;
export type CoreProgress = ProgressSummary & {
  milestones: {
    correct: number;
    bestCombo: number;
    worlds: number;
    pyramid: number;
    xp: number;
    level: number;
    nextLevel: number;
  };
  quizshow: {
    matches: number;
    correct: number;
    reached: number;
    secured: number;
  };
  history: {
    matchId: string;
    mode: OnlineGameConfig["mode"] | "SOLO" | "TRAINING" | "PYRAMID";
    outcome: "SOLO" | "WON" | "LOST" | "DRAW";
    endedAt: string;
    total: number;
    ratingDelta: number | null;
  }[];
  categories: {
    id: string;
    slug: string;
    name: string;
    total: number;
    correct: number;
  }[];
};

export function ratingTier(value: number) {
  if (value >= 2200) return { name: "Mindmaster", division: "" } as const;
  if (value >= 1900) return { name: "Master", division: "" } as const;
  const step = Math.floor(Math.max(0, value - 700) / 80);
  const names = ["Bronze", "Silber", "Gold", "Platin", "Diamant"] as const;
  return {
    name: names[Math.min(4, Math.floor(step / 3))]!,
    division: ["III", "II", "I"][step % 3]!,
  };
}
export const MATCH_STREAM = {
  subscribe: "match:subscribe",
  events: "match:events",
  unavailable: "match:unavailable",
} as const;
export const gameLimits = {
  questions: 30,
  participants: 4,
  activePerCreator: 3,
  activePerParticipant: 8,
  categories: 12,
  waitingMs: 15 * 60_000,
  recoveryMs: 60_000,
  schedulerBatch: 16,
  schedulerIntervalMs: 250,
  eventPage: 100,
} as const;
export const matchPhases = [
  "WAITING_FOR_PLAYERS",
  "READY",
  "STARTING",
  "IN_PROGRESS",
  "FINISHING",
  "COMPLETED",
  "CANCELLED",
  "FAILED",
] as const;
export const roundPhases = [
  "PENDING",
  "PREPARING",
  "QUESTION_ACTIVE",
  "RESOLVED",
  "COMPLETED",
  "CANCELLED",
] as const;
export const participantPhases = [
  "INVITED",
  "JOINED",
  "READY",
  "ACTIVE",
  "DISCONNECTED",
  "FINISHED",
  "ABANDONED",
] as const;
export const gameEventTypes = [
  "MATCH_CREATED",
  "PARTICIPANT_JOINED",
  "PARTICIPANT_READY",
  "MATCH_READY",
  "MATCH_STARTING",
  "MATCH_STARTED",
  "ROUND_PREPARING",
  "QUESTION_OPENED",
  "ANSWER_ACCEPTED",
  "QUESTION_CLOSED",
  "ROUND_RESOLVED",
  "ROUND_COMPLETED",
  "MATCH_FINISHING",
  "MATCH_COMPLETED",
  "MATCH_CANCELLED",
  "MATCH_FAILED",
  "BOT_PROGRESS",
  "TRAINING_COMPLETED",
  ...scoringEventTypes,
] as const;
export const gameEndReasons = [
  "HOST_CANCELLED",
  "ADMIN_CANCELLED",
  "WAITING_EXPIRED",
  "RECOVERY_EXPIRED",
  "CONTENT_WITHDRAWN",
  "INCONSISTENT_STATE",
] as const;

const id = z.uuid().transform((value) => value.toLowerCase());
const distinctIds = (max: number) =>
  z
    .array(id)
    .max(max)
    .refine((ids) => new Set(ids).size === ids.length);
export const gameConfigSchema = z.strictObject({
  language: z.enum(supportedLocales).optional(),
  mode: z.literal("REFERENCE").default("REFERENCE"),
  scoringStrategy: z.enum(scoringStrategies).default("STANDARD"),
  questionCount: z.number().int().min(1).max(gameLimits.questions).default(10),
  rootIds: distinctIds(gameLimits.categories).default([]),
  categoryIds: distinctIds(gameLimits.categories).default([]),
  difficulties: z
    .array(z.enum(questionDifficulties))
    .min(1)
    .max(4)
    .refine((items) => new Set(items).size === items.length)
    .default([...questionDifficulties]),
  format: z.literal("MULTIPLE_CHOICE").default("MULTIPLE_CHOICE"),
  answerMs: z.number().int().min(1000).max(120_000).default(15_000),
  preparationMs: z.number().int().min(100).max(15_000).default(3000),
  revealMs: z.number().int().min(100).max(15_000).default(4000),
});
export const gameCreateSchema = z.strictObject({
  requestId: id,
  config: gameConfigSchema,
  invitees: distinctIds(gameLimits.participants - 1).default([]),
});
export const onlineGameConfigSchema = gameConfigSchema
  .extend({
    mode: z.enum(["RANKED", "UNRANKED"]),
    capacity: z.number().int().min(2).max(8),
    lobby: z.boolean().default(false),
    teams: z.literal(true).optional(),
  })
  .refine(({ capacity, teams }) => !teams || capacity % 2 === 0);
export const pyramidGameConfigSchema = gameConfigSchema.extend({
  mode: z.literal("PYRAMID"),
  lobby: z.literal(true),
  capacity: z.literal(pyramidRules.maxPlayers),
});
export type OnlineGameConfig = z.output<typeof onlineGameConfigSchema>;
export type PyramidGameConfig = z.output<typeof pyramidGameConfigSchema>;
export const gameCommandSchema = z.strictObject({ requestId: id });
export const gameAnswerSchema = gameCommandSchema.extend({ optionId: id });
export const matchSubscriptionSchema = z.strictObject({
  matchId: id,
  after: z.number().int().min(0).max(2147483647),
});
export const gameEventSchema = z.object({
  id,
  type: z.enum(gameEventTypes),
  matchId: id,
  participantId: id.nullable(),
  roundId: id.nullable(),
  version: z.number().int().positive(),
  at: z.iso.datetime(),
  schemaVersion: z.literal(1),
});

export type GameConfig = z.output<typeof gameConfigSchema>;
export type GameCreate = z.output<typeof gameCreateSchema>;
export type GameAnswer = z.output<typeof gameAnswerSchema>;
export type MatchPhase = (typeof matchPhases)[number];
export type RoundPhase = (typeof roundPhases)[number];
export type ParticipantPhase = (typeof participantPhases)[number];
export type GameEventType = (typeof gameEventTypes)[number];
export type GameEndReason = (typeof gameEndReasons)[number];
export type AnswerOutcome = "CORRECT" | "INCORRECT" | "TIMEOUT";
export type GameAck = { matchId: string; version: number };
export interface GameEvent extends PublicScoreEvent {
  id: string;
  type: GameEventType;
  matchId: string;
  roundId: string | null;
  version: number;
  at: string;
  schemaVersion: 1;
}
export interface GameQuestion {
  type: "MULTIPLE_CHOICE";
  text: string;
  categoryId: string;
  difficulty: (typeof questionDifficulties)[number];
  options: { id: string; text: string }[];
}
export interface GameEvaluation {
  outcome: AnswerOutcome;
  responseTimeMs: number | null;
  selectedOptionId: string | null;
}
export type MatchParticipantView = {
  outfit?: import("./shop.js").Outfit;
  host?: boolean;
  id: string;
  name: string;
  avatar: string;
  banner: string;
  accent: string;
  phase: ParticipantPhase;
  total: number;
  team?: MatchTeam;
  bot?: {
    personality: BotPersonality;
    difficulty: BotDifficulty;
    behavior: BotBehavior;
    answered: boolean;
  };
};
export type MatchCategoryView = {
  id: string;
  name: string;
  slug?: string;
  rootSlug: string;
};
export type MatchPresentation = {
  mode: "REFERENCE" | "TRAINING" | OnlineGameConfig["mode"] | "PYRAMID";
  trainingMode?: TrainingMode;
  reviewMistakes?: boolean;
  lobby?: { capacity: number; host: boolean };
  pyramid?: PyramidProgress;
  teamSize?: number;
  ownParticipantId: string;
  canStart: boolean;
  canCancel: boolean;
  participants: MatchParticipantView[];
  categories: MatchCategoryView[];
  difficulties: GameConfig["difficulties"];
  answerMs: number;
  comboMultiplierBps: number;
  history: { number: number; outcome: AnswerOutcome }[];
};
export interface GameSnapshot {
  matchId: string;
  phase: MatchPhase;
  version: number;
  ruleVersion: string;
  presentation: MatchPresentation;
  serverTime: string;
  ownPhase: ParticipantPhase;
  participantCount: number;
  totalRounds: number;
  startedAt: string | null;
  endedAt: string | null;
  endReason: GameEndReason | null;
  scoring: MatchScoreProgress | null;
  round: null | {
    id: string;
    number: number;
    phase: RoundPhase;
    opensAt: string | null;
    deadlineAt: string | null;
    revealUntil: string | null;
    category: MatchCategoryView | null;
    question: GameQuestion | null;
    submitted: boolean;
    myOptionId: string | null;
    resolution:
      | null
      | (GameEvaluation & {
          correctOptionId: string;
          explanation: string;
          language?: Locale;
        });
  };
}
export const reportReasonSchema = z.enum([
  "SOLUTION",
  "WORDING",
  "TRANSLATION",
  "EXPLANATION",
]);
export type ReportReason = z.infer<typeof reportReasonSchema>;
export const reportTicketSchema = z.strictObject({
  id,
  status: z.enum(["OPEN", "CLOSED"]),
});
export type ReportTicket = z.infer<typeof reportTicketSchema>;
export const reviewEntrySchema = z.strictObject({
  number: z.number().int().min(1).max(gameLimits.questions),
  question: z.string().min(1),
  selected: z.string().nullable(),
  outcome: z.enum(["CORRECT", "INCORRECT", "TIMEOUT"]),
  solution: z.string().min(1),
  explanation: z.string().min(1),
  language: z.enum(supportedLocales),
  revision: z.number().int().positive(),
  ticket: reportTicketSchema.nullable(),
  topic: z.strictObject({ id, name: z.string(), slug: z.string() }),
});
export const reviewSchema = z
  .array(reviewEntrySchema)
  .max(gameLimits.questions);
export type ReviewEntry = z.infer<typeof reviewEntrySchema>;
export interface GameResult {
  review?: ReviewEntry[];
  practiceEnabled?: boolean;
  coins?: number;
  matchId: string;
  version: number;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  own: { correct: number; incorrect: number; timeout: number };
  scoring: MatchScoreSummary | null;
  ratingDelta?: number;
  ratingBefore?: number;
  ratingAfter?: number;
  pyramid?: PyramidProgress;
}

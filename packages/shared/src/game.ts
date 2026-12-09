import { z } from "zod";
import { API_V1 } from "./api.js";
import { questionDifficulties } from "./questions.js";
import {
  scoringEventTypes,
  scoringStrategies,
  type MatchScoreProgress,
  type MatchScoreSummary,
  type PublicScoreEvent,
} from "./scoring.js";

export const GAME_PATH = API_V1 + "/matches";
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
export const gameCommandSchema = z.strictObject({ requestId: id });
export const gameAnswerSchema = gameCommandSchema.extend({ optionId: id });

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
export interface GameSnapshot {
  matchId: string;
  phase: MatchPhase;
  version: number;
  ruleVersion: string;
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
    question: GameQuestion | null;
    submitted: boolean;
    resolution:
      | null
      | (GameEvaluation & { correctOptionId: string; explanation: string });
  };
}
export interface GameResult {
  matchId: string;
  version: number;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  own: { correct: number; incorrect: number; timeout: number };
  scoring: MatchScoreSummary | null;
}

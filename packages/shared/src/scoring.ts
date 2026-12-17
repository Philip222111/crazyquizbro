import { z } from "./schema-runtime.js";
import { questionDifficulties } from "./questions.js";

export const scoringStrategies = ["STANDARD", "PURE_ACCURACY"] as const;
export const scoringVersions = ["STANDARD_V1", "PURE_ACCURACY_V1"] as const;
export const comboMilestones = [
  "DOUBLE_STRIKE",
  "TRIPLE_STRIKE",
  "KNOWLEDGE_RUSH",
  "BRAINSTORM",
  "MINDCLASH_OVERDRIVE",
] as const;
export const scoringOutcomeSchema = z.enum(["CORRECT", "INCORRECT", "TIMEOUT"]);
export const scoringVersionSchema = z.enum(scoringVersions);

const points = z.number().int().min(0).max(100_000);
const comboCount = z.number().int().min(0).max(30);
const timeMs = z.number().int().min(0).max(120_000);
export const scoringPolicySchema = z.strictObject({
  strategy: z.enum(scoringStrategies),
  version: scoringVersionSchema,
});
export const roundScoreSchema = scoringPolicySchema.extend({
  roundId: z.uuid(),
  roundNumber: z.number().int().min(1).max(30),
  questionVersion: z.number().int().positive().max(2147483647),
  difficulty: z.enum(questionDifficulties),
  outcome: scoringOutcomeSchema,
  answerTimeLimitMs: timeMs.min(1),
  responseTimeMs: timeMs.nullable(),
  base: points,
  speedBonus: points,
  comboBonus: points,
  total: points,
  comboBefore: comboCount,
  comboAfter: comboCount,
  comboMultiplierBps: z.number().int().min(10_000).max(14_500),
  milestone: z.enum(comboMilestones).nullable(),
});
export const participantScoreSchema = scoringPolicySchema.extend({
  // Settlement metadata is absent for unranked and historical results.
  ratingBefore: z.int().nonnegative().optional(),
  total: points,
  base: points,
  speedBonus: points,
  comboBonus: points,
  perfectBonus: points,
  perfect: z.boolean(),
  correct: comboCount,
  incorrect: comboCount,
  timeout: comboCount,
  gradedRounds: comboCount,
  accuracy: z.number().min(0).max(1).nullable(),
  averageCorrectTimeMs: timeMs.nullable(),
  fastestCorrectTimeMs: timeMs.nullable(),
  correctTimeSumMs: z.number().int().min(0).max(3_600_000),
  combo: comboCount,
  longestCombo: comboCount,
});
export const scoringEventTypes = [
  "ROUND_SCORE_CALCULATED",
  "COMBO_MILESTONE_REACHED",
  "COMBO_BROKEN",
  "PERFECT_MATCH_ACHIEVED",
  "MATCH_SCORE_FINALIZED",
] as const;
export type ScoringStrategyId = (typeof scoringStrategies)[number];
export type ScoringRulesetVersion = (typeof scoringVersions)[number];
export type ComboMilestone = (typeof comboMilestones)[number];
export type RoundScoreBreakdown = z.infer<typeof roundScoreSchema>;
export type ParticipantScoreSummary = z.infer<typeof participantScoreSchema>;

export interface ComboState {
  combo: number;
  longestCombo: number;
}
export interface MatchScoreProgress extends ComboState {
  participantId: string;
  strategy: ScoringStrategyId;
  version: ScoringRulesetVersion;
  total: number;
  round: RoundScoreBreakdown | null;
}
export type ScoredMatchOutcome = "SOLO" | "WON" | "DRAW" | "LOST";
export interface MatchPlacement {
  participantId: string;
  placement: number;
  outcome: ScoredMatchOutcome;
  total: number;
  correct: number;
  timeout: number;
  correctTimeSumMs: number;
}
export interface MatchScoreSummary {
  own: ParticipantScoreSummary;
  rounds: RoundScoreBreakdown[];
  standings: MatchPlacement[];
  winnerParticipantId: string | null;
}
export interface PublicScoreEvent {
  participantId: string | null;
}

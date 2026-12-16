import {
  type ComboMilestone,
  type ScoringRulesetVersion,
  type ScoringStrategyId,
} from "@mindclash/shared/scoring";
import type { RoundScoreBreakdown } from "@mindclash/shared/scoring";

export const BASIS_POINTS = 10_000;
type Difficulty = RoundScoreBreakdown["difficulty"];
const base: Readonly<Record<Difficulty, number>> = Object.freeze({
  EASY: 100,
  MEDIUM: 150,
  HARD: 225,
  EXPERT: 300,
});
const standardComboBps = Object.freeze([
  0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500,
]);
export const milestones: Readonly<Partial<Record<number, ComboMilestone>>> =
  Object.freeze({
    2: "DOUBLE_STRIKE",
    3: "TRIPLE_STRIKE",
    5: "KNOWLEDGE_RUSH",
    7: "BRAINSTORM",
    10: "MINDCLASH_OVERDRIVE",
  });

export interface ScoringRules {
  strategy: ScoringStrategyId;
  version: ScoringRulesetVersion;
  base: Readonly<Record<Difficulty, number>>;
  speedBps: number;
  comboBonusBps: readonly number[];
  perfectBps: number;
  perfectMinimumRounds: number;
}
const rules: Readonly<Record<ScoringRulesetVersion, ScoringRules>> =
  Object.freeze({
    STANDARD_V1: Object.freeze({
      strategy: "STANDARD",
      version: "STANDARD_V1",
      base,
      speedBps: 3500,
      comboBonusBps: standardComboBps,
      perfectBps: 1000,
      perfectMinimumRounds: 5,
    }),
    PURE_ACCURACY_V1: Object.freeze({
      strategy: "PURE_ACCURACY",
      version: "PURE_ACCURACY_V1",
      base,
      speedBps: 0,
      comboBonusBps: Object.freeze([0]),
      perfectBps: 0,
      perfectMinimumRounds: 5,
    }),
  });
const activeVersions: Readonly<
  Record<ScoringStrategyId, ScoringRulesetVersion>
> = Object.freeze({
  STANDARD: "STANDARD_V1",
  PURE_ACCURACY: "PURE_ACCURACY_V1",
});

export function comboRate(rule: ScoringRules, combo: number) {
  return (
    rule.comboBonusBps[
      Math.min(Math.max(0, combo - 1), rule.comboBonusBps.length - 1)
    ] ?? 0
  );
}

export function currentScoringVersion(strategy: ScoringStrategyId) {
  if (!Object.hasOwn(activeVersions, strategy))
    throw new RangeError("Unknown scoring strategy");
  return activeVersions[strategy];
}

export function scoringRules(version: string): ScoringRules {
  if (!Object.hasOwn(rules, version))
    throw new RangeError("Unknown scoring rules version");
  return rules[version as ScoringRulesetVersion];
}

import type {
  MatchPlacement,
  ParticipantScoreSummary,
  RoundScoreBreakdown,
} from "@mindclash/shared/scoring";
import { BASIS_POINTS, milestones, scoringRules } from "./rules.js";

type RoundInput = Pick<
  RoundScoreBreakdown,
  | "roundId"
  | "roundNumber"
  | "questionVersion"
  | "difficulty"
  | "outcome"
  | "responseTimeMs"
  | "answerTimeLimitMs"
  | "comboBefore"
>;
const integerBetween = (value: number, min: number, max: number) =>
  Number.isSafeInteger(value) && value >= min && value <= max;

export function calculateRoundScore(
  version: string,
  input: RoundInput,
): RoundScoreBreakdown {
  const rule = scoringRules(version);
  const {
    outcome,
    responseTimeMs,
    answerTimeLimitMs,
    comboBefore,
    difficulty,
    roundNumber,
  } = input;
  if (
    !Object.hasOwn(rule.base, difficulty) ||
    !["CORRECT", "INCORRECT", "TIMEOUT"].includes(outcome) ||
    !integerBetween(roundNumber, 1, 30) ||
    !integerBetween(input.questionVersion, 1, 2147483647) ||
    !integerBetween(comboBefore, 0, roundNumber - 1) ||
    !integerBetween(answerTimeLimitMs, 1, 120_000) ||
    (outcome === "TIMEOUT"
      ? responseTimeMs !== null
      : responseTimeMs === null ||
        !integerBetween(responseTimeMs, 0, answerTimeLimitMs - 1))
  )
    throw new RangeError("Invalid authoritative score input");

  const correct = outcome === "CORRECT";
  const base = correct ? rule.base[difficulty] : 0;
  const comboAfter = correct ? comboBefore + 1 : 0;
  const comboIndex = Math.min(
    Math.max(0, comboAfter - 1),
    rule.comboBonusBps.length - 1,
  );
  const comboBps = rule.comboBonusBps[comboIndex] ?? 0;
  const remainingMs =
    responseTimeMs === null ? 0 : answerTimeLimitMs - responseTimeMs;
  const speedBonus = Math.floor(
    (base * rule.speedBps * remainingMs) / (BASIS_POINTS * answerTimeLimitMs),
  );
  const comboBonus = Math.floor((base * comboBps) / BASIS_POINTS);
  return {
    roundId: input.roundId,
    roundNumber,
    questionVersion: input.questionVersion,
    difficulty,
    outcome,
    responseTimeMs,
    answerTimeLimitMs,
    comboBefore,
    comboAfter,
    strategy: rule.strategy,
    version: rule.version,
    base,
    speedBonus,
    comboBonus,
    total: base + speedBonus + comboBonus,
    comboMultiplierBps: BASIS_POINTS + comboBps,
    milestone:
      rule.comboBonusBps.length > 1 ? (milestones[comboAfter] ?? null) : null,
  };
}

export function summarizeScore(
  version: string,
  rounds: readonly RoundScoreBreakdown[],
  expectedRounds: number,
  completed: boolean,
): ParticipantScoreSummary {
  const rule = scoringRules(version);
  if (!integerBetween(expectedRounds, 1, 30) || rounds.length > expectedRounds)
    throw new RangeError("Invalid match length");
  let base = 0,
    speedBonus = 0,
    comboBonus = 0,
    correct = 0,
    incorrect = 0,
    timeout = 0;
  let correctTimeSumMs = 0,
    fastestCorrectTimeMs: number | null = null,
    combo = 0,
    longestCombo = 0;
  for (const [index, round] of rounds.entries()) {
    if (
      round.version !== version ||
      round.roundNumber !== index + 1 ||
      round.comboBefore !== combo
    )
      throw new RangeError("Inconsistent score history");
    base += round.base;
    speedBonus += round.speedBonus;
    comboBonus += round.comboBonus;
    combo = round.comboAfter;
    longestCombo = Math.max(longestCombo, combo);
    if (round.outcome === "CORRECT" && round.responseTimeMs !== null) {
      correct++;
      correctTimeSumMs += round.responseTimeMs;
      if (
        fastestCorrectTimeMs === null ||
        round.responseTimeMs < fastestCorrectTimeMs
      )
        fastestCorrectTimeMs = round.responseTimeMs;
    } else if (round.outcome === "INCORRECT") incorrect++;
    else if (round.outcome === "TIMEOUT") timeout++;
    else throw new RangeError("Inconsistent outcome");
  }
  const perfect =
    completed &&
    rounds.length === expectedRounds &&
    correct === expectedRounds &&
    expectedRounds >= rule.perfectMinimumRounds;
  const perfectBonus = perfect
    ? Math.floor((base * rule.perfectBps) / BASIS_POINTS)
    : 0;
  return {
    strategy: rule.strategy,
    version: rule.version,
    total: base + speedBonus + comboBonus + perfectBonus,
    base,
    speedBonus,
    comboBonus,
    perfectBonus,
    perfect,
    correct,
    incorrect,
    timeout,
    gradedRounds: rounds.length,
    accuracy: rounds.length ? correct / rounds.length : null,
    averageCorrectTimeMs: correct
      ? Math.floor(correctTimeSumMs / correct)
      : null,
    fastestCorrectTimeMs,
    correctTimeSumMs,
    combo,
    longestCombo,
  };
}

type RankingInput = Pick<
  MatchPlacement,
  "participantId" | "total" | "correct" | "timeout" | "correctTimeSumMs"
>;
function compareScores(a: RankingInput, b: RankingInput) {
  return (
    b.total - a.total ||
    b.correct - a.correct ||
    a.timeout - b.timeout ||
    a.correctTimeSumMs - b.correctTimeSumMs
  );
}
export function rankScores(
  entries: readonly RankingInput[],
  completed: boolean,
): MatchPlacement[] {
  if (!completed) return [];
  const sorted = [...entries].sort((a, b) => {
    const order = compareScores(a, b);
    if (order || a.participantId === b.participantId) return order;
    return a.participantId < b.participantId ? -1 : 1;
  });
  const first = sorted[0];
  if (!first) return [];
  const draw = sorted[1] !== undefined && compareScores(first, sorted[1]) === 0;
  let placement = 1;
  return sorted.map((entry, index) => {
    const previous = sorted[index - 1];
    if (previous && compareScores(previous, entry) !== 0) placement = index + 1;
    const outcome =
      sorted.length === 1
        ? "SOLO"
        : placement > 1
          ? "LOST"
          : draw
            ? "DRAW"
            : "WON";
    return { ...entry, placement, outcome };
  });
}

import { isDeepStrictEqual } from "node:util";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import {
  participantScoreSchema,
  roundScoreSchema,
  scoringOutcomeSchema,
  type MatchPlacement,
  type MatchScoreSummary,
  type ParticipantScoreSummary,
  type RoundScoreBreakdown,
} from "@mindclash/shared/scoring";
import {
  storedConfig,
  type ManagedMatch,
  type Round,
  type StateEvent,
  type Tx,
} from "../store.js";
import {
  calculateRoundScore,
  rankScores,
  summarizeScore,
} from "./calculation.js";
import { rateMatch } from "../core-rating.js";
import { pyramidProgress } from "../pyramid.js";
import { matchTeam, teamStandings } from "../teams.js";

export async function awardRoundScore(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  participant: { id: string; combo: number; longestCombo: number },
  outcome: RoundScoreBreakdown["outcome"],
  responseTimeMs: number | null,
  events: StateEvent[],
) {
  if (!match.scoringVersion) return {};
  const question = round.questions[0]!;
  const breakdown = calculateRoundScore(match.scoringVersion, {
    roundId: round.id,
    roundNumber: round.number,
    questionVersion: question.questionVersion,
    difficulty: question.difficulty,
    answerTimeLimitMs: question.timeLimitMs,
    outcome,
    responseTimeMs,
    comboBefore: participant.combo,
  });
  await tx.matchParticipant.update({
    where: { id: participant.id },
    data: {
      score: { increment: breakdown.total },
      combo: breakdown.comboAfter,
      longestCombo: Math.max(participant.longestCombo, breakdown.comboAfter),
    },
  });
  const scope = { roundId: round.id, participantId: participant.id };
  events.push({ type: "ROUND_SCORE_CALCULATED", ...scope });
  if (breakdown.milestone)
    events.push({ type: "COMBO_MILESTONE_REACHED", ...scope });
  if (breakdown.comboBefore > 0 && breakdown.comboAfter === 0)
    events.push({ type: "COMBO_BROKEN", ...scope });
  return { points: breakdown.total, scoreBreakdown: breakdown };
}

const scoreRows = {
  gameOutcome: true,
  points: true,
  scoreBreakdown: true,
  responseTimeMs: true,
  matchQuestion: {
    select: {
      roundId: true,
      round: { select: { number: true } },
      difficulty: true,
      questionVersion: true,
      timeLimitMs: true,
    },
  },
} as const satisfies Prisma.PlayerAnswerSelect;
const scoreOrder = { matchQuestion: { round: { number: "asc" as const } } };
type LedgerRow = Prisma.PlayerAnswerGetPayload<{ select: typeof scoreRows }>;
type GradedParticipant = {
  participantId: string;
  rounds: RoundScoreBreakdown[];
  summary: ParticipantScoreSummary;
};

function reconstruct(
  version: string,
  participantId: string,
  rows: LedgerRow[],
  expected: number,
  scheduled: number,
): GradedParticipant {
  const rounds: RoundScoreBreakdown[] = [];
  let comboBefore = 0;
  for (const row of rows) {
    const question = row.matchQuestion;
    const outcome = scoringOutcomeSchema.parse(row.gameOutcome);
    const calculated = calculateRoundScore(version, {
      roundId: question.roundId,
      roundNumber: question.round.number,
      questionVersion: question.questionVersion,
      difficulty: question.difficulty,
      answerTimeLimitMs: question.timeLimitMs,
      outcome,
      comboBefore,
      responseTimeMs: outcome === "TIMEOUT" ? null : row.responseTimeMs,
    });
    if (
      !isDeepStrictEqual(
        calculated,
        roundScoreSchema.parse(row.scoreBreakdown),
      ) ||
      row.points !== calculated.total
    )
      throw new RangeError("Inconsistent round scoring ledger");
    rounds.push(calculated);
    comboBefore = calculated.comboAfter;
  }
  if (rounds.length !== expected)
    throw new RangeError("Incomplete score history");
  return {
    participantId,
    rounds,
    summary: summarizeScore(version, rounds, scheduled, true),
  };
}

async function investigate(tx: Tx, match: ManagedMatch, completed: boolean) {
  if (!match.scoringVersion)
    return { entries: [], standings: [], issues: ["LEGACY_MATCH"] };
  const config = storedConfig(match);
  const { questionCount } = config;
  const participants = await tx.matchParticipant.findMany({
    where: { matchId: match.id },
    select: {
      id: true,
      team: true,
      score: true,
      combo: true,
      longestCombo: true,
      placement: true,
      outcome: true,
      results: {
        select: { scoreSummary: true, placement: true, outcome: true },
      },
      answers: { select: scoreRows, orderBy: scoreOrder },
    },
  });
  const issues: string[] = [];
  const entries: GradedParticipant[] = [];
  for (const participant of participants) {
    try {
      const scored = reconstruct(
        match.scoringVersion,
        participant.id,
        participant.answers,
        config.mode === "PYRAMID" ? match.gameRound : questionCount,
        questionCount,
      );
      const expectedTotal =
        scored.summary.total - (completed ? 0 : scored.summary.perfectBonus);
      if (
        participant.score !== expectedTotal ||
        participant.combo !== scored.summary.combo ||
        participant.longestCombo !== scored.summary.longestCombo
      )
        issues.push("PARTICIPANT_TOTAL:" + participant.id);
      entries.push(scored);
    } catch (error) {
      if (!(error instanceof RangeError) && !(error instanceof ZodError))
        throw error;
      issues.push("ROUND_LEDGER:" + participant.id);
    }
  }
  const scores = entries.map(({ participantId, summary }) => ({
    participantId,
    total: summary.total,
    correct: summary.correct,
    timeout: summary.timeout,
    correctTimeSumMs: summary.correctTimeSumMs,
  }));
  let standings = rankScores(scores, true);
  if (
    (config.mode === "RANKED" || config.mode === "UNRANKED") &&
    config.teams
  ) {
    const teams = new Map(
      participants.map(({ id, team }) => [id, matchTeam(team)]),
    );
    const grouped = scores.flatMap((entry) => {
      const team = teams.get(entry.participantId);
      return team ? [{ ...entry, team }] : [];
    });
    if (
      grouped.length !== config.capacity ||
      grouped.filter(({ team }) => team === "A").length !== config.capacity / 2
    )
      issues.push("TEAM_BALANCE");
    standings = teamStandings(grouped);
  }
  if (config.mode === "PYRAMID") {
    const progress = await pyramidProgress(tx, match.id, match.gameRound);
    if (
      progress.roundCleared === null ||
      progress.cleared !== match.gameRound - Number(!progress.roundCleared)
    )
      issues.push("PYRAMID_PROGRESS");
    const outcome = progress.cleared === questionCount ? "WON" : "LOST";
    standings = scores.map((entry) => ({ ...entry, placement: 1, outcome }));
  }
  if (!participants.length) issues.push("NO_PARTICIPANTS");
  if (completed) {
    for (const result of standings) {
      const participant = participants.find(
        ({ id }) => id === result.participantId,
      )!;
      const saved = participant.results[0];
      const summary = participantScoreSchema.safeParse(saved?.scoreSummary);
      // The score ledger reconstructs rounds, not the separate rating ledger.
      if (summary.success) delete summary.data.ratingBefore;
      if (
        !summary.success ||
        !isDeepStrictEqual(
          summary.data,
          entries.find(
            ({ participantId }) => participantId === result.participantId,
          )?.summary,
        ) ||
        participant.outcome !== result.outcome ||
        participant.placement !== result.placement ||
        saved?.placement !== result.placement ||
        saved?.outcome !== result.outcome
      )
        issues.push("FINAL_RESULT:" + participant.id);
    }
  }
  return { entries, standings, issues };
}

/** Read-only verification for an authorized internal diagnostic. */
export async function auditMatchScoring(tx: Tx, match: ManagedMatch) {
  const { issues } = await investigate(
    tx,
    match,
    match.gamePhase === "COMPLETED",
  );
  return issues;
}

export async function commitFinalScores(tx: Tx, match: ManagedMatch) {
  const { entries, standings, issues } = await investigate(tx, match, false);
  if (issues.length) return null;
  const events: StateEvent[] = [];
  const results: Prisma.MatchResultCreateManyInput[] = [];
  const rating =
    match.mode === "RANKED" && match.ranked
      ? await rateMatch(tx, match.id, standings)
      : null;
  for (const row of standings) {
    const settlement = rating?.get(row.participantId);
    const { summary } = entries.find(
      ({ participantId }) => participantId === row.participantId,
    )!;
    await tx.matchParticipant.update({
      where: { id: row.participantId },
      data: {
        gamePhase: "FINISHED",
        outcome: row.outcome,
        placement: row.placement,
        score: summary.total,
        correctCount: summary.correct,
        wrongCount: summary.incorrect,
        timeoutCount: summary.timeout,
        averageTimeMs: summary.averageCorrectTimeMs,
      },
    });
    results.push({
      matchId: match.id,
      participantId: row.participantId,
      outcome: row.outcome,
      placement: row.placement,
      scoreSummary: settlement
        ? { ...summary, ratingBefore: settlement.before }
        : summary,
      ratingDelta: settlement?.change ?? 0,
    });
    if (summary.perfect)
      events.push({
        type: "PERFECT_MATCH_ACHIEVED",
        participantId: row.participantId,
      });
  }
  await tx.matchResult.createMany({ data: results });
  events.push({ type: "MATCH_SCORE_FINALIZED" });
  return events;
}

export async function storedScoreResult(
  tx: Tx,
  match: ManagedMatch,
  participantId: string,
): Promise<MatchScoreSummary | null> {
  if (!match.scoringVersion) return null;
  const [results, rows] = await Promise.all([
    tx.matchResult.findMany({
      where: { matchId: match.id },
      orderBy: [{ placement: "asc" }, { participantId: "asc" }],
      select: {
        participantId: true,
        placement: true,
        outcome: true,
        scoreSummary: true,
      },
    }),
    tx.playerAnswer.findMany({
      where: { matchId: match.id, participantId },
      orderBy: scoreOrder,
      select: { scoreBreakdown: true },
    }),
  ]);
  const own = participantScoreSchema.parse(
    results.find((row) => row.participantId === participantId)?.scoreSummary,
  );
  const standings: MatchPlacement[] = results.map((row) => {
    if (
      row.placement === null ||
      !["SOLO", "WON", "DRAW", "LOST"].includes(row.outcome)
    )
      throw new RangeError("Invalid persisted placement");
    const summary = participantScoreSchema.parse(row.scoreSummary);
    return {
      participantId: row.participantId,
      placement: row.placement,
      outcome: row.outcome as MatchPlacement["outcome"],
      total: summary.total,
      correct: summary.correct,
      timeout: summary.timeout,
      correctTimeSumMs: summary.correctTimeSumMs,
    };
  });
  return {
    own,
    standings,
    rounds: rows.map((row) => roundScoreSchema.parse(row.scoreBreakdown)),
    winnerParticipantId:
      standings.filter((row) => row.outcome === "WON").length === 1
        ? standings.find((row) => row.outcome === "WON")!.participantId
        : null,
  };
}

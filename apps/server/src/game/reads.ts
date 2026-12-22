import { releasedReview } from "./review.js";
import { z } from "zod";
import {
  gameEventTypes,
  gameLimits,
  type GameEvent,
  type GameResult,
  type GameSnapshot,
} from "@mindclash/shared/game";
import { roundScoreSchema } from "@mindclash/shared/scoring";
import { BASIS_POINTS, comboRate, scoringRules } from "./scoring/rules.js";
import { matchCategory, matchPresentation } from "./presentation.js";
import { pyramidProgress } from "./pyramid.js";
import { storedScoreResult } from "./scoring/persistence.js";
import { questionHandlers, stateConflict } from "./domain.js";
import { duelDisplay } from "./duel-languages.js";
import { canUsePinnedQuestion } from "./questions.js";
import {
  loadRound,
  ownParticipant,
  readMatch,
  storedConfig,
  type Tx,
  type EngineMode,
} from "./store.js";

const optionAnswer = z.object({ optionId: z.uuid() });
export async function snapshot(
  tx: Tx,
  matchId: string,
  userId: string,
  now: Date,
  modes?: readonly EngineMode[],
): Promise<GameSnapshot> {
  const match = await readMatch(tx, matchId, modes);
  const participant = await ownParticipant(tx, matchId, userId);
  const config = storedConfig(match);
  const policy = match.scoringVersion
    ? scoringRules(match.scoringVersion)
    : null;
  const { presentation, participantCount } = await matchPresentation(
    tx,
    match,
    config,
    participant,
    userId,
    BASIS_POINTS + (policy ? comboRate(policy, participant.combo) : 0),
  );
  const result: GameSnapshot = {
    matchId,
    phase: match.gamePhase,
    version: match.gameVersion,
    ruleVersion: match.ruleVersion,
    serverTime: now.toISOString(),
    ownPhase: participant.gamePhase!,
    presentation,
    participantCount,
    totalRounds: config.questionCount,
    startedAt: match.startedAt?.toISOString() ?? null,
    endedAt: match.endedAt?.toISOString() ?? null,
    endReason: match.gameEndReason,
    scoring: policy
      ? {
          participantId: participant.id,
          strategy: policy.strategy,
          version: policy.version,
          total: participant.score,
          combo: participant.combo,
          longestCombo: participant.longestCombo,
          round: null,
        }
      : null,
    round: null,
  };
  if (!match.gameRound || participant.gamePhase === "INVITED") return result;
  const round = await loadRound(tx, matchId, match.gameRound);
  if (!round?.gamePhase || !round.questions[0]) return result;
  const question = round.questions[0];
  const view = (result.round = {
    id: round.id,
    number: round.number,
    phase: round.gamePhase,
    category: null,
    question: null,
    opensAt: round.opensAt?.toISOString() ?? null,
    deadlineAt: round.deadlineAt?.toISOString() ?? null,
    revealUntil: round.revealUntil?.toISOString() ?? null,
    submitted: false,
    myOptionId: null,
    resolution: null,
  } as NonNullable<GameSnapshot["round"]>);
  // The first countdown belongs to STARTING, later ones to IN_PROGRESS.
  // Every seat sees the pinned topic, but only open rounds release a prompt.
  const preparing =
    config.mode !== "REFERENCE" &&
    round.gamePhase === "PREPARING" &&
    (match.gamePhase === "STARTING" || match.gamePhase === "IN_PROGRESS");
  const released =
    round.gamePhase === "RESOLVED" || round.gamePhase === "COMPLETED";
  const visible =
    ["IN_PROGRESS", "FINISHING", "COMPLETED"].includes(match.gamePhase) &&
    (released || round.gamePhase === "QUESTION_ACTIVE");
  if (!preparing && !visible) return result;
  if (!(await canUsePinnedQuestion(tx, question, now))) return result;
  view.category = (await matchCategory(tx, [round.categoryId]))[0] ?? null;
  if (preparing) return result;

  const rules = questionHandlers.MULTIPLE_CHOICE;
  const pinned = rules.parse.parse(question.snapshot);
  const display =
    config.mode === "RANKED" || config.mode === "UNRANKED"
      ? await duelDisplay(tx, question.id, participant.id)
      : undefined;
  view.question = rules.project(pinned);
  if (display) {
    view.question.text = display.text;
    view.question.options = display.options;
  }
  if (config.mode === "TRAINING" && config.bots.length) {
    const sent = await tx.botTurn.findMany({
      where: {
        matchId,
        matchQuestionId: question.id,
        handledAt: { not: null },
      },
      select: { participantId: true },
    });
    const answered = new Set(sent.map(({ participantId }) => participantId));
    for (const member of presentation.participants)
      if (member.bot) member.bot.answered = answered.has(member.id);
  }
  const answer = await tx.playerAnswer.findUnique({
    where: {
      matchId_participantId_matchQuestionId_attempt: {
        matchId,
        participantId: participant.id,
        matchQuestionId: question.id,
        attempt: 1,
      },
    },
  });
  view.submitted = answer !== null && answer.gameOutcome !== "TIMEOUT";
  const selection = optionAnswer.safeParse(answer?.answer);
  view.myOptionId = selection.success ? selection.data.optionId : null;
  if (released && answer?.gameOutcome && answer.gameOutcome !== "PENDING") {
    if (result.scoring && answer.scoreBreakdown)
      result.scoring.round = roundScoreSchema.parse(answer.scoreBreakdown);
    view.resolution = {
      correctOptionId: rules.correctOption(pinned),
      explanation: display?.explanation ?? pinned.explanation,
      language: display?.language ?? config.language,
      outcome: answer.gameOutcome,
      selectedOptionId: view.myOptionId,
      responseTimeMs: view.submitted ? answer.responseTimeMs : null,
    };
  }
  return result;
}

export async function summary(
  tx: Tx,
  matchId: string,
  userId: string,
  now: Date,
  modes?: readonly EngineMode[],
): Promise<GameResult> {
  const match = await readMatch(tx, matchId, modes);
  const participant = await ownParticipant(tx, matchId, userId);
  if (
    match.gamePhase !== "COMPLETED" ||
    participant.gamePhase !== "FINISHED" ||
    !match.startedAt ||
    !match.endedAt ||
    match.gameDurationMs === null
  )
    throw stateConflict();
  const scoring = await storedScoreResult(tx, match, participant.id);
  const ratingBefore = scoring?.own.ratingBefore;
  const rating =
    match.mode === "RANKED"
      ? await tx.matchResult.findUnique({
          where: {
            matchId_participantId: { matchId, participantId: participant.id },
          },
          select: { ratingDelta: true },
        })
      : null;
  return {
    matchId,
    version: match.gameVersion,
    startedAt: match.startedAt.toISOString(),
    endedAt: match.endedAt.toISOString(),
    durationMs: match.gameDurationMs,
    coins:
      (
        await tx.coinEntry.findUnique({
          where: { userId_reference: { userId, reference: "game:" + matchId } },
          select: { amount: true },
        })
      )?.amount ?? 0,
    practiceEnabled: modes?.includes("TRAINING"),
    review: await releasedReview(tx, match, participant.id, now),
    scoring,
    ...(rating && ratingBefore !== undefined
      ? { ratingBefore, ratingAfter: ratingBefore + rating.ratingDelta }
      : {}),
    ...(rating ?? {}),
    ...(match.mode === "PYRAMID"
      ? { pyramid: await pyramidProgress(tx, matchId, match.gameRound) }
      : {}),
    own: {
      correct: participant.correctCount,
      incorrect: participant.wrongCount,
      timeout: participant.timeoutCount,
    },
  };
}

const eventType = z.enum(gameEventTypes);
export async function eventPage(
  tx: Tx,
  matchId: string,
  userId: string,
  after: number,
  modes?: readonly EngineMode[],
): Promise<GameEvent[]> {
  await readMatch(tx, matchId, modes);
  const participant = await ownParticipant(tx, matchId, userId);
  const events = await tx.gameEvent.findMany({
    where: {
      matchId,
      version: { gt: after },
      type: { not: "ANSWER_ACCEPTED" },
      OR: [{ participantId: null }, { participantId: participant.id }],
    },
    orderBy: { version: "asc" },
    take: gameLimits.eventPage,
  });
  return events.map(
    ({ id, type, matchId, roundId, participantId, version, at }) => ({
      id,
      type: eventType.parse(type),
      matchId,
      roundId,
      participantId,
      version,
      at: at.toISOString(),
      schemaVersion: 1,
    }),
  );
}

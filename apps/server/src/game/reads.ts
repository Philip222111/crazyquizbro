import { z } from "zod";
import {
  gameEventTypes,
  gameLimits,
  type GameEvent,
  type GameResult,
  type GameSnapshot,
} from "@mindclash/shared/game";
import { questionHandlers, stateConflict } from "./domain.js";
import { canUsePinnedQuestion } from "./questions.js";
import {
  loadRound,
  ownParticipant,
  readMatch,
  storedConfig,
  type Tx,
} from "./store.js";

const optionAnswer = z.object({ optionId: z.uuid() });
export async function snapshot(
  tx: Tx,
  matchId: string,
  userId: string,
  now: Date,
): Promise<GameSnapshot> {
  const match = await readMatch(tx, matchId);
  const participant = await ownParticipant(tx, matchId, userId);
  const participantCount = await tx.matchParticipant.count({
    where: { matchId },
  });
  const result: GameSnapshot = {
    matchId,
    phase: match.gamePhase,
    version: match.gameVersion,
    ruleVersion: match.ruleVersion,
    serverTime: now.toISOString(),
    ownPhase: participant.gamePhase!,
    participantCount,
    totalRounds: storedConfig(match).questionCount,
    startedAt: match.startedAt?.toISOString() ?? null,
    endedAt: match.endedAt?.toISOString() ?? null,
    endReason: match.gameEndReason,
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
    question: null,
    opensAt: round.opensAt?.toISOString() ?? null,
    deadlineAt: round.deadlineAt?.toISOString() ?? null,
    revealUntil: round.revealUntil?.toISOString() ?? null,
    submitted: false,
    resolution: null,
  } as NonNullable<GameSnapshot["round"]>);
  if (!["IN_PROGRESS", "FINISHING", "COMPLETED"].includes(match.gamePhase))
    return result;
  const released =
    round.gamePhase === "RESOLVED" || round.gamePhase === "COMPLETED";
  if (!released && round.gamePhase !== "QUESTION_ACTIVE") return result;
  if (!(await canUsePinnedQuestion(tx, question, now))) return result;

  const rules = questionHandlers.MULTIPLE_CHOICE;
  const pinned = rules.parse.parse(question.snapshot);
  view.question = rules.project(pinned);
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
  if (released && answer?.gameOutcome && answer.gameOutcome !== "PENDING") {
    const selection = optionAnswer.safeParse(answer.answer);
    view.resolution = {
      correctOptionId: rules.correctOption(pinned),
      explanation: pinned.explanation,
      outcome: answer.gameOutcome,
      selectedOptionId: selection.success ? selection.data.optionId : null,
      responseTimeMs: view.submitted ? answer.responseTimeMs : null,
    };
  }
  return result;
}

export async function summary(
  tx: Tx,
  matchId: string,
  userId: string,
): Promise<GameResult> {
  const match = await readMatch(tx, matchId);
  const participant = await ownParticipant(tx, matchId, userId);
  if (
    match.gamePhase !== "COMPLETED" ||
    !match.startedAt ||
    !match.endedAt ||
    match.gameDurationMs === null
  )
    throw stateConflict();
  return {
    matchId,
    version: match.gameVersion,
    startedAt: match.startedAt.toISOString(),
    endedAt: match.endedAt.toISOString(),
    durationMs: match.gameDurationMs,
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
): Promise<GameEvent[]> {
  await ownParticipant(tx, matchId, userId);
  const events = await tx.gameEvent.findMany({
    where: {
      matchId,
      version: { gt: after },
      type: { not: "ANSWER_ACCEPTED" },
    },
    orderBy: { version: "asc" },
    take: gameLimits.eventPage,
  });
  return events.map(({ id, type, matchId, roundId, version, at }) => ({
    id,
    type: eventType.parse(type),
    matchId,
    roundId,
    version,
    at: at.toISOString(),
    schemaVersion: 1,
  }));
}

import { ApiException } from "../common/errors.js";
import { questionHandlers, roundIsOpen } from "./domain.js";
import type { ManagedMatch, Round, Tx } from "./store.js";

export const closedWindow = () => new ApiException("GAME_WINDOW_CLOSED", 409);

export async function acceptAnswer(
  tx: Tx,
  match: ManagedMatch,
  participant: { id: string; gamePhase: string | null },
  round: Round,
  optionId: string,
  now: Date,
  responseAt = now,
) {
  const question = round.questions[0];
  if (
    !question ||
    !round.startedAt ||
    match.gamePhase !== "IN_PROGRESS" ||
    participant.gamePhase !== "ACTIVE" ||
    round.gamePhase !== "QUESTION_ACTIVE" ||
    !roundIsOpen(round.startedAt, round.deadlineAt, now)
  )
    throw closedWindow();
  const rules = questionHandlers.MULTIPLE_CHOICE;
  if (!rules.valid(rules.parse.parse(question.snapshot), optionId))
    throw new ApiException("GAME_ANSWER_INVALID", 400);
  const key = {
    matchId: match.id,
    participantId: participant.id,
    matchQuestionId: question.id,
    attempt: 1,
  };
  if (
    await tx.playerAnswer.findUnique({
      where: { matchId_participantId_matchQuestionId_attempt: key },
    })
  )
    throw new ApiException("GAME_ANSWER_SUBMITTED", 409);
  await tx.playerAnswer.create({
    data: {
      ...key,
      answer: { optionId },
      answeredAt: now,
      correct: null,
      gameOutcome: "PENDING",
      responseTimeMs: responseAt.valueOf() - round.startedAt.valueOf(),
    },
  });
  await tx.matchParticipant.update({
    where: { id: participant.id },
    data: { lastSeenAt: now },
  });
}

import { acceptAnswer } from "../answer.js";
import { questionHandlers } from "../domain.js";
import { matchCategory } from "../presentation.js";
import {
  plus,
  record,
  type ManagedMatch,
  type Round,
  type Tx,
} from "../store.js";
import { planBot } from "./planner.js";
import { readBotSpec } from "./rules.js";

export async function scheduleBots(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  now: Date,
  deadline: Date,
) {
  if (match.mode !== "TRAINING") return deadline;
  const members = await tx.matchParticipant.findMany({
    where: { matchId: match.id, kind: "BOT", gamePhase: "ACTIVE" },
    select: { id: true, botSpec: true },
  });
  if (!members.length) return deadline;
  const question = round.questions[0]!;
  const pinned = questionHandlers.MULTIPLE_CHOICE.parse.parse(
    question.snapshot,
  );
  const root = (await matchCategory(tx, [round.categoryId]))[0]?.rootSlug ?? "";
  const jobs = members.map((member) => {
    const plan = planBot(readBotSpec(member.botSpec), {
      key: question.id,
      root,
      difficulty: pinned.difficulty,
      answerMs: question.timeLimitMs,
      options: pinned.options,
    });
    return {
      matchId: match.id,
      participantId: member.id,
      matchQuestionId: question.id,
      optionId: plan?.optionId ?? null,
      fireAt: plan ? plus(now, plan.delay) : null,
    };
  });
  await tx.botTurn.createMany({ data: jobs });
  return jobs.reduce(
    (next, job) => (job.fireAt && job.fireAt < next ? job.fireAt : next),
    deadline,
  );
}
export async function submitBotTurns(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  now: Date,
  finish = false,
) {
  const deadline = round.deadlineAt!;
  const question = round.questions[0]!;
  const plans = await tx.botTurn.findMany({
    where: {
      matchId: match.id,
      matchQuestionId: question.id,
      handledAt: null,
      fireAt: { not: null },
    },
    include: {
      participant: { select: { id: true, kind: true, gamePhase: true } },
    },
    orderBy: { fireAt: "asc" },
  });
  let next = deadline;
  let sent = false;
  for (const plan of plans) {
    if (!plan.fireAt || !plan.optionId || plan.participant.kind !== "BOT")
      continue;
    if (plan.fireAt > now && !finish) {
      if (plan.fireAt < next) next = plan.fireAt;
      continue;
    }
    // Use the simulated reaction time for scoring, even on an early round close.
    await acceptAnswer(tx, match, plan.participant, round, plan.optionId, now, plan.fireAt);
    await tx.botTurn.update({
      where: {
        participantId_matchQuestionId: {
          participantId: plan.participantId,
          matchQuestionId: question.id,
        },
      },
      data: { handledAt: now },
    });
    sent = true;
  }
  return { next, sent };
}

export async function advanceBots(tx: Tx, match: ManagedMatch, round: Round, now: Date) {
  const { next, sent } = await submitBotTurns(tx, match, round, now);
  if (!sent) {
    await tx.match.update({
      where: { id: match.id },
      data: { gameDueAt: next },
    });
    return null;
  }
  return record(tx, match, now, { gameDueAt: next }, [
    { type: "BOT_PROGRESS", roundId: round.id },
  ]);
}

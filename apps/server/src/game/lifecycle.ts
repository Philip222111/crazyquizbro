import { Prisma } from "@prisma/client";
import {awardMatch} from "./shop.js";
import {
  gameLimits,
  type GameEndReason,
  type GameAck,
} from "@mindclash/shared/game";
import {
  moveMatch,
  moveRound,
  questionHandlers,
  stateConflict,
} from "./domain.js";
import { canUsePinnedQuestion } from "./questions.js";
import { advanceBots, scheduleBots, submitBotTurns } from "./bots/scheduler.js";
import { awardRoundScore, commitFinalScores } from "./scoring/persistence.js";
import { pyramidVote } from "./pyramid.js";
import { assignTeams } from "./teams.js";
import {
  loadRound,
  plus,
  record,
  storedConfig,
  type ManagedMatch,
  type Round,
  type StateEvent,
  type Tx,
} from "./store.js";

export async function abortGame(
  tx: Tx,
  match: ManagedMatch,
  now: Date,
  reason: GameEndReason,
  terminal: "CANCELLED" | "FAILED",
): Promise<GameAck> {
  const gamePhase = moveMatch(match.gamePhase, terminal);
  await tx.matchRound.updateMany({
    where: {
      matchId: match.id,
      gamePhase: { notIn: ["COMPLETED", "CANCELLED"] },
    },
    data: { gamePhase: "CANCELLED", status: "CANCELLED", endedAt: now },
  });
  await tx.matchParticipant.updateMany({
    where: { matchId: match.id },
    data: { gamePhase: "ABANDONED", outcome: "CANCELLED" },
  });
  return record(
    tx,
    match,
    now,
    {
      gamePhase,
      status: "CANCELLED",
      endedAt: now,
      gameEndReason: reason,
      gameDueAt: null,
    },
    [{ type: terminal === "FAILED" ? "MATCH_FAILED" : "MATCH_CANCELLED" }],
  );
}

async function prepareRound(tx: Tx, round: Round, now: Date, due: Date) {
  if (!round.gamePhase) throw stateConflict();
  await tx.matchRound.update({
    where: { id: round.id },
    data: {
      gamePhase: moveRound(round.gamePhase, "PREPARING"),
      preparingAt: now,
      opensAt: due,
    },
  });
}
export async function beginGame(tx: Tx, match: ManagedMatch, now: Date) {
  const gamePhase = moveMatch(match.gamePhase, "STARTING");
  const round = await loadRound(tx, match.id, 1);
  if (
    !round?.questions[0] ||
    !(await canUsePinnedQuestion(tx, round.questions[0], now, true))
  )
    return abortGame(tx, match, now, "CONTENT_WITHDRAWN", "FAILED");
  const config = storedConfig(match);
  if ((config.mode === "RANKED" || config.mode === "UNRANKED") && config.teams)
    await assignTeams(tx, match, config.capacity);
  const due = plus(now, config.preparationMs);
  await prepareRound(tx, round, now, due);
  return record(tx, match, now, { gamePhase, gameRound: 1, gameDueAt: due }, [
    { type: "MATCH_STARTING" },
    { type: "ROUND_PREPARING", roundId: round.id },
  ]);
}

export async function startCreatedMatch(tx: Tx, match: ManagedMatch, now: Date) {
  if (match.gamePhase !== "WAITING_FOR_PLAYERS") throw stateConflict();
  await tx.matchParticipant.updateMany({
    where: { matchId: match.id },
    data: { gamePhase: "READY", joinedAt: now, readyAt: now, lastSeenAt: now },
  });
  const gamePhase = moveMatch(match.gamePhase, "READY");
  const { version } = await record(tx, match, now, { gamePhase }, [{ type: "MATCH_READY" }]);
  return beginGame(tx, { ...match, gamePhase, gameVersion: version }, now);
}

async function openRound(tx: Tx, match: ManagedMatch, round: Round, now: Date) {
  const question = round.questions[0]!;
  const due = plus(now, question.timeLimitMs);
  await tx.matchRound.update({
    where: { id: round.id },
    data: {
      gamePhase: moveRound("PREPARING", "QUESTION_ACTIVE"),
      status: "IN_PROGRESS",
      startedAt: now,
      opensAt: now,
      deadlineAt: due,
    },
  });
  const events: Parameters<typeof record>[4] = [
    { type: "QUESTION_OPENED", roundId: round.id },
  ];
  if (match.gamePhase === "STARTING") {
    await tx.matchParticipant.updateMany({
      where: { matchId: match.id, gamePhase: "READY" },
      data: { gamePhase: "ACTIVE" },
    });
    events.unshift({ type: "MATCH_STARTED" });
    return record(
      tx,
      match,
      now,
      {
        gamePhase: moveMatch(match.gamePhase, "IN_PROGRESS"),
        status: "IN_PROGRESS",
        startedAt: now,
        gameDueAt: await scheduleBots(tx, match, round, now, due),
      },
      events,
    );
  }
  return record(
    tx,
    match,
    now,
    { gameDueAt: await scheduleBots(tx, match, round, now, due) },
    events,
  );
}

const scoringParticipants = ["ACTIVE", "DISCONNECTED"] as const;

export async function resolveAfterAnswer(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  now: Date,
) {
  const events: StateEvent[] = [{ type: "ANSWER_ACCEPTED", roundId: round.id }];
  const config = storedConfig(match);
  if (config.mode === "TRAINING") {
    if (config.bots.length) {
      const { sent } = await submitBotTurns(tx, match, round, now, true);
      if (sent) events.push({ type: "BOT_PROGRESS", roundId: round.id });
    }
  } else if (
    await tx.matchParticipant.count({
      where: {
        matchId: match.id,
        gamePhase: { in: [...scoringParticipants] },
        answers: { none: { matchQuestionId: round.questions[0]!.id } },
      },
    })
  ) {
    return record(tx, match, now, {}, events);
  }
  return resolveRound(tx, match, round, now, events);
}

async function resolveRound(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  now: Date,
  priorEvents: StateEvent[] = [],
) {
  const question = round.questions[0]!;
  const rules = questionHandlers.MULTIPLE_CHOICE;
  const snapshot = rules.parse.parse(question.snapshot);
  const [participants, accepted] = await Promise.all([
    tx.matchParticipant.findMany({
      where: {
        matchId: match.id,
        gamePhase: { in: [...scoringParticipants] },
      },
      select: { id: true, combo: true, longestCombo: true },
    }),
    tx.playerAnswer.findMany({
      where: { matchQuestionId: question.id, matchId: match.id },
    }),
  ]);
  const byParticipant = new Map(
    accepted.map((answer) => [answer.participantId, answer]),
  );
  const events: StateEvent[] = [
    ...priorEvents,
    { type: "QUESTION_CLOSED", roundId: round.id },
    { type: "ROUND_RESOLVED", roundId: round.id },
  ];
  const timeouts: Prisma.PlayerAnswerCreateManyInput[] = [];
  for (const participant of participants) {
    const answer = byParticipant.get(participant.id);
    if (!answer) {
      const score = await awardRoundScore(
        tx,
        match,
        round,
        participant,
        "TIMEOUT",
        null,
        events,
      );
      timeouts.push({
        matchId: match.id,
        matchQuestionId: question.id,
        participantId: participant.id,
        answer: Prisma.JsonNull,
        answeredAt: now,
        responseTimeMs: 0,
        gameOutcome: "TIMEOUT",
        ...score,
      });
      continue;
    }
    if (answer.gameOutcome !== "PENDING")
      throw new Error("Managed answer was already evaluated");
    const outcome = rules.resolve(snapshot, answer.answer);
    const score = await awardRoundScore(
      tx,
      match,
      round,
      participant,
      outcome,
      answer.responseTimeMs,
      events,
    );
    await tx.playerAnswer.update({
      where: { id: answer.id },
      data: { gameOutcome: outcome, correct: outcome === "CORRECT", ...score },
    });
  }
  if (timeouts.length) await tx.playerAnswer.createMany({ data: timeouts });
  const config = storedConfig(match);
  const pyramidCleared = config.mode === "PYRAMID"
    ? pyramidVote(accepted.flatMap(({ answer }) =>
        answer && typeof answer === "object" && !Array.isArray(answer) && typeof answer.optionId === "string"
          ? [answer.optionId] : []), rules.correctOption(snapshot))
    : undefined;
  const due = plus(now, config.revealMs);
  await tx.matchRound.update({
    where: { id: round.id },
    data: {
      gamePhase: moveRound("QUESTION_ACTIVE", "RESOLVED"),
      resolvedAt: now,
      revealUntil: due,
      pyramidCleared,
    },
  });
  return record(tx, match, now, { gameDueAt: due }, events);
}

async function closeRound(
  tx: Tx,
  match: ManagedMatch,
  round: Round,
  now: Date,
) {
  const config = storedConfig(match);
  const events: Parameters<typeof record>[4] = [
    { type: "ROUND_COMPLETED", roundId: round.id },
  ];
  await tx.matchRound.update({
    where: { id: round.id },
    data: {
      gamePhase: moveRound("RESOLVED", "COMPLETED"),
      status: "COMPLETED",
      endedAt: now,
    },
  });
  if (round.pyramidCleared === false) {
    await tx.matchRound.updateMany({
      where: { matchId: match.id, gamePhase: "PENDING" },
      data: { gamePhase: "CANCELLED", status: "CANCELLED", endedAt: now },
    });
  }
  if (round.number === config.questionCount || round.pyramidCleared === false) {
    events.push({ type: "MATCH_FINISHING" });
    return record(
      tx,
      match,
      now,
      {
        gamePhase: moveMatch(match.gamePhase, "FINISHING"),
        gameDueAt: now,
      },
      events,
    );
  }
  const next = await loadRound(tx, match.id, round.number + 1);
  if (next?.gamePhase !== "PENDING")
    return abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");
  const due = plus(now, config.preparationMs);
  await prepareRound(tx, next, now, due);
  events.push({ type: "ROUND_PREPARING", roundId: next.id });
  return record(
    tx,
    match,
    now,
    { gameRound: next.number, gameDueAt: due },
    events,
  );
}

async function finishGame(tx: Tx, match: ManagedMatch, now: Date) {
  const config = storedConfig(match);
  const completed = await tx.matchRound.count({
    where: { matchId: match.id, gamePhase: "COMPLETED" },
  });
  const expected = config.mode === "PYRAMID" ? match.gameRound : config.questionCount;
  if (completed !== expected || !match.startedAt)
    return abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");

  if (match.scoringVersion) {
    const events = await commitFinalScores(tx, match);
    return events
      ? completeGame(tx, match, now, match.startedAt, events)
      : abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");
  }

  const [participants, totals, durations] = await Promise.all([
    tx.matchParticipant.findMany({
      where: { matchId: match.id },
      select: { id: true },
    }),
    tx.playerAnswer.groupBy({
      by: ["participantId", "gameOutcome"],
      where: { matchId: match.id },
      _count: true,
    }),
    tx.playerAnswer.groupBy({
      by: ["participantId"],
      where: {
        matchId: match.id,
        gameOutcome: { in: ["CORRECT", "INCORRECT"] },
      },
      _avg: { responseTimeMs: true },
    }),
  ]);
  const stats = participants.map(({ id }) => {
    const rows = totals.filter((row) => row.participantId === id);
    return {
      id,
      correct: rows.find((row) => row.gameOutcome === "CORRECT")?._count ?? 0,
      incorrect:
        rows.find((row) => row.gameOutcome === "INCORRECT")?._count ?? 0,
      timeout: rows.find((row) => row.gameOutcome === "TIMEOUT")?._count ?? 0,
      avg:
        durations.find((row) => row.participantId === id)?._avg
          .responseTimeMs ?? null,
    };
  });
  if (
    stats.some(
      (row) =>
        row.correct + row.incorrect + row.timeout !== config.questionCount,
    )
  )
    return abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");
  for (const row of stats)
    await tx.matchParticipant.update({
      where: { id: row.id },
      data: {
        gamePhase: "FINISHED",
        correctCount: row.correct,
        wrongCount: row.incorrect,
        timeoutCount: row.timeout,
        averageTimeMs: row.avg === null ? null : Math.round(row.avg),
      },
    });
  return completeGame(tx, match, now, match.startedAt, []);
}

async function completeGame(
  tx: Tx,
  match: ManagedMatch,
  now: Date,
  startedAt: Date,
  events: StateEvent[],
) {
  await awardMatch(tx,match.id);
  return record(
    tx,
    match,
    now,
    {
      gamePhase: moveMatch(match.gamePhase, "COMPLETED"),
      status: "COMPLETED",
      gameDueAt: null,
      endedAt: now,
      gameDurationMs: now.valueOf() - startedAt.valueOf(),
    },
    [
      ...events,
      ...(match.mode === "TRAINING"
        ? [{ type: "TRAINING_COMPLETED" } as const]
        : []),
      { type: "MATCH_COMPLETED" },
    ],
  );
}

export async function advanceGame(tx: Tx, match: ManagedMatch, now: Date) {
  if (!match.gameDueAt || match.gameDueAt > now) return null;
  if (match.gamePhase === "WAITING_FOR_PLAYERS" || match.gamePhase === "READY")
    return abortGame(tx, match, now, "WAITING_EXPIRED", "CANCELLED");
  const activeTraining =
    match.mode === "TRAINING" && match.gamePhase === "IN_PROGRESS";
  if (
    !activeTraining &&
    now.valueOf() - match.gameDueAt.valueOf() > gameLimits.recoveryMs
  )
    return abortGame(tx, match, now, "RECOVERY_EXPIRED", "FAILED");
  if (match.gamePhase === "FINISHING") return finishGame(tx, match, now);
  const round = await loadRound(tx, match.id, match.gameRound);
  if (!round?.questions[0])
    return abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");
  if (
    activeTraining &&
    now.valueOf() -
      (round.gamePhase === "QUESTION_ACTIVE"
        ? (round.deadlineAt ?? match.gameDueAt)
        : match.gameDueAt
      ).valueOf() >
      gameLimits.recoveryMs
  )
    return abortGame(tx, match, now, "RECOVERY_EXPIRED", "FAILED");
  if (!(await canUsePinnedQuestion(tx, round.questions[0], now, true)))
    return abortGame(tx, match, now, "CONTENT_WITHDRAWN", "FAILED");

  switch (round.gamePhase) {
    case "PREPARING":
      return openRound(tx, match, round, now);
    case "QUESTION_ACTIVE": {
      const config = storedConfig(match);
      if (
        config.mode === "TRAINING" &&
        config.bots.length &&
        round.deadlineAt &&
        now < round.deadlineAt
      )
        return advanceBots(tx, match, round, now);
      return resolveRound(tx, match, round, now);
    }
    case "RESOLVED":
      return closeRound(tx, match, round, now);
    default:
      return abortGame(tx, match, now, "INCONSISTENT_STATE", "FAILED");
  }
}

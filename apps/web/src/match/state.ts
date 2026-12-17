import type { GameEvent, GameSnapshot } from "@mindclash/shared/game";

export type ClockSample = { epoch: number; measuredAt: number };
export function sampleClock(
  serverTime: string,
  sent: number,
  received: number,
): ClockSample {
  return {
    epoch: Date.parse(serverTime) + Math.max(0, received - sent) / 2,
    measuredAt: received,
  };
}
export function clockNow(clock: ClockSample, tick: number) {
  return clock.epoch + Math.max(0, tick - clock.measuredAt);
}
export function remaining(clock: ClockSample, deadline: string, tick: number) {
  return Math.max(0, Date.parse(deadline) - clockNow(clock, tick));
}
export function timerTone(ms: number, duration: number) {
  return ms <= 0
    ? "closed"
    : ms / duration <= 0.15
      ? "critical"
      : ms / duration <= 0.4
        ? "warning"
        : "normal";
}
export function terminal(phase: GameSnapshot["phase"] | undefined) {
  return phase === "COMPLETED" || phase === "CANCELLED" || phase === "FAILED";
}
export function acceptsSnapshot(
  current: GameSnapshot | undefined,
  incoming: GameSnapshot,
  matchId: string,
) {
  return (
    incoming.matchId === matchId &&
    (current === undefined ||
      incoming === current ||
      incoming.version > current.version ||
      (incoming.version === current.version &&
        Date.parse(incoming.serverTime) > Date.parse(current.serverTime) &&
        !(current.round?.submitted && !incoming.round?.submitted)))
  );
}
export function newestEvent(
  events: readonly GameEvent[],
  matchId: string,
  cursor: number,
) {
  return events.reduce(
    (latest, event) =>
      event.matchId === matchId && event.version > latest
        ? event.version
        : latest,
    cursor,
  );
}
export function canAnswer(
  snapshot: GameSnapshot,
  clock: ClockSample,
  tick: number,
) {
  const round = snapshot.round;
  return (
    snapshot.phase === "IN_PROGRESS" &&
    snapshot.ownPhase === "ACTIVE" &&
    round?.phase === "QUESTION_ACTIVE" &&
    round.question !== null &&
    !round.submitted &&
    round.deadlineAt !== null &&
    remaining(clock, round.deadlineAt, tick) > 0
  );
}

// A delayed sample can reduce the estimated time left, but must never reopen
// a closed answer window while the round and its deadline remain unchanged.
export function matchClock(
  previous: { snapshot: GameSnapshot; clock: ClockSample } | undefined,
  incoming: GameSnapshot,
  sent: number,
  received: number,
): ClockSample {
  const sample = sampleClock(incoming.serverTime, sent, received);
  const round = previous?.snapshot.round;
  if (
    previous &&
    round &&
    incoming.round?.id === round.id &&
    round.deadlineAt === incoming.round.deadlineAt
  )
    sample.epoch = Math.max(sample.epoch, clockNow(previous.clock, received));
  return sample;
}

export function nextMatchRead(
  frame: { snapshot: GameSnapshot; clock: ClockSample } | undefined,
  tick: number,
  realtime: boolean,
  failures: number,
  retryAt: number,
) {
  if (retryAt > tick) return Math.min(2147483647, Math.ceil(retryAt - tick));
  if (failures) return 1000 * 2 ** Math.min(failures - 1, 3);
  const round = frame?.snapshot.round;
  const liveDelay = realtime ? 5000 : 2500;
  if (!frame || !round) return liveDelay;
  const deadline =
    round.phase === "PREPARING"
      ? round.opensAt
      : round.phase === "RESOLVED"
        ? round.revealUntil
        : round.phase === "QUESTION_ACTIVE"
          ? round.deadlineAt
          : null;
  const interval =
    !realtime && round.phase === "QUESTION_ACTIVE" && round.submitted
      ? 1000
      : liveDelay;
  if (!deadline) return interval;
  const left = remaining(frame.clock, deadline, tick);
  // Allow for the engine's scheduler tick and cap retries after an overdue phase.
  return left === 0 ? 800 : Math.min(interval, Math.ceil(left) + 250);
}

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
    (current === undefined || incoming.version >= current.version)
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

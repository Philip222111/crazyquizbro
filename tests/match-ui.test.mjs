import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptsSnapshot,
  canAnswer,
  clockNow,
  newestEvent,
  remaining,
  sampleClock,
  terminal,
  timerTone,
} from "../apps/web/src/match/state.ts";

const id = "match";
const base = Date.parse("2026-12-09T12:00:00.000Z");
const serverTime = new Date(base).toISOString();
const deadlineAt = new Date(base + 15_000).toISOString();
const initial = {
  matchId: id,
  version: 10,
  phase: "IN_PROGRESS",
  ownPhase: "ACTIVE",
  round: {
    phase: "QUESTION_ACTIVE",
    question: {},
    submitted: false,
    deadlineAt,
  },
};
test("match UI clock follows the server sample, exclusive deadline and resynchronization", () => {
  const clock = sampleClock(serverTime, 100, 300);
  assert.equal(clockNow(clock, 300), base + 100);
  assert.equal(remaining(clock, deadlineAt, 1300), 13900);
  assert.equal(remaining(clock, deadlineAt, 60000), 0);
  assert.equal(
    remaining(
      sampleClock(new Date(base + 8000).toISOString(), 60000, 60020),
      deadlineAt,
      60120,
    ),
    6890,
  );
  assert.equal(
    remaining(sampleClock(serverTime, 60000, 60000), deadlineAt, 60000),
    15000,
  );
  assert.equal(timerTone(15000, 15000), "normal");
  assert.equal(timerTone(6000, 15000), "warning");
  assert.equal(timerTone(2250, 15000), "critical");
  assert.equal(timerTone(0, 15000), "closed");
});
test("match UI ignores stale or unrelated snapshots and coalesces event versions with gaps", () => {
  assert.equal(acceptsSnapshot(undefined, initial, id), true);
  assert.equal(acceptsSnapshot(initial, initial, id), true);
  assert.equal(acceptsSnapshot(initial, { ...initial, version: 8 }, id), false);
  assert.equal(
    acceptsSnapshot(
      initial,
      { ...initial, matchId: "foreign", version: 13 },
      id,
    ),
    false,
  );
  assert.equal(
    acceptsSnapshot(
      initial,
      { ...initial, phase: "COMPLETED", version: 20 },
      id,
    ),
    true,
  );
  const event = (version, matchId = id) => ({ version, matchId });
  assert.equal(
    newestEvent([event(18), event(17), event(18), event(30, "other")], id, 10),
    18,
  );
  assert.equal(newestEvent([event(18), event(12)], id, 18), 18);
  assert.equal(newestEvent([event(18), event(23)], id, 18), 23);
  assert.equal(terminal("COMPLETED"), true);
  assert.equal(terminal("FAILED"), true);
  assert.equal(terminal("CANCELLED"), true);
  assert.equal(terminal("IN_PROGRESS"), false);
});
test("answer controls lock on submission, deadline, state changes and missing questions", () => {
  const clock = sampleClock(serverTime, 100, 100);
  assert.equal(canAnswer(initial, clock, 15_099), true);
  assert.equal(canAnswer(initial, clock, 15_100), false);
  assert.equal(
    canAnswer(
      { ...initial, round: { ...initial.round, submitted: true } },
      clock,
      300,
    ),
    false,
  );
  assert.equal(
    canAnswer(
      { ...initial, round: { ...initial.round, phase: "RESOLVED" } },
      clock,
      300,
    ),
    false,
  );
  assert.equal(
    canAnswer(
      { ...initial, round: { ...initial.round, question: null } },
      clock,
      300,
    ),
    false,
  );
  assert.equal(
    canAnswer({ ...initial, phase: "CANCELLED" }, clock, 300),
    false,
  );
  assert.equal(
    canAnswer({ ...initial, ownPhase: "INVITED" }, clock, 300),
    false,
  );
});

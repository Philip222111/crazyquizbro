import assert from "node:assert/strict";
import { test } from "node:test";
import {
  acceptsSnapshot,
  canAnswer,
  matchClock,
  remaining,
} from "../apps/web/src/match/state.ts";

test("MC-032 | delayed snapshots do not undo accepted answers or reopen deadlines", () => {
  const base = Date.UTC(2026, 11, 17);
  const at = (ms) => new Date(base + ms).toISOString();
  const active = {
    matchId: "match",
    version: 3,
    serverTime: at(900),
    phase: "IN_PROGRESS",
    ownPhase: "ACTIVE",
    round: {
      id: "round",
      phase: "QUESTION_ACTIVE",
      deadlineAt: at(1000),
      submitted: false,
      question: {},
    },
  };
  const locked = {
    ...active,
    version: 4,
    serverTime: at(995),
    round: { ...active.round, submitted: true },
  };
  assert.equal(acceptsSnapshot(locked, active, "match"), false);
  assert.equal(
    acceptsSnapshot(
      locked,
      { ...active, version: 4, serverTime: at(996) },
      "match",
    ),
    false,
  );
  assert.equal(
    acceptsSnapshot(active, { ...active, serverTime: at(100) }, "match"),
    false,
  );
  assert.equal(acceptsSnapshot(active, locked, "match"), true);
  const initial = matchClock(undefined, active, 0, 0);
  assert.equal(canAnswer(active, initial, 99), true);
  assert.equal(canAnswer(locked, initial, 99), false);
  const delayed = matchClock(
    { snapshot: active, clock: initial },
    { ...active, serverTime: at(930) },
    30,
    110,
  );
  assert.equal(remaining(delayed, active.round.deadlineAt, 110), 0);
  assert.equal(canAnswer(active, delayed, 110), false);
});

import { decisiveCriterion } from "../apps/web/src/match/decision.ts";

test("MC-038 | points, correct answers, timeouts, time, full tie and team sums", () => {
  const own = {
    participantId: "a",
    total: 50,
    correct: 1,
    timeout: 0,
    correctTimeSumMs: 500,
    outcome: "WON",
  };
  const other = { ...own, participantId: "b", outcome: "LOST" };
  const presentation = { ownParticipantId: "a" };
  const compare = (patch) =>
    decisiveCriterion([own, { ...other, ...patch }], presentation);
  assert.match(compare({ total: 49, correct: 0 }), /Punkte/);
  assert.match(compare({ correct: 0, timeout: 1 }), /mehr richtige/);
  assert.match(compare({ timeout: 1 }), /Zeitüberschreitungen/);
  assert.match(compare({ correctTimeSumMs: 501 }), /Gesamtzeit/);
  assert.match(
    decisiveCriterion([{ ...own, outcome: "DRAW" }, other], presentation),
    /gleich/,
  );
  const teams = {
    ...presentation,
    teamSize: 2,
    participants: ["a", "b", "c", "d"].map((id, i) => ({
      id,
      team: i % 2 ? "B" : "A",
    })),
  };
  const rows = [
    own,
    { ...own, participantId: "c", total: 150 },
    { ...other, total: 130 },
    { ...other, participantId: "d", total: 70, timeout: 1 },
  ];
  assert.match(decisiveCriterion(rows, teams), /Zeitüberschreitungen/);
});

import { nextMatchRead } from "../apps/web/src/match/state.ts";
test("MC-085 | fallback respects phase boundaries, exponential retry and 429 cooldown", () => {
  const at = (ms) => new Date(ms).toISOString();
  const read = (phase, ms, submitted = false, live = false) =>
    nextMatchRead(
      {
        clock: { epoch: 0, measuredAt: 0 },
        snapshot: {
          round: {
            phase,
            submitted,
            deadlineAt: at(ms),
            opensAt: at(ms),
            revealUntil: at(ms),
          },
        },
      },
      0,
      live,
      0,
      0,
    );
  assert.equal(read("QUESTION_ACTIVE", 10000), 2500);
  assert.equal(read("QUESTION_ACTIVE", 10000, true), 1000);
  assert.equal(read("QUESTION_ACTIVE", 10000, false, true), 5000);
  assert.equal(read("PREPARING", 125), 375);
  assert.equal(read("RESOLVED", 250), 500);
  assert.equal(read("RESOLVED", 0), 800);
  assert.equal(nextMatchRead(undefined, 200, true, 1, 6200), 6000);
  assert.deepEqual(
    [1, 2, 3, 4, 5].map((f) => nextMatchRead(undefined, 0, false, f, 0)),
    [1000, 2000, 4000, 8000, 8000],
  );
});

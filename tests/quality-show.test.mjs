import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import {
  defaultShowSettings,
  showFrameSchema,
} from "../packages/shared/dist/quizshow.js";
const own = randomUUID();
const player = {
  id: own,
  name: "Test",
  avatar: "nova",
  connected: true,
  submitted: false,
  status: "ACTIVE",
  reached: 0,
  secured: 0,
  correct: 0,
  averageMs: null,
  used: [],
};
const question = {
  type: "MULTIPLE_CHOICE",
  text: "Test?",
  categoryId: randomUUID(),
  difficulty: "EASY",
  options: Array.from({ length: 4 }, (_, i) => ({
    id: randomUUID(),
    text: String(i),
  })),
};
const frame = {
  schemaVersion: 1,
  id: randomUUID(),
  code: "0011223344",
  host: true,
  own,
  version: 1,
  serverTime: 1000,
  phase: "QUESTION",
  round: 1,
  paused: false,
  settings: defaultShowSettings,
  players: [player],
  question,
  timer: { deadline: 6000, total: 5000 },
  submitted: null,
  hidden: [],
  audience: null,
  reveal: null,
  failure: null,
};
test("MC-R11 the category reel cannot carry questions, timers or private answers", () => {
  const draw = {
    ...frame,
    preparation: { categoryId: question.categoryId, opensAt: 4000 },
    question: null,
    timer: null,
  };
  assert.deepEqual(showFrameSchema.parse(draw), draw);
  for (const changes of [
    { round: 0 },
    { phase: "LOBBY" },
    { phase: "REVEAL" },
    { question },
    { timer: frame.timer },
    { submitted: question.options[0].id },
    { hidden: [question.options[0].id] },
    { audience: [25, 25, 25, 25] },
    { players: [{ ...player, submitted: true }] },
    { preparation: { ...draw.preparation, options: question.options } },
  ])
    assert.equal(
      showFrameSchema.safeParse({ ...draw, ...changes }).success,
      false,
    );
});

test("MC-090 rejects old contracts, missing seats, malformed options and premature solutions", () => {
  assert.deepEqual(showFrameSchema.parse(frame), frame);
  for (const malformed of [
    { schemaVersion: 0 },
    { schemaVersion: undefined },
    { version: "1" },
    { settings: undefined },
    { own: randomUUID() },
    { players: [player, player] },
    { players: [{ ...player, connected: "yes" }] },
    { question: null },
    {
      question: {
        ...question,
        options: [
          ...question.options.slice(0, 3),
          { ...question.options[3], isCorrect: true },
        ],
      },
    },
    {
      reveal: {
        correct: question.options[0].id,
        explanation: "early",
        ownCorrect: false,
      },
    },
  ])
    assert.equal(
      showFrameSchema.safeParse({ ...frame, ...malformed }).success,
      false,
    );
});

import {
  nextSample,
  remainingMs,
  staleAfterMs,
  fallbackDelay,
  watchShow,
} from "../apps/web/src/quizshow/showSync.ts";
test("MC-037 an out-of-order response cannot rewind a live deadline", () => {
  const a = nextSample(undefined, frame, 100);
  const b = nextSample(a, { ...frame, serverTime: 2000 }, 1300);
  assert.equal(remainingMs(a, 1300), remainingMs(b, 1300));
  assert.equal(nextSample(b, frame, 1500), b);
  assert.equal(nextSample(b, b.frame, 1700), b);
  assert.equal(
    nextSample(b, { ...frame, version: 0, serverTime: 4000 }, 1700),
    b,
  );
  const paused = nextSample(
    b,
    { ...frame, version: 2, paused: true, serverTime: 2500 },
    1600,
  );
  assert.equal(remainingMs(paused, 4600), 3500);
  const resumed = nextSample(
    paused,
    {
      ...frame,
      version: 3,
      serverTime: 5500,
      timer: { ...frame.timer, deadline: 9000 },
    },
    4600,
  );
  assert.equal(remainingMs(resumed, 4600), 3500);
});
test("MC-035 budget for 10 HTTP players tracks deadlines, reveals, pauses and hidden tabs", (t) => {
  const samples = [
    [{ ...frame, timer: { deadline: 21000, total: 20000 } }, 20000],
    [{ ...frame, phase: "REVEAL", timer: null }, 4000],
    [{ ...frame, paused: true }, 30000],
  ];
  const requests = samples.map(([snapshot, duration]) => {
    let now = 0,
      reads = 0;
    while (now < duration) {
      const delay = fallbackDelay({ frame: snapshot, at: 0 }, now, false);
      if (!snapshot.paused) assert.ok(delay <= 1100);
      now += delay;
      reads++;
    }
    return reads * 10;
  });
  t.diagnostic(
    JSON.stringify({
      players: 10,
      question20s: requests[0],
      reveal4s: requests[1],
      pause30s: requests[2],
    }),
  );
  assert.deepEqual(requests, [200, 60, 60]);
  assert.equal(fallbackDelay({ frame, at: 0 }, 4600, false), 500);
  assert.equal(fallbackDelay({ frame, at: 0 }, 4600, true), 5000);
});
test("MC-034 / MC-036 a silent stream switches to HTTP and the next event clears the read failure", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let sample,
    reads = 0,
    error = null;
  const feed = watchShow({
    read: async () => {
      reads++;
      if (reads === 2) throw Error("offline");
      return frame;
    },
    receive: (next) => {
      sample = nextSample(sample, next, 0);
      error = null;
    },
    current: () => sample,
    failed: (e) => {
      error = e;
      return false;
    },
    hidden: () => false,
  });
  await Promise.resolve();
  feed.message(frame);
  t.mock.timers.tick(2000);
  feed.heartbeat(1);
  t.mock.timers.tick(staleAfterMs - 1);
  assert.equal(reads, 1);
  t.mock.timers.tick(1);
  await Promise.resolve();
  assert.equal(reads, 2);
  assert.equal(error.message, "offline");
  feed.message({ ...frame, version: 2 });
  assert.equal(error, null);
  feed.interrupted();
  await Promise.resolve();
  assert.equal(reads, 3);
  feed.close();
  t.mock.timers.tick(30000);
  assert.equal(reads, 3);
});

import { showStandings } from "../apps/web/src/quizshow/showStandings.ts";
test("MC-039 personal place explains time, correct answers, secured level and true ties", () => {
  const a = { ...player, name: "A", correct: 5, secured: 5, averageMs: 1000 };
  const b = { ...a, id: randomUUID(), name: "B", averageMs: 1001 };
  const c = { ...b, id: randomUUID(), name: "C" };
  const d = { ...c, id: randomUUID(), name: "D", correct: 4 };
  const e = { ...c, id: randomUUID(), name: "E", secured: 0 };
  const players = [a, b, c, d, e];
  const result = (p) => showStandings(players, p.id);
  assert.deepEqual(
    result(a).rows.map((row) => row.rank),
    [1, 2, 2, 4, 5],
  );
  assert.match(result(a).reason.message, /Antwortzeit/);
  assert.match(result(b).reason.message, /teilst/);
  assert.equal(result(c).reason.name, "B");
  assert.match(result(d).reason.message, /richtiger/);
  assert.equal(result(d).reason.name, "C");
  assert.match(result(e).reason.message, /gesicherten Stufe/);
  assert.equal(showStandings([a], a.id).reason, undefined);
});

test("MC-034 stale packets and a hanging initial read cannot postpone recovery", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pending = [];
  let sample;
  const feed = watchShow({
    current: () => sample,
    hidden: () => false,
    read: (signal) =>
      new Promise((resolve) => pending.push({ signal, resolve })),
    receive: (next) => {
      sample = nextSample(sample, next, 0);
    },
    failed: () => false,
  });
  feed.message(frame);
  t.mock.timers.tick(2000);
  feed.message({ ...frame, serverTime: 900 });
  feed.message({ ...frame, own: randomUUID(), version: 5 });
  t.mock.timers.tick(500);
  assert.equal(pending.length, 2);
  assert.equal(pending[0].signal.aborted, true);
  pending[0].resolve({ ...frame, version: 6 });
  pending[1].resolve({ ...frame, version: 2 });
  await Promise.resolve();
  assert.equal(sample.frame.version, 2);
  feed.close();
});

test("MC-036 a heartbeat cannot hide a failed read or suppress its retry", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let calls = 0;
  const feed = watchShow({
    current: () => ({ frame, at: 0 }),
    hidden: () => false,
    read: async () => {
      if (++calls === 1) throw Error("offline");
      return frame;
    },
    receive: () => {},
    failed: () => false,
  });
  await Promise.resolve();
  feed.heartbeat(1);
  t.mock.timers.tick(1000);
  assert.equal(calls, 2);
  feed.close();
});

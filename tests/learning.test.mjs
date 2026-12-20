import test from "node:test";
import assert from "node:assert/strict";
import {
  goalPeriods,
  mastered,
  rankTrend,
} from "../apps/server/dist/game/learning.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
test("daily, weekly, quarterly cutovers use UTC and never use the browser timezone", () => {
  const a = goalPeriods(new Date("2026-12-20T23:59:59.999Z"));
  assert.equal(a.week.toISOString(), "2026-12-14T00:00:00.000Z");
  assert.equal(a.day.toISOString(), "2026-12-20T00:00:00.000Z");
  const b = goalPeriods(new Date("2026-12-21T00:00:00Z"));
  assert.equal(+b.week, +b.day);
  assert.equal(b.season.toISOString(), "2026-10-01T00:00:00.000Z");
  assert.equal(
    goalPeriods(new Date("2027-01-01T00:00:00Z")).season.getUTCFullYear(),
    2027,
  );
});
test("mastery requires separate sessions, distinct families and enough correct answers", () => {
  const good = { sessions: 3, families: 10, correct: 8, facts: 10 };
  assert.ok(mastered(good));
  for (const patch of [
    { sessions: 2 },
    { families: 9 },
    { correct: 7 },
    { facts: 11 },
  ])
    assert.ok(!mastered({ ...good, ...patch }));
});
test("review selection is solo-only and due review cannot enter ranked or normal games", () => {
  const cfg = {
    trainingMode: "SOLO_STANDARD",
    reviewMistakes: true,
    spacedReview: true,
  };
  assert.ok(trainingConfigSchema.safeParse(cfg).success);
  for (const patch of [
    { reviewMistakes: false },
    { autoStart: true },
    {
      trainingMode: "BOT_DUEL",
      bots: [{ personality: null, difficulty: "CASUAL" }],
    },
  ])
    assert.equal(
      trainingConfigSchema.safeParse({ ...cfg, ...patch }).success,
      false,
    );
});
test("private rating trend keeps original value and empty periods explicit", () => {
  assert.deepEqual(rankTrend(1200, 0, 0), {
    matches: 0,
    before: 1200,
    after: 1200,
    delta: 0,
  });
  assert.deepEqual(rankTrend(990, 3, -10), {
    matches: 3,
    before: 1000,
    after: 990,
    delta: -10,
  });
  assert.equal(rankTrend(null, 0, 0), null);
});

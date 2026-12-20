import test from "node:test";
import assert from "node:assert/strict";
import { calibrate } from "../scripts/quality-content-calibration.mjs";

const example = {
  language: "en",
  topic: "handwerk-textil",
  experience: "new",
  tier: "EASY",
  attempts: 100,
  correct: 50,
  totalMs: 400000,
};

test("Wilson bounds and response times are separated by locale and experience", () => {
  const groups = calibrate([
    example,
    { ...example, tier: "MEDIUM", correct: 95 },
    { ...example, language: "de" },
    { ...example, experience: "returning" },
  ]);
  assert.equal(groups.length, 3);
  const { levels, comparison } = groups[0];
  assert.equal(levels.EASY.meanMs, 4000);
  assert.ok(Math.abs(levels.EASY.wilson95[0] - 0.4038) < 0.0001);
  assert.equal(comparison["EASY/MEDIUM"], "inverted");
  assert.equal(comparison["MEDIUM/HARD"], "insufficient");
});
test("tiny samples and overlapping intervals never establish an order", () => {
  const [group] = calibrate([
    example,
    { ...example, tier: "MEDIUM", correct: 51 },
    { ...example, tier: "HARD", attempts: 2, correct: 0 },
  ]);
  assert.equal(group.comparison["EASY/MEDIUM"], "overlap");
  assert.equal(group.comparison["MEDIUM/HARD"], "insufficient");
});
test("the input contract rejects individual identifiers, bad counts and double counting", () => {
  assert.throws(() => calibrate([{ ...example, userId: "sample" }]), /Invalid/);
  assert.throws(() => calibrate([{ ...example, correct: 120 }]), /Invalid/);
  assert.throws(() => calibrate([example, example]), /Duplicate/);
});
test("AUD19 C06 requires 100 first attempts even for a narrow interval and separates missing timeouts from zero", () => {
  const [group] = calibrate([
    { ...example, attempts: 99, correct: 99, timeouts: 0 },
    { ...example, tier: "MEDIUM", correct: 20, timeouts: 25 },
    { ...example, tier: "HARD", correct: 0 },
  ]);
  assert.equal(group.levels.EASY.belowMinimum, true);
  assert.equal(group.levels.EASY.timeoutRate, 0);
  assert.equal(group.levels.MEDIUM.belowMinimum, false);
  assert.equal(group.levels.MEDIUM.timeoutRate, 0.25);
  assert.equal(group.levels.HARD.timeoutRate, null);
  assert.equal(group.comparison["EASY/MEDIUM"], "insufficient");
  assert.equal(group.comparison["MEDIUM/HARD"], "ordered");
  for (const timeouts of [-1, 0.5, 51, null, "1"]) {
    assert.throws(() => calibrate([{ ...example, timeouts }]), /Invalid/);
  }
  assert.throws(
    () => calibrate([{ ...example, timeouts: 1, userId: "private" }]),
    /Invalid/,
  );
});

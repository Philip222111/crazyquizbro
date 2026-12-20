import assert from "node:assert/strict";
import test from "node:test";
import {
  assessGuide,
  blankGuide,
  calibrateQuestion,
  weights,
} from "../scripts/question-guide.mjs";

function rated(defaultValue = 10) {
  const form = blankGuide("demo");
  for (const k in form.ratings) form.ratings[k] = defaultValue;
  for (const k in form.checks) form.checks[k] = true;
  form.levelReason = "Synthetic fixture";
  return form;
}

test("QL preserves the original weights and uses the unrounded score", () => {
  const row = rated();
  Object.keys(weights).forEach(
    (name, i) => (row.ratings[name] = [8, 10, 10, 8, 8, 9, 8, 7][i]),
  );
  assert.deepEqual(assessGuide(row, "demo"), {
    decision: "ELIGIBLE",
    score: 86.5,
    failed: [],
  });
  for (const [value, fun, expected] of [
    [10, 0, "EXCELLENT"],
    [9, 0, "ELIGIBLE"],
    [8, 0, "REVISE"],
    [7, 7, "REVISE"],
    [6, 10, "REJECT"],
  ]) {
    const form = rated(value);
    form.ratings.fun = fun;
    assert.equal(assessGuide(form, "demo").decision, expected);
  }
  const edge = rated(8);
  edge.ratings.solvability = 10;
  edge.ratings.fun = 9;
  assert.equal(assessGuide(edge, "demo").decision, "REVISE");
  edge.ratings.fun = 10;
  assert.equal(assessGuide(edge, "demo").decision, "ELIGIBLE");
});

test("QL stops on factual errors, ambiguity, staleness and unanswered checks", () => {
  const form = rated();
  assert.equal(assessGuide(blankGuide("demo"), "demo").score, null);
  for (const k in form.checks) {
    form.checks[k] = false;
    assert.equal(
      assessGuide(form, "demo").decision,
      ["oneCorrect", "factsVerified", "current"].includes(k)
        ? "BLOCKED"
        : "REVISE",
    );
    form.checks[k] = null;
    assert.equal(assessGuide(form, "demo").decision, "PENDING");
    form.checks[k] = true;
  }
  for (const k of ["accuracy", "unambiguous", "solvability"]) {
    const conflict = rated();
    conflict.ratings[k] = 0;
    assert.equal(
      assessGuide(conflict, "demo").decision,
      k === "solvability" ? "REVISE" : "BLOCKED",
    );
  }
  form.levelReason = "  ";
  assert.equal(assessGuide(form, "demo").decision, "PENDING");
  assert.throws(() => assessGuide(form, "unrelated"));
  form.ratings.accuracy = 11;
  assert.throws(() => assessGuide(form, "demo"));
});

function cohort(n) {
  return {
    attempts: 100,
    correct: n,
    wrong: [2, 2, 94 - n],
    timeouts: 1,
    skips: 1,
    totalMs: 430000,
    reports: 0,
  };
}
const observation = (a, b) => ({
  version: "demo",
  lowerSkill: cohort(a),
  higherSkill: cohort(b),
});
test("QL suggests tiers only from compatible anonymous first attempts", () => {
  const report = calibrateQuestion(observation(22, 42), "demo", "MEDIUM");
  assert.equal(report.status, "RECLASSIFY");
  assert.equal(report.proposedTier, "EXPERT");
  assert.equal(report.meanMs, 4300);
  assert.equal(report.skipRate, 0.01);
  assert.equal(report.timeoutRate, 0.01);
  assert.deepEqual(report.wrong, [4, 4, 124]);
  for (const [a, b, tier] of [
    [71, 89, "EASY"],
    [50, 75, "MEDIUM"],
    [35, 55, "HARD"],
    [20, 44, "EXPERT"],
    [65, 85, "MEDIUM"],
    [65, 85, "EASY"],
  ]) {
    assert.equal(
      calibrateQuestion(observation(a, b), "demo", tier).status,
      "IN_RANGE",
    );
  }
  for (const [a, b] of [
    [25, 25],
    [28, 32],
    [55, 44],
    [12, 18],
  ])
    assert.equal(
      calibrateQuestion(observation(a, b), "demo", "HARD").status,
      "REVIEW",
    );
  const low = observation(50, 70);
  low.lowerSkill.attempts--;
  low.lowerSkill.correct--;
  assert.equal(calibrateQuestion(low, "demo", "MEDIUM").proposedTier, null);
  const reported = observation(50, 70);
  reported.higherSkill.reports = 1;
  assert.equal(calibrateQuestion(reported, "demo", "MEDIUM").status, "REVIEW");
});
test("QL rejects bad totals, identities and cross-revision reuse", () => {
  for (const change of [
    { name: "sample" },
    { attempts: 0 },
    { wrong: [2, 3] },
    { reports: -1 },
    { skips: 1.1 },
    { timeouts: 5 },
  ]) {
    const o = observation(30, 50);
    Object.assign(o.lowerSkill, change);
    assert.throws(() => calibrateQuestion(o, "demo", "HARD"));
  }
  assert.throws(() => calibrateQuestion(observation(25, 45), "other", "HARD"));
});

import assert from "node:assert/strict";
import test from "node:test";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import {
  prioritize,
  profile,
  summarize,
} from "../scripts/quality-content-profile.mjs";

function sample(n) {
  return supportedLocales.map((language) => ({
    identity: { category: "sample", revision: 2 },
    draft: {
      difficulty: "EASY",
      language,
      text: "Test " + n + "?",
      currency: { nextReview: "2026-12-16", validUntil: "2026-12-17" },
      explanation: "Test answer.",
      international: {
        canonicalId: "example-" + n,
        answerIds: ["a", "b", "c", "d"],
      },
      sources: [{ accessed: "2026-12-15" }],
      solution: {
        options: ["Test answer", "B", "C", "D"].map((text, i) => ({
          text,
          correct: i === 0,
        })),
      },
    },
  }));
}

test("numeric shapes, option sets and paired lengths stay separate from release eligibility", () => {
  const rows = sample(1);
  const more = sample(22);
  for (const { draft } of more) {
    draft.solution.options.reverse();
    draft.international.answerIds.reverse();
  }
  const third = sample(3);
  third[1].draft.text += " Long".repeat(35);
  const facts = profile([...rows, ...more, ...third], "2026-12-16");
  const summary = summarize(facts);
  assert.equal(summary.en.patterns, 1);
  assert.equal(summary.de.patterns, 2);
  assert.equal(summary.de.repeatedSets, 2);
  assert.equal(summary.de.over140, 1);
  assert.equal(summary.de.readingGaps, 1);
  assert.equal(summary.en.echo, 3);
  assert.equal(facts.filter((f) => f.filtered).length, 0);
  assert.equal(prioritize(facts, "en").filter((r) => r.firstPass).length, 1);
  const queue = prioritize(facts, "de");
  assert.equal(queue[0].id, "example-3");
  assert.equal(queue.filter((r) => r.firstPass).length, 2);
  assert.doesNotMatch(
    JSON.stringify(queue),
    /Test answer|Long|correct|answerIds/,
  );
  assert.doesNotMatch(JSON.stringify(summary), /example|Test answer/);
});

test("a stale revision affects the entire shared group starting the next day", () => {
  const rows = sample(1);
  rows[0].draft.currency.nextReview = "2026-12-15";
  assert.equal(profile(rows, "2026-12-16")[0].filtered, true);
  rows[0].draft.currency = null;
  assert.equal(profile(rows, "2026-12-16")[0].filtered, false);
  rows[1].draft.text = "□";
  assert.equal(profile(rows, "2026-12-16")[0].filtered, true);
});

test("mismatched answer bindings, missing or duplicate languages fail closed", () => {
  const rows = sample(1);
  assert.throws(() => profile(rows.slice(1)), /Incomplete/);
  assert.throws(() => profile([...rows, rows[0]]), /duplicate/);
  rows[1].draft.international.answerIds.reverse();
  assert.throws(() => profile(rows), /Inconsistent/);
});
test("the review queue retains dated evidence and gives expired work priority", () => {
  const rows = sample(20);
  rows[0].draft.currency.validUntil = "2026-12-15";
  const queue = prioritize(
    profile([...sample(10), ...rows], "2026-12-16"),
    "en",
  );
  assert.equal(queue[0].id, "example-20");
  assert.deepEqual(queue[0].sourceDates, ["2026-12-15"]);
  assert.deepEqual(queue[0].flags, [
    "expired",
    "explanationEcho",
    "reviewMissing",
  ]);
  assert.equal(queue[1].firstPass, false);
});

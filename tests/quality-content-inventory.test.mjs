import assert from "node:assert/strict";
import test from "node:test";
import { inventory } from "../scripts/quality-content-inventory.mjs";
import { showLevels } from "../packages/shared/dist/quizshow.js";

test("the fifth eligible canonical fact changes training only, never approvals", () => {
  const facts = Array.from({ length: 5 }, () => ({ tier: "EASY" }));
  facts[0].filtered = true;
  assert.deepEqual(inventory(facts).ifReviewedAndPublished.training.all, []);
  facts[0].filtered = false;
  const result = inventory(facts);
  assert.deepEqual(result.ifReviewedAndPublished.training.easy, [5]);
  assert.deepEqual(result.ifReviewedAndPublished.training.hard, []);
  assert.equal(result.approved, 0);
  assert.equal(result.ifReviewedAndPublished.duel, false);
  assert.equal(result.localeSubsets, 63);
});
test("tier minima include optional quizshow swaps and independent pyramid requirements", () => {
  const facts = showLevels.map((tier) => ({ tier }));
  const initial = inventory(facts).ifReviewedAndPublished;
  assert.equal(initial.quizshow, true);
  assert.equal(initial.quizshowWithSwaps, false);
  assert.equal(initial.duel, true);
  assert.equal(initial.pyramid, false);
  const doubled = inventory([...facts, ...facts]).ifReviewedAndPublished;
  assert.equal(doubled.quizshowWithSwaps, true);
  assert.equal(doubled.pyramid, true);
});

test("Q3-041 a single long translation narrows sprint and only duels including that language", async () => {
  const { supportedLocales } =
    await import("../packages/shared/dist/locales.js");
  const { fitsTime } = await import("../scripts/quality-content-time.mjs");
  const make = (size) =>
    fitsTime({
      text: "🪐".repeat(size),
      solution: {
        options: [{ text: "a" }, { text: "b" }, { text: "c" }, { text: "d" }],
      },
    });
  const rows = Array.from({ length: 11 }, (_, i) => ({
    tier: "EASY",
    filtered: i === 10,
    versions: Object.fromEntries(
      supportedLocales.map((lang) => [
        lang,
        {
          timed: make(
            lang === "pt" && i === 0 ? 169 : lang === "en" && i < 6 ? 57 : 56,
          ),
        },
      ]),
    ),
  }));
  const { duel, timed, training } = inventory(rows).ifReviewedAndPublished;
  assert.equal(duel, false);
  assert.deepEqual(training.easy, [5, 10]);
  assert.equal(Object.keys(timed.duel).length, 63);
  assert.equal(Object.values(timed.duel).filter((r) => r.available).length, 31);
  assert.equal(timed.duel.en.eligible, 10);
  assert.equal(timed.duel.pt.eligible, 9);
  assert.deepEqual(timed.sprint.en.levels, []);
  assert.ok(timed.sprint.de.levels.includes("easy"));
});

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

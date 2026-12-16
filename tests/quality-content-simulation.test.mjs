import assert from "node:assert/strict";
import test from "node:test";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { simulate } from "../scripts/quality-content-simulation.mjs";

const pattern = {};
function makeFacts(n) {
  return Array.from({ length: n }, (_, i) => ({
    family: 0,
    id: "sample-" + i,
    tier: i % 2 ? "EASY" : "HARD",
    topic: "example",
    versions: Object.fromEntries(
      supportedLocales.map((language) => [
        language,
        { pattern, set: language === "de" ? pattern : {} },
      ]),
    ),
  }));
}

test("language rotation preserves family zero and distinguishes local option sets", () => {
  const [row] = simulate(makeFacts(100));
  assert.deepEqual(row, {
    games: 10,
    facts: 100,
    family: 99,
    pattern: 99,
    set: 99,
    localizedSet: 20,
  });
});
test("simulation stops at the last full game, excluding filtered groups", () => {
  const facts = makeFacts(30);
  facts[0].filtered = true;
  for (const f of facts) delete f.family;
  const [row] = simulate(facts);
  assert.equal(row.games, 2);
  assert.equal(row.facts, 20);
  assert.equal(row.family, 0);
});
test("distinct family slots precede a second member when enough groups exist", () => {
  const facts = makeFacts(19);
  for (const [i, f] of facts.entries()) {
    f.tier = "EASY";
    f.family = i % 10;
  }
  assert.equal(simulate(facts)[0].family, 0);
});

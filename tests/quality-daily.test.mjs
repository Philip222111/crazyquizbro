import test from "node:test";
import assert from "node:assert/strict";
import { dailyPuzzle } from "../apps/server/src/game/daily-puzzle.ts";

test("daily retains all three previous task types and the answer order", () => {
  for (const [d, kind, options, equation, correct] of [
    [14, "laps", [31, 36, 28, 33], "4 × 7 + 5 = 33", 3],
    [15, "collect", [10, 15, 13, 12], "4 × 3 = 12", 3],
    [16, "share", [9, 14, 11, 12], "55 ÷ 5 = 11", 2],
  ]) {
    const puzzle = dailyPuzzle(Date.UTC(2026, 11, d));
    assert.equal(puzzle.question.kind, kind);
    assert.deepEqual(puzzle.question.options, options);
    assert.deepEqual(puzzle.reveal, { equation, correct });
  }
});
test("730 UTC days keep questions separate from their four-choice explanations", () => {
  const solve = {
    calendar: (a, b) => 12 * a + b,
    queue: (a, b) => a + 1 + b,
    doubling: (a, b) => a - b,
    triangle: (a, b) => 180 - (a + b),
    collect: (a, b) => a * b,
    share: (a, b) => a / b,
    laps: (a, b) => a * b + 5,
  };
  const kinds = new Set();
  for (let i = 0; i < 730; i++) {
    const day = Date.UTC(2026, 11, 17 + i);
    const puzzle = dailyPuzzle(day);
    assert.deepEqual(dailyPuzzle(day + 86399999), puzzle);
    assert.deepEqual(Object.keys(puzzle.question).sort(), [
      "a",
      "b",
      "day",
      "kind",
      "options",
    ]);
    const { kind, a, b, options } = puzzle.question;
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.ok(options.every((v) => v > 0 && Number.isInteger(v)));
    const expected = solve[kind](a, b);
    assert.equal(options[puzzle.reveal.correct], expected);
    assert.ok(puzzle.reveal.equation.endsWith(" = " + expected));
    kinds.add(kind);
    if (i % 7 === 6) {
      assert.equal(kinds.size, 7);
      kinds.clear();
    }
  }
});

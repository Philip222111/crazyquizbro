import test from "node:test";
import assert from "node:assert/strict";
import {
  trainingConfig,
  trainingFormat,
  trainingSelection,
  alternativeSelection,
} from "../apps/web/src/app/trainingSelection.ts";
import { playMode, modeNames } from "../apps/web/src/app/playMode.ts";

const request = { topic: null, mastery: false, opponent: null };
const defaults = trainingSelection(null, request);
test("restored solo formats ignore old or invalid storage and respect explicit starts", () => {
  for (const value of [
    undefined,
    null,
    5,
    {},
    { format: "speed" },
    { format: "toString" },
  ])
    assert.equal(trainingFormat(value, request), "bots");
  for (const format of ["bots", "relaxed", "sprint"]) {
    assert.equal(trainingFormat({ format }, request), format);
    for (const override of [
      { topic: "world" },
      { mastery: true },
      { botsOnly: true },
      { quickFallback: true },
      { opponent: "ROOKIE" },
    ])
      assert.equal(
        trainingFormat({ format }, { ...request, ...override }),
        "bots",
      );
  }
});
test("live mode IDs, legacy URLs and disabled fallback", () => {
  for (const id of Object.keys(modeNames))
    assert.equal(playMode(new URLSearchParams({ modus: id }), false), id);
  for (const [search, expected] of [
    ["modus=solo&welt=a", "training"],
    ["modus=solo", "pyramid"],
    ["modus=toString", undefined],
  ]) {
    assert.equal(playMode(new URLSearchParams(search), false), expected);
  }
  assert.equal(playMode(new URLSearchParams(), true), "training");
});
test("training request overrides, invalid saved preferences and repeated configuration", () => {
  assert.deepEqual(
    trainingSelection(
      { count: 7, bots: 4, topic: 1, level: "HARD", opponent: "BAD" },
      request,
    ),
    defaults,
  );
  assert.deepEqual(
    trainingSelection({ count: 5, topic: "a" }, { ...request, mastery: true }),
    { ...defaults, level: "all" },
  );
  assert.deepEqual(
    trainingSelection(
      { count: 20, level: "hard" },
      { ...request, opponent: "EXPERT" },
    ),
    { ...defaults, count: 5, opponent: "EXPERT" },
  );
  const invalid = trainingSelection({}, { ...request, topic: "invalid" });
  assert.equal(trainingConfig(invalid, "bots", "en"), undefined);
  assert.deepEqual(
    trainingConfig(defaults, "bots", "en"),
    trainingConfig(defaults, "bots", "en"),
  );
  for (const [format, bots, expected, time] of [
    ["bots", 1, "BOT_DUEL", 15000],
    ["bots", 3, "BOT_ARENA", 15000],
    ["sprint", 0, "SOLO_STANDARD", 5000],
    ["relaxed", 0, "SOLO_RELAXED", 120000],
  ]) {
    const config = trainingConfig(
      { ...defaults, bots: bots || 1 },
      format,
      "en",
    );
    assert.equal(config.trainingMode, expected);
    assert.equal(config.answerMs, time);
    assert.equal(config.bots.length, bots);
    assert.equal(config.questionCount, format === "sprint" ? 5 : 10);
  }
  for (const [level, expected] of [
    ["easy", ["EASY"]],
    ["normal", ["EASY", "MEDIUM"]],
    ["hard", ["HARD", "EXPERT"]],
    ["all", ["EASY", "MEDIUM", "HARD", "EXPERT"]],
  ]) {
    assert.deepEqual(
      trainingConfig({ ...defaults, level }, "bots", "de").difficulties,
      expected,
    );
  }
});
test("alternatives always change the pool or choose a supported shorter round", () => {
  const empty = { ...defaults, count: 5, level: "all" };
  assert.equal(alternativeSelection(empty, 5, 4), undefined);
  assert.deepEqual(alternativeSelection({ ...empty, topic: "a" }, 5, 4), empty);
  assert.deepEqual(alternativeSelection({ ...defaults, count: 20 }, 20, 5), {
    ...defaults,
    count: 5,
  });
  assert.equal(alternativeSelection(defaults, 10, 10), undefined);
});
test("a depleted quick duel broadens only the question difficulty", () => {
  const selection = trainingSelection(
    { count: 20, bots: 3, topic: "old", opponent: "EXPERT" },
    { ...request, quickFallback: true },
  );
  assert.deepEqual(selection, {
    count: 5,
    bots: 1,
    topic: "",
    opponent: "ROOKIE",
    level: "all",
  });
  const config = trainingConfig(selection, "bots", "en");
  assert.equal(config.difficulties.length, 4);
  assert.equal(config.answerMs, 15000);
  assert.equal(config.trainingMode, "BOT_DUEL");
});

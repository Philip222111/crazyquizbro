import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  gameAnswerSchema,
  gameConfigSchema,
  gameCreateSchema,
  gameLimits,
} from "../packages/shared/dist/game.js";
import {
  moveMatch,
  moveRound,
  questionHandlers,
  roundIsOpen,
  shuffle,
  withinCurrency,
} from "../apps/server/dist/game/domain.js";
import { readConfig } from "../apps/server/dist/config.js";

test("reference configuration is strict, bounded and defaults to a ten-round match", () => {
  const config = gameConfigSchema.parse({});
  assert.equal(config.questionCount, 10);
  assert.equal(config.answerMs, 15000);
  assert.equal(config.preparationMs, 3000);
  assert.equal(config.revealMs, 4000);
  const category = randomUUID();
  for (const input of [
    { mode: "RANKED" },
    { format: "FREE_TEXT" },
    { questionCount: gameLimits.questions + 1 },
    { answerMs: 20 },
    { preparationMs: Infinity },
    { rootIds: [category, category] },
    { difficulties: ["EXTREME"] },
    { ruleVersion: "invented" },
    { categoryIds: ["bad"] },
  ])
    assert.equal(gameConfigSchema.safeParse(input).success, false);
  assert.equal(
    gameCreateSchema.safeParse({
      requestId: randomUUID(),
      config,
      invitees: Array.from({ length: gameLimits.participants }, () =>
        randomUUID(),
      ),
    }).success,
    false,
  );
});

test("match and round transition tables protect terminal states", () => {
  const steps = [
    "WAITING_FOR_PLAYERS",
    "READY",
    "STARTING",
    "IN_PROGRESS",
    "FINISHING",
    "COMPLETED",
  ];
  for (let i = 1; i < steps.length; i++)
    assert.equal(moveMatch(steps[i - 1], steps[i]), steps[i]);
  for (const terminal of ["COMPLETED", "CANCELLED", "FAILED"])
    assert.throws(() => moveMatch(terminal, "STARTING"), {
      code: "GAME_STATE_CONFLICT",
    });
  assert.throws(() => moveMatch("WAITING_FOR_PLAYERS", "STARTING"), {
    code: "GAME_STATE_CONFLICT",
  });
  for (const [from, to] of [
    ["PENDING", "PREPARING"],
    ["PREPARING", "QUESTION_ACTIVE"],
    ["QUESTION_ACTIVE", "RESOLVED"],
    ["RESOLVED", "COMPLETED"],
    ["RESOLVED", "CANCELLED"],
  ])
    assert.equal(moveRound(from, to), to);
  assert.throws(() => moveRound("PREPARING", "RESOLVED"), {
    code: "GAME_STATE_CONFLICT",
  });
  assert.throws(() => moveRound("COMPLETED", "COMPLETED"), {
    code: "GAME_STATE_CONFLICT",
  });
});

test("answer window is left-inclusive and right-exclusive to the millisecond", () => {
  const open = new Date(1000);
  const deadline = new Date(2000);
  for (const [value, expected] of [
    [999, false],
    [1000, true],
    [1999, true],
    [2000, false],
    [2001, false],
  ])
    assert.equal(roundIsOpen(open, deadline, new Date(value)), expected);
  assert.equal(roundIsOpen(null, deadline, open), false);
});

test("single choice validates and resolves stable option IDs while projecting only public data", () => {
  const rules = questionHandlers.MULTIPLE_CHOICE;
  const correct = randomUUID();
  const incorrect = randomUUID();
  const raw = {
    id: randomUUID(),
    type: "MULTIPLE_CHOICE",
    categoryId: randomUUID(),
    difficulty: "EASY",
    text: "Testfrage",
    explanation: "Geheime Testerklärung",
    options: [
      { id: incorrect, text: "Option A", isCorrect: false },
      { id: correct, text: "Option B", isCorrect: true },
    ],
  };
  const snapshot = rules.parse.parse(raw);
  assert.equal(rules.resolve(snapshot, { optionId: correct }), "CORRECT");
  assert.equal(rules.resolve(snapshot, { optionId: incorrect }), "INCORRECT");
  assert.equal(rules.valid(snapshot, randomUUID()), false);
  assert.doesNotMatch(
    JSON.stringify(rules.project(snapshot)),
    /isCorrect|explanation|Geheime/,
  );
  assert.equal(
    rules.parse.safeParse({
      ...raw,
      options: raw.options.map((option) => ({ ...option, isCorrect: true })),
    }).success,
    false,
  );
  assert.equal(
    gameAnswerSchema.safeParse({ requestId: randomUUID() }).success,
    false,
  );
  assert.equal(
    gameAnswerSchema.safeParse({
      requestId: randomUUID(),
      optionId: "x".repeat(4096),
    }).success,
    false,
  );
  assert.equal(
    gameAnswerSchema.safeParse({
      requestId: randomUUID(),
      optionId: correct,
      responseTimeMs: 1,
    }).success,
    false,
  );
});

test("deterministic shuffle preserves options and currency expires at the end of its UTC date", () => {
  const input = ["a", "b", "c"];
  assert.deepEqual(
    shuffle(input, () => 0),
    ["b", "c", "a"],
  );
  assert.deepEqual(input, ["a", "b", "c"]);
  assert.throws(() => shuffle(input, (max) => max));
  const snapshot = {
    currency: { validUntil: "2026-12-31", nextReview: "2026-12-09" },
  };
  assert.equal(withinCurrency(snapshot, "2026-12-09"), true);
  assert.equal(withinCurrency(snapshot, "2026-12-10"), false);
});

test("internal engine requires an explicit non-production feature flag", () => {
  assert.equal(readConfig({ NODE_ENV: "test" }).gameEngine, false);
  assert.equal(
    readConfig({ NODE_ENV: "test", GAME_ENGINE_ENABLED: "true" }).gameEngine,
    true,
  );
  assert.equal(
    readConfig({
      NODE_ENV: "production",
      GAME_ENGINE_ENABLED: "true",
      DATABASE_URL: "postgresql://user:password@localhost/db",
      CORS_ORIGINS: "https://mindclash.example",
    }).gameEngine,
    false,
  );
});

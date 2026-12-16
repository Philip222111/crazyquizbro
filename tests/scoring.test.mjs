import assert from "node:assert/strict";
import { test } from "node:test";
import {
  calculateRoundScore,
  rankScores,
  summarizeScore,
} from "../apps/server/dist/game/scoring/calculation.js";
import {
  currentScoringVersion,
  scoringRules,
} from "../apps/server/dist/game/scoring/rules.js";

const id = "00000000-0000-4000-8000-000000000001";
const params = {
  roundId: id,
  roundNumber: 1,
  questionVersion: 1,
  difficulty: "EASY",
  outcome: "CORRECT",
  responseTimeMs: 5000,
  answerTimeLimitMs: 15000,
  comboBefore: 0,
};
const score = (overrides = {}, version = "STANDARD_V1") =>
  calculateRoundScore(version, { ...params, ...overrides });

function series(outcomes, version = "STANDARD_V1", overrides = {}) {
  let comboBefore = 0;
  return outcomes.map((outcome, index) => {
    const round = score(
      {
        ...overrides,
        outcome,
        comboBefore,
        roundNumber: index + 1,
        responseTimeMs:
          outcome === "TIMEOUT" ? null : (overrides.responseTimeMs ?? 5000),
      },
      version,
    );
    comboBefore = round.comboAfter;
    return round;
  });
}

test("all four pinned difficulty values and explicit zero outcomes", () => {
  for (const [difficulty, base] of [
    ["EASY", 100],
    ["MEDIUM", 150],
    ["HARD", 225],
    ["EXPERT", 300],
  ])
    assert.equal(score({ difficulty }).base, base);
  for (const [outcome, responseTimeMs] of [
    ["INCORRECT", 0],
    ["TIMEOUT", null],
  ]) {
    const round = score({
      outcome,
      responseTimeMs,
      comboBefore: 3,
      roundNumber: 4,
    });
    assert.deepEqual(
      [
        round.base,
        round.speedBonus,
        round.comboBonus,
        round.total,
        round.comboAfter,
      ],
      [0, 0, 0, 0, 0],
    );
  }
});

test("versions are selected centrally and invalid scoring inputs fail closed", () => {
  assert.equal(currentScoringVersion("STANDARD"), "STANDARD_V1");
  assert.equal(currentScoringVersion("PURE_ACCURACY"), "PURE_ACCURACY_V1");
  assert.throws(() => currentScoringVersion("SPEEDRUN"), RangeError);
  assert.throws(() => scoringRules("__proto__"), RangeError);
  assert.throws(() => score({}, "STANDARD_V0"), RangeError);
  for (const invalid of [
    { difficulty: "IMPOSSIBLE" },
    { outcome: "PENDING" },
    { answerTimeLimitMs: 0 },
    { responseTimeMs: NaN },
    { responseTimeMs: Infinity },
    { responseTimeMs: -1 },
    { responseTimeMs: 15000 },
    { responseTimeMs: 15001 },
    { responseTimeMs: null },
    { outcome: "TIMEOUT", responseTimeMs: 0 },
    { comboBefore: -1 },
    { comboBefore: 99 },
  ])
    assert.throws(() => score(invalid), RangeError);
});

test("speed rounds down at quarter intervals and uses the exclusive deadline", () => {
  for (const [responseTimeMs, expected] of [
    [0, 35],
    [1, 34],
    [3750, 26],
    [7500, 17],
    [11250, 8],
    [14999, 0],
  ])
    assert.equal(score({ responseTimeMs }).speedBonus, expected);
  assert.equal(
    score({
      roundNumber: 5,
      comboBefore: 4,
      difficulty: "HARD",
    }).total,
    322,
  );
  assert.deepEqual(
    score({ roundNumber: 5, comboBefore: 4, difficulty: "HARD" }),
    score({ roundNumber: 5, comboBefore: 4, difficulty: "HARD" }),
  );
});

test("combo milestones, reset, retention and additive cap", () => {
  const long = series(Array(30).fill("CORRECT"), "STANDARD_V1", {
    difficulty: "EXPERT",
    responseTimeMs: 0,
  });
  assert.deepEqual(
    long.slice(0, 11).map((round) => round.comboMultiplierBps),
    [
      10000, 10500, 11000, 11500, 12000, 12500, 13000, 13500, 14000, 14500,
      14500,
    ],
  );
  assert.deepEqual(
    long.flatMap(({ milestone }) => (milestone ? [milestone] : [])),
    [
      "DOUBLE_STRIKE",
      "TRIPLE_STRIKE",
      "KNOWLEDGE_RUSH",
      "BRAINSTORM",
      "MINDCLASH_OVERDRIVE",
    ],
  );
  assert.equal(long[29].total, 540);
  assert.ok(
    long.every(
      (round) =>
        round.total === round.base + round.speedBonus + round.comboBonus,
    ),
  );
  const reset = series([
    "CORRECT",
    "CORRECT",
    "INCORRECT",
    "CORRECT",
    "TIMEOUT",
    "CORRECT",
  ]);
  assert.deepEqual(
    reset.map((round) => round.comboAfter),
    [1, 2, 0, 1, 0, 1],
  );
  assert.equal(summarizeScore("STANDARD_V1", reset, 6, true).longestCombo, 2);
  assert.equal(summarizeScore("STANDARD_V1", reset, 6, true).total, 497);
});

test("perfect bonus only on base points at regular completion and never on Pure Accuracy", () => {
  const rounds = series(Array(5).fill("CORRECT"), "STANDARD_V1", {
    difficulty: "HARD",
  });
  const summary = summarizeScore("STANDARD_V1", rounds, 5, true);
  assert.equal(summary.base, 1125);
  assert.equal(summary.perfectBonus, 112);
  assert.equal(summary.total, 1608);
  assert.equal(summary.averageCorrectTimeMs, 5000);
  assert.equal(summary.fastestCorrectTimeMs, 5000);
  assert.equal(summarizeScore("STANDARD_V1", rounds, 5, false).perfectBonus, 0);
  assert.equal(
    summarizeScore("STANDARD_V1", rounds.slice(0, 4), 4, true).perfectBonus,
    0,
  );
  for (const outcome of ["INCORRECT", "TIMEOUT"]) {
    const imperfect = series([...Array(4).fill("CORRECT"), outcome]);
    assert.equal(
      summarizeScore("STANDARD_V1", imperfect, 5, true).perfectBonus,
      0,
    );
  }
  const pure = series(Array(5).fill("CORRECT"), "PURE_ACCURACY_V1");
  assert.ok(
    pure.every(
      (round) =>
        round.total === 100 &&
        round.comboMultiplierBps === 10000 &&
        !round.milestone,
    ),
  );
  assert.equal(
    summarizeScore("PURE_ACCURACY_V1", pure, 5, true).perfectBonus,
    0,
  );
});

test("accuracy includes timeouts and duration statistics exclude misses", () => {
  const rounds = series(["CORRECT", "INCORRECT", "TIMEOUT"]);
  const summary = summarizeScore("STANDARD_V1", rounds, 3, true);
  assert.equal(summary.accuracy, 1 / 3);
  assert.equal(summary.averageCorrectTimeMs, 5000);
  assert.equal(summary.correctTimeSumMs, 5000);
  const empty = summarizeScore("STANDARD_V1", [], 3, false);
  assert.deepEqual(
    [empty.accuracy, empty.averageCorrectTimeMs, empty.fastestCorrectTimeMs],
    [null, null, null],
  );
});

test("ranking uses points, correct answers, fewer timeouts, then authoritative correct time", () => {
  const entry = (participantId, overrides = {}) => ({
    participantId,
    total: 200,
    correct: 2,
    timeout: 1,
    correctTimeSumMs: 1000,
    ...overrides,
  });
  const list = [
    entry("a", { total: 199, correct: 3 }),
    entry("b", { correct: 1 }),
    entry("c", { timeout: 2 }),
    entry("d", { correctTimeSumMs: 1001 }),
    entry("z"),
    entry("e"),
  ];
  const results = rankScores(list, true);
  assert.deepEqual(
    results.map(({ participantId, placement }) => [participantId, placement]),
    [
      ["e", 1],
      ["z", 1],
      ["d", 3],
      ["c", 4],
      ["b", 5],
      ["a", 6],
    ],
  );
  assert.equal(results[0].outcome, "DRAW");
  assert.equal(rankScores([entry("z")], true)[0].outcome, "SOLO");
  assert.equal(
    rankScores([entry("e"), entry("z", { total: 201 })], true)[0].outcome,
    "WON",
  );
  assert.deepEqual(rankScores(list, false), []);
  assert.deepEqual(rankScores(list, true), results);
});

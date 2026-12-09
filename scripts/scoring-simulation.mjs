import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import {
  calculateRoundScore,
  rankScores,
  summarizeScore,
} from "../apps/server/dist/game/scoring/calculation.js";

const id = "00000000-0000-4000-8000-000000000001";
const difficulties = ["EASY", "MEDIUM", "HARD", "EXPERT"];
const simulations = 500;
const profiles = [
  { name: "Knowledge Expert", chance: 0.93, time: 11000 },
  { name: "Speed Player", chance: 0.6, time: 2000 },
  { name: "Balanced Player", chance: 0.82, time: 6500 },
  { name: "Random Guesser", chance: 0.25, time: 400 },
  { name: "Streak Specialist", chance: 1, time: 8000, failures: [5, 10] },
  { name: "Perfectionist", chance: 1, time: 7000, variable: true },
];

function random(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const inputs = Array.from({ length: simulations }, (_, index) => {
  const draw = random(index + 7021);
  const board = Array.from(
    { length: 10 },
    () => difficulties[Math.floor(draw() * 4)],
  );
  return profiles.map((profile) =>
    board.map((difficulty, round) => ({
      difficulty,
      roundNumber: round + 1,
      roundId: id,
      questionVersion: 1,
      answerTimeLimitMs: 15000,
      responseTimeMs: profile.variable
        ? 2000 + Math.floor(draw() * 11000)
        : profile.time,
      outcome:
        draw() < profile.chance && !profile.failures?.includes(round + 1)
          ? "CORRECT"
          : "INCORRECT",
    })),
  );
});

function summarize(version, answers) {
  let comboBefore = 0;
  const rounds = answers.map((answer) => {
    const result = calculateRoundScore(version, { ...answer, comboBefore });
    comboBefore = result.comboAfter;
    return result;
  });
  return summarizeScore(version, rounds, answers.length, true);
}

const results = {};
for (const version of ["STANDARD_V1", "PURE_ACCURACY_V1"]) {
  const totals = profiles.map(() => ({
    total: 0,
    wins: 0,
    correct: 0,
    speed: 0,
    combo: 0,
    perfect: 0,
  }));
  for (const match of inputs) {
    const summaries = match.map((answers) => summarize(version, answers));
    const ranked = rankScores(
      summaries.map((summary, index) => ({
        ...summary,
        participantId: String(index),
      })),
      true,
    );
    for (const [index, summary] of summaries.entries()) {
      const total = totals[index];
      total.total += summary.total;
      total.correct += summary.correct;
      total.speed += summary.speedBonus;
      total.combo += summary.comboBonus;
      total.perfect += summary.perfectBonus;
      total.wins += Number(
        ranked.some(
          (row) => row.participantId === String(index) && row.outcome === "WON",
        ),
      );
    }
  }
  assert.ok(totals[3].total < totals[0].total);
  assert.ok(totals[1].total < totals[0].total);
  results[version] = totals.map(({ wins, ...total }, index) => ({
    name: profiles[index].name,
    ...Object.fromEntries(
      Object.entries(total).map(([metric, sum]) => [
        metric,
        Math.round((sum * 100) / simulations) / 100,
      ]),
    ),
    wins,
  }));
}
console.log(JSON.stringify({ simulations, profiles: results }, null, 2));

const count = 200_000;
const sample = { ...inputs[0][5][4], comboBefore: 4 };
for (let i = 0; i < 1000; i++) calculateRoundScore("STANDARD_V1", sample);
const started = performance.now();
let checksum = 0;
for (let i = 0; i < count; i++)
  checksum += calculateRoundScore("STANDARD_V1", sample).total;
console.log(
  JSON.stringify({
    samples: count,
    calculationMs: performance.now() - started,
    checksum,
  }),
);

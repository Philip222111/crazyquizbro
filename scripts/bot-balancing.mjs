import { performance } from "node:perf_hooks";
import { botDifficulties } from "../packages/shared/dist/training.js";
import { profileCatalog } from "../packages/shared/dist/index.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import { assignBots, botCatalog } from "../apps/server/dist/game/bots/rules.js";
import { planBot } from "../apps/server/dist/game/bots/planner.js";
import {
  calculateRoundScore,
  summarizeScore,
} from "../apps/server/dist/game/scoring/calculation.js";

const options = [
  { id: "correct", isCorrect: true },
  ...["b", "c", "d"].map((id) => ({ id, isCorrect: false })),
];
const topics = profileCatalog.map(([slug]) => slug);
const rows = [];
const started = performance.now();
for (const [index, difficulty] of botDifficulties.entries()) {
  const groups = new Map();
  const personalities = new Map();
  const behaviors = new Map();
  const times = [];
  let correct = 0,
    timeouts = 0,
    standard = 0,
    pure = 0,
    combos = 0,
    perfect = 0;
  for (let match = 0; match < 1000; match++) {
    const profile = botCatalog[match % botCatalog.length];
    const [bot] = assignBots(
      [{ personality: profile.id, difficulty }],
      () => 0,
    );
    bot.seed =
      (index + 1).toString(16).padStart(4, "0") +
      match.toString(16).padStart(44, "0");
    let current = 0;
    const standardRounds = [],
      pureRounds = [];
    for (let round = 1; round <= 10; round++) {
      const question = {
        key: String(round),
        root: topics[(match * 3 + round) % topics.length],
        difficulty: questionDifficulties[(match + round) % 4],
        answerMs: 15000,
        options,
      };
      const plan = planBot(bot, question);
      const outcome = !plan
        ? "TIMEOUT"
        : plan.optionId === "correct"
          ? "CORRECT"
          : "INCORRECT";
      if (plan) times.push(plan.delay);
      else timeouts++;
      if (outcome === "CORRECT") correct++;
      const behavior = behaviors.get(bot.behavior) ?? {
        attempts: 0,
        correct: 0,
        delays: [],
      };
      behavior.attempts++;
      behavior.correct += Number(outcome === "CORRECT");
      if (plan) behavior.delays.push(plan.delay);
      behaviors.set(bot.behavior, behavior);
      for (const [map, key] of [
        [groups, "Welt " + question.root],
        [groups, "Stufe " + question.difficulty],
        [personalities, profile.id],
      ]) {
        const result = map.get(key) ?? { correct: 0, total: 0 };
        result.correct += Number(outcome === "CORRECT");
        result.total++;
        map.set(key, result);
      }
      const input = {
        roundId: String(round),
        roundNumber: round,
        questionVersion: 1,
        difficulty: question.difficulty,
        outcome,
        responseTimeMs: plan?.delay ?? null,
        answerTimeLimitMs: 15000,
        comboBefore: current,
      };
      const line = calculateRoundScore("STANDARD_V1", input);
      current = line.comboAfter;
      standardRounds.push(line);
      pureRounds.push(calculateRoundScore("PURE_ACCURACY_V1", input));
    }
    const result = summarizeScore("STANDARD_V1", standardRounds, 10, true);
    standard += result.total;
    pure += summarizeScore("PURE_ACCURACY_V1", pureRounds, 10, true).total;
    combos += Number(result.longestCombo >= 3);
    perfect += Number(result.perfect);
  }
  const sorted = times.sort((a, b) => a - b);
  const row = {
    difficulty,
    attempts: 10000,
    accuracy: correct / 10000,
    timeout: timeouts / 10000,
    p10Ms: sorted[Math.floor(sorted.length * 0.1)],
    medianMs: sorted[Math.floor(sorted.length * 0.5)],
    p90Ms: sorted[Math.floor(sorted.length * 0.9)],
    averageStandard: standard / 1000,
    averagePure: pure / 1000,
    comboAtLeast3: combos / 1000,
    perfect: perfect / 1000,
    breakdown: Object.fromEntries(groups),
    personalities: Object.fromEntries(personalities),
    behaviors: Object.fromEntries(
      Array.from(behaviors, ([style, { attempts, correct, delays }]) => [
        style,
        {
          attempts,
          accuracy: correct / attempts,
          medianMs: delays.sort((a, b) => a - b)[Math.floor(delays.length / 2)],
        },
      ]),
    ),
  };
  rows.push(row);
  console.log(JSON.stringify(row));
}
if (!rows.every((row, i) => !i || row.accuracy > rows[i - 1].accuracy))
  throw new Error("Difficulty accuracy does not increase");
if (
  !rows.every(
    ({ behaviors: b }) =>
      b.SPEED_FOCUSED.medianMs < b.BALANCED.medianMs &&
      b.BALANCED.medianMs < b.METHODICAL.medianMs &&
      b.SPECIALIST.medianMs > 0,
  )
)
  throw new Error("Unexpected bot reaction times");
console.log(
  JSON.stringify({
    simulations: 50000,
    elapsedMs: Math.round(performance.now() - started),
  }),
);
const [atlas] = assignBots(
  [{ personality: "ATLAS", difficulty: "COMPETITIVE" }],
  () => 0,
);
atlas.seed = "b".repeat(48);
const standalone = { options, answerMs: 15000, difficulty: "MEDIUM" };
const compare = ["geografie", "gaming"].map((root) => ({
  root,
  correct: Array.from(
    { length: 2000 },
    (_, i) =>
      planBot(atlas, { ...standalone, root, key: String(i) })?.optionId ===
      "correct",
  ).filter(Boolean).length,
}));
const measure = performance.now();
for (let i = 0; i < 50000; i++)
  planBot(atlas, { ...standalone, root: "geografie", key: String(i) });
console.log(
  JSON.stringify({
    atlasControlledAttemptsPerWorld: 2000,
    compare,
    decisions: 50000,
    plannerOnlyMs: Math.round(performance.now() - measure),
  }),
);

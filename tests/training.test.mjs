import assert from "node:assert/strict";
import { test } from "node:test";
import {
  botDifficulties,
  quickTraining,
  trainingConfigSchema,
} from "../packages/shared/dist/training.js";
import { assignBots, botCatalog } from "../apps/server/dist/game/bots/rules.js";
import { planBot } from "../apps/server/dist/game/bots/planner.js";

const question = {
  key: "question-1",
  root: "geografie",
  difficulty: "MEDIUM",
  answerMs: 15000,
  options: [
    { id: "a", isCorrect: true },
    { id: "b", isCorrect: false },
    { id: "c", isCorrect: false },
    { id: "d", isCorrect: false },
  ],
};
test("training registry validates strategies, mode, time, topics, and opponents", () => {
  assert.equal(botCatalog.length, 12);
  assert.equal(botDifficulties.length, 5);
  assert.equal(quickTraining.questionCount, 10);
  for (const changes of [
    { bots: [{ personality: "BYTE", difficulty: "CASUAL" }] },
    { trainingMode: "BOT_ARENA" },
    { trainingMode: "CATEGORY_TRAINING" },
    { trainingMode: "SOLO_RELAXED" },
    { answerMs: 120001 },
    { questionCount: 31 },
    { scoringVersion: "INVENTED" },
    {
      trainingMode: "BOT_DUEL",
      bots: [{ personality: "BYTE", difficulty: "CASUAL", accuracy: 1 }],
    },
    {
      trainingMode: "BOT_ARENA",
      bots: [
        { personality: "BYTE", difficulty: "CASUAL" },
        { personality: "BYTE", difficulty: "EXPERT" },
      ],
    },
  ])
    assert.equal(
      trainingConfigSchema.safeParse({ ...quickTraining, ...changes }).success,
      false,
    );
  assert.ok(
    trainingConfigSchema.parse({
      ...quickTraining,
      trainingMode: "SOLO_RELAXED",
      answerMs: 120000,
      revealMs: 10000,
      scoringStrategy: "PURE_ACCURACY",
    }),
  );
});
test("random opponents are unique, seed is private, and a pinned bot repeats the same choice", () => {
  const bots = assignBots(
    [
      { personality: null, difficulty: "ROOKIE" },
      { personality: "ATLAS", difficulty: "EXPERT" },
      { personality: null, difficulty: "CASUAL" },
    ],
    () => 0,
  );
  assert.equal(new Set(bots.map((bot) => bot.id)).size, 3);
  assert.equal(bots[1].id, "ATLAS");
  assert.equal(bots[1].version, "bot/1");
  assert.ok(!JSON.stringify(botCatalog).includes("seed"));
  const plan = planBot(bots[1], question);
  assert.deepEqual(planBot(bots[1], question), plan);
});
test("bot decisions produce valid options, bounded timings, and measurable difficulty differences", () => {
  const totals = botDifficulties.map((difficulty) => {
    const [bot] = assignBots([{ personality: "ATLAS", difficulty }], () => 0);
    bot.seed = "a".repeat(48);
    let correct = 0,
      timeouts = 0;
    for (let i = 0; i < 2000; i++) {
      const plan = planBot(bot, {
        ...question,
        key: String(i),
        answerMs: 5000,
      });
      if (!plan) {
        timeouts++;
        continue;
      }
      assert.ok(plan.delay >= 550 && plan.delay < 5000);
      assert.ok(question.options.some((option) => option.id === plan.optionId));
      if (plan.optionId === "a") correct++;
    }
    assert.ok(timeouts > 0);
    assert.ok(correct < 2000);
    return correct;
  });
  assert.ok(
    totals.every((value, index) => !index || value > totals[index - 1]),
    JSON.stringify(totals),
  );
});

test("direct solo sessions reject altered timers, bot shortcuts and scoring", () => {
  const sprint = {autoStart:true, trainingMode:"SOLO_STANDARD", questionCount:5, answerMs:5000};
  assert.ok(trainingConfigSchema.safeParse(sprint).success);
  for (const patch of [{questionCount:10}, {answerMs:10000}, {scoringStrategy:"PURE_ACCURACY"},
    {trainingMode:"BOT_DUEL",bots:[{personality:null,difficulty:"CASUAL"}]},
    {trainingMode:"SOLO_RELAXED",answerMs:120000,revealMs:8000}])
    assert.equal(trainingConfigSchema.safeParse({...sprint,...patch}).success,false);
});

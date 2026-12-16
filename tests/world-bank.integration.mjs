import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
import { worlds } from "../scripts/question-content.mjs";
import { actorFor, getPinned } from "./game-engine-fixture.mjs";
import { worldBankTestFixture } from "./world-bank-fixture.mjs";

const root = process.env.WORLD_BANK_TEST_ROOT;
const language = process.env.WORLD_BANK_TEST_LOCALE ?? "en";

test(
  `World files supply a real bot-training start in every world (${language})`,
  { skip: !root, timeout: 240_000 },
  async (t) => {
    const {
      env,
      db,
      player,
      categories,
      localizedQuestions,
      publishTestQuestion,
    } = await worldBankTestFixture(t, root, language);
    const actor = await actorFor(db, player.id);
    const engine = new GameEngine(
      env.database,
      async () => new Date(),
      randomUUID,
      () => 0,
      ["TRAINING"],
    );
    const candidates = localizedQuestions(language);

    for (const [world] of worlds) {
      const keys = new Set();
      for (const candidate of candidates
        .filter(({ identity }) => identity.world === world)
        .slice(0, 5))
        keys.add(await publishTestQuestion(candidate));
      assert.equal(keys.size, 5, world);
      const config = trainingConfigSchema.parse({
        rootIds: [categories.get(world)],
        language,
        difficulties: questionDifficulties,
        trainingMode: "BOT_DUEL",
        questionCount: 5,
        autoStart: true,
        bots: [{ difficulty: "CASUAL", personality: null }],
      });
      assert.equal(
        (await engine.trainingAvailability(actor, config)).available,
        5,
        world,
      );
      const { matchId } = await engine.createTraining(actor, {
        config,
        requestId: randomUUID(),
      });
      assert.deepEqual(
        new Set(
          (await getPinned(db, matchId)).map(({ questionId }) => questionId),
        ),
        keys,
      );
      await engine.change(actor, matchId, "cancel", randomUUID());
    }
  },
);

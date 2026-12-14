import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { trainingTopics } from "../apps/server/dist/game/training-topics.js";
import { trainingInventory } from "../apps/server/dist/game/questions.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
import { worlds } from "../scripts/question-content.mjs";
import { readCatalog } from "../scripts/content-importers/opentdb/catalog.mjs";
import { installCatalog } from "../scripts/content-importers/opentdb/install.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import { actorFor, getPinned } from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

const directory = process.env.OPENTDB_TEST_ROOT;
test("Verified English catalog starts all 24 training worlds", {
  skip: !directory, timeout: 180000,
}, async (t) => {
  const env = await authEnvironment(t);
  const { db } = env.database;
  const { player } = await editorialFixture(env);
  const actor = await actorFor(db, player.id);
  const engine = new GameEngine(env.database, async () => new Date(), randomUUID, () => 0, ["TRAINING"]);
  const { manifest, rows } = await readCatalog(directory);
  const keys = new Set(Object.values(trainingTopics).flat());
  assert.equal(rows.filter((row) => keys.has(row.key)).length, keys.size);
  // Include every cross-listed release and a sample from each original topic.
  for (const { id } of manifest.categories)
    for (const row of rows.filter((item) => item.category === id).slice(0, 5)) keys.add(row.key);
  const roots = [];
  for (const slug of worlds.keys())
    roots.push(await db.category.create({ data: {
      slug, name: "Fixture " + slug, description: "Test", iconRef: "cpu", themeColor: "#7382af",
    } }));
  assert.equal(roots.length, 24);
  await installCatalog(db, { manifest, rows: rows.filter((row) => keys.has(row.key)) }, { apply: true });
  const inventory = await trainingInventory(db, new Date());
  for (const { id, slug } of roots) {
    const config = trainingConfigSchema.parse({
      rootIds: [id], language: "en", difficulties: questionDifficulties,
      trainingMode: "BOT_DUEL", questionCount: 5, autoStart: true,
      bots: [{ difficulty: "CASUAL", personality: null }],
    });
    const { available } = await engine.trainingAvailability(actor, config);
    assert.equal(available, inventory.get(id)?.en, slug);
    assert.ok(available >= 5, slug);
    const { matchId } = await engine.createTraining(actor, { config, requestId: randomUUID() });
    assert.equal(new Set((await getPinned(db, matchId)).map((q) => q.questionId)).size, 5, slug);
    await engine.change(actor, matchId, "cancel", randomUUID());
  }
});

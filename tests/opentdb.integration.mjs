import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { coreQuestionLanguages, playableQuestions, quizshowQuestions } from "../apps/server/dist/game/questions.js";
import { defaultShowSettings } from "../packages/shared/dist/quizshow.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
import { digest } from "../scripts/content-importers/opentdb/catalog.mjs";
import { trainingTopics } from "../apps/server/dist/game/training-topics.js";
import { trainingInventory } from "../apps/server/dist/game/questions.js";
import { installCatalog } from "../scripts/content-importers/opentdb/install.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import { actorFor, getPinned } from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

test("OpenTDB imports audited English rounds, preserves literal options and can be run again", { timeout: 90000 }, async (t) => {
  const origin = "http://localhost:5173";
  const env = await authEnvironment(t, origin);
  const { db } = env.database;
  const { player } = await editorialFixture(env, origin);
  const world = await db.category.create({ data: {
    name: "Technology fixture", slug: "technologie",
    description: "Test", iconRef: "cpu", themeColor: "#7382af",
  } });
  const rows = Array.from({ length: 5 }, (_, n) => ({
    key: trainingTopics.handwerk[n],
    category: 18, difficulty: "EASY",
    type: n === 0 ? "boolean" : "multiple", question: "Fixture question " + n + "?",
    correct: n === 0 ? "True" : "<section>",
    distractors: n === 0 ? ["False"] : ["<main>", "<span>", "<article>"],
  }));
  const input = {
    rows,
    manifest: {
      retrievedOn: "2026-12-14",
      worlds: { technologie: { count: 5 } },
      categories: [{ id: 18, name: "Science: Computers", title: "Computers", slug: "opentdb-18", world: "technologie" }],
    },
  };
  const check = await installCatalog(db, input, { apply: false });
  assert.equal(check.playable, 5);
  assert.equal(await db.category.count({ where: { slug: "opentdb-18" } }), 0);
  const first = await installCatalog(db, input, { apply: true });
  assert.equal(first.inserted, 5);
  const second = await installCatalog(db, input, { apply: true });
  assert.equal(second.existing, 5);
  assert.equal(second.inserted, 0);
  const releases = await db.question.findMany({
    where: { contentKey: { startsWith: "en.opentdb." } },
    include: { options: true },
  });
  assert.equal(await db.adminAuditEvent.count({ where: { action: "local-opentdb-release" } }), 5);
  assert.equal((await playableQuestions(db, releases.map(({ id }) => id), new Date())).size, 5);
  assert.ok(releases.some(({ options }) => options.length === 2 && options.some(({ text }) => text === "True")));
  assert.ok(releases.some(({ options }) => options.some(({ text }) => text === "<section>")));
  const row = releases[0];
  const unrelated = await db.question.create({
    data: {
      categoryId: row.categoryId, text: "Never approved",
      type: "MULTIPLE_CHOICE", difficulty: "EASY", language: "en", explanation: "Test only",
      editorial: row.editorial, origin: "IMPORTED",
      contentKey: "en.opentdb." + digest("missing evidence"), contentDigest: digest("payload"),
      contentRevision: 1, contentQuestionVersion: 1,
    },
  });
  await assert.rejects(db.question.update({
    where: { id: unrelated.id },
    data: { status: "PUBLISHED", publishedVersion: 1 },
  }), /Publication requires/);

  const actor = await actorFor(db, player.id);
  const engine = new GameEngine(env.database, async () => new Date(), randomUUID, () => 0, ["TRAINING"]);
  const config = trainingConfigSchema.parse({
    rootIds: [world.id], language: "en", difficulties: ["EASY"],
    trainingMode: "BOT_DUEL", questionCount: 5, autoStart: true,
    bots: [{ difficulty: "CASUAL", personality: null }],
  });
  const linked = await db.category.create({ data: {
    name: "Crafts fixture", slug: "handwerk", description: "Test", iconRef: "cpu", themeColor: "#7382af",
  } });
  const inventory = await trainingInventory(db, new Date());
  assert.deepEqual(inventory.get(linked.id), { en: 5 });
  assert.deepEqual(inventory.get(world.id), { en: 5 });
  assert.equal((await engine.trainingAvailability(actor, { ...config, rootIds: [] })).available, 5);
  const linkedGame = await engine.createTraining(actor, {
    config: { ...config, rootIds: [linked.id] }, requestId: randomUUID(),
  });
  assert.deepEqual(new Set((await getPinned(db, linkedGame.matchId)).map((q) => q.questionId)),
    new Set(releases.map((q) => q.id)));
  await engine.change(actor, linkedGame.matchId, "cancel", randomUUID());
  assert.equal((await engine.trainingAvailability(actor, config)).available, 5);
  assert.equal((await engine.trainingAvailability(actor, { ...config, language: "de" })).available, 0);
  const { matchId } = await engine.createTraining(actor, { config, requestId: randomUUID() });
  assert.deepEqual(
    new Set((await getPinned(db, matchId)).map(({ questionId }) => questionId)),
    new Set(releases.map(({ id }) => id)),
  );

  const pyramidRows = ["EASY", "MEDIUM", "HARD"].flatMap((difficulty) =>
    Array.from({ length: 10 }, (_, n) => ({
      ...rows[1], difficulty, key: "en.opentdb." + digest(difficulty + n),
      question: "Four-option fixture " + difficulty + " " + n + "?",
    })),
  );
  await installCatalog(db, { ...input, rows: pyramidRows }, { apply: true });
  assert.ok((await coreQuestionLanguages(db, new Date())).pyramid.includes("en"));
  const deck = await quizshowQuestions(db, defaultShowSettings, "en", new Date());
  assert.equal(deck.length, 15);
  assert.equal(deck.at(-1).primary.difficulty, "HARD");
  assert.equal(deck.at(-1).spare.difficulty, "HARD");
  assert.equal(new Set(deck.flatMap(({ primary, spare }) => [primary.id, spare.id])).size, 30);
});

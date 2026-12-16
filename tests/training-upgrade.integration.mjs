import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";
import { scratchDatabase } from "./database-fixture.mjs";
import { clockFixture, getPinned } from "./game-engine-fixture.mjs";

test("a running Task 18 scored match survives the training migration", async (t) => {
  const root = process.env.TRAINING_PREVIOUS_ROOT;
  assert.ok(root, "Set TRAINING_PREVIOUS_ROOT to the built Task 18 checkout");
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  const resolve = (file) => pathToFileURL(join(root, file));
  const require = createRequire(resolve("apps/server/package.json"));
  const { PrismaClient } = require("@prisma/client");
  const { prisma } = await import(resolve("scripts/database.mjs"));
  const fixture = await import(resolve("tests/game-engine-fixture.mjs"));
  assert.equal(
    prisma(["migrate", "deploy"], {
      ...process.env,
      DATABASE_URL: database.databaseUrl,
    }),
    0,
  );

  const oldDb = new PrismaClient({ datasourceUrl: database.databaseUrl });
  let matchId, actor, answerId, time, creation, createInput;
  try {
    const createUser = (username) =>
      oldDb.user.create({
        data: {
          username,
          email: username + "@example.test",
          emailVerified: true,
          profile: { create: { displayName: "Isoliertes Upgrade-Testkonto" } },
        },
      });
    const [editor, reviewer] = await Promise.all([
      createUser("upgrade_editor"),
      createUser("upgrade_reviewer"),
    ]);
    const rootCategory = await oldDb.category.create({
      data: {
        slug: "upgrade-scoring",
        name: "Isoliertes Upgrade",
        description: "Testfixture",
        iconRef: "book",
        themeColor: "#aabbee",
      },
    });
    const child = await fixture.subcategory(oldDb, rootCategory.id);
    await fixture.publishFixture(oldDb, editor, reviewer, child.id);
    actor = await fixture.actorFor(oldDb, editor.id);
    const clock = await fixture.clockFixture({ db: oldDb });
    const { engine } = clock;
    createInput = {
      requestId: randomUUID(),
      config: fixture.config(),
      invitees: [],
    };
    creation = await engine.create(actor, createInput);
    ({ matchId } = creation);
    await engine.change(actor, matchId, "ready", randomUUID());
    await engine.change(actor, matchId, "start", randomUUID());
    clock.forward(100);
    await engine.advanceDue();
    const [pinned] = await fixture.getPinned(oldDb, matchId);
    await engine.answer(actor, matchId, pinned.roundId, {
      requestId: randomUUID(),
      optionId: pinned.snapshot.options.find((o) => o.isCorrect).id,
    });
    ({ id: answerId } = await oldDb.playerAnswer.findFirstOrThrow({
      where: { matchId },
    }));
    time = clock.timestamp();
  } finally {
    await oldDb.$disconnect();
  }

  database.migrate();
  const migrated = await database.db.match.findUniqueOrThrow({
    where: { id: matchId },
  });
  assert.equal(migrated.scoringVersion, "STANDARD_V1");
  assert.equal((await getPinned(database.db, matchId)).length, 1);
  const clock = await clockFixture(database);
  clock.at(time);
  assert.deepEqual(await clock.engine.create(actor, createInput), creation);
  assert.equal(await database.db.match.count(), 1);
  clock.at(time + 1000);
  await clock.engine.advanceDue();
  clock.forward(100);
  await clock.engine.advanceDue();
  await clock.newWorker().advanceDue();
  const summary = await clock.engine.result(actor, matchId);
  assert.deepEqual(summary.own, { correct: 1, incorrect: 0, timeout: 0 });
  assert.equal(summary.scoring.own.total, 135);
  const saved = await database.db.playerAnswer.findUniqueOrThrow({
    where: { id: answerId },
  });
  assert.equal(saved.points, 135);
  assert.equal(saved.scoreBreakdown.total, 135);
  assert.equal(await database.db.matchResult.count({ where: { matchId } }), 1);
  const participant = await database.db.matchParticipant.findFirstOrThrow({
    where: { matchId },
  });
  assert.equal(participant.kind, "HUMAN");
  assert.equal(participant.playerId, actor.user.id);
  assert.equal(participant.botSpec, null);
});

import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";
import { scratchDatabase } from "./database-fixture.mjs";

test("upgrades the isolated Task 15 schema while preserving legacy rows", async (t) => {
  const root = process.env.GAME_PREVIOUS_ROOT;
  assert.ok(root, "Set GAME_PREVIOUS_ROOT to the built Task 15 checkout");
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  const require = createRequire(
    pathToFileURL(join(root, "apps", "server", "package.json")),
  );
  const { PrismaClient } = require("@prisma/client");
  const { prisma } = await import(
    pathToFileURL(join(root, "scripts", "database.mjs"))
  );
  assert.equal(
    prisma(["migrate", "deploy"], {
      ...process.env,
      DATABASE_URL: database.databaseUrl,
    }),
    0,
  );
  const oldDb = new PrismaClient({ datasourceUrl: database.databaseUrl });
  const rows = await oldDb
    .$transaction(async (db) => {
      const user = await db.user.create({
        data: {
          username: "upgrade_fixture",
          email: "upgrade_fixture@example.test",
          profile: { create: { displayName: "Isoliertes Testprofil" } },
        },
      });
      const category = await db.category.create({
        data: {
          slug: "upgrade-fixture",
          name: "Migrationstest",
          description: "Isolierte Daten",
          iconRef: "book",
          themeColor: "#aabbee",
        },
      });
      const question = await db.question.create({
        data: {
          categoryId: category.id,
          type: "MULTIPLE_CHOICE",
          difficulty: "EASY",
          language: "de",
          text: "Isolierter Migrationsfall",
          explanation: "Testlösung",
          options: {
            create: [
              { text: "Test A", position: 0, isCorrect: true },
              { text: "Test B", position: 1, isCorrect: false },
            ],
          },
        },
      });
      const match = await db.match.create({
        data: { mode: "legacy-fixture", ruleVersion: "legacy/1" },
      });
      const member = await db.matchParticipant.create({
        data: { matchId: match.id, playerId: user.id },
      });
      const round = await db.matchRound.create({
        data: { matchId: match.id, categoryId: category.id, number: 1 },
      });
      const pinned = await db.matchQuestion.create({
        data: {
          matchId: match.id,
          roundId: round.id,
          questionId: question.id,
          questionVersion: 1,
          position: 0,
          difficulty: "EASY",
          timeLimitMs: 1000,
          snapshot: {},
        },
      });
      const answer = await db.playerAnswer.create({
        data: {
          matchId: match.id,
          participantId: member.id,
          matchQuestionId: pinned.id,
          responseTimeMs: 42,
          answer: { fixture: true },
          correct: true,
        },
      });
      return { user, question, match, pinned, answer };
    })
    .finally(() => oldDb.$disconnect());
  database.migrate();
  const { db } = database;
  assert.ok(
    await db.playerProfile.findUnique({ where: { userId: rows.user.id } }),
  );
  assert.equal(
    (await db.question.findUniqueOrThrow({ where: { id: rows.question.id } }))
      .text,
    rows.question.text,
  );
  const match = await db.match.findUniqueOrThrow({
    where: { id: rows.match.id },
  });
  assert.equal(match.status, "PENDING");
  assert.equal(match.gamePhase, null);
  assert.deepEqual(
    (
      await db.matchQuestion.findUniqueOrThrow({
        where: { id: rows.pinned.id },
      })
    ).snapshot,
    rows.pinned.snapshot,
  );
  const answer = await db.playerAnswer.findUniqueOrThrow({
    where: { id: rows.answer.id },
  });
  assert.equal(answer.correct, true);
  assert.equal(answer.gameOutcome, null);
  await assert.rejects(
    db.playerAnswer.create({
      data: {
        matchId: rows.match.id,
        participantId: answer.participantId,
        matchQuestionId: rows.pinned.id,
        attempt: 2,
        responseTimeMs: 5,
        answer: { fixture: true },
        correct: null,
      },
    }),
  );
});

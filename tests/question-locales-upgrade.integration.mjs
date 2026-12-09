import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { cp, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { prisma } from "../scripts/database.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import {
  actorFor,
  clockFixture,
  config,
  editFixture,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";

test("19.2-C.1 database retains published German revisions, option IDs, account settings and a scored match after the locale upgrade", async (t) => {
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  const folder = await mkdtemp(join(tmpdir(), "mindclash-locale-upgrade-"));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const source = new URL("../apps/server/prisma/", import.meta.url);
  await mkdir(join(folder, "migrations"));
  await cp(new URL("schema.prisma", source), join(folder, "schema.prisma"));
  for (const name of await readdir(new URL("migrations/", source))) {
    if (
      name !== "migration_lock.toml" &&
      name > "202612090008_local_solo_review"
    )
      continue;
    await cp(
      new URL("migrations/" + name, source),
      join(folder, "migrations", name),
      { recursive: true },
    );
  }
  assert.equal(
    prisma(["migrate", "deploy", "--schema", join(folder, "schema.prisma")], {
      ...process.env,
      DATABASE_URL: database.databaseUrl,
    }),
    0,
  );
  const { db } = database;
  const user = (username) =>
    db.user.create({
      data: {
        username,
        email: username + "@example.test",
        emailVerified: true,
        profile: { create: { displayName: username } },
        settings: { create: { language: "de-CH" } },
      },
    });
  const editor = await user("legacy_editor"),
    reviewer = await user("legacy_review");
  const root = await db.category.create({
    data: {
      slug: "upgrade",
      name: "Upgrade-Test",
      description: "Fixture",
      iconRef: "book",
      themeColor: "#abcdef",
    },
  });
  const category = await subcategory(db, root.id);
  const { id, draft } = await publishFixture(
    db,
    editor,
    reviewer,
    category.id,
    { language: "de-ch" },
  );
  await editFixture(
    db,
    id,
    { ...draft, text: "Entwurf nach Veröffentlichung" },
    editor.id,
  );
  const actor = await actorFor(db, editor.id);
  const clock = await clockFixture(database);
  const { matchId } = await clock.engine.create(actor, {
    requestId: randomUUID(),
    config: config(),
    invitees: [],
  });
  // Prior to Task D the persisted configuration omitted the language.
  await db.$executeRaw`UPDATE "Match" SET "gameConfig"="gameConfig"-'language' WHERE id=${matchId}::uuid`;
  await clock.engine.change(actor, matchId, "ready", randomUUID());
  await clock.engine.change(actor, matchId, "start", randomUUID());
  clock.forward(100);
  await clock.engine.advanceDue();
  const [pinned] = await getPinned(db, matchId);
  assert.equal(pinned.snapshot.text, draft.text);
  assert.equal(pinned.snapshot.language, "de-ch");
  const optionId = pinned.snapshot.options.find(
    (option) => option.isCorrect,
  ).id;
  await clock.engine.answer(actor, matchId, pinned.roundId, {
    requestId: randomUUID(),
    optionId,
  });
  const revision = await db.questionRevision.findFirstOrThrow({
    where: { questionId: id, version: 1 },
  });
  database.migrate();
  assert.deepEqual((await getPinned(db, matchId))[0], pinned);
  assert.deepEqual(
    await db.questionRevision.findFirstOrThrow({
      where: { questionId: id, version: 1 },
    }),
    revision,
  );
  assert.equal(
    (await db.question.findUniqueOrThrow({ where: { id } })).publishedVersion,
    1,
  );
  assert.equal(
    (await db.userSettings.findUniqueOrThrow({ where: { userId: editor.id } }))
      .language,
    "de-CH",
  );
  const resumed = clock.newWorker();
  clock.forward(1000);
  await resumed.advanceDue();
  clock.forward(100);
  await resumed.advanceDue();
  await resumed.advanceDue();
  assert.deepEqual((await resumed.result(actor, matchId)).own, {
    correct: 1,
    incorrect: 0,
    timeout: 0,
  });
  assert.equal(
    (await db.playerAnswer.findFirstOrThrow({ where: { matchId } })).answer
      .optionId,
    optionId,
  );
});

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import test from "node:test";
import { isDeepStrictEqual } from "node:util";
import { createMatch } from "../apps/server/dist/game/creation.js";
import { finishShowDraw } from "./quizshow-fixture.mjs";
import { QuizshowService } from "../apps/server/dist/game/quizshow.service.js";
import {
  coreQuestionLanguages,
  playableCoverage,
  sharedDuelPool,
  trainingInventory,
} from "../apps/server/dist/game/questions.js";
import { onlineGameConfigSchema } from "../packages/shared/dist/game.js";
import { defaultShowSettings } from "../packages/shared/dist/quizshow.js";
import {
  provisionGermanTrial,
  provisionTrial,
} from "../scripts/content-importers/hosted-trial.mjs";
import {
  approvedSnapshot,
  provisionHosted,
} from "../scripts/content-importers/opentdb/hosted.mjs";
import {
  inspectQL2Trial,
  provisionQL2Trial,
} from "../scripts/content-importers/ql2-trial.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import { actorFor, clockFixture, getPinned } from "./game-engine-fixture.mjs";

const {
  HOST03_ROOT: root,
  QL2_TRIAL_FILE: file,
  OPENTDB_HOST_TEST_ROOT: extra,
} = process.env;
const locales = ["de", "en", "es", "fr", "it", "pt"];
const now = new Date("2026-12-21T12:00Z");
const count = 17616;
const audit = { action: "ql2-trial", resourceId: "QL2-T", result: "SUCCEEDED" };

// A changed PostgreSQL row gets a new xmin, even if its contents are restored.
// Compare all pre-existing questions and options without logging private data.
async function legacy(db) {
  const [row] = await db.$queryRaw`
    WITH existing AS MATERIALIZED (
      SELECT id, xmin::text AS revision FROM "Question"
      WHERE "contentKey" NOT LIKE 'ql2trial.%'
    )
    SELECT (SELECT md5(string_agg(id::text || revision, '' ORDER BY id)) FROM existing) AS questions,
      (SELECT md5(string_agg(o.id::text || o.xmin::text, '' ORDER BY o.id))
       FROM "QuestionOption" o JOIN existing e ON e.id=o."questionId") AS options,
      (SELECT count(*)::int FROM "TrialFingerprint") AS fingerprints`;
  return row;
}

async function players(db) {
  const actors = [];
  for (const language of locales) {
    const username = "ql2_test_" + language;
    const user = await db.user.create({
      data: {
        username,
        email: username + "@example.test",
        emailVerified: true,
        profile: { create: { displayName: username } },
        settings: { create: { language } },
      },
    });
    actors.push(await actorFor(db, user.id));
  }
  return actors;
}

async function priorTraining(fixture, player) {
  const clock = await clockFixture(fixture);
  const { engine } = clock;
  const { matchId } = await engine.createTraining(player, {
    requestId: randomUUID(),
    config: { trainingMode: "SOLO_STANDARD", questionCount: 1, language: "de" },
  });
  await engine.change(player, matchId, "ready", randomUUID());
  await engine.change(player, matchId, "start", randomUUID());
  async function advance() {
    const match = await fixture.db.match.findUniqueOrThrow({
      where: { id: matchId },
    });
    clock.at(match.gameDueAt);
    await engine.advanceDue();
  }
  const [slot] = await getPinned(fixture.db, matchId);
  await advance();
  await engine.answer(player, matchId, slot.roundId, {
    requestId: randomUUID(),
    optionId: slot.snapshot.options.find((o) => o.isCorrect).id,
  });
  await advance();
  await advance();
  const result = await engine.result(player, matchId);
  assert.equal(result.own.correct, 1);
  return async () => {
    assert.ok(
      isDeepStrictEqual([slot], await getPinned(fixture.db, matchId)),
      "prior snapshot changed",
    );
    assert.ok(
      isDeepStrictEqual(result, await engine.result(player, matchId)),
      "prior result changed",
    );
  };
}

async function games(fixture, actors) {
  const { db } = fixture;
  const [host, guest] = actors;
  const inventory = await trainingInventory(db, now);
  const worlds = await db.category.findMany({
    where: { parentId: null, active: true },
  });
  assert.equal(worlds.length, 24);
  for (const { id, slug } of worlds) {
    for (const code of locales)
      assert.equal(inventory.get(id)?.[code], 1000, slug + "/" + code);
  }
  const coverage = await playableCoverage(db, now);
  assert.equal(coverage.total, 24000);
  assert.deepEqual(
    coverage.languages.map((r) => r.count),
    locales.map(() => 24000),
  );
  for (const mode of Object.values(await coreQuestionLanguages(db, now)))
    assert.deepEqual(mode.sort(), locales);

  // Restrict the real match factory to new, timed, six-language candidates.
  const shared = await sharedDuelPool(db, now, locales);
  const facts = await db.$queryRaw`
    SELECT editorial->'international'->>'canonicalId' AS fact
    FROM "Question" WHERE language='de' AND "contentKey" LIKE 'ql2trial.%'`;
  const added = new Set(facts.map((row) => row.fact));
  assert.equal(added.size, count / 6);
  const pool = shared(new Set(locales)).filter((id) => added.has(id));
  assert.ok(pool.length >= 10);
  const config = onlineGameConfigSchema.parse({
    mode: "UNRANKED",
    capacity: 2,
    language: "de",
  });
  const { matchId } = await db.$transaction(
    (tx) =>
      createMatch(
        tx,
        now,
        host.user.id,
        config,
        [guest.user.id],
        "ql2-test",
        () => 0,
        new Map([
          [host.user.id, "de"],
          [guest.user.id, "en"],
        ]),
        pool,
      ),
    { timeout: 60000 },
  );
  const slots = await getPinned(db, matchId);
  assert.equal(slots.length, 10);
  const translated = await db.duelTranslation.findMany({
    where: { matchId, language: "en" },
  });
  assert.equal(translated.length, 10);
  for (const { snapshot, id } of slots) {
    assert.ok(added.has(snapshot.canonicalId));
    const { display } = translated.find((row) => row.matchQuestionId === id);
    assert.ok(
      isDeepStrictEqual(
        display.options.map((o) => o.id),
        snapshot.options.map((o) => o.id),
      ),
    );
    assert.ok(display.options.every((o) => !("isCorrect" in o)));
  }

  // Handwerk has only 26 eligible old facts. With swaps the show needs 30.
  const quiz = new QuizshowService(fixture);
  const { roomId } = await quiz.create(host, randomUUID(), "de", true);
  const world = worlds.find((w) => w.slug === "handwerk");
  await quiz.change(host, roomId, {
    kind: "settings",
    settings: { ...defaultShowSettings, public: true, roots: [world.id] },
  });
  for (const player of actors.slice(1)) await quiz.join(player, { id: roomId });
  const draw = await quiz.change(host, roomId, { kind: "start" });
  await finishShowDraw(quiz, draw);
  const frame = await quiz.snapshot(host, roomId);
  const { state } = await db.quizshowRoom.findUniqueOrThrow({
    where: { id: roomId },
  });
  assert.equal(Object.keys(state.translations).length, 30);
  assert.ok(
    state.questions.some(
      (q) => added.has(q.primaryFact) || added.has(q.spareFact),
    ),
  );
  for (const [index, player] of actors.entries()) {
    const own = await quiz.snapshot(player, roomId);
    assert.equal(state.languages[own.own], locales[index]);
    assert.equal(own.reveal, null);
    assert.ok(
      isDeepStrictEqual(
        own.question.options.map((o) => o.id),
        frame.question.options.map((o) => o.id),
      ),
    );
    assert.ok(!JSON.stringify(own).includes("isCorrect"));
  }
}

test(
  "QL2-T adds only the pinned six-language trial and preserves existing games",
  {
    skip: !file || !root,
    timeout: 1200000,
  },
  async (t) => {
    const fixture = scratchDatabase();
    t.after(() => fixture.cleanup());
    fixture.migrate();
    const { db } = fixture;
    const manifest = await inspectQL2Trial(file);
    assert.equal(manifest.count, count);
    assert.match(manifest.root, /^[a-f0-9]{64}$/);
    await assert.rejects(inspectQL2Trial(join(root, "manifest.json")));
    await assert.rejects(
      db.$executeRaw`INSERT INTO "QL2TrialFingerprint" VALUES (sha256('bad'::bytea))`,
    );
    if (extra) await provisionHosted(db, await approvedSnapshot(extra));
    assert.equal(await provisionTrial(db, root), 144000);
    assert.equal(
      await provisionGermanTrial(
        db,
        join(root, "../reviews/host-03-de-ch.json"),
      ),
      105,
    );
    const actors = await players(db);
    const prior = await priorTraining(fixture, actors[0]);
    const before = await legacy(db);
    assert.equal(before.fingerprints, 144105);
    const total = await db.question.count();
    assert.equal((await playableCoverage(db, now)).total, 21064);
    await assert.rejects(provisionQL2Trial(db, join(root, "manifest.json")));
    // Inject an insert failure after the trial audit and allowlist were written.
    // The temporary restriction only exists in this test's disposable schema.
    await db.$executeRaw`CREATE UNIQUE INDEX ql2_fail_second_row ON "Question" ((editorial->>'trial'))
      WHERE "contentKey" LIKE 'ql2trial.%'`;
    await assert.rejects(
      provisionQL2Trial(db, file),
      /ql2_fail_second_row|23505/,
    );
    await db.$executeRaw`DROP INDEX ql2_fail_second_row`;
    assert.equal(await db.question.count(), total);
    const [rollback] =
      await db.$queryRaw`SELECT count(*)::int AS pins FROM "QL2TrialFingerprint"`;
    assert.equal(rollback.pins, 0);
    assert.equal(await db.adminAuditEvent.count({ where: audit }), 0);
    assert.equal(await provisionQL2Trial(db, file), count);
    await assert.rejects(provisionQL2Trial(db, file), /already imported/);
    assert.equal(await db.question.count(), total + count);
    assert.deepEqual(await legacy(db), before);
    await prior();
    assert.equal(await db.user.count(), actors.length);
    assert.equal(await db.questionReview.count(), 0);
    assert.equal(await db.adminAuditEvent.count({ where: audit }), 1);
    const logged = await db.adminAuditEvent.findFirstOrThrow({ where: audit });
    assert.equal(logged.details.root, manifest.root);
    assert.equal(logged.details.versions, count);
    await assert.rejects(db.$executeRaw`UPDATE "Question" SET text='altered prompt'
      WHERE id=(SELECT id FROM "Question" WHERE "contentKey" LIKE 'ql2trial.%' LIMIT 1)`);
    const [proof] = await db.$queryRaw`
    SELECT count(*)::int AS rows, (SELECT count(*)::int FROM "QL2TrialFingerprint") AS pins,
      bool_and(q.status='PUBLISHED' AND q."publishedVersion"=1 AND q.version=1
        AND q.editorial @> '{"trial":"QL2-T","review":"PENDING","international":{"languageSpecific":false}}'::jsonb
        AND ql2_trial_verified(q) IS TRUE) AS valid
    FROM "Question" q WHERE "contentKey" LIKE 'ql2trial.%'`;
    assert.deepEqual(proof, { rows: count, pins: count, valid: true });
    const [tamper] = await db.$queryRaw`
    SELECT ql2_trial_verified(jsonb_populate_record(q,patch)) IS TRUE AS accepted
    FROM "Question" q
    CROSS JOIN LATERAL (VALUES
      (jsonb_build_object('text','altered prompt')),
      (jsonb_build_object('explanation','altered explanation')),
      (jsonb_build_object('editorial',jsonb_set(q.editorial,'{international,answerIds,0}',to_jsonb(gen_random_uuid())))),
      (jsonb_build_object('editorial',jsonb_set(q.editorial,'{solution,options,0,correct}',
        to_jsonb(NOT (q.editorial#>>'{solution,options,0,correct}')::boolean))))
    ) bad(patch)
    WHERE q.id=(SELECT id FROM "Question" WHERE "contentKey" LIKE 'ql2trial.%' LIMIT 1)
    ORDER BY accepted DESC LIMIT 1`;
    assert.equal(tamper.accepted, false);
    await assert.rejects(
      db.$executeRaw`DELETE FROM "QL2TrialFingerprint" WHERE ctid=(SELECT ctid FROM "QL2TrialFingerprint" LIMIT 1)`,
    );
    await games(fixture, actors);
  },
);

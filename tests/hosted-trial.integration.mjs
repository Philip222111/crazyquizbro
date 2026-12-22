import test from "node:test";
import { randomUUID } from "node:crypto";
import { actorFor } from "./game-engine-fixture.mjs";
import { finishShowDraw } from "./quizshow-fixture.mjs";
import { QuizshowService } from "../apps/server/dist/game/quizshow.service.js";
import assert from "node:assert/strict";
import { scratchDatabase } from "./database-fixture.mjs";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { gameConfigSchema } from "../packages/shared/dist/game.js";
import {
  provisionGermanTrial,
  provisionTrial,
} from "../scripts/content-importers/hosted-trial.mjs";
import {
  coreQuestionLanguages,
  sharedDuelPool,
  trainingInventory,
  playableCoverage,
  selectGameQuestions,
} from "../apps/server/dist/game/questions.js";
import {
  approvedSnapshot,
  provisionHosted,
} from "../scripts/content-importers/opentdb/hosted.mjs";
const root = process.env.BALANCED_BANK_TEST_ROOT;
test(
  "HOST-03: approved six-language playtest, complete answer keys and no false reviews",
  { skip: !root, timeout: 900000 },
  async (t) => {
    const fixture = scratchDatabase();
    t.after(() => fixture.cleanup());
    fixture.migrate();
    const db = fixture.db;
    await assert.rejects(
      db.$executeRaw`INSERT INTO "TrialFingerprint" VALUES (sha256('bad'::bytea))`,
      /Unrecognized trial batch/,
    );
    if (process.env.OPENTDB_HOST_TEST_ROOT)
      await provisionHosted(
        db,
        await approvedSnapshot(process.env.OPENTDB_HOST_TEST_ROOT),
      );
    assert.equal(await provisionTrial(db, root, console.log), 144000);
    const file = join(root, "../reviews/host-03-de-ch.json");
    assert.equal(await provisionGermanTrial(db, file), 105);
    await assert.rejects(
      provisionGermanTrial(db, file),
      /Expected base trial only/,
    );
    const [proof] = await db.$queryRaw`
      SELECT host03_verified(q) AS original,
        host03_verified(jsonb_populate_record(q, '{"text":"modified prompt"}')) AS modified,
        host03_verified(jsonb_populate_record(q, jsonb_build_object('editorial',
          jsonb_set(q.editorial,'{solution,options,0,correct}',
            to_jsonb(NOT (q.editorial#>>'{solution,options,0,correct}')::boolean))))) AS changed_answer
      FROM "Question" q WHERE "contentKey" LIKE 'host03.%' LIMIT 1`;
    assert.deepEqual(proof, {
      original: true,
      modified: false,
      changed_answer: false,
    });
    assert.equal(await db.questionReview.count(), 0);
    assert.equal(await db.user.count(), 0);
    const [size] =
      await db.$queryRaw`SELECT (sum(pg_total_relation_size(oid))/1048576)::int AS mb FROM pg_class WHERE relnamespace=current_schema()::regnamespace AND relkind='r'`;
    console.log(size);
    const now = new Date("2026-12-15T12:00Z");
    const codes = ["de", "en", "es", "fr", "it", "pt"];
    // The signed HOST-03 data still contains 2,936 retired diagram exercises
    // per language. The 5,299 English and 105 German extras have no peers.
    const common = 24000 - 2936;
    const coverage = await playableCoverage(db, now);
    assert.equal(coverage.total, common);
    assert.deepEqual(
      coverage.languages.map((row) => row.count),
      codes.map(() => common),
    );
    // Independently compare a draw against the private review queue. No
    // canonical IDs, source texts or answers should appear in diagnostics.
    const families = new Map();
    const queue = readFileSync(
      join(root, "../reviews/balanced-variants.jsonl"),
      "utf8",
    );
    for (const [index, line] of queue.trim().split(/\r?\n/).entries()) {
      for (const { id } of JSON.parse(line).items) families.set(id, index);
    }
    assert.equal(families.size, 5883);
    for (const world of ["handwerk", "logik-raetsel", "mathematik"]) {
      const { id } = await db.category.findFirstOrThrow({
        where: { slug: world, parentId: null },
      });
      for (const language of codes) {
        const config = gameConfigSchema.parse({ language, rootIds: [id] });
        const slots = await selectGameQuestions(
          db,
          config,
          now,
          "trial",
          () => 0,
        );
        const facts = await db.question.findMany({
          where: { id: { in: slots.map((s) => s.id) } },
          select: { editorial: true },
        });
        const keys = facts.map(
          ({ editorial }) => editorial.international.canonicalId,
        );
        assert.equal(
          new Set(keys.map((key) => families.get(key) ?? key)).size,
          10,
          world,
        );
        assert.equal(new Set(slots.map((s) => s.categoryId)).size, 3, world);
      }
    }
    for (const [name, work] of Object.entries({
      pyramid: async () => {
        const quiz = new QuizshowService(fixture);
        const players = [];
        for (const language of codes) {
          const username = "pyramid_test_" + language;
          const { id } = await db.user.create({
            data: {
              username,
              email: username + "@example.test",
              emailVerified: true,
              profile: { create: { displayName: username } },
              settings: { create: { language } },
            },
          });
          players.push(await actorFor(db, id));
        }
        const [host, ...others] = players;
        const { roomId } = await quiz.create(host, randomUUID(), "de", true);
        for (const actor of others) await quiz.join(actor, { id: roomId });
        const draw = await quiz.change(host, roomId, { kind: "start" });
        await finishShowDraw(quiz, draw);
        const frame = await quiz.snapshot(host, roomId);
        const room = await db.quizshowRoom.findUniqueOrThrow({
          where: { id: roomId },
        });
        assert.equal(Object.keys(room.state.translations).length, 30);
        for (const [index, actor] of players.entries()) {
          const own = await quiz.snapshot(actor, roomId);
          assert.equal(room.state.languages[own.own], codes[index]);
          assert.deepEqual(
            own.question.options.map((o) => o.id),
            frame.question.options.map((o) => o.id),
          );
          assert.equal(own.reveal, null);
          assert.ok(!JSON.stringify(own).includes("isCorrect"));
        }
      },
      languages: async () => {
        const languages = await coreQuestionLanguages(db, now);
        for (const mode of Object.values(languages))
          assert.deepEqual(mode.sort(), codes);
      },
      duels: async () => {
        const shared = await sharedDuelPool(db, now, codes);
        assert.ok(shared(new Set(codes)).length >= 10);
      },
      worlds: async () => {
        const counts = await trainingInventory(db, now);
        const roots = await db.category.findMany({
          where: { parentId: null, active: true },
          select: { id: true, slug: true },
        });
        const filtered = new Map(
          Object.entries({
            gaming: 929,
            handwerk: 26,
            kuriositaeten: 782,
            "logik-raetsel": 348,
            mathematik: 679,
            mystery: 668,
            psychologie: 777,
            technologie: 855,
          }),
        );
        assert.equal(roots.length, 24);
        for (const { id, slug } of roots) {
          const expected = filtered.get(slug) ?? 1000;
          for (const code of codes)
            assert.equal(counts.get(id)?.[code], expected, slug + "/" + code);
        }
      },
    })) {
      const before = Date.now();
      await work();
      console.log(name, Date.now() - before);
    }
  },
);

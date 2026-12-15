import test from "node:test";
import assert from "node:assert/strict";
import { scratchDatabase } from "./database-fixture.mjs";
import { join } from "node:path";
import {
  provisionGermanTrial,
  provisionTrial,
} from "../scripts/content-importers/hosted-trial.mjs";
import {
  coreQuestionLanguages,
  sharedDuelPool,
  trainingInventory,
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
    for (const [name, work] of Object.entries({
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
        assert.equal(
          [...counts.values()].filter((row) =>
            codes.every((code) => row[code] >= 1000),
          ).length,
          24,
        );
      },
    })) {
      const before = Date.now();
      await work();
      console.log(name, Date.now() - before);
    }
  },
);

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { worldBankTestFixture } from "./world-bank-fixture.mjs";
import { selectGameQuestions } from "../apps/server/dist/game/questions.js";
import {
  repeatWindow,
  variantWindow,
} from "../apps/server/dist/game/question-history.js";
import { questionFamilies } from "../apps/server/dist/game/question-families.generated.js";
import { appliedFamilies } from "../apps/server/dist/game/applied-families.generated.js";

const root = process.env.BALANCED_BANK_TEST_ROOT;
const quota = { EASY: 25, MEDIUM: 40, HARD: 25, EXPERT: 10 };
const families = new Map(
  [...questionFamilies, ...appliedFamilies].flatMap((v, i) =>
    v.split(" ").map((k) => [k, i]),
  ),
);
const family = (id) =>
  families.get(
    createHash("sha256")
      .update("mc-family-v1/" + id)
      .digest("hex")
      .slice(0, 20),
  );
test(
  "ten simulated hours per pool through the server selector",
  { skip: !root, timeout: 900000 },
  async (t) => {
    const {
      db,
      localizedQuestions,
      seedPreview,
      player,
      categories,
      manifest,
    } = await worldBankTestFixture(t, root, "de");
    const worlds = manifest.packages.map((p) => p.id.slice("world.".length));
    const pool = localizedQuestions("de");
    const sample = [];
    for (const world of worlds) {
      for (const [difficulty, n] of Object.entries(quota)) {
        const items = pool.filter(
          (r) =>
            r.identity.world === world && r.checked.difficulty === difficulty,
        );
        assert.ok(items.length >= n);
        for (let i = 0; i < n; i++)
          sample.push(items[Math.floor((i * items.length) / n)]);
      }
    }
    assert.equal(sample.length, 2400);
    for (let offset = 0; offset < sample.length; offset += 300)
      await seedPreview(sample.slice(offset, offset + 300));
    const rows = await db.question.findMany({
      where: { language: "de", status: "PUBLISHED" },
      select: { id: true, editorial: true },
    });
    const facts = new Map(
      rows.map((r) => [r.id, r.editorial.international.canonicalId]),
    );
    assert.equal(new Set(facts.values()).size, 2400);
    const start = Date.now();
    for (const size of [2400, 1200, 100]) {
      await db.quizshowExposure.deleteMany({ where: { userId: player.id } });
      const config = {
        mode: "TRAINING",
        format: "MULTIPLE_CHOICE",
        language: "de",
        difficulties: Object.keys(quota),
        questionCount: 10,
        categoryIds: [],
        rootIds: worlds.slice(0, size / 100).map((w) => categories.get(w)),
      };
      const log = [],
        groups = [],
        distinct = new Set();
      let repeats = 0,
        variants = 0;
      for (let round = 0; round < 180; round++) {
        const now = new Date(start + log.length * 20000);
        const draw = await selectGameQuestions(
          db,
          config,
          now,
          "repeat:" + round,
          () => 0,
          player.id,
        );
        const ids = draw.map((q) => facts.get(q.id));
        assert.equal(new Set(ids).size, 10);
        const exposures = [];
        for (const canonical of ids) {
          assert.ok(canonical);
          if (distinct.has(canonical)) {
            assert.equal(
              distinct.size,
              size,
              "reused a fact before exhaustion",
            );
            repeats++;
          }
          if (size >= repeatWindow + 10)
            assert.ok(
              !log.slice(-repeatWindow).includes(canonical),
              "recent duplicate",
            );
          else
            assert.ok(
              !log.slice(-size + 10).includes(canonical),
              "small pool did not rotate",
            );
          const group = family(canonical);
          if (
            group !== undefined &&
            groups.slice(-variantWindow).includes(group)
          )
            variants++;
          groups.push(group);
          exposures.push({
            canonical,
            at: new Date(start + log.length * 20000),
          });
          log.push(canonical);
          distinct.add(canonical);
        }
        // Test-only history feed. No timers, human answers or client scores simulated.
        await db.$executeRaw`INSERT INTO "QuizshowExposure" ("userId",canonical,"seenAt")
      SELECT ${player.id}::uuid,canonical,at FROM jsonb_to_recordset(${JSON.stringify(exposures)}::jsonb)
        AS e(canonical uuid,at timestamptz)
      ON CONFLICT ("userId",canonical) DO UPDATE SET "seenAt"=excluded."seenAt"`;
      }
      t.diagnostic(
        JSON.stringify({
          size,
          draws: log.length,
          distinct: distinct.size,
          repeats,
          variants,
        }),
      );
      assert.equal(log.length, 1800);
      assert.equal(repeats, Math.max(0, 1800 - size));
    }
  },
);

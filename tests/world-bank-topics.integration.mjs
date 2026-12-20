import { guideManifest, guide2Manifest } from "../scripts/question-guide.mjs";
import { show85Manifest } from "../scripts/quizshow-quality.mjs";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import {
  soloPresets,
  trainingConfigSchema,
} from "../packages/shared/dist/training.js";
import { fitsTime } from "../scripts/quality-content-time.mjs";
import { contentLocales, worlds } from "../scripts/question-content.mjs";
import { getPinned, actorFor } from "./game-engine-fixture.mjs";
import { worldBankTestFixture } from "./world-bank-fixture.mjs";

// Opt-in only. The isolated, audited seedPreview fixture never touches a
// release database. The bank itself stays PENDING throughout the test.
const guide2 = process.env.QL2_TEST_ROOT;
const guide = guide2 || process.env.QL_TEST_ROOT;
const show = guide || process.env.SHOW85_TEST_ROOT;
const root = show || process.env.AUDIT_SUBTOPICS_TEST_ROOT;
const topics = show
  ? [...worlds.values()].flat()
  : [
      "mystery-optische-taeuschungen",
      "logik-raetsel-muster",
      "logik-raetsel-zahlenraetsel",
      "handwerk-metallbearbeitung",
      "handwerk-holzbearbeitung",
      "handwerk-textil",
      "mathematik-geometrie",
    ];

test(
  show
    ? "SHOW85 tests 72 topics at all sizes in six locales with strict shortages"
    : "AUD19 B03 starts each priority subtopic at 5, 10 and 20 in six locales and refuses shortages",
  { skip: !root, timeout: 900000 },
  async (t) => {
    const digest = createHash("sha256")
      .update(readFileSync(join(root, "manifest.json")))
      .digest("hex");
    assert.equal(
      digest,
      guide2
        ? guide2Manifest
        : guide
          ? guideManifest
          : show
            ? show85Manifest
            : "78d069f6f9349fed5db0bcf7e131d6e5e89d80043a4457591046129776f7f7cd",
    );
    const {
      env,
      db,
      manifest,
      player,
      categories,
      localizedQuestions,
      seedPreview,
    } = await worldBankTestFixture(t, root, "en", undefined, {
      TRAINING_ENABLED: "false",
    });
    assert.ok(manifest.packages.every((p) => p.review === "PENDING"));
    const engine = new GameEngine(
      env.database,
      async () => new Date(),
      randomUUID,
      () => 0,
      ["TRAINING"],
    );
    const actor = await actorFor(db, player.id);
    const byTopic = new Map(topics.map((topic) => [topic, new Map()]));
    for (const language of contentLocales) {
      for (const row of localizedQuestions(language)) {
        const groups = byTopic.get(row.identity.category);
        if (!groups) continue;
        const id = row.mapped.international.canonicalId;
        if (!groups.has(id)) groups.set(id, new Map());
        const group = groups.get(id);
        assert.ok(!group.has(language));
        group.set(language, row);
      }
    }
    let starts = 0,
      shortages = 0,
      sprints = 0;
    for (const [topic, groups] of byTopic) {
      const categoryId = categories.get(topic);
      assert.ok(categoryId, topic);
      const complete = [...groups].filter(
        ([, group]) => group.size === contentLocales.length,
      );
      const original = ([, group]) =>
        group.get("en").mapped.tags.includes("aud19");
      const additions = show
        ? complete
            .filter(([, group]) =>
              [...group.values()].every((q) => fitsTime(q.mapped).sprint),
            )
            .slice(0, 5)
        : complete.filter(original);
      assert.equal(additions.length, 5, topic);
      const others = complete.filter((row) => !additions.includes(row));
      assert.ok(others.length >= 15, topic);
      const chosen = [
        ...additions,
        ...Array.from(
          { length: 15 },
          (_, i) => others[Math.floor((i * (others.length - 1)) / 14)],
        ),
      ];
      assert.equal(new Set(chosen.map(([id]) => id)).size, 20);
      // Only this subtopic is selected, even after earlier topics in the
      // same world have been seeded. A neighbouring topic must not leak in.
      let previous = 0;
      for (const size of [4, 5, 10, 20]) {
        const phase = chosen.slice(0, size);
        const expected = new Set(phase.map(([id]) => id));
        await seedPreview(
          phase.slice(previous).flatMap(([, group]) => [...group.values()]),
        );
        previous = size;
        for (const language of contentLocales) {
          const configFor = (questionCount, sprint = false) =>
            trainingConfigSchema.parse({
              categoryIds: [categoryId],
              language,
              difficulties: questionDifficulties,
              trainingMode: "SOLO_STANDARD",
              questionCount,
              autoStart: true,
              ...(sprint && soloPresets.sprint),
            });
          const create = (config) =>
            engine.createTraining(actor, { config, requestId: randomUUID() });
          const start = async (config) => {
            const offer = await engine.trainingAvailability(actor, config);
            assert.equal(offer.available, size);
            assert.equal(offer.canStart, true);
            const { matchId } = await create(config);
            const pinned = await getPinned(db, matchId);
            assert.equal(pinned.length, size);
            assert.equal(
              new Set(pinned.map((q) => q.snapshot.canonicalId)).size,
              size,
            );
            assert.ok(
              pinned.every(
                (q) =>
                  q.snapshot.language === language &&
                  expected.has(q.snapshot.canonicalId),
              ),
            );
            await engine.change(actor, matchId, "cancel", randomUUID());
          };
          if (size < 20) {
            const larger = configFor(size === 4 ? 5 : size * 2);
            const offer = await engine.trainingAvailability(actor, larger);
            assert.equal(offer.available, size);
            assert.equal(offer.canStart, false);
            await assert.rejects(create(larger), {
              code: "GAME_POOL_INSUFFICIENT",
            });
            shortages++;
          }
          if (size === 4) continue;
          await start(configFor(size));
          starts++;
          if (size === 5) {
            await start(configFor(5, true));
            sprints++;
          }
        }
      }
      t.diagnostic(
        topic + " · 18 ordinary starts, 6 sprints, 18 refused shortages",
      );
    }
    assert.deepEqual(
      { starts, sprints, shortages },
      show
        ? { starts: 1296, sprints: 432, shortages: 1296 }
        : { starts: 126, sprints: 42, shortages: 126 },
    );
  },
);

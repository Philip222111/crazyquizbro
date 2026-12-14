import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
import {
  contentLocales,
  makeBatches,
  worlds,
} from "../scripts/question-content.mjs";
import {
  questionExchangeBytes,
  questionExchangeLimit,
} from "../packages/shared/dist/question-exchange.js";
import { actorFor, getPinned } from "./game-engine-fixture.mjs";
import { worldBankTestFixture } from "./world-bank-fixture.mjs";
import { assertBankBalance, checkBankDuel } from "./balanced-bank-fixture.mjs";

const balanced = process.env.BALANCED_BANK_TEST_ROOT;
const review = !balanced && process.env.REVIEW_BANK_TEST_ROOT;
const root = balanced || review || process.env.ORDERED_BANK_TEST_ROOT;
test(
  "Each world serves the same five canonical questions in all six locales",
  {
    skip: !root,
    timeout: 900000,
  },
  async (t) => {
    const {
      env,
      db,
      player,
      opponentId,
      manifest,
      issues,
      rows,
      categories,
      localizedQuestions,
      publishTestQuestion,
    } = await worldBankTestFixture(t, root, "en", undefined, {
      TRAINING_ENABLED: "false",
      ...(balanced && { CORE_MULTIPLAYER_ENABLED: "true" }),
    });
    if (balanced) {
      assertBankBalance(rows);
      assert.ok(manifest.packages.every((p) => p.review === "PENDING"));
    }
    if (review) {
      assert.ok(
        manifest.canonicalCount >= 17778 && manifest.canonicalCount <= 24000,
      );
      assert.equal(manifest.questionCount, 6 * manifest.canonicalCount);
      assert.equal(rows.length, manifest.questionCount);
    } else {
      assert.equal(manifest.canonicalCount, 24000);
      assert.equal(manifest.questionCount, 144000);
    }
    t.diagnostic(
      JSON.stringify(
        Object.fromEntries(
          Object.entries(Object.groupBy(issues, (issue) => issue.code)).map(
            ([code, entries]) => [code, entries.length],
          ),
        ),
      ),
    );
    assert.ok(
      manifest.packages.every(
        (p) =>
          (review
            ? p.questionCount >= 30 &&
              p.questionCount <= 6000 &&
              p.review === "PENDING"
            : p.questionCount === 6000) && p.languages.length === 6,
      ),
    );
    let batchCount = 0;
    for (const world of worlds.keys()) {
      const scoped = rows.filter((r) => r.identity.world === world);
      const batches = makeBatches(
        scoped,
        categories,
        questionExchangeLimit,
        questionExchangeBytes,
      );
      assert.equal(
        batches.reduce((n, batch) => n + batch.questions.length, 0),
        review
          ? manifest.packages.find((p) => p.id === "world." + world)
              ?.questionCount
          : 6000,
      );
      assert.ok(
        batches.every(
          (b) =>
            b.questions.length <= questionExchangeLimit &&
            Buffer.byteLength(JSON.stringify(b)) <= questionExchangeBytes,
        ),
      );
      batchCount += batches.length;
    }
    t.diagnostic(batchCount + " import batches");
    const actor = await actorFor(db, player.id);
    const engine = new GameEngine(
      env.database,
      async () => new Date(),
      randomUUID,
      () => 0,
      ["TRAINING"],
    );
    const groups = new Map();
    for (const language of contentLocales) {
      for (const candidate of localizedQuestions(language)) {
        const meta = candidate.mapped.international;
        if (
          !meta ||
          meta.languageSpecific ||
          candidate.mapped.solution.format !== "MULTIPLE_CHOICE"
        )
          continue;
        const group = groups.get(meta.canonicalId) ?? new Map();
        group.set(language, candidate);
        groups.set(meta.canonicalId, group);
      }
    }
    let starts = 0;
    for (const world of worlds.keys()) {
      const eligible = [...groups.values()].filter(
        (group) => group.size === 6 && group.get("en").identity.world === world,
      );
      assert.ok(eligible.length >= 5, world);
      const selected = Array.from(
        { length: 5 },
        (_, i) => eligible[Math.floor(((eligible.length - 1) * i) / 4)],
      );
      for (const language of contentLocales) {
        const expected = new Set();
        for (const group of selected)
          expected.add(await publishTestQuestion(group.get(language)));
        const config = trainingConfigSchema.parse({
          rootIds: [categories.get(world)],
          language,
          difficulties: questionDifficulties,
          trainingMode: "BOT_DUEL",
          questionCount: 5,
          autoStart: true,
          bots: [{ difficulty: "CASUAL", personality: null }],
        });
        assert.equal(
          (await engine.trainingAvailability(actor, config)).available,
          5,
        );
        const { matchId } = await engine.createTraining(actor, {
          config,
          requestId: randomUUID(),
        });
        const pinned = await getPinned(db, matchId);
        assert.deepEqual(
          new Set(pinned.map((row) => row.questionId)),
          expected,
        );
        assert.ok(pinned.every((row) => row.snapshot.language === language));
        await engine.change(actor, matchId, "cancel", randomUUID());
        starts++;
      }
      t.diagnostic(world + " · " + starts + " starts");
    }
    assert.equal(starts, 144);
    if (balanced)
      await checkBankDuel(
        env.database,
        actor,
        await actorFor(db, opponentId),
        groups,
      );
  },
);

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  actorFor,
  clockFixture,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { gameLimits } from "../packages/shared/dist/game.js";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
const id = () => randomUUID();
async function batch(items, fn) {
  const outcomes = [];
  for (let i = 0; i < items.length; i += 10)
    outcomes.push(...(await Promise.all(items.slice(i, i + 10).map(fn))));
  return outcomes;
}

test(
  "isolated load delivers bot plans for 1, 10 and 50 matches",
  { timeout: 130000 },
  async (t) => {
    const env = await authEnvironment(t);
    const users = await editorialFixture(env);
    const db = new PrismaClient({
      datasourceUrl: env.database.databaseUrl,
      log: [{ emit: "event", level: "query" }],
    });
    t.after(() => db.$disconnect());
    const child = await subcategory(db, users.category.id);
    await publishFixture(db, users.editor, users.admin, child.id);
    let queries = 0;
    db.$on("query", () => queries++);
    const clock = await clockFixture({ db });
    const { engine } = clock;
    for (const count of [1, 10, 50]) {
      const actors = await batch(
        Array.from({ length: count }, id),
        async (identifier) => {
          const username =
            "load_" + identifier.replaceAll("-", "").slice(0, 20);
          const user = await db.user.create({
            data: {
              username,
              email: username + "@example.test",
              emailVerified: true,
              settings: {create:{language:"de"}},
              profile: { create: { displayName: "Isolierter Lasttest" } },
            },
          });
          return actorFor(db, user.id);
        },
      );
      async function measure(task) {
        const sql = queries,
          start = performance.now();
        const result = await task();
        return {
          ms: Math.round((performance.now() - start) * 10) / 10,
          queries: queries - sql,
          result,
        };
      }
      const matches = await measure(() =>
        batch(actors, (actor) =>
          engine.createTraining(actor, {
            requestId: id(),
            config: {
              trainingMode: "BOT_DUEL",
              bots: [{ personality: "ATLAS", difficulty: "CASUAL" }],
              questionCount: 1,
              categoryIds: [child.id],
              answerMs: 5000,
              preparationMs: 100,
              revealMs: 100,
            },
          }),
        ),
      );
      await batch(
        matches.result.map(({ matchId }, i) => ({ matchId, actor: actors[i] })),
        async ({ matchId, actor }) => {
          await engine.change(actor, matchId, "ready", id());
          await engine.change(actor, matchId, "start", id());
        },
      );
      async function tick() {
        for (let i = 0; i < Math.ceil(count / gameLimits.schedulerBatch); i++)
          await engine.advanceDue();
      }
      clock.forward(100);
      const opening = await measure(tick);
      clock.forward(4999);
      const delivery = await measure(tick);
      clock.forward(1);
      const resolution = await measure(tick);
      clock.forward(100);
      await tick();
      await tick();
      const ids = matches.result.map(({ matchId }) => matchId);
      assert.equal(
        await db.botTurn.count({ where: { matchId: { in: ids } } }),
        count,
      );
      assert.equal(
        await db.playerAnswer.count({ where: { matchId: { in: ids } } }),
        count * 2,
      );
      assert.equal(
        await db.matchResult.count({ where: { matchId: { in: ids } } }),
        count * 2,
      );
      console.log(
        JSON.stringify({
          matches: count,
          creationMs: matches.ms,
          creationSql: matches.queries,
          openingMs: opening.ms,
          openingSql: opening.queries,
          deliveryMs: delivery.ms,
          deliverySql: delivery.queries,
          resolutionMs: resolution.ms,
          resolutionSql: resolution.queries,
          heapMiB: Math.round(process.memoryUsage().heapUsed / 104857.6) / 10,
        }),
      );
    }
  },
);

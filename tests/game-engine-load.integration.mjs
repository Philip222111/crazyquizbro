import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { test } from "node:test";
import { gameLimits } from "../packages/shared/dist/game.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import {
  actorFor,
  clockFixture,
  config,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { Prisma, PrismaClient } = require("@prisma/client");

async function batch(items, work) {
  const result = [];
  for (let index = 0; index < items.length; index += 10)
    result.push(
      ...(await Promise.all(items.slice(index, index + 10).map(work))),
    );
  return result;
}
async function timed(work) {
  const start = performance.now();
  const value = await work();
  return { value, ms: Math.round((performance.now() - start) * 10) / 10 };
}
test(
  "isolated load fixture: 1, 10 and 50 concurrently active reference matches",
  { timeout: 120000 },
  async (t) => {
    const env = await authEnvironment(t);
    const users = await editorialFixture(env);
    const db = new PrismaClient({
      datasourceUrl: env.database.databaseUrl,
      log: [{ level: "query", emit: "event" }],
    });
    t.after(() => db.$disconnect());
    let queries = 0;
    db.$on("query", () => {
      queries++;
    });
    const clock = await clockFixture({ db });
    const child = await subcategory(db, users.category.id);
    await publishFixture(db, users.editor, users.admin, child.id);
    const { engine } = clock;
    const request = (actor, matchId, kind) =>
      engine.change(actor, matchId, kind, randomUUID());
    const fill = async (target) => {
      for (
        let offset = 0;
        offset < Math.ceil(target / gameLimits.schedulerBatch);
        offset++
      )
        await engine.advanceDue();
    };
    for (const count of [1, 10, 50]) {
      const actors = await batch(
        Array.from({ length: count }, () => randomUUID()),
        async (id) => {
          const name = "load_" + id.replaceAll("-", "").slice(0, 20);
          const user = await db.user.create({
            data: {
              username: name,
              email: name + "@example.test",
              emailVerified: true,
              settings: {create:{language:"de"}},
              profile: {
                create: { displayName: "Isoliertes Engine-Testkonto" },
              },
            },
          });
          return actorFor(db, user.id);
        },
      );
      const before = queries;
      const creation = await timed(() =>
        batch(actors, async (actor) => {
          const { matchId } = await engine.create(actor, {
            requestId: randomUUID(),
            config: config({ categoryIds: [child.id] }),
            invitees: [],
          });
          return { actor, matchId };
        }),
      );
      const createQueries = queries - before;
      await batch(creation.value, async ({ actor, matchId }) => {
        await request(actor, matchId, "ready");
        await request(actor, matchId, "start");
      });
      clock.forward(100);
      await fill(count);
      const live = await batch(creation.value, async (entry) => ({
        ...entry,
        round: (await engine.get(entry.actor, entry.matchId)).round,
      }));
      assert.ok(live.every(({ round }) => round.phase === "QUESTION_ACTIVE"));
      const beforeAnswers = queries;
      const answers = await timed(() =>
        batch(live, ({ actor, matchId, round }) =>
          engine.answer(actor, matchId, round.id, {
            requestId: randomUUID(),
            optionId: round.question.options[0].id,
          }),
        ),
      );
      const answerQueries = queries - beforeAnswers;
      const matchIds = live.map(({ matchId }) => matchId);
      assert.equal(
        await db.matchRound.count({
          where: { matchId: { in: matchIds }, gamePhase: "RESOLVED" },
        }),
        count,
      );
      clock.forward(100);
      const beforeFinalization = queries;
      const finalization = await timed(async () => {
        await fill(count);
        await fill(count);
      });
      const finalizationQueries = queries - beforeFinalization;
      assert.equal(
        await db.playerAnswer.count({ where: { matchId: { in: matchIds } } }),
        count,
      );
      assert.equal(
        await db.playerAnswer.count({
          where: {
            matchId: { in: matchIds },
            scoreBreakdown: { not: Prisma.DbNull },
          },
        }),
        count,
      );
      assert.equal(
        await db.matchResult.count({
          where: {
            matchId: { in: matchIds },
            scoreSummary: { not: Prisma.DbNull },
          },
        }),
        count,
      );
      assert.equal(
        await db.gameEvent.count({
          where: { matchId: { in: matchIds }, type: "MATCH_COMPLETED" },
        }),
        count,
      );
      assert.equal(
        await db.match.count({
          where: { id: { in: matchIds }, gamePhase: "COMPLETED" },
        }),
        count,
      );
      console.log(
        JSON.stringify({
          activeMatches: count,
          createMs: creation.ms,
          answerMs: answers.ms,
          finalizeMs: finalization.ms,
          createQueries,
          answerQueries,
          finalizationQueries,
          lostOrDuplicateAnswers: 0,
          heapMiB:
            Math.round((process.memoryUsage().heapUsed / 1024 ** 2) * 10) / 10,
        }),
      );
    }
  },
);

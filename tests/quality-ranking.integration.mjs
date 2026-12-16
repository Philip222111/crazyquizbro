import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  leaderboard,
  seasonBoard,
  progress,
  progressSummary,
} from "../apps/server/dist/game/core-rating.js";
import {
  selectOpponents,
  CoreOnline,
} from "../apps/server/dist/game/core-online.js";
import {
  leaderboardSchema,
  personalSeasonSchema,
  progressSummarySchema,
} from "../packages/shared/dist/game.js";
import {
  actorFor,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient, Prisma } = require("@prisma/client");

async function isolated(t, size) {
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  database.migrate();
  const db = new PrismaClient({
    datasourceUrl: database.databaseUrl,
    log: [{ level: "query", emit: "event" }],
  });
  t.after(() => db.$disconnect());
  let queries = 0;
  db.$on("query", () => queries++);
  const ids = Array.from({ length: size }, () => randomUUID()).sort();
  await db.user.createMany({
    data: ids.map((id, i) => ({
      id,
      username: "tester_" + i,
      email: "ranking" + i + "@example.test",
      emailVerified: true,
    })),
  });
  await db.playerProfile.createMany({
    data: ids.map((userId, i) => ({ userId, displayName: "Test " + i })),
  });
  await db.userSettings.createMany({
    data: ids.map((userId) => ({
      userId,
      profileVisibility: "PUBLIC",
      language: "en",
    })),
  });
  return { db, ids, count: () => queries };
}

test("Q3-064–067 and Q3-087 public ties, private rating and the personal season beyond the visible rows", async (t) => {
  const { db, ids, count } = await isolated(t, 102);
  const now = new Date();
  const match = await db.match.create({
    data: {
      mode: "RANKED",
      ranked: true,
      ruleVersion: "fixture",
      creatorId: ids[0],
      gameConfig: { mode: "RANKED" },
      status: "COMPLETED",
      gamePhase: "COMPLETED",
      createdAt: now,
      endedAt: now,
    },
  });
  const rows = ids.map((playerId, index) => ({
    id: randomUUID(),
    playerId,
    matchId: match.id,
    outcome: "WON",
    ratingDelta: index < 99 ? 16 : index === 101 ? 0 : 1,
  }));
  await db.matchParticipant.createMany({
    data: rows.map(({ id, playerId, matchId, outcome }) => ({
      id,
      playerId,
      matchId,
      outcome,
    })),
  });
  await db.matchResult.createMany({
    data: rows.map(({ id: participantId, matchId, outcome, ratingDelta }) => ({
      participantId,
      matchId,
      outcome,
      ratingDelta,
      placement: 1,
    })),
  });
  await db.coreRating.createMany({
    data: rows.map(({ playerId: userId, ratingDelta }) => ({
      userId,
      value: 1000 + ratingDelta,
      matches: 1,
    })),
  });
  const board = leaderboardSchema.parse(await leaderboard(db));
  assert.equal(board.length, 100);
  assert.equal(board.at(-1).id, ids[99]);
  assert.equal(board.at(-1).position, 100);
  const season = personalSeasonSchema.parse(
    await seasonBoard(db, now, ids[100]),
  );
  assert.deepEqual(season.rows, board);
  assert.equal(season.own.position, 100);
  assert.equal(season.own.id, ids[100]);
  assert.equal((await seasonBoard(db, now, ids[101])).own.position, 102);
  await db.userSettings.update({
    where: { userId: ids[0] },
    data: { profileVisibility: "PRIVATE" },
  });
  assert.equal((await seasonBoard(db, now, ids[101])).own.position, 101);
  assert.equal((await seasonBoard(db, now, ids[0])).own, null);
  const before = count();
  const short = progressSummarySchema.parse(await progressSummary(db, ids[0]));
  assert.equal(count() - before, 2);
  const full = await progress(db, ids[0]);
  assert.deepEqual(progressSummarySchema.parse(full), short);
  assert.equal(short.rank, null);
  assert.equal(short.savedRating, 1016);
  assert.ok(!(await leaderboard(db)).some((row) => row.id === ids[0]));
  await db.userSettings.update({
    where: { userId: ids[0] },
    data: { profileVisibility: "PUBLIC" },
  });
  assert.equal((await progressSummary(db, ids[0])).rank.value, 1016);
});

test(
  "Q3-055 and Q3-089 bounded paging skips 64 incompatible candidates and permits one pairing",
  { timeout: 90000 },
  async (t) => {
    const { db, ids, count } = await isolated(t, 68);
    const now = new Date();
    const config = { mode: "UNRANKED", capacity: 2, questionCount: 10 };
    await db.coreQueue.createMany({
      data: ids.slice(1, 66).map((userId, i) => ({
        userId,
        mode: config.mode,
        capacity: 2,
        rating: 1000,
        language: i < 64 ? "fr" : "en",
        queuedAt: now,
        expiresAt: new Date(now.getTime() + 180000),
      })),
    });
    const start = count();
    const match = await selectOpponents(db, now, ids[0], 1000, config, "en");
    const queries = count() - start;
    t.diagnostic(
      "65 candidates / " +
        queries +
        " queries; previous first page alone required 128 membership checks.",
    );
    assert.deepEqual(match.members, [ids[0], ids[65]]);
    assert.ok(queries <= 8);
    await db.coreBlock.createMany({
      data: ids.slice(1, 65).map((userId) => ({ userId, blockedId: ids[0] })),
    });
    assert.deepEqual(
      (await selectOpponents(db, now, ids[0], 1000, config, "en")).members,
      match.members,
    );
    const root = await db.category.create({
      data: {
        slug: "qa",
        name: "QA",
        description: "Test",
        iconRef: "book",
        themeColor: "#aabbcc",
      },
    });
    const child = await subcategory(db, root.id);
    for (let i = 0; i < 10; i++)
      await publishFixture(db, { id: ids[66] }, { id: ids[67] }, child.id, {
        language: "en",
      });
    const core = new CoreOnline({ db });
    const actor = await actorFor(db, ids[0]);
    const pair = await Promise.all(
      [1, 2].map(() => core.enqueue(actor, "UNRANKED", 2, "en")),
    );
    assert.equal(pair[0].status, "matched");
    assert.deepEqual(pair[0], pair[1]);
    assert.equal(await db.match.count(), 1);
  },
);

// Explicit load probe: synthetic, two players per completed match. Use a fixed
// UTC quarter to keep the distribution stable even on the first day of a season.
test(
  "Q3-088 PostgreSQL plans for 10k and 100k ranked results",
  { timeout: 180000 },
  async (t) => {
    const { db, ids, count } = await isolated(t, 1000);
    const now = new Date("2026-11-01T00:00:00Z");
    await db.$executeRaw`CREATE TABLE "RankingLoad" AS
    SELECT id, row_number() OVER (ORDER BY id) - 1 AS n FROM "User"`;
    await db.$executeRaw`INSERT INTO "CoreRating" ("userId",value,matches)
    SELECT id,1000,0 FROM "RankingLoad"`;
    let previous = 0;
    for (const total of [10000, 100000]) {
      await db.$executeRaw`INSERT INTO "Match" (id,mode,ranked,"ruleVersion",status,"gamePhase","creatorId","gameConfig","createdAt","endedAt")
      SELECT md5('qa'||i)::uuid,'RANKED',true,'fixture','COMPLETED','COMPLETED',u.id,
        '{"mode":"RANKED","questionCount":10}'::jsonb,
        ${now}::timestamptz - i*interval '30s', ${now}::timestamptz - i*interval '30s' + interval '20s'
      FROM generate_series(${previous / 2 + 1}::int,${total / 2}::int) i
      JOIN "RankingLoad" u ON u.n=(i-1)%1000`;
      await db.$executeRaw`INSERT INTO "MatchParticipant" (id,"matchId","playerId",outcome)
      SELECT gen_random_uuid(),md5('qa'||i)::uuid,u.id,
        (CASE WHEN i%7=0 THEN 'DRAW' WHEN side=0 THEN 'WON' ELSE 'LOST' END)::"Outcome"
      FROM generate_series(${previous / 2 + 1}::int,${total / 2}::int) i CROSS JOIN generate_series(0,1) side
      CROSS JOIN "RankingLoad" u WHERE u.n=(i-1+side*43)%1000`;
      await db.$executeRaw`INSERT INTO "MatchResult" (id,"matchId","participantId",outcome,placement,"ratingDelta","scoreSummary")
      SELECT gen_random_uuid(),p."matchId",p.id,p.outcome,
        CASE WHEN p.outcome='LOST' THEN 2 ELSE 1 END,
        CASE WHEN p.outcome='WON' THEN 16 WHEN p.outcome='LOST' THEN -16 ELSE 0 END,
        '{"correct":6,"gradedRounds":10,"total":600}'::jsonb
      FROM "MatchParticipant" p WHERE NOT EXISTS(
        SELECT 1 FROM "MatchResult" mr WHERE mr."matchId"=p."matchId" AND mr."participantId"=p.id
      )`;
      await db.$executeRaw`UPDATE "CoreRating" r SET value=q.value,matches=q.matches
      FROM (SELECT p."playerId",1000+sum(mr."ratingDelta") AS value,count(*) AS matches
        FROM "MatchParticipant" p JOIN "MatchResult" mr ON p.id=mr."participantId" GROUP BY 1) q
      WHERE r."userId"=q."playerId"`;
      previous = total;
      assert.equal(await db.matchResult.count(), total);
      await db.$executeRaw`ANALYZE "Match", "MatchResult", "MatchParticipant", "CoreRating"`;
      const plans = [];
      const explained = {
        async $queryRaw(strings, ...args) {
          const sql = Prisma.sql(strings, ...args);
          const rows =
            await db.$queryRaw`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${sql}`;
          const plan = rows[0]["QUERY PLAN"][0];
          const operations = new Set();
          function visit(node) {
            operations.add(node["Node Type"]);
            node.Plans?.forEach(visit);
          }
          visit(plan.Plan);
          plans.push({
            ms: plan["Execution Time"],
            buffers: plan.Plan["Shared Hit Blocks"],
            operations: [...operations],
          });
          return [];
        },
      };
      await leaderboard(explained);
      await seasonBoard(explained, now);
      const world = leaderboardSchema.parse(await leaderboard(db));
      assert.equal(world.length, 100);
      const viewer = world[0].id;
      const current = await seasonBoard(db, now, viewer);
      assert.deepEqual(current.rows, world);
      assert.equal(current.own.matches, total / ids.length);
      await db.userSettings.update({
        where: { userId: viewer },
        data: { profileVisibility: "PRIVATE" },
      });
      assert.equal((await seasonBoard(db, now, viewer)).own, null);
      assert.ok(!(await leaderboard(db)).some((row) => row.id === viewer));
      await db.userSettings.update({
        where: { userId: viewer },
        data: { profileVisibility: "PUBLIC" },
      });
      const measures = [];
      for (const read of [progressSummary, progress]) {
        const before = count(),
          start = performance.now();
        const value = await read(db, viewer);
        measures.push({
          queries: count() - before,
          ms: Math.round(performance.now() - start),
          bytes: JSON.stringify(value).length,
        });
        assert.equal(value.matches, total / ids.length);
      }
      t.diagnostic(
        JSON.stringify({
          total,
          world: plans[0],
          season: plans[1],
          summary: measures[0],
          profile: measures[1],
        }),
      );
    }
  },
);

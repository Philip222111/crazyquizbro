import assert from "node:assert/strict";
import { test } from "node:test";
import {
  teamCapacities,
  leaderboardSchema,
} from "../packages/shared/dist/game.js";
import { rateMatch } from "../apps/server/dist/game/core-rating.js";
import { assignTeams } from "../apps/server/dist/game/teams.js";

test("Q3-067/090 unknown history is distinct from zero and invalid ranking records are rejected", () => {
  const row = {
    id: "00000000-0000-4000-8000-000000000001",
    username: "qa",
    displayName: "QA",
    value: 1460,
    matches: 3,
    position: 100,
    winRate: null,
    outcomes: null,
  };
  assert.equal(leaderboardSchema.parse([row])[0].winRate, null);
  for (const change of [
    { winRate: undefined },
    { matches: "3" },
    { winRate: 0 },
    { outcomes: { wins: 2, losses: 0, draws: 1 }, winRate: 0.5 },
  ]) {
    assert.equal(
      leaderboardSchema.safeParse([{ ...row, ...change }]).success,
      false,
    );
  }
});

test("Q3-056 reproducible team rating gaps and queue waits across all sizes", async (t) => {
  // One pool per format. Arrivals every 1–12 seconds, ratings span 700–1499,
  // all users compatible except for the 250-point band and 180s expiry.
  let seed = 56;
  function next(range) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 2 ** 32) * range);
  }
  const distribution = (values) => {
    values.sort((a, b) => a - b);
    return [0.5, 0.95, 1].map((q) =>
      Number(values[Math.ceil(q * values.length) - 1].toFixed(2)),
    );
  };
  for (const capacity of teamCapacities) {
    let queue = [],
      now = 0,
      expired = 0;
    const waits = [],
      gaps = [],
      optimal = [];
    for (let i = 0; i < 2000; i++) {
      now += 1 + next(12);
      const incoming = {
        id: i,
        playerId: i,
        userId: i,
        value: 700 + next(800),
        joined: now,
      };
      const alive = queue.filter((p) => now - p.joined < 180);
      expired += queue.length - alive.length;
      queue = alive;
      const selected = [incoming];
      for (const p of queue) {
        const ratings = [p, ...selected].map((row) => row.value);
        if (Math.max(...ratings) - Math.min(...ratings) <= 250)
          selected.push(p);
        if (selected.length === capacity) break;
      }
      if (selected.length !== capacity) {
        queue.push(incoming);
        continue;
      }
      queue = queue.filter((p) => !selected.includes(p));
      waits.push(...selected.map((p) => now - p.joined));
      const teamA = new Set();
      await assignTeams(
        {
          matchParticipant: {
            findMany: async () => [...selected],
            update: async ({ where, data }) => {
              if (data.team === "A") teamA.add(where.id);
            },
          },
          coreRating: { findMany: async () => selected },
        },
        { id: "fixture", ranked: true },
        capacity,
      );
      const gap = (member) =>
        (Math.abs(
          selected.reduce(
            (s, p, index) => s + (member(index) ? 1 : -1) * p.value,
            0,
          ),
        ) *
          2) /
        capacity;
      const actual = gap((index) => teamA.has(selected[index].id));
      let best = Infinity;
      for (let mask = 1; mask < 1 << capacity; mask += 2) {
        if (mask.toString(2).replaceAll("0", "").length !== capacity / 2)
          continue;
        best = Math.min(
          best,
          gap((index) => mask & (1 << index)),
        );
      }
      assert.ok(actual >= best && actual <= 250);
      gaps.push(actual);
      optimal.push(best);
    }
    assert.ok(gaps.length > 100);
    t.diagnostic(
      JSON.stringify({
        capacity,
        groups: gaps.length,
        expired,
        waiting: queue.length,
        p50_p95_max: {
          gap: distribution(gaps),
          optimal: distribution(optimal),
          waitSeconds: distribution(waits),
        },
      }),
    );
  }
});

test("Q3-068 settled changes reconstruct the original and final points for wins, losses and draws", async () => {
  const a = "00000000-0000-4000-8000-000000000001";
  const b = "00000000-0000-4000-8000-000000000002";
  const players = [
    { id: "p1", playerId: a, team: "A" },
    { id: "p2", playerId: b, team: "B" },
  ];
  for (const [outcome, opposite, expected] of [
    ["WON", "LOST", 20],
    ["LOST", "WON", -12],
    ["DRAW", "DRAW", 4],
  ]) {
    const values = new Map([
      [a, 1000],
      [b, 1100],
    ]);
    const tx = {
      matchParticipant: { findMany: async () => players },
      coreRating: {
        upsert: async () => {},
        update: async ({ where, data }) =>
          values.set(
            where.userId,
            values.get(where.userId) + data.value.increment,
          ),
      },
      $queryRaw: async (strings) =>
        strings.join("").includes('"User"')
          ? [{ id: a }, { id: b }]
          : [...values].map(([userId, value]) => ({ userId, value })),
    };
    const changes = await rateMatch(tx, "fixture", [
      { participantId: "p1", outcome },
      { participantId: "p2", outcome: opposite },
    ]);
    assert.deepEqual(changes.get("p1"), { before: 1000, change: expected });
    assert.deepEqual(changes.get("p2"), { before: 1100, change: -expected });
    for (const { id, playerId } of players) {
      const { before, change } = changes.get(id);
      assert.equal(before + change, values.get(playerId));
    }
  }
});

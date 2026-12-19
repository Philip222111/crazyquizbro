import assert from "node:assert/strict";
import { test } from "node:test";
import { teamCapacities } from "../packages/shared/dist/game.js";
import { assignTeams } from "../apps/server/dist/game/teams.js";
import { selectOpponents } from "../apps/server/dist/game/core-opponents.js";
import { friendKey } from "../apps/server/dist/game/online-membership.js";

const locales = ["de", "en", "it", "fr", "es", "pt"];
const sharedPool = [
  { locales, facts: Array.from({ length: 10 }, (_, i) => "fact" + i) },
];
const quantile = (list, ratio) =>
  list.toSorted((a, b) => a - b)[Math.ceil(list.length * ratio) - 1] ?? null;

async function run(population, mode, capacity) {
  // One synthetic arrival stream per population, reset for every mode and
  // format. Time is virtual. Only the persistence boundary is simulated.
  let seed = 1901;
  function random(limit) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 2 ** 32) * limit);
  }
  const players = Array.from({ length: population }, (_, id) => ({
    userId: String(id).padStart(3, "0"),
    rating: 700 + random(800),
    language: locales[id % locales.length],
    available: 0,
  }));
  const excluded = new Set();
  const friends = new Set();
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const key = friendKey(players[i].userId, players[j].userId);
      if (j === i + 1 && i % 2 === 0) friends.add(key);
      else if (random(20) === 0) excluded.add(key);
    }
  }
  const seen = new Set(),
    waiting = new Map(),
    gaps = [],
    delays = [];
  let blocks = 0,
    expired = 0,
    cancelled = 0,
    repeated = 0,
    friendPairs = 0,
    mixed = 0,
    pairs = 0;
  const tx = {
    coreQueue: {
      findMany: async ({ where, take }) => {
        const queue = [...waiting.values()].filter(
          (row) =>
            !where.rating ||
            (row.rating >= where.rating.gte && row.rating <= where.rating.lte),
        );
        // Each rate is chosen so at most one page falls in the 180 s window.
        assert.ok(queue.length < take);
        return queue;
      },
    },
    coreBlock: {
      findMany: async ({ where }) => {
        const ids = where.OR[0].userId.in;
        const result = [];
        for (const [i, userId] of ids.entries()) {
          for (const blockedId of ids.slice(i + 1)) {
            if (excluded.has(friendKey(userId, blockedId)))
              result.push({ userId, blockedId });
          }
        }
        blocks += result.length;
        return result;
      },
    },
    $queryRaw: async (strings) =>
      strings.join("").includes('"MatchParticipant"') ? [] : sharedPool,
  };
  let second = 0;
  const attempts = 720;
  for (let i = 0; i < attempts; i++) {
    second += population === 24 ? 15 + random(18) : 3 + random(5);
    for (const [id, row] of waiting) {
      if (row.until <= second) {
        if (row.abort) cancelled++;
        else expired++;
        waiting.delete(id);
      }
    }
    const next = players.filter(
      (p) => p.available <= second && !waiting.has(p.userId),
    );
    assert.ok(next.length > 0);
    const player = next[random(next.length)];
    const now = new Date(second * 1000);
    const { members } = await selectOpponents(
      tx,
      now,
      player.userId,
      player.rating,
      { mode, capacity, questionCount: 10 },
      player.language,
    );
    if (members.length < capacity) {
      const abort = i % 8 === 0;
      waiting.set(player.userId, {
        ...player,
        entered: second,
        until: second + (abort ? 45 : 180),
        abort,
      });
      continue;
    }
    const lineup = members.map((userId) => players[Number(userId)]);
    assert.equal(new Set(members).size, capacity);
    if (new Set(lineup.map((p) => p.language)).size > 1) mixed++;
    if (mode === "RANKED") {
      const ratings = lineup.map((p) => p.rating);
      assert.ok(Math.max(...ratings) - Math.min(...ratings) <= 250);
    }
    const sides = new Map();
    await assignTeams(
      {
        coreRating: {
          findMany: async () =>
            lineup.map((p) => ({ userId: p.userId, value: p.rating })),
        },
        matchParticipant: {
          findMany: async () =>
            lineup.map((p) => ({ id: p.userId, playerId: p.userId })),
          update: async ({ where, data }) => sides.set(where.id, data.team),
        },
      },
      { id: "synthetic", ranked: mode === "RANKED" },
      capacity,
    );
    const teams = ["A", "B"].map((team) =>
      lineup.filter((p) => sides.get(p.userId) === team),
    );
    assert.ok(teams.every((members) => members.length === capacity / 2));
    const average = (team) =>
      team.reduce((sum, p) => sum + p.rating, 0) / team.length;
    gaps.push(Math.abs(average(teams[0]) - average(teams[1])));
    for (const [index, userId] of members.entries()) {
      delays.push(second - (waiting.get(userId)?.entered ?? second));
      waiting.delete(userId);
      players[Number(userId)].available = second + 45;
      for (const other of members.slice(index + 1)) {
        const key = friendKey(userId, other);
        assert.ok(!excluded.has(key));
        if (sides.get(userId) === sides.get(other)) continue;
        pairs++;
        if (seen.has(key)) repeated++;
        if (friends.has(key)) friendPairs++;
        seen.add(key);
      }
    }
  }
  assert.equal(delays.length + waiting.size + expired + cancelled, attempts);
  assert.ok(delays.every((delay) => delay < 180));
  assert.ok(blocks > 0);
  return {
    population,
    mode,
    capacity,
    groups: gaps.length,
    expired,
    cancelled,
    waiting: waiting.size,
    mixed,
    pairs,
    repeated,
    friendPairs,
    p50: quantile(delays, 0.5),
    p95: quantile(delays, 0.95),
    gap95: gaps.length ? Math.round(quantile(gaps, 0.95)) : null,
  };
}

for (const population of [24, 240]) {
  for (const capacity of teamCapacities) {
    test(
      "F01 queue simulation, population " +
        population +
        ", capacity " +
        capacity,
      async (t) => {
        for (const mode of ["RANKED", "UNRANKED"]) {
          const result = await run(population, mode, capacity);
          // A slow stream can exhaust the 180 s search without any valid
          // group. Keep that result visible instead of imputing zero wait.
          if (population === 240) assert.ok(result.groups > 0);
          if (result.groups > 0) {
            assert.ok(result.mixed > 0);
            assert.equal(result.pairs, result.groups * (capacity / 2) ** 2);
          } else {
            assert.ok(result.expired > 0);
            assert.equal(result.p95, null);
            assert.equal(result.gap95, null);
            assert.equal(result.pairs, 0);
          }
          t.diagnostic(JSON.stringify(result));
        }
      },
    );
  }
}

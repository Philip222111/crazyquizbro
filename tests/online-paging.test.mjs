import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { selectOpponents } from "../apps/server/dist/game/core-online.js";

test("F01 read the shared pool only once across mixed-language team pages", async () => {
  const host = randomUUID();
  const now = new Date();
  const waiting = Array.from({ length: 130 }, (_, i) => ({
    userId: randomUUID(),
    queuedAt: new Date(now.getTime() - 18000 + i),
    rating: 1000,
    language: i === 128 ? "fr" : i === 129 ? "pt" : i === 0 ? "de" : "it",
  }));
  const facts = Array.from({ length: 10 }, () => randomUUID());
  let pages = 0;
  let availabilityChecks = 0;
  let commonReads = 0;
  const tx = {
    coreQueue: {
      async findMany({ take, where }) {
        assert.equal(take, 64);
        assert.equal(where.userId.not, host);
        assert.equal(where.expiresAt.gt, now);
        assert.equal(where.user.settings.profileVisibility, "PUBLIC");
        if (pages) {
          const previous = waiting[pages * take - 1];
          assert.equal(where.OR[1].userId.gt, previous.userId);
        }
        return waiting.slice(pages * take, ++pages * take);
      },
    },
    coreBlock: { findMany: async () => [] },
    async $queryRaw(strings) {
      if (strings.join(" ").includes('"MatchParticipant"')) {
        availabilityChecks++;
        return [];
      }
      commonReads++;
      return [{ locales: ["en", "de", "fr", "pt"], facts }];
    },
  };
  const selection = await selectOpponents(
    tx,
    now,
    host,
    1000,
    {
      mode: "RANKED",
      capacity: 4,
      questionCount: 10,
    },
    "en",
  );
  assert.deepEqual(selection.members, [
    host,
    waiting[0].userId,
    waiting[128].userId,
    waiting[129].userId,
  ]);
  assert.deepEqual([...selection.choices.values()], ["en", "de", "fr", "pt"]);
  assert.deepEqual(selection.facts, facts);
  assert.deepEqual(
    { pages, availabilityChecks, commonReads },
    { pages: 3, availabilityChecks: 3, commonReads: 1 },
  );
});

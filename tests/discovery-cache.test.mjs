import { test } from "node:test";
import assert from "node:assert/strict";
import { discoveryCache } from "../apps/server/src/common/discovery-cache.ts";

test("a slow discovery read outlives TTL, then expires and recovers after rejection", async () => {
  let now = 0,
    calls = 0;
  const gate = Promise.withResolvers();
  const read = discoveryCache(
    async () => {
      if (++calls === 1) return gate.promise;
      if (calls === 2) throw new Error("offline");
      return calls;
    },
    10000,
    () => now,
  );
  const first = read();
  now = 45000;
  for (let i = 0; i < 50; i++) assert.equal(read(), first);
  gate.resolve(1);
  assert.equal(await first, 1);
  now += 9999;
  assert.equal(await read(), 1);
  now++;
  await assert.rejects(read(), /offline/);
  assert.equal(await read(), 3);
});

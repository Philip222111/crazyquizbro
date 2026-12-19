import { test } from "node:test";
import assert from "node:assert/strict";
import { CategoriesService } from "../apps/server/dist/modules/categories/categories.service.js";

test("D02 duplicate category reads share work by depth, never cache failure or stale rows", async () => {
  let queries = 0;
  let gate = Promise.withResolvers();
  const database = {
    db: {
      $queryRaw() {
        queries++;
        return gate.promise;
      },
    },
  };
  const service = new CategoriesService(database, { training: false });
  const reads = Array.from({ length: 40 }, () => service.tree(2));
  reads.push(service.tree(1));
  gate.resolve([{ id: "root", parentId: null }]);
  for (const tree of await Promise.all(reads)) {
    assert.equal(tree.length, 1);
    assert.equal(tree[0].trainingCounts, undefined);
  }
  assert.equal(queries, 2);
  gate = Promise.withResolvers();
  const failed = Promise.all([service.tree(2), service.tree(2)]);
  gate.reject(new Error("unavailable"));
  await assert.rejects(failed, /unavailable/);
  assert.equal(queries, 3);
  gate = Promise.withResolvers();
  gate.resolve([]);
  assert.deepEqual(await service.tree(2), []);
  assert.equal(queries, 4);
});

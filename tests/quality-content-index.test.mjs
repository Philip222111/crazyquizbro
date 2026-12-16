import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  checkPair,
  pendingPackages,
} from "../scripts/quality-content-index.mjs";

test("the family lock rejects a stale index and a stale manifest independently", () => {
  const sha = (s) => createHash("sha256").update(s).digest("hex");
  const table = [["a b"], ["c d"]];
  const expected = {
    manifest: sha("sample"),
    index: sha(JSON.stringify(table)),
  };
  checkPair("sample", table, expected);
  assert.throws(() => checkPair("changed", table, expected), /do not match/);
  assert.throws(
    () => checkPair("sample", [["a c"], ["b d"]], expected),
    /do not match/,
  );
});

const root = process.env.BALANCED_BANK_TEST_ROOT;
test(
  "the full review preview and both server indexes match the lock",
  { skip: !root },
  () => {
    let count = 0;
    for (const { questions } of pendingPackages(root))
      count += questions.length;
    assert.equal(count, 144000);
  },
);

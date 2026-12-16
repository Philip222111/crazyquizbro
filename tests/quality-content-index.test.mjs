import { verifiedSteps } from "../apps/web/src/match/calculation.ts";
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
    let worked = 0;
    for (const { questions } of pendingPackages(root)) {
      count += questions.length;
      const checked = new Map();
      for (const { draft } of questions) {
        const steps = verifiedSteps(
          draft.explanation,
          draft.solution.options.find((o) => o.correct).text,
        );
        if (!steps.length) continue;
        const id = draft.international.canonicalId;
        const group = checked.get(id) ?? {
          languages: new Set(),
          sequences: new Set(),
        };
        group.languages.add(draft.language);
        group.sequences.add(JSON.stringify(steps));
        checked.set(id, group);
      }
      for (const row of checked.values()) {
        assert.equal(row.languages.size, 6, "Incomplete calculation coverage");
        assert.equal(row.sequences.size, 1, "Calculation differs by language");
        worked++;
      }
    }
    assert.equal(worked, 2460);
    assert.equal(count, 144000);
  },
);

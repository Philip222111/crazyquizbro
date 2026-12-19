import test from "node:test";
import assert from "node:assert/strict";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import {
  editorialFlags,
  reviseShortlist,
} from "../scripts/audit-bank-shortlist.mjs";

function sample(id, prompt) {
  return supportedLocales.map((language) => ({
    identity: { category: "topic", revision: 1 },
    draft: {
      language,
      text: prompt,
      difficulty: "EASY",
      international: {
        canonicalId: "SECRET-" + id,
        answerIds: ["a", "b", "c", "d"],
      },
      explanation: "An explanation",
      sources: [{ accessed: "2026-12-10" }],
      solution: {
        options: ["Long enough", "B", "C", "D"].map((text, i) => ({
          text,
          correct: i === 0,
        })),
      },
    },
  }));
}

test("shortlist flags suspicious clues and counts simultaneous length excess only once", () => {
  const row = sample(1, "A long enough prompt")[0];
  assert.deepEqual(editorialFlags(row.draft), {
    excess: 0,
    flags: ["ANSWER_IN_PROMPT", "LONG_CORRECT"],
  });
  row.draft.text = "𝔘".repeat(57);
  const { excess } = editorialFlags(row.draft);
  assert.equal(excess, 1);
  row.draft.solution.options[2].text = "Two words";
  assert.deepEqual(editorialFlags(row.draft).flags, []);
});

test("prioritisation chooses short repairable alternatives with distinct patterns, no private keys", () => {
  const questions = [
    ...sample(1, "Prefix ".repeat(10) + "1"),
    ...sample(2, "Prefix ".repeat(10) + "10"),
    ...sample(3, "Other ".repeat(11)),
    ...sample(4, "Fits"),
  ];
  const out = reviseShortlist(questions, "2026-12-20");
  assert.equal(out.rows.length, 24);
  assert.equal(out.shortages.length, 6);
  assert.ok(
    out.shortages.every(
      (v) => v.need === 4 && v.leads === 2 && v.remaining === 2,
    ),
  );
  assert.equal(out.rows.filter((r) => r.shortlist).length, 12);
  assert.ok(out.rows.slice(0, 6).every((r) => r.shortlist));
  assert.ok(out.rows.slice(6, 12).every((r) => !r.shortlist));
  assert.doesNotMatch(
    JSON.stringify(out),
    /SECRET|Prefix|Long enough|An explanation/,
  );
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { drafts } from "../scripts/content-importers/wikidata-heritage/build.mjs";
import { curated } from "../scripts/content-importers/open-quiz-bank/curated.mjs";
import { dataQuestions } from "../scripts/content-importers/wikidata-coverage/build.mjs";
import { contentLocales } from "../scripts/question-content.mjs";
const labels = (id) =>
  Object.fromEntries(contentLocales.map((l) => [l, id + " " + l]));
test("synthetic domain allocations keep the country identity, dated scope and matched four distinct options", () => {
  const rows = ["AA", "AB", "AC", "AD"].map((iso, i) => ({
    subject: "Q99" + i,
    revision: 2,
    statement: "statement" + i,
    iso,
    code: "." + iso.toLowerCase(),
    labels: labels("Fixture " + i),
  }));
  const result = drafts({ key: "domains", accessed: "2026-12-09", rows }, {});
  assert.equal(result.length, 24);
  assert.equal(result[0].draft.currency.nextReview, "2027-06-01");
  assert.equal(new Set(result[0].draft.international.answerIds).size, 4);
  assert.equal(
    result[0].draft.solution.options.find((o) => o.correct).text,
    "Fixture 0 en",
  );
});
test("dated data literacy derives results from a complete corroborated group and fails closed on changed input", () => {
  const recipients = (n) =>
    Array.from({ length: n }, (_, i) => ({
      subject: "Q1" + i,
      revision: 42,
      statement: "marked fixture",
    }));
  const s = {
    accessed: "2026-12-09",
    years: [
      { year: 2020, code: "che", recipients: recipients(2) },
      { year: 2022, code: "che", recipients: recipients(3) },
    ],
  };
  assert.equal(dataQuestions(s).length, 6);
  assert.equal(
    dataQuestions(s)[0].draft.solution.options.find((o) => o.correct).text,
    "50 %",
  );
  s.years[1].recipients = recipients(7);
  assert.throws(() => dataQuestions(s), /comparison changed/);
});
test("external editorial translations reject a wrong keyed answer or missing source lineage", () => {
  const fact = { id: "fixture", options: ["one", "two", "three", "four"] },
    s = {
      rows: [
        {
          record: { id: "fixture", answer: "different" },
          category: "nature",
          language: "en",
          generatedPath: "marked",
        },
      ],
    };
  assert.throws(() => curated(s, { facts: [fact] }), /Unverified/);
  delete s.rows[0].generatedPath;
  assert.throws(() => curated(s, { facts: [fact] }), /Unverified/);
});

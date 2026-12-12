import assert from "node:assert/strict";
import { test } from "node:test";
import {
  extract,
  topics,
} from "../scripts/content-importers/wikidata-topics/snapshot.mjs";
import { topicDrafts } from "../scripts/content-importers/wikidata-topics/build.mjs";
import { contentLocales } from "../scripts/question-content.mjs";
const ls = (value) =>
  Object.fromEntries(contentLocales.map((l) => [l, value + " " + l]));
const record = (subject, answer) => ({
  subject,
  answer,
  statement: subject + "$fixture",
  revision: 9901,
  refs: ["test-only"],
  labels: ls("Fixture " + subject),
});
const snapshot = (key, rows) => ({
  provider: "Wikidata",
  license: "CC0-1.0",
  accessed: "2026-12-09",
  key,
  rows,
});
function entity() {
  const date = {
    time: "+1887-01-01T00:00:00Z",
    precision: 9,
    calendarmodel: "http://www.wikidata.org/entity/Q1985727",
  };
  const claim = {
    rank: "normal",
    id: "test",
    mainsnak: { datavalue: { value: date } },
    references: [{ hash: "marked-test-reference" }],
  };
  return {
    id: "Q99900001",
    lastrevid: 10,
    labels: Object.fromEntries(
      contentLocales.map((l) => [
        l,
        { value: "Marked synthetic fixture " + l },
      ]),
    ),
    claims: { P571: [claim] },
  };
}
test("historical statements must have one precise referenced date in scope and six labels", () => {
  assert.equal(extract(entity(), topics.clubs).answer, 1887);
  for (const damage of [
    (e) => e.claims.P571.push(e.claims.P571[0]),
    (e) => (e.claims.P571[0].references = []),
    (e) => (e.claims.P571[0].qualifiers = { P999: [] }),
    (e) => (e.claims.P571[0].mainsnak.datavalue.value.precision = 7),
    (e) => delete e.labels.fr,
  ]) {
    const e = entity();
    damage(e);
    assert.equal(extract(e, topics.clubs), undefined);
  }
});
test("localized answers retain identity and questions with dates in subject names are excluded", () => {
  const ok = record("QA", 1887),
    leak = record("QB", 1893);
  leak.labels.en = "Fixture 1893";
  const batch = topicDrafts(snapshot("clubs", [ok, leak]));
  assert.equal(batch.records.length, 1);
  assert.equal(batch.rows.length, 6);
  assert.deepEqual(
    batch.rows.map((r) => r.draft.language),
    contentLocales,
  );
  const withCorrect = batch.rows.map(
    (r) =>
      r.draft.international.answerIds[
        r.draft.solution.options.findIndex((o) => o.correct)
      ],
  );
  assert.equal(new Set(withCorrect).size, 1);
  assert.equal(
    batch.rows[0].draft.solution.options.find((o) => o.correct).text,
    "1880–1889",
  );
});
test("award questions require a complete corroborated recipient list and exclude all co-winners from distractors", () => {
  const rows = [
    record("QA", 1950),
    record("QB", 1950),
    record("QC", 1941),
    record("QD", 1962),
    record("QE", 1969),
  ];
  const data = snapshot("medicine", rows);
  assert.equal(
    topicDrafts(data, {
      years: { 1950: [{ subject: "QA" }, { subject: "QMissing" }] },
    }).rows.length,
    0,
  );
  const { rows: out } = topicDrafts(data, {
    accessed: "2026-12-09",
    years: { 1950: [{ subject: "QA" }, { subject: "QB" }] },
  });
  assert.equal(out.length, 6);
  assert.ok(out[0].draft.explanation.includes("Fixture QB en"));
  assert.ok(
    !out[0].draft.solution.options.some(
      (o) => !o.correct && o.text.includes("QB"),
    ),
  );
});

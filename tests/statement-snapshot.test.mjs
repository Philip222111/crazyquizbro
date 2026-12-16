import test from "node:test";
import assert from "node:assert/strict";
import {
  groupStatements,
  statementQuery,
} from "../scripts/content-importers/wikidata/statement-snapshot.mjs";
import { singleAnswerSubjects } from "../scripts/content-importers/wikidata/qlever-build.mjs";
import { families } from "../scripts/content-importers/wikidata/world-families.mjs";
import { contentLocales } from "../scripts/question-content.mjs";

const rows = (id, target, statement, languages = contentLocales) =>
  languages.map((code) => ({
    subject: { value: "http://www.wikidata.org/entity/" + id },
    value: { value: "http://www.wikidata.org/entity/" + target },
    statement: { value: statement },
    label: { value: "Test " + code, "xml:lang": code },
  }));

test("WDQS combines the six labels, excluding conditional, ambiguous and incomplete input", () => {
  const query = statementQuery(families.psychologistField);
  assert.match(query, /wdt:P106 wd:Q212980/);
  assert.match(query, /pq:P580/);
  assert.match(statementQuery(families.medievalSite), /YEAR\(\?built\) < 1500/);
  assert.throws(() => statementQuery(families.filmYear));
  const result = groupStatements([
    ...rows("Q1", "Q2", "s1"),
    ...rows("Q3", "Q4", "s2"),
    ...rows("Q3", "Q5", "s3"),
    ...rows("Q6", "Q7", "s4", ["en"]),
    ...rows("Q8", "Q8", "s5"),
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].spt.value, "Test pt");
});

test("conflicting Wikidata values reject the entire subject even with a repeated first value", () => {
  assert.deepEqual(
    singleAnswerSubjects([
      { subject: "Q1", answer: 1999 },
      { subject: "Q2", answer: 2020 },
      { subject: "Q1", answer: 2000 },
      { subject: "Q1", answer: 1999 },
    ]),
    new Set(["Q2"]),
  );
});

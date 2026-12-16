import assert from "node:assert/strict";
import { test } from "node:test";
import { contentLocales as languages } from "../scripts/question-content.mjs";
import {
  events,
  sharesName,
} from "../scripts/content-importers/wikidata-relations/build.mjs";
import { firstFact } from "../scripts/content-importers/wikidata-relations/collect.mjs";
const labels = (id) =>
  Object.fromEntries(languages.map((l) => [l, "Synthetic " + id + " " + l]));
test("source checks require all named languages and reject obvious eponym clues", () => {
  assert.ok(sharesName("Fixture Alpha", "Fíxture person"));
  assert.equal(sharesName("Elm", "Physics"), false);
  const claim = {
    id: "test-statement",
    references: [{ hash: "test-only" }],
    mainsnak: { datavalue: { value: { id: "Q100" } } },
  };
  const e = {
    id: "Q99",
    lastrevid: 12,
    claims: { P999: [claim] },
    labels: Object.fromEntries(
      languages.map((l) => [l, { value: "Marked synthetic fixture" }]),
    ),
  };
  assert.equal(firstFact(e, "P999").answer, "Q100");
  assert.equal(firstFact({ ...e, labels: {} }, "P999"), undefined);
  claim.qualifiers = { P1: [] };
  assert.equal(firstFact(e, "P999"), undefined);
});
test("award-year options exclude co-winners even when other years reuse a recipient", () => {
  const recipient = (id) => ({
    subject: id,
    labels: labels(id),
    statement: id + "$test",
    revision: 1,
  });
  const d = {
    accessed: "2026-12-09",
    years: [
      {
        code: "lit",
        year: 2021,
        recipients: [recipient("QA"), recipient("QB")],
      },
      {
        code: "lit",
        year: 2022,
        recipients: [recipient("QB"), recipient("QC")],
      },
      {
        code: "lit",
        year: 2023,
        recipients: [recipient("QD"), recipient("QE")],
      },
    ],
  };
  const out = events(d).filter(
    (r) => r.draft.language === "en" && r.draft.text.includes("2021"),
  );
  assert.equal(out.length, 1);
  assert.ok(out[0].draft.explanation.includes("Synthetic QB en"));
  assert.ok(
    !out[0].draft.solution.options.some(
      (o) => !o.correct && o.text === "Synthetic QB en",
    ),
  );
});

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  languages,
  selectFact,
} from "../scripts/content-importers/wikidata/collect.mjs";

function entity(prop, value) {
  const claim = {
    id: "Q100$example",
    rank: "normal",
    mainsnak: { snaktype: "value", datavalue: { value } },
    references: [],
  };
  return {
    id: "Q100",
    lastrevid: 42,
    labels: Object.fromEntries(
      languages.map((language) => [language, { value: "Fixture " + language }]),
    ),
    claims: { [prop]: [claim] },
  };
}

test("Wikidata facts require an identifiable revision, six labels and one unambiguous value", () => {
  const sample = entity("P170", { id: "Q200" });
  assert.equal(selectFact(sample, "P170").revision, 42);
  const [claim] = sample.claims.P170;
  sample.claims.P170.push({ ...claim, rank: "deprecated" });
  assert.equal(selectFact(sample, "P170").value, "Q200");
  sample.claims.P170.push(claim);
  assert.equal(selectFact(sample, "P170"), null);
  sample.claims.P170 = [{ ...claim, qualifiers: { P580: [] } }];
  assert.equal(selectFact(sample, "P170"), null);
  sample.claims.P170 = [claim];
  delete sample.labels.pt;
  assert.equal(selectFact(sample, "P170"), null);
});

test("Scientific names require native names and restrict qualifiers to nomenclature", () => {
  const e = entity("P225", "Exemplum fictum");
  e.claims.P225[0].qualifiers = {
    P405: [],
    P3831: [{ datavalue: { value: { id: "Q14594740" } } }],
  };
  assert.equal(selectFact(e, "P225"), null);
  e.claims.P1843 = languages.map((language) => ({
    rank: "normal",
    mainsnak: {
      datavalue: { value: { language, text: "Synthetic " + language } },
    },
  }));
  assert.equal(selectFact(e, "P225").labels.it, "Synthetic it");
  e.claims.P225[0].qualifiers.P3831 = [
    { datavalue: { value: { id: "Q999" } } },
  ];
  assert.equal(selectFact(e, "P225"), null);
});

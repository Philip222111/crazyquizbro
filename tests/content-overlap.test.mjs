import { test } from "node:test";
import assert from "node:assert/strict";
import { compare } from "../scripts/content-importers/overlap.mjs";
const row = (key, text) => ({
  identity: { key },
  draft: {
    text,
    solution: {
      format: "MULTIPLE_CHOICE",
      options: [{ text: "Synthetic answer", correct: true }],
    },
    international: {
      canonicalId: key,
      provenance: { source: "wikidata", reference: key },
    },
  },
});
test("cross-package comparison includes normalized text and referenced identities while retaining locale scope", () => {
  const a = row(
      "de.world.one",
      "Synthetic test phrase for a fictional planet?",
    ),
    b = row("de.world.two", "Synthetic test phrase for a fictional planet!");
  b.draft.international = a.draft.international;
  const fr = row("fr.world.two", a.draft.text);
  const report = compare([
    { name: "a", rows: [a] },
    { name: "b", rows: [b, fr] },
  ]);
  assert.equal(report.counts.canonical, 1);
  assert.equal(report.counts.source, 1);
  assert.equal(report.counts.text, 1);
  assert.equal(report.counts.key, 0);
  assert.equal(report.counts.semanticCandidate, 1);
});

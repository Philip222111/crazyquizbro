import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import { contentIdentitySchema, questionContentDraftSchema } from "../packages/shared/dist/questions.js";
import { parseSoloCatalog } from "../apps/server/dist/admin/questions/solo-catalog.js";
import { draftFor } from "./question-fixture.mjs";

test("solo review eligibility requires an exact, source-bound proof for each localized revision", () => {
  const base = draftFor(),
    canonicalId = randomUUID(),
    ids = Array.from({ length: 4 }, () => randomUUID());
  const identity = (code) => ({
    key: code + ".mathematik.fixture",
    world: "mathematik",
    category: "mathematik-fixture",
    revision: 1,
  });
  const question = (language) => ({
    ...base,
    language,
    sources: base.sources.map((s) => ({ ...s, status: "TO_CHECK" })),
    solution: {
      format: "MULTIPLE_CHOICE",
      options: ids.map((_, index) => ({
        text: language + " " + index,
        correct: index === 1,
      })),
    },
    international: {
      canonicalId,
      answerIds: ids,
      languageSpecific: false,
      provenance: {
        source: "mindclash",
        reference: "fixture",
        version: "1",
        license: "MINDCLASH",
      },
    },
  });
  const en = question("en"),
    de = question("de");
  const batch = {
    schemaVersion: 1,
    content: [identity("en"), identity("de")],
    questions: [en, de],
  };
  const catalog = {
    commit: "a".repeat(40),
    base: [batch],
    revisions: [],
    evidence: {},
  };
  const parse = (input) => parseSoloCatalog(JSON.stringify(input));
  assert.equal(parse(catalog).candidates.size, 0);
  const fields = {...en};
  delete fields.categoryId;
  const portable = questionContentDraftSchema.parse(fields);
  const proof = {
    key: identity("en").key,
    revision: 1,
    digest: createHash("sha256")
      .update(JSON.stringify({ identity: contentIdentitySchema.parse(identity("en")), draft: portable }))
      .digest("hex"),
    checked: "2026-01-01",
    answerId: ids[1],
    references: en.sources.map((s) => s.url),
    note: "Documented review in an isolated fixture.",
  };
  const evidenced = { ...catalog, translationEvidence: [proof] };
  assert.deepEqual(
    [...parse(evidenced).candidates.keys()],
    [identity("en").key],
  );
  for (const mismatch of [
    { revision: 2 },
    { digest: "b".repeat(64) },
    { answerId: ids[0] },
    { references: ["https://example.test/wrong"] },
    { key: identity("de").key },
  ])
    assert.throws(() =>
      parse({ ...catalog, translationEvidence: [{ ...proof, ...mismatch }] }),
    );
  assert.throws(() =>
    parse({ ...catalog, translationEvidence: [proof, proof] }),
  );
});

import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  contentIdentitySchema,
  questionContentDraftSchema,
} from "../packages/shared/dist/questions.js";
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
  const fields = { ...en };
  delete fields.categoryId;
  const portable = questionContentDraftSchema.parse(fields);
  const proof = {
    key: identity("en").key,
    revision: 1,
    digest: createHash("sha256")
      .update(
        JSON.stringify({
          identity: contentIdentitySchema.parse(identity("en")),
          draft: portable,
        }),
      )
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
  const next = { ...identity("en"), revision: 2 };
  const revised = {
    ...en,
    text: "Which option belongs to the corrected example?",
  };
  const revisions = [
    { schemaVersion: 1, content: [next], questions: [revised] },
  ];
  const revisedFields = { ...revised };
  delete revisedFields.categoryId;
  const nextProof = {
    ...proof,
    revision: 2,
    digest: createHash("sha256")
      .update(
        JSON.stringify({
          identity: contentIdentitySchema.parse(next),
          draft: questionContentDraftSchema.parse(revisedFields),
        }),
      )
      .digest("hex"),
  };
  const unreviewed = parse({ ...catalog, revisions });
  assert.equal(unreviewed.candidates.size, 0);
  assert.equal(unreviewed.revisions.get(next.key).revision, 2);
  const checked = parse({
    ...catalog,
    revisions,
    translationEvidence: [nextProof],
  });
  assert.equal(checked.candidates.get(next.key).draft.text, revised.text);
  assert.throws(() => parse({ ...evidenced, revisions }));
  const altered = {
    ...revised,
    international: {
      ...revised.international,
      answerIds: [ids[1], ids[0], ids[2], ids[3]],
    },
  };
  assert.throws(() =>
    parse({
      ...catalog,
      revisions: [{ ...revisions[0], questions: [altered] }],
    }),
  );
  assert.throws(() =>
    parse({ ...catalog, revisions: [revisions[0], revisions[0]] }),
  );
  assert.throws(() =>
    parse({
      ...catalog,
      revisions: [{ ...revisions[0], content: [{ ...next, revision: 3 }] }],
    }),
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

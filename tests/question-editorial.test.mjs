import assert from "node:assert/strict";
import { test } from "node:test";
import {
  booleanAnswerLabels,
  questionDraftSchema,
  validateQuestionDraft,
  solutionSchema,
  qualityIssues,
  normalizeQuestionText,
  questionFormats,
} from "../packages/shared/dist/questions.js";
import {
  readQuestionExchange,
  writeQuestionCsv,
} from "../packages/shared/dist/question-exchange.js";
import { draftFor } from "./question-draft-fixture.mjs";

test("true/false answer displays follow the question's own language", () => {
  for (const [language, expected] of Object.entries({
    en: ["True", "False"],
    "de-CH": ["Wahr", "Falsch"],
    fr: ["Vrai", "Faux"],
    it: ["Vero", "Falso"],
    es: ["Verdadero", "Falso"],
    pt: ["Verdadeiro", "Falso"],
  }))
    assert.deepEqual(booleanAnswerLabels(language), expected);
});

test("invalid drafts preserve the same validation paths and produce locale-specific editorial feedback", () => {
  const draft = { ...draftFor(), text: "" };
  const messages = new Set();
  for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
    const result = validateQuestionDraft(draft, locale);
    assert.equal(result.success, false);
    const issue = result.error.issues.find(
      (issue) => issue.path.join(".") === "text",
    );
    assert.ok(issue);
    messages.add(issue.message);
    assert.ok(
      qualityIssues(draft, undefined, locale).some(
        (item) =>
          item.level === "BLOCK" && item.message === "text: " + issue.message,
      ),
    );
  }
  assert.equal(messages.size, 6);
});

const numeric = {
  value: 10,
  unit: "m",
  requireUnit: true,
  decimals: 1,
  absoluteTolerance: 0.1,
  relativeTolerance: 0.01,
};
const asset = {
  id: "36ac8c40-0cf8-4a14-9f83-f5b17d55c218",
  description: "Abnahmemedium",
  altText: "Testabbildung",
  license: "CC0",
  credit: "Testautor",
  source: "https://example.org/media",
};
const solutions = [
  draftFor().solution,
  {
    format: "MULTIPLE_SELECT",
    options: [
      { text: "a", correct: true },
      { text: "b", correct: true },
      { text: "c", correct: false },
    ],
  },
  { format: "TRUE_FALSE", answer: true },
  {
    format: "FREE_TEXT",
    answers: ["Zürich"],
    caseSensitive: false,
    foldUmlauts: true,
    ignorePunctuation: true,
  },
  { format: "NUMBER", ...numeric },
  { format: "ESTIMATE", ...numeric },
  { format: "ORDER", items: ["A", "B"] },
  {
    format: "MATCHING",
    left: [
      { id: "a", text: "A" },
      { id: "b", text: "B" },
    ],
    right: [
      { id: "c", text: "C" },
      { id: "d", text: "D" },
    ],
    pairs: [
      ["a", "c"],
      ["b", "d"],
    ],
  },
  {
    format: "CLOZE",
    template: "{a} und {b}",
    gaps: [
      { id: "a", answers: ["A"] },
      { id: "b", answers: ["B"] },
    ],
  },
  {
    format: "TIMELINE",
    events: [
      { text: "A", year: -10, precision: "APPROXIMATE" },
      { text: "B", year: 100, precision: "DISPUTED" },
    ],
  },
  { format: "IMAGE", asset, answers: ["A"] },
  { format: "AUDIO", asset, answers: ["B"] },
  {
    format: "MAP",
    latitude: 45,
    longitude: 8,
    radiusKm: 10,
    region: "Testregion",
  },
  { format: "HOTSPOT", asset, x: 0.5, y: 0.5, radius: 0.1 },
];

test("fourteen formats have validated contracts and four media formats remain publication-blocked", () => {
  assert.equal(Object.keys(questionFormats).length, solutions.length);
  for (const solution of solutions) {
    assert.ok(solutionSchema.safeParse(solution).success, solution.format);
    const issues = qualityIssues({ ...draftFor(), solution });
    assert.equal(
      issues.some((i) => i.level === "BLOCK"),
      !questionFormats[solution.format][1],
    );
  }
  for (const solution of [
    {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "A", correct: true },
        { text: "Ａ", correct: false },
      ],
    },
    {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "A", correct: true },
        { text: "B", correct: true },
      ],
    },
    { format: "NUMBER", ...numeric, value: Infinity },
    { format: "NUMBER", ...numeric, range: [20, 5] },
    { format: "ESTIMATE", ...numeric, relativeTolerance: -1 },
    {
      format: "CLOZE",
      template: "{a} {a}",
      gaps: [{ id: "a", answers: ["A"] }],
    },
    {
      ...solutions[7],
      pairs: [
        ["a", "c"],
        ["b", "c"],
      ],
    },
    { format: "HOTSPOT", asset, x: 2, y: 0.5, radius: 0.1 },
  ])
    assert.equal(
      solutionSchema.safeParse(solution).success,
      false,
      solution.format,
    );
  assert.equal(
    normalizeQuestionText("  Ｚürich!  ", {
      caseSensitive: false,
      foldUmlauts: true,
      ignorePunctuation: true,
    }),
    "zuerich",
  );
});

test("quality, schema, sources and spreadsheet cells are controlled", () => {
  const draft = draftFor();
  const incomplete = {
    ...draft,
    sources: [{ ...draft.sources[0], url: "" }],
  };
  assert.equal(questionDraftSchema.safeParse(incomplete).success, false);
  assert.equal(qualityIssues(incomplete)[0].level, "BLOCK");

  assert.equal(
    questionDraftSchema.safeParse({ ...draft, status: "PUBLISHED" }).success,
    false,
  );
  assert.equal(
    questionDraftSchema.safeParse({
      ...draft,
      sources: [{ ...draft.sources[0], url: "file:///etc/passwd" }],
    }).success,
    false,
  );
  assert.equal(
    questionDraftSchema.safeParse({
      ...draft,
      text: "<script>example</script>",
    }).success,
    false,
  );
  const issues = qualityIssues(
    {
      ...draft,
      explanation: "",
      sources: [],
      currency: { nextReview: "2000-01-01", validUntil: "2000-01-01" },
    },
    "2026-01-01",
  );
  assert.equal(issues.filter((i) => i.level === "BLOCK").length, 3);
  const csv = writeQuestionCsv([{ ...draft, text: "=TEST()" }]);
  assert.match(csv, /"'=TEST\(\)"/);
  const parsed = readQuestionExchange(csv, "csv");
  assert.equal(parsed.questions.length, 1);
  assert.equal(parsed.questions[0].sources[0].status, "TO_CHECK");
  assert.throws(() =>
    readQuestionExchange(
      JSON.stringify({ schemaVersion: 1, questions: Array(21).fill(draft) }),
      "json",
    ),
  );
  assert.throws(() => readQuestionExchange("wrong,csv", "csv"));
});

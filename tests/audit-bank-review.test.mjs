import test from "node:test";
import assert from "node:assert/strict";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import {
  blindForm,
  criteria,
  inspectGroup,
  ratingForm,
} from "../scripts/audit-bank-review.mjs";

const today = "2026-12-20";
const accepted = { complete: 6, ready: true };

function sample(edit = () => {}) {
  const rows = supportedLocales.map((language) => ({
    identity: { category: "sample", world: "demo", revision: 1 },
    draft: {
      language,
      text: language + " sample?",
      difficulty: "EASY",
      explanation: "Synthetic reason",
      sources: [{ accessed: "2026-12-17" }],
      international: {
        canonicalId: "private",
        languageSpecific: false,
        answerIds: ["secret", "b", "c", "d"],
      },
      solution: {
        options: ["A", "B", "C", "D"].map((text, i) => ({
          text,
          correct: i === 0,
        })),
      },
    },
  }));
  edit(rows);
  const forms = rows.map(blindForm),
    record = ratingForm(rows);
  for (const s of forms) {
    s.solver = "independent";
    s.choice = s.options.indexOf("A");
  }
  record.learningGoal = "Example";
  record.family = "sample";
  for (const item of Object.values(record.languages)) {
    Object.assign(item, {
      sourceDate: "2026-12-17",
      checkedOn: today,
      rightsEvidence: "internal",
      independentReasoning: "control",
      distractorReasons: ["one", "two", "three"],
      readingEvidence: "mobile",
    });
    for (const [key, m] of Object.entries(item.ratings))
      Object.assign(m, {
        score: 2,
        reviewer: "editor",
        reason: "synthetic reason " + key,
      });
  }
  return {
    rows,
    forms,
    record,
    inspect: () => inspectGroup(rows, forms, record, today),
  };
}

test("fresh forms contain no answers or grades and cannot report readiness", () => {
  const { rows } = sample();
  const forms = rows.map(blindForm),
    record = ratingForm(rows);
  assert.deepEqual(inspectGroup(rows, forms, record, today), {
    complete: 0,
    ready: false,
  });
  assert.doesNotMatch(
    JSON.stringify(forms),
    /private|correct|secret|reason|answerIds/,
  );
  assert.equal(criteria.length, 7);
  assert.equal(new Set(criteria).size, 7);
  assert.equal(Object.keys(record.languages).length, 6);
  assert.ok(
    Object.values(record.languages.de.ratings).every(
      (mark) => mark.score === null,
    ),
  );
  assert.throws(() => ratingForm(rows.slice(1)), /Incomplete/);
});

test("only 7 individually reasoned 2s in all six languages can advance to human inspection", () => {
  const { record, inspect } = sample();
  assert.deepEqual(inspect(), accepted);
  for (const language of supportedLocales) {
    for (const criterion of criteria) {
      const mark = record.languages[language].ratings[criterion],
        original = { ...mark };
      for (const change of [
        { score: null },
        { score: 0 },
        { score: 1 },
        { score: "2" },
        { score: 3 },
        { reviewer: "  " },
        { reason: "" },
      ]) {
        Object.assign(mark, change);
        assert.deepEqual(inspect(), { complete: 5, ready: false });
        Object.assign(mark, original);
      }
    }
  }
  assert.deepEqual(inspect(), accepted);
});

test("modified text, choices or evidence require a new review and invalidate cross-language comparison", () => {
  for (const change of [
    ({ rows }) => (rows[4].draft.text += "!"),
    ({ rows }) => rows[4].draft.solution.options.reverse(),
    ({ rows }) => rows[4].identity.revision++,
    ({ forms }) => forms[2].options.reverse(),
    ({ forms }) => (forms[2].choice = (forms[2].choice + 1) % 4),
    ({ forms }) => (forms[2].solver = ""),
    ({ record }) =>
      (record.languages.de.distractorReasons = ["same", "same", "same"]),
    ({ record }) => (record.languages.es.sourceDate = "2026-02-29"),
    ({ record }) => (record.languages.fr.checkedOn = "2026-12-21"),
    ({ record }) => (record.languages.it.readingEvidence = ""),
    ({ record }) => delete record.languages.pt,
    ({ record }) => delete record.family,
  ]) {
    const d = sample();
    change(d);
    assert.equal(d.inspect().ready, false);
  }
});

test("new sheets still reject duplicate options, expired drafts and inconsistent multilingual keys", () => {
  for (const change of [
    (d) => (d.solution.options[3].text = "B"),
    (d) => (d.explanation = "A"),
    (d) => d.international.answerIds.reverse(),
    (d) => (d.sources = []),
    (d) => (d.currency = { validUntil: "2026-12-19" }),
    (d) => (d.currency = { nextReview: "2026-12-19" }),
    (d) => (d.difficulty = "HARD"),
    (d) => (d.solution.options[3].correct = true),
  ]) {
    const { inspect } = sample((rows) => change(rows[3].draft));
    assert.equal(inspect().ready, false);
  }
  const { inspect } = sample((rows) => {
    rows[0].draft.currency = { validUntil: today, nextReview: today };
  });
  assert.deepEqual(inspect(), accepted);
});

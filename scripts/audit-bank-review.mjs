// Private editorial preparation. Nothing in this module grants a release.
import { createHash } from "node:crypto";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { normalizeQuestionText } from "../packages/shared/dist/questions.js";

const digest = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const present = (value) => typeof value === "string" && !!value.trim();
const date = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
export const criteria = [
  "independence",
  "correctness",
  "language",
  "distractors",
  "noClues",
  "explanation",
  "fairness",
];

// Shuffle with opaque answer IDs, never exposing those IDs, notes or answer
// positions in the blind sheet. A blank form cannot count as a review.
function shuffled(row) {
  const {
    draft: {
      language,
      international: { answerIds },
      solution: { options },
    },
  } = row;
  return options
    .map(({ text, correct }, i) => ({
      text,
      correct,
      key: digest([language, answerIds[i]]),
    }))
    .sort((a, b) => (a.key < b.key ? -1 : 1));
}
export function blindForm(row) {
  const { draft, identity } = row;
  return {
    version: digest(row),
    revision: identity.revision,
    language: draft.language,
    prompt: draft.text,
    options: shuffled(row).map((o) => o.text),
    choice: null,
    solver: "",
    observations: "",
  };
}

function ordered(rows) {
  if (rows.length !== supportedLocales.length)
    throw new Error("Incomplete review group");
  const group = supportedLocales.map((l) =>
    rows.find((r) => r.draft.language === l),
  );
  if (group.includes(undefined)) throw new Error("Missing translation");
  return group;
}

export function ratingForm(rows) {
  const versions = ordered(rows);
  return {
    groupVersion: digest(versions),
    learningGoal: "",
    family: "",
    languages: Object.fromEntries(
      versions.map((row) => [
        row.draft.language,
        {
          version: digest(row),
          revision: row.identity.revision,
          sourceDate: "",
          checkedOn: "",
          rightsEvidence: "",
          independentReasoning: "",
          distractorReasons: ["", "", ""],
          readingEvidence: "",
          ratings: Object.fromEntries(
            criteria.map((k) => [k, { score: null, reviewer: "", reason: "" }]),
          ),
        },
      ]),
    ),
  };
}

function ratingComplete(row, blind, rating, today) {
  const original = blindForm(row);
  if (
    !blind ||
    !rating ||
    rating.version !== original.version ||
    rating.revision !== original.revision ||
    !present(blind.solver) ||
    !Number.isInteger(blind.choice) ||
    !shuffled(row)[blind.choice]?.correct ||
    ["language", "prompt", "revision", "version", "options"].some(
      (key) => JSON.stringify(original[key]) !== JSON.stringify(blind[key]),
    )
  )
    return false;
  if (
    !date(rating.sourceDate) ||
    !date(rating.checkedOn) ||
    rating.sourceDate > rating.checkedOn ||
    rating.checkedOn > today ||
    !present(rating.rightsEvidence) ||
    !present(rating.readingEvidence) ||
    !present(rating.independentReasoning) ||
    !Array.isArray(rating.distractorReasons) ||
    rating.distractorReasons.length !== 3 ||
    !rating.distractorReasons.every(present) ||
    new Set(rating.distractorReasons.map(normalizeQuestionText)).size !== 3 ||
    Object.keys(rating.ratings ?? {}).length !== criteria.length
  )
    return false;
  return criteria.every((k) => {
    const mark = rating.ratings[k];
    return mark?.score === 2 && present(mark.reviewer) && present(mark.reason);
  });
}

// Return only anonymous counts. No answer or free-text reviewer data may
// be printed by the CLI, including when a private form is malformed.
export function inspectGroup(rows, sheets, form, today) {
  const orderedRows = ordered(rows);
  const fingerprint = digest(orderedRows);
  if (!date(today)) throw new Error("Invalid audit date");
  if (
    form?.groupVersion !== fingerprint ||
    !present(form.learningGoal) ||
    !present(form.family) ||
    Object.keys(form.languages ?? {}).length !== orderedRows.length ||
    sheets?.length !== orderedRows.length
  )
    return { complete: 0, ready: false };
  const signatures = new Set();
  let complete = 0;
  for (const row of orderedRows) {
    const { identity, draft } = row,
      {
        language,
        international,
        solution: { options },
        currency,
      } = draft;
    const { answerIds, canonicalId } = international;
    const correct = options.findIndex((o) => o.correct === true);
    if (
      !present(canonicalId) ||
      !Number.isSafeInteger(identity.revision) ||
      identity.revision < 1 ||
      international.languageSpecific !== false ||
      options.length !== 4 ||
      options.filter((o) => o.correct === true).length !== 1 ||
      !options.every(
        (o) => typeof o.correct === "boolean" && present(o.text),
      ) ||
      new Set(options.map((o) => normalizeQuestionText(o.text))).size !== 4 ||
      !present(draft.text) ||
      !present(draft.explanation) ||
      normalizeQuestionText(draft.explanation) ===
        normalizeQuestionText(options[correct].text) ||
      !draft.sources.length ||
      answerIds.length !== 4 ||
      !answerIds.every(present) ||
      new Set(answerIds).size !== 4 ||
      (currency &&
        [currency.validUntil, currency.nextReview].some(
          (d) => d != null && (!date(d) || d < today),
        ))
    )
      continue;
    signatures.add(
      JSON.stringify([
        identity.world,
        identity.category,
        draft.difficulty,
        canonicalId,
        [...answerIds].sort(),
        answerIds[correct],
      ]),
    );
    const blind = sheets.find((s) => s?.language === language);
    if (ratingComplete(row, blind, form.languages[language], today)) complete++;
  }
  return {
    complete,
    ready: complete === supportedLocales.length && signatures.size === 1,
  };
}

import { fitsTime } from "./quality-content-time.mjs";
import { briefExplanation } from "../apps/web/src/match/briefExplanation.ts";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { normalizeQuestionText } from "../packages/shared/dist/questions.js";
import { familyOf } from "./quality-content-index.mjs";

const norm = (s) => normalizeQuestionText(s);
const plain = (s) => norm(s).replace(/[\p{P}\s]+/gu, "");
const size = (s) => [...s.normalize("NFC")].length;

function cluster(table, key) {
  if (!table.has(key)) table.set(key, { group: table.size + 1, count: 0 });
  const entry = table.get(key);
  entry.count++;
  return entry;
}

// Return only opaque, run-local group numbers. Repetition of a shape or of
// plausible distractors is evidence to review, never a duplicate verdict.
export function clusters() {
  return new Map(
    supportedLocales.map((language) => [
      language,
      {
        patterns: new Map(),
        options: new Map(),
      },
    ]),
  );
}

export function profile(questions, today, buckets = clusters()) {
  const facts = new Map();
  for (const { identity, draft } of questions) {
    const { language, text, currency, explanation, solution, international } =
      draft;
    const { canonicalId, answerIds } = international;
    const options = solution.options;
    const answer = options.findIndex((option) => option.correct);
    if (
      international.languageSpecific ||
      options.length !== 4 ||
      options.filter((option) => option.correct).length !== 1 ||
      answerIds.length !== 4 ||
      new Set(answerIds).size !== 4
    )
      throw new Error("Expected four bound options and a single answer");
    const signature = JSON.stringify([
      identity.category,
      draft.difficulty,
      answerIds[answer],
      [...answerIds].sort(),
    ]);
    const fact = facts.get(canonicalId) ?? {
      id: canonicalId,
      family: familyOf(canonicalId),
      signature,
      topic: identity.category,
      tier: draft.difficulty,
      versions: {},
    };
    const table = buckets.get(language);
    if (!table || fact.signature !== signature || fact.versions[language])
      throw new Error("Inconsistent or duplicate translation");
    const correct = options[answer].text;
    const reason = briefExplanation(explanation, correct, language, text);
    const texts = options.map((option) => norm(option.text)).sort();
    const pattern = cluster(
      table.patterns,
      norm(text).replace(/\p{N}+/gu, "#"),
    );
    const set = cluster(table.options, JSON.stringify(texts));
    fact.versions[language] = {
      timed: fitsTime(draft),
      revision: identity.revision,
      pattern,
      set,
      length: size(text),
      totalLength:
        size(text) + texts.reduce((n, option) => n + size(option), 0),
      explanationEcho:
        !reason.trim() ||
        plain(reason) === plain(correct) ||
        plain(explanation) === plain(correct),
      duplicateOption: new Set(texts).size !== texts.length,
      nextReview: currency?.nextReview,
      validUntil: currency?.validUntil,
      sourceDates: draft.sources
        .map((s) => s.accessed)
        .filter(Boolean)
        .sort(),
      sourceDateMissing:
        !draft.sources.length || draft.sources.some((s) => !s.accessed),
      reviewMissing: !!currency && !currency.checked,
      expired:
        !!currency &&
        (currency.nextReview < today || currency.validUntil < today),
      opaque: /[■□◆⬛⬜◼◻]|[bpdq]{6}|[01]{7,}.*[01]{7,}/u.test(text),
    };
    facts.set(canonicalId, fact);
  }
  for (const fact of facts.values()) {
    if (Object.keys(fact.versions).length !== supportedLocales.length)
      throw new Error("Incomplete translation group");
    delete fact.signature;
    const versions = Object.values(fact.versions);
    fact.filtered = versions.some(
      (v) => v.opaque || v.expired || v.duplicateOption,
    );
    const shortest = Math.min(...versions.map((v) => v.totalLength));
    for (const v of versions) {
      v.extraCharacters = v.totalLength - shortest;
      // Deliberately a review threshold, not an estimate of reading time.
      v.readingGap = v.extraCharacters >= 40 && v.totalLength >= 1.5 * shortest;
    }
  }
  return [...facts.values()];
}

export function summarize(facts) {
  return Object.fromEntries(
    supportedLocales.map((language) => {
      const rows = facts.map((fact) => fact.versions[language]);
      const count = (predicate) => rows.filter(predicate).length;
      return [
        language,
        {
          patterns: new Set(rows.map((row) => row.pattern)).size,
          repeatedSets: rows.length - new Set(rows.map((row) => row.set)).size,
          over140: count((row) => row.length > 140),
          readingGaps: count((row) => row.readingGap),
          echo: count((row) => row.explanationEcho),
          overdue: count((row) => row.expired),
          dateCheckPending: count((row) => row.reviewMissing),
        },
      ];
    }),
  );
}

// First blind pass: one representative in this language per topic, tier and
// pattern, then prioritise the other members. Keep reasons and cluster sizes
// separate from the blind forms so reviewers cannot infer the marked option.
export function prioritize(facts, language) {
  const selected = new Set();
  const rows = facts.map((f) => {
    const version = f.versions[language];
    const {
      expired,
      duplicateOption,
      explanationEcho,
      readingGap,
      opaque,
      sourceDateMissing,
      reviewMissing,
    } = version;
    const flags = {
      expired,
      duplicateOption,
      explanationEcho,
      readingGap,
      opaque,
      sourceDateMissing,
      reviewMissing,
    };
    return {
      id: f.id,
      topic: f.topic,
      tier: f.tier,
      family: f.family,
      ...version,
      flags: Object.keys(flags).filter((k) => flags[k]),
    };
  });
  rows.sort(
    (a, b) =>
      b.flags.length - a.flags.length ||
      b.extraCharacters - a.extraCharacters ||
      b.set.count - a.set.count ||
      b.pattern.count - a.pattern.count,
  );
  for (const row of rows) {
    const key = [row.topic, row.tier, row.pattern.group].join("/");
    row.firstPass = !selected.has(key);
    selected.add(key);
  }
  return rows.sort((a, b) => Number(b.firstPass) - Number(a.firstPass));
}

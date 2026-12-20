// This file ranks leads for editors, never a list of certified defects.
// Store opaque version references only, separately from learner-facing forms.
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { normalizeQuestionText } from "../packages/shared/dist/questions.js";
import { soloPresets } from "../packages/shared/dist/training.js";
import { readingLimits } from "../apps/server/src/game/reading-time.ts";
import { profile } from "./quality-content-profile.mjs";
import { blindForm } from "./audit-bank-review.mjs";
const size = (text) => [...text].length;

// Keep only counts and lengths. Editorial clues are not proof of a defect.
const words = (text) =>
  normalizeQuestionText(text).replace(/[^\p{L}\p{N}]+/gu, " ");
function median(values) {
  const v = values.toSorted((a, b) => a - b);
  return (v[Math.floor((v.length - 1) / 2)] + v[Math.floor(v.length / 2)]) / 2;
}
export function guideMetrics() {
  const tiers = new Map(),
    mentions = [0, 0, 0, 0, 0];
  let longCorrect = 0,
    versions = 0;
  function add(questions) {
    for (const { draft } of questions) {
      const { text, language, difficulty, solution } = draft;
      const { flags } = editorialFlags(draft);
      versions++;
      if (flags.includes("LONG_CORRECT")) longCorrect++;
      if (flags.includes("ANSWER_IN_PROMPT")) {
        const prompt = " " + words(text) + " ";
        const matched = solution.options.filter((o) =>
          prompt.includes(" " + words(o.text).trim() + " "),
        );
        mentions[matched.length]++;
      }
      if (language !== "de") continue;
      if (!tiers.has(difficulty))
        tiers.set(difficulty, { prompt: [], total: [], order: 0, over140: 0 });
      const entry = tiers.get(difficulty);
      const n = size(text);
      entry.prompt.push(n);
      entry.total.push(
        n + solution.options.reduce((s, o) => s + size(o.text), 0),
      );
      if (n > 140) entry.over140++;
      if (
        /in dieser Reihenfolge|der Reihe nach|in derselben Reihenfolge|gleicher Reihenfolge|in der gleichen Reihenfolge/iu.test(
          text,
        )
      )
        entry.order++;
    }
  }
  function report() {
    const de = Object.fromEntries(
      Array.from(tiers, ([level, entry]) => [
        level,
        {
          groups: entry.prompt.length,
          medianPrompt: median(entry.prompt),
          medianTotal: median(entry.total),
          order: entry.order,
          over140: entry.over140,
        },
      ]),
    );
    return { versions, longCorrect, mentions: [...mentions], de };
  }
  return { add, report };
}

export function editorialFlags(row) {
  const prompt = " " + words(row.text) + " ";
  const sizes = row.solution.options.map((o) => size(o.text));
  const targets = row.solution.options.filter((o) => o.correct);
  const flags = [];
  if (targets.length === 1) {
    const text = targets[0].text;
    const key = words(text).trim();
    if (key.length >= 4 && prompt.includes(" " + key + " "))
      flags.push("ANSWER_IN_PROMPT");
    const maxDistractor = Math.max(
      ...row.solution.options
        .filter((o) => !o.correct)
        .map((o) => size(o.text)),
    );
    if (size(text) >= Math.max(10, 2 * maxDistractor))
      flags.push("LONG_CORRECT");
  }
  const { sprint } = readingLimits;
  const extraPrompt = Math.max(0, size(row.text) - sprint.prompt);
  const extraOptions = sizes.reduce(
    (n, s) => n + Math.max(0, s - sprint.option),
    0,
  );
  const excess = Math.max(
    extraPrompt + extraOptions,
    size(row.text) + sizes.reduce((n, s) => n + s, 0) - sprint.total,
  );
  return { flags, excess };
}

export function reviseShortlist(questions, today) {
  const facts = profile(questions, today);
  const index = new Map(facts.map((f) => [f.id, f]));
  const rows = [],
    counts = new Map(),
    candidates = new Map();
  for (const row of questions) {
    const { draft } = row;
    const { language, international } = draft;
    const fact = index.get(international.canonicalId);
    const v = fact.versions[language];
    const { flags, excess } = editorialFlags(draft);
    const key = fact.topic + "/" + language;
    if (v.pattern.count > 1) flags.push("SAME_PATTERN");
    if (v.set.count > 1) flags.push("SAME_OPTIONS");
    if (v.readingGap) flags.push("READING_GAP");
    if (v.sourceDateMissing || v.reviewMissing) flags.push("SOURCE_CHECK");
    if (v.explanationEcho) flags.push("REASON_ECHO");
    if (fact.filtered) flags.push("GROUP_FILTER");
    const lead = {
      version: blindForm(row).version,
      language,
      topic: fact.topic,
      tier: fact.tier,
      flags,
      family: fact.family ?? null,
      pattern: v.pattern.group,
      patternCount: v.pattern.count,
      answerSet: v.set.group,
      answerSetCount: v.set.count,
      excess,
      shortlist: false,
    };
    rows.push(lead);
    if (!candidates.has(key)) candidates.set(key, []);
    if (fact.filtered) continue;
    if (v.timed.sprint) counts.set(key, (counts.get(key) ?? 0) + 1);
    else candidates.get(key).push(lead);
  }
  const shortages = [];
  for (const [key, pool] of candidates) {
    const need = soloPresets.sprint.questionCount - (counts.get(key) ?? 0);
    if (need <= 0) continue;
    pool.sort(
      (a, b) =>
        a.excess - b.excess ||
        a.patternCount - b.patternCount ||
        a.answerSetCount - b.answerSetCount,
    );
    const seen = new Set();
    for (const lead of pool) {
      if (seen.size === need) break;
      const group =
        lead.family == null
          ? "pattern-" + lead.pattern
          : "family-" + lead.family;
      if (seen.has(group)) continue;
      seen.add(group);
      lead.shortlist = true;
    }
    shortages.push({
      key,
      need,
      leads: seen.size,
      remaining: need - seen.size,
    });
  }
  return {
    shortages,
    totals: Object.fromEntries(
      supportedLocales.map((l) => [
        l,
        rows.filter((row) => row.language === l).length,
      ]),
    ),
    rows,
  };
}

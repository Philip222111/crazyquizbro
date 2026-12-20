// Input is a JSON array of anonymised, already aggregated first-attempt
// cohorts. Never query game data, join personal records or alter a tier.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { questionDifficulties as tiers } from "../packages/shared/dist/questions.js";
import { worlds } from "./question-content.mjs";

const topics = new Set([...worlds.values()].flat());
const fields = [
  "language",
  "topic",
  "experience",
  "tier",
  "attempts",
  "correct",
  "totalMs",
];

// AUD19-C06. Decide sample size before receiving real observations.
// Timeouts count among attempts and cannot be correct.
const minimumAttempts = 100;
function estimate({ attempts: n, correct, totalMs, timeouts }) {
  const p = correct / n;
  const z = 1.95996398454;
  const scale = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / scale;
  const radius =
    (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / scale;
  return {
    attempts: n,
    belowMinimum: n < minimumAttempts,
    hitRate: p,
    timeoutRate: timeouts === undefined ? null : timeouts / n,
    meanMs: totalMs / n,
    wilson95: [Math.max(0, centre - radius), Math.min(1, centre + radius)],
    // A ten percentage point half-width is a triage rule, not a release decision.
    imprecise: radius > 0.1,
  };
}

export function calibrate(rows) {
  if (!Array.isArray(rows)) throw new Error("Expected cohort totals");
  const groups = new Map();
  for (const row of rows) {
    if (
      !row ||
      typeof row !== "object" ||
      Object.keys(row).length !==
        fields.length + Number(Object.hasOwn(row, "timeouts")) ||
      (Object.hasOwn(row, "timeouts") &&
        (!Number.isSafeInteger(row.timeouts) ||
          row.timeouts < 0 ||
          row.timeouts > row.attempts - row.correct)) ||
      !fields.every((key) => Object.hasOwn(row, key)) ||
      !topics.has(row.topic) ||
      !tiers.includes(row.tier) ||
      !supportedLocales.includes(row.language) ||
      !["new", "returning"].includes(row.experience) ||
      ![row.attempts, row.correct, row.totalMs].every(Number.isSafeInteger) ||
      row.attempts < 1 ||
      row.correct < 0 ||
      row.correct > row.attempts ||
      row.totalMs < 0
    )
      throw new Error("Invalid anonymous cohort");
    const { topic, language, experience, tier } = row;
    const key = [topic, language, experience].join("/");
    const group = groups.get(key) ?? {
      topic,
      language,
      experience,
      levels: {},
    };
    if (group.levels[tier]) throw new Error("Duplicate cohort");
    group.levels[tier] = estimate(row);
    groups.set(key, group);
  }
  return [...groups.values()].map((group) => {
    const comparison = tiers.slice(1).map((tier, i) => {
      const a = group.levels[tiers[i]],
        b = group.levels[tier];
      if (
        !a ||
        !b ||
        a.belowMinimum ||
        b.belowMinimum ||
        a.imprecise ||
        b.imprecise
      )
        return "insufficient";
      if (a.wilson95[1] < b.wilson95[0]) return "inverted";
      if (a.wilson95[0] > b.wilson95[1]) return "ordered";
      return "overlap";
    });
    return {
      ...group,
      comparison: Object.fromEntries(
        tiers.slice(1).map((tier, i) => [tiers[i] + "/" + tier, comparison[i]]),
      ),
    };
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(
      JSON.stringify(calibrate(JSON.parse(readFileSync(0, "utf8"))), null, 2),
    );
  } catch {
    console.error("Expected valid anonymous cohort totals on standard input");
    process.exitCode = 1;
  }
}

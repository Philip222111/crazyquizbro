import { pendingPackages } from "./quality-content-index.mjs";
import { readingLimits } from "../apps/server/src/game/reading-time.ts";

const root = process.env.BALANCED_BANK_TEST_ROOT;
if (!root)
  throw new Error("Set BALANCED_BANK_TEST_ROOT for the private reading audit.");
const counts = new Map();
const groups = new Map();
for (const { questions } of pendingPackages(root)) {
  for (const { draft } of questions) {
    const language = draft.language;
    const row = counts.get(language) ?? {
      language,
      total: 0,
      sprint: 0,
      duel: 0,
      longestPrompt: 0,
      longestOption: 0,
    };
    row.total++;
    const prompt = [...draft.text].length;
    const lengths = draft.solution.options.map(({ text }) => [...text].length);
    const longest = Math.max(...lengths);
    const total = lengths.reduce((sum, n) => sum + n, prompt);
    row.longestPrompt = Math.max(row.longestPrompt, prompt);
    row.longestOption = Math.max(row.longestOption, longest);
    const fits = (limits) =>
      prompt <= limits.prompt &&
      longest <= limits.option &&
      lengths.length <= limits.options &&
      total <= limits.total;
    if (fits(readingLimits.sprint)) row.sprint++;
    if (fits(readingLimits.duel)) {
      row.duel++;
      const id = draft.international.canonicalId;
      if (!id) throw new Error("Missing canonical identifier");
      if (!groups.has(id)) groups.set(id, new Set());
      groups.get(id).add(language);
    }
    counts.set(language, row);
  }
}
console.log(
  JSON.stringify(
    {
      review: "PENDING",
      metric: "text length only, other filters and approvals not included",
      limits: readingLimits,
      languages: [...counts.values()],
      commonDuel: [...groups.values()].filter((group) => group.size === 6)
        .length,
    },
    null,
    2,
  ),
);

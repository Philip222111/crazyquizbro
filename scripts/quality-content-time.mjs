import { readingLimits } from "../apps/server/src/game/reading-time.ts";
import { coreMatchRules } from "../packages/shared/dist/game.js";
import { supportedLocales } from "../packages/shared/dist/locales.js";
import { questionDifficulties } from "../packages/shared/dist/questions.js";
import {
  coreTrainingDifficulties,
  soloPresets,
} from "../packages/shared/dist/training.js";

// As in PostgreSQL char_length, use code points of the original published
// strings. Lower-casing and punctuation stripping would overstate availability.
export function fitsTime(draft) {
  const prompt = [...draft.text].length;
  const sizes = draft.solution.options.map((option) => [...option.text].length);
  const total = sizes.reduce((sum, n) => sum + n, prompt);
  return Object.fromEntries(
    Object.entries(readingLimits).map(([key, limit]) => [
      key,
      prompt <= limit.prompt &&
        sizes.length <= limit.options &&
        sizes.every((n) => n <= limit.option) &&
        total <= limit.total,
    ]),
  );
}

const combinations = Array.from(
  { length: 2 ** supportedLocales.length - 1 },
  (_, i) => supportedLocales.filter((_, bit) => ((i + 1) & (1 << bit)) !== 0),
);
function counts(rows) {
  return Object.fromEntries(
    questionDifficulties.map((tier) => [
      tier,
      rows.filter((f) => f.tier === tier).length,
    ]),
  );
}

// Conditional on release. This computes per-locale sprint pools and all
// non-empty subsets of the same six canonical versions for mixed duels.
export function timeInventory(facts) {
  const rows = facts.filter((f) => !f.filtered);
  const sprint = Object.fromEntries(
    supportedLocales.map((lang) => {
      const tiers = counts(rows.filter((f) => f.versions[lang].timed.sprint));
      const levels = Object.entries(coreTrainingDifficulties)
        .filter(
          ([, set]) =>
            set.reduce((sum, t) => sum + tiers[t], 0) >=
            soloPresets.sprint.questionCount,
        )
        .map(([mode]) => mode);
      return [lang, { tiers, levels }];
    }),
  );
  const duel = Object.fromEntries(
    combinations.map((locales) => {
      const tiers = counts(
        rows.filter((f) =>
          locales.every((lang) => f.versions[lang].timed.duel),
        ),
      );
      const eligible = coreMatchRules.difficulties.reduce(
        (sum, t) => sum + tiers[t],
        0,
      );
      return [
        locales.join("+"),
        {
          tiers,
          eligible,
          available: eligible >= coreMatchRules.questionCount,
        },
      ];
    }),
  );
  return { sprint, duel };
}

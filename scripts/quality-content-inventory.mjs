import { timeInventory } from "./quality-content-time.mjs";
import { coreMatchRules, pyramidRules } from "../packages/shared/dist/game.js";
import { questionDifficulties as tiers } from "../packages/shared/dist/questions.js";
import { showLevels } from "../packages/shared/dist/quizshow.js";
import {
  coreTrainingDifficulties,
  soloPresets,
} from "../packages/shared/dist/training.js";
import { supportedLocales } from "../packages/shared/dist/locales.js";

// Private QUAL-01 preview only. All groups are fully bound six ways and all
// rows have four options. Time limits differ by translation and game mode.
// There is no OpenTDB hard-tier substitution in these packages.
export function inventory(facts) {
  const timed = facts.every((f) => f.versions)
    ? timeInventory(facts)
    : undefined;
  const rows = facts.filter((fact) => !fact.filtered);
  const counts = Object.fromEntries(
    tiers.map((t) => [t, rows.filter((f) => f.tier === t).length]),
  );
  const total = (levels) => levels.reduce((n, level) => n + counts[level], 0);
  const show = (times) =>
    tiers.every(
      (t) =>
        counts[t] >= times * showLevels.filter((level) => level === t).length,
    );
  return {
    pending: facts.length,
    filtered: facts.length - rows.length,
    approved: 0,
    localeSubsets: 2 ** supportedLocales.length - 1,
    tiers: counts,
    ifReviewedAndPublished: {
      training: Object.fromEntries(
        Object.entries(coreTrainingDifficulties).map(([key, levels]) => [
          key,
          [soloPresets.sprint.questionCount, 10, 20].filter(
            (n) => total(levels) >= n,
          ),
        ]),
      ),
      // The generic five-question training pool uses regular time. Blitz has
      // its own per-language result in timed.sprint.
      timed,
      duel: timed
        ? Object.values(timed.duel).every((row) => row.available)
        : total(coreMatchRules.difficulties) >= coreMatchRules.questionCount,
      pyramid: pyramidRules.tiers.every(
        (t) => counts[t.difficulty] >= pyramidRules.questionsPerTier,
      ),
      quizshow: show(1),
      quizshowWithSwaps: show(2),
    },
  };
}

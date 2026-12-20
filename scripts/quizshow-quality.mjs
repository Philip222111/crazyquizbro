import { supportedLocales } from "../packages/shared/dist/locales.js";
import { worlds } from "./question-content.mjs";

// Only reproducible, pending drafts. These hashes do not release any content.
export const show85Manifest =
  "bb419f2b974777c125e7cd36be34325536045997bdcbcb9f4d5b7c815ffff983";
export const show85Map =
  "bb801660f0b9e4f763f1c6566c2be9ab633783b8c61b8cc269ea5351d398e77a";
const axes = ["diversity", "naturalness", "difficultyFit", "fun"];
const keys = (value, names) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length === names.length &&
  names.every((k) => Object.hasOwn(value, k));

// Anonymous panel aggregates, never account details or individual game results.
export function blankPanel(manifest = show85Manifest) {
  return {
    manifest,
    panels: [...worlds.keys()].flatMap((world) =>
      supportedLocales.map((language) => ({
        world,
        language,
        samples: 0,
        chaptersAndLevelsCovered: false,
        scores: Object.fromEntries(axes.map((k) => [k, null])),
      })),
    ),
  };
}

export function panelResults(sheet, manifest = show85Manifest) {
  const pending = new Set(
    blankPanel().panels.map((p) => p.world + "/" + p.language),
  );
  if (
    !keys(sheet, ["manifest", "panels"]) ||
    sheet.manifest !== manifest ||
    !Array.isArray(sheet.panels) ||
    sheet.panels.length !== pending.size
  )
    throw new Error("Invalid panel manifest or size");
  const minima = Object.fromEntries(axes.map((axis) => [axis, null]));
  let complete = 0;
  const below = [];
  for (const row of sheet.panels) {
    if (
      !keys(row, [
        "world",
        "language",
        "samples",
        "chaptersAndLevelsCovered",
        "scores",
      ]) ||
      typeof row.world !== "string" ||
      typeof row.language !== "string" ||
      !pending.has(row.world + "/" + row.language) ||
      !Number.isSafeInteger(row.samples) ||
      row.samples < 0 ||
      typeof row.chaptersAndLevelsCovered !== "boolean" ||
      !keys(row.scores, axes)
    )
      throw new Error("Invalid or repeated world and language");
    const key = row.world + "/" + row.language;
    pending.delete(key);
    let rated = row.samples > 0 && row.chaptersAndLevelsCovered;
    for (const axis of axes) {
      const value = row.scores[axis];
      if (value === null) {
        rated = false;
        continue;
      }
      if (!Number.isFinite(value) || value < 0 || value > 10 || !row.samples)
        throw new Error("Invalid rating");
    }
    if (!rated) continue;
    complete++;
    for (const axis of axes) {
      const value = row.scores[axis];
      minima[axis] = Math.min(minima[axis] ?? 10, value);
      if (value < 8.5)
        below.push({ world: row.world, language: row.language, axis, value });
    }
  }
  return {
    complete,
    required: sheet.panels.length,
    minima,
    below,
    met: complete === sheet.panels.length && !below.length,
  };
}

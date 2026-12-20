import { supportedLocales } from "../packages/shared/dist/locales.js";
import { worlds } from "./question-content.mjs";

// Only reproducible, pending drafts. These hashes do not release any content.
export const show85Manifest =
  "ac3a6e1e5fd4263335e2a11686b02fc60d52f2c8b946a604a664c66fa2f9616a";
export const show85Map =
  "c3e940b68e742871efd40fb804f0541811c06af4b54e447e5ef55a865ad96f3f";
const axes = ["diversity", "naturalness", "difficultyFit", "fun"];
const keys = (value, names) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length === names.length &&
  names.every((k) => Object.hasOwn(value, k));

// Anonymous panel aggregates, never account details or individual game results.
export function blankPanel() {
  return {
    manifest: show85Manifest,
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

export function panelResults(sheet) {
  const pending = new Set(
    blankPanel().panels.map((p) => p.world + "/" + p.language),
  );
  if (
    !keys(sheet, ["manifest", "panels"]) ||
    sheet.manifest !== show85Manifest ||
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

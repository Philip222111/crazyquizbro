import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import {
  inspectContent,
  contentLocales,
  worlds,
} from "../question-content.mjs";

export const json = (value) => JSON.stringify(value, null, 2) + "\n";

// Build a complete, independently validated tree before publishing it locally.
// Existing content is never overwritten. An identical rerun is a no-op.
export async function writePackages(root, rows, origin) {
  root = resolve(root);
  if (!["OPEN_QUIZ_BANK", "WIKIDATA", "CODEX"].includes(origin))
    throw Error("Unknown origin");
  await mkdir(dirname(root), { recursive: true });
  const stage = await mkdtemp(join(dirname(root), "." + basename(root) + "-"));
  try {
    const packages = new Map();
    for (const { identity, draft } of rows) {
      if (
        !contentLocales.includes(draft.language) ||
        !worlds.has(identity.world)
      )
        throw Error("Unknown language/world");
      const path = draft.language + "/" + identity.world + ".json";
      const pkg = packages.get(path) ?? {
        schemaVersion: 1,
        packageVersion: "1.0.0",
        world: identity.world,
        language: draft.language,
        origin,
        questions: [],
      };
      pkg.questions.push({ identity, draft });
      packages.set(path, pkg);
    }
    for (const [path, pkg] of packages) {
      pkg.questions.sort((a, b) =>
        a.identity.key.localeCompare(b.identity.key, "en"),
      );
      await mkdir(join(stage, pkg.language), { recursive: true });
      await writeFile(join(stage, path), json(pkg));
    }
    const report = await inspectContent(stage, { checkManifest: false });
    const errors = report.issues.filter((issue) => issue.level === "error");
    if (errors.length)
      throw Error("Invalid package: " + JSON.stringify(errors.slice(0, 3)));
    await writeFile(join(stage, "manifest.json"), json(report.manifest));
    try {
      await rename(stage, root);
    } catch (error) {
      if (!["ENOTEMPTY", "EEXIST", "EPERM", "EACCES"].includes(error.code))
        throw error;
      const existing = await inspectContent(root);
      if (
        existing.issues.some((issue) => issue.level === "error") ||
        JSON.stringify(existing.manifest) !== JSON.stringify(report.manifest)
      )
        throw Error(
          "Destination exists with different content; choose a new revision directory.",
        );
    }
    return {
      manifest: report.manifest,
      statistics: report.statistics,
      warnings: report.issues.length,
    };
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

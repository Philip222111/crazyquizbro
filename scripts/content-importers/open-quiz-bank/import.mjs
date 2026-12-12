import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { adapt, difficultyMap } from "./adapt.mjs";
import { repo, revision, licenses, loadSnapshot, sha } from "./source.mjs";
import { json, writePackages } from "../packages.mjs";

// The curator-supplied private glossary, compiled packages and record-level
// provenance stay together in the content repository. Never fetch during play.
export async function run(root, checkout, accessed) {
  root = resolve(root);
  const remote = execFileSync(
    "git",
    ["-C", root, "remote", "get-url", "origin"],
    { encoding: "utf8" },
  ).trim();
  const toplevel = execFileSync(
    "git",
    ["-C", root, "rev-parse", "--show-toplevel"],
    { encoding: "utf8" },
  ).trim();
  if (
    resolve(toplevel) !== root ||
    !/^(?:https:\/\/github\.com\/|git@github\.com:)Philip222111\/mindclash-content(?:\.git)?$/i.test(
      remote,
    )
  )
    throw Error("Use the private mindclash-content checkout as destination");
  const path = join(root, "sources/open-quiz-bank");
  const glossaryBytes = await readFile(join(path, "glossary.json"));
  const caps = await readFile(join(path, "capitals.json"));
  const snapshot = loadSnapshot(checkout);
  const { rows, accepted, excluded, languages, categories, difficulty } = adapt(
    snapshot,
    { ...JSON.parse(glossaryBytes), capitals: JSON.parse(caps) },
    accessed,
  );
  const { manifest, warnings } = await writePackages(
    join(root, "international/open-quiz-bank"),
    rows,
    "OPEN_QUIZ_BANK",
  );
  const counts = {
    scanned: snapshot.rows.length,
    languages,
    categories,
    difficulty,
    accepted: accepted.length,
    versions: rows.length,
    excluded,
    warnings,
  };
  const sourceManifest = {
    schemaVersion: 1,
    source: "open-quiz-bank",
    repository: repo,
    version: snapshot.version,
    revision,
    historicalRevision: snapshot.historical,
    accessed,
    licenses,
    license: "CC0-1.0",
    difficultyMap,
    glossarySha256: sha(glossaryBytes),
    capitalsSha256: sha(caps),
    packageManifestSha256: sha(json(manifest)),
    files: snapshot.inventory,
    counts,
    accepted,
  };
  const target = join(path, "manifest.json");
  try {
    await writeFile(target, json(sourceManifest), { flag: "wx" });
  } catch (error) {
    if (
      error.code !== "EEXIST" ||
      json(sourceManifest) !== (await readFile(target, "utf8"))
    )
      throw Error("Source manifest already exists and differs");
  }
  return counts;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [root, accessed, checkout] = process.argv.slice(2);
  if (!root || !/^\d{4}-\d{2}-\d{2}$/.test(accessed ?? ""))
    throw Error(
      "Usage: node scripts/content-importers/open-quiz-bank/import.mjs <private-repo> <snapshot-access-date> [local-upstream-clone]",
    );
  const temp = checkout
    ? undefined
    : await mkdtemp(join(tmpdir(), "mindclash-oqb-"));
  try {
    if (temp)
      execFileSync("git", [
        "clone",
        "--quiet",
        "--no-checkout",
        repo + ".git",
        temp,
      ]);
    console.log(
      JSON.stringify(await run(root, checkout ?? temp, accessed), null, 2),
    );
  } finally {
    if (temp) await rm(temp, { recursive: true, force: true });
  }
}

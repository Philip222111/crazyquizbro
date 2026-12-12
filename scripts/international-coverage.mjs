import { inspectContent, contentLocales, worlds } from "./question-content.mjs";
import { normalizeQuestionText } from "../packages/shared/dist/questions.js";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

function add(counts, key) {
  counts[key] = (counts[key] ?? 0) + 1;
}
export async function internationalCoverage(roots) {
  if (!roots.length)
    throw Error("At least one private package directory is required.");
  const groups = new Map(),
    texts = new Set();
  const languages = Object.fromEntries(contentLocales.map((code) => [code, 0]));
  const byWorld = Object.fromEntries(
    [...worlds].map(([world, categories]) => [
      world,
      {
        canonical: 0,
        categories: Object.fromEntries(categories.map((c) => [c, 0])),
        difficulty: { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 },
      },
    ]),
  );
  const sources = {},
    formats = {},
    difficulties = {},
    warnings = {},
    licenses = {};
  let versions = 0;
  for (const root of roots) {
    const report = await inspectContent(root);
    for (const issue of report.issues) {
      if (issue.level === "error")
        throw Error("Validation failed: " + issue.code + " in " + issue.file);
      add(warnings, issue.code);
    }
    for (const { identity, draft } of report.rows) {
      const id = draft.international;
      if (!id)
        throw Error(
          "Use international six-language packages; count historical DE releases separately.",
        );
      const text =
        draft.language +
        ":" +
        normalizeQuestionText(draft.text, { ignorePunctuation: true });
      if (texts.has(text))
        throw Error("Repeated question wording across inputs: " + identity.key);
      texts.add(text);
      const options = id.answerIds
        .map((option, index) => [option, draft.solution.options[index].correct])
        .sort();
      const signature = JSON.stringify([
        identity.world,
        identity.category,
        draft.difficulty,
        id.provenance.source,
        id.provenance.reference,
        id.languageSpecific,
        options,
      ]);
      const known = groups.get(id.canonicalId);
      if (
        known &&
        (known.signature !== signature || known.languages.has(draft.language))
      )
        throw Error("Conflicting identity across inputs: " + identity.key);
      if (!known) {
        groups.set(id.canonicalId, { signature, languages: new Set() });
        const world = byWorld[identity.world];
        world.canonical++;
        add(world.categories, identity.category);
        add(world.difficulty, draft.difficulty);
        add(difficulties, draft.difficulty);
        add(formats, draft.solution.format);
        add(sources, id.provenance.source);
        add(licenses, id.provenance.license);
      }
      groups.get(id.canonicalId).languages.add(draft.language);
      add(languages, draft.language);
      versions++;
    }
  }
  const allSix = [...groups.values()].filter((group) =>
    contentLocales.every((locale) => group.languages.has(locale)),
  ).length;
  return {
    canonical: groups.size,
    versions,
    allSix,
    languages,
    byWorld,
    difficulties,
    formats,
    sources,
    licenses,
    warnings,
  };
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  console.log(
    JSON.stringify(await internationalCoverage(process.argv.slice(2)), null, 2),
  );
}

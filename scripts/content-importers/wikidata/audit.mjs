import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { inspectContent } from "../../question-content.mjs";

const scalar = new Set(["P218", "P498", "P225", "P571", "P1086"]);
function identity(key) {
  const bytes = createHash("sha256")
    .update("mindclash:wd:v1:" + key)
    .digest();
  const h = bytes.subarray(0, 16).toString("hex");
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return [
    h.slice(0, 8),
    h.slice(8, 12),
    "8" + h.slice(13, 16),
    variant + h.slice(17, 20),
    h.slice(20),
  ].join("-");
}
export function answersMatch(draft, fact, values) {
  const meta = draft.international;
  if (meta.canonicalId !== identity(fact.subject + "-" + fact.property))
    return false;
  const expected = identity("answer:" + fact.property + ":" + fact.value);
  let correct = 0;
  const seen = new Set();
  for (const [i, option] of draft.solution.options.entries()) {
    const id = meta.answerIds[i],
      source = values.get(id);
    if (
      !source ||
      seen.has(id) ||
      source[draft.language] !== option.text ||
      option.correct !== (expected === id)
    )
      return false;
    seen.add(id);
    if (option.correct) correct++;
  }
  return correct === 1 && seen.size === 4;
}
export async function verifyCatalogs(snapshots, packages) {
  const evidence = new Map();
  for (const root of snapshots) {
    for (const file of await readdir(root)) {
      if (!file.endsWith(".json") || file.endsWith(".titles.json")) continue;
      const data = JSON.parse(await readFile(join(root, file), "utf8"));
      if (data.provider !== "Wikidata" || data.license !== "CC0-1.0")
        throw Error("Unexpected evidence file: " + file);
      const values = new Map();
      for (const fact of data.rows) {
        const translations = scalar.has(fact.property)
          ? Object.fromEntries(
              ["en", "de", "fr", "it", "es", "pt"].map((lang) => [
                lang,
                String(fact.value),
              ]),
            )
          : data.answers[fact.value]?.labels;
        if (!translations) throw Error("Missing answer evidence");
        values.set(
          identity("answer:" + fact.property + ":" + fact.value),
          translations,
        );
        const ref = fact.revision + "/" + fact.statement;
        if (!evidence.has(ref)) evidence.set(ref, []);
        evidence.get(ref).push({ fact, values });
      }
    }
  }
  let localized = 0,
    optionTexts = 0;
  const facts = new Map();
  for (const root of packages) {
    const report = await inspectContent(root);
    if (report.issues.some((i) => i.level === "error"))
      throw Error("Invalid package");
    for (const { identity: key, draft } of report.rows) {
      const meta = draft.international;
      const ref = meta.provenance.version + "/" + meta.provenance.reference;
      const verified = (evidence.get(ref) ?? []).find(({ fact, values }) =>
        answersMatch(draft, fact, values),
      );
      if (!verified)
        throw Error(
          "Independent fact/option verification failed for " + key.key,
        );
      const expected =
        "https://www.wikidata.org/w/index.php?title=" +
        verified.fact.subject +
        "&oldid=" +
        verified.fact.revision;
      if (
        !draft.sources.some(
          (s) => s.url === expected && s.status === "TO_CHECK",
        )
      )
        throw Error("Missing frozen source for " + key.key);
      localized++;
      optionTexts += draft.solution.options.length;
      facts.set(meta.canonicalId, verified.fact.referenceCount);
    }
  }
  return {
    canonical: facts.size,
    versions: localized,
    verifiedOptionTexts: optionTexts,
    unreferencedUpstreamStatements: [...facts.values()].filter((n) => !n)
      .length,
  };
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const args = process.argv.slice(2),
    split = args.indexOf("--packages");
  if (split < 1 || split === args.length - 1)
    throw Error(
      "Usage: audit.mjs <snapshot dirs...> --packages <package dirs...>",
    );
  console.log(
    JSON.stringify(
      await verifyCatalogs(args.slice(0, split), args.slice(split + 1)),
    ),
  );
}

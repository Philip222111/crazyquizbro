import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentLocales } from "../../question-content.mjs";
import { json, writePackages } from "../packages.mjs";
import { uuid } from "../wikidata-topics/build.mjs";
import { loadSnapshot, revision, repo, sha } from "./source.mjs";
import { difficultyMap } from "./adapt.mjs";

export function curated(snapshot, recordset) {
  const sourceMap = new Map(snapshot.rows.map((r) => [r.record.id, r])),
    out = [];
  const clean = (v) => v.toLowerCase().replace(/^the /, "").trim();
  for (const entry of recordset.facts) {
    const s = sourceMap.get(entry.id);
    if (
      !s?.generatedPath ||
      s.language !== "en" ||
      !["nature", "sports", "food", "music", "history"].includes(s.category) ||
      !difficultyMap[s.record.difficulty - 1] ||
      (!(s.category === "nature" || s.category === "sports") &&
        !entry.category) ||
      !entry.options ||
      entry.options.length !== 4 ||
      new Set(entry.options).size !== 4 ||
      clean(s.record.answer) !== clean(entry.options[0])
    )
      throw Error("Unverified curated source.");
    for (const l of contentLocales)
      if (
        !entry.questions[l]?.trim() ||
        !entry.explanations[l]?.trim() ||
        entry.options.some((k) => !recordset.options[k]?.[l]?.trim())
      )
        throw Error("Missing localized content.");
    const world = {
        sports: "sport",
        nature: "kuriositaeten",
        food: "essen-trinken",
        music: "musik",
        history: "geschichte",
      }[s.category],
      cat =
        entry.category ?? (s.category === "sports" ? "tennis" : "tierrekorde"),
      canonicalId = uuid("oqb-curated-" + entry.id),
      correct = entry.options[0];
    const order = [...entry.options].sort((a, b) =>
      uuid(canonicalId + a).localeCompare(uuid(canonicalId + b), "en"),
    );
    for (const l of contentLocales)
      out.push({
        identity: {
          key: l + "." + world + ".oqb-" + entry.id,
          world,
          category: world + "-" + cat,
          revision: 1,
        },
        draft: {
          schemaVersion: 1,
          language: l,
          text: entry.questions[l],
          explanation: entry.explanations[l],
          difficulty: difficultyMap[s.record.difficulty - 1],
          timeLimit: 30,
          hints: [],
          tags: ["open-quiz-bank"],
          notes: "",
          sources: [
            {
              title: "Open Quiz Bank",
              author: "Tamino Martinius",
              url: repo + "/blob/" + revision + "/" + s.path,
              description: entry.id,
            },
            {
              title: new URL(entry.reviewUrl).hostname,
              author: "",
              url: entry.reviewUrl,
              description: "",
            },
          ].map((x) => ({
            ...x,
            accessed: recordset.accessed,
            status: "TO_CHECK",
            note: "",
          })),
          currency: null,
          translationOf: null,
          solution: {
            format: "MULTIPLE_CHOICE",
            options: order.map((o) => ({
              text: recordset.options[o][l],
              correct: o === correct,
            })),
          },
          international: {
            canonicalId,
            answerIds: order.map((o) => uuid(canonicalId + o)),
            languageSpecific: false,
            provenance: {
              source: "open-quiz-bank",
              reference: entry.id,
              version: revision,
              license: "CC0-1.0",
            },
          },
        },
      });
  }
  return out;
}
export async function build(root, clone, edition = "records") {
  if (!["records", "food-and-culture"].includes(edition))
    throw Error("Unknown intake edition");
  const privatePath = join(root, "sources/open-quiz-bank"),
    data = await readFile(join(privatePath, edition + "-six.json"));
  const snapshot = loadSnapshot(clone),
    recordset = JSON.parse(data),
    rows = curated(snapshot, recordset);
  const report = await writePackages(
    join(root, "international/open-quiz-bank-" + edition),
    rows,
    "OPEN_QUIZ_BANK",
  );
  const body = json({
    source: "open-quiz-bank",
    license: "CC0-1.0",
    version: revision,
    accessed: recordset.accessed,
    canonical: rows.length / 6,
    versions: rows.length,
    warnings: report.warnings,
    curationHash: sha(data),
    records: recordset.facts.map((f) => ({
      id: f.id,
      independentVerification: f.reviewUrl,
    })),
  });
  const target = join(privatePath, edition + "-manifest.json");
  try {
    await writeFile(target, body, { flag: "wx" });
  } catch (e) {
    if (e.code !== "EEXIST" || (await readFile(target, "utf8")) !== body)
      throw Error("Existing manifest differs");
  }
  return report.manifest.canonicalCount;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  console.log(await build(process.argv[2], process.argv[3], process.argv[4]));

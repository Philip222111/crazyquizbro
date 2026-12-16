import { mkdir, stat, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { get, getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";

// Each named predicate has a separate eligibility and wording contract.
export const predicates = {
  computing: [
    "?s wdt:P31 wd:Q7397",
    "P277",
    "technologie",
    "informatik",
    "program",
  ],
  origins: [
    "?s wdt:P31 wd:Q11344",
    "P138",
    "kuriositaeten",
    "sprachkuriositaeten",
    "element",
  ],
  units: [
    "?s wdt:P31 wd:Q208469",
    "P138",
    "kuriositaeten",
    "sprachkuriositaeten",
    "unit",
  ],
  myth: ["?s wdt:P31 wd:Q22989102", "P22", "mystery", "legenden", "parent"],
  optical: [
    "?s wdt:P31/wdt:P279* wd:Q174923",
    "P61",
    "mystery",
    "optische-taeuschungen",
    "illusion",
  ],
  logic: [
    "?s wdt:P31/wdt:P279* wd:Q1774662",
    "P170",
    "logik-raetsel",
    "schlussfolgern",
    "puzzle",
  ],
  carpentry: [
    "?s wdt:P279* wd:Q11789812",
    "P366",
    "handwerk",
    "holzbearbeitung",
    "use",
  ],
  metal: [
    "?s wdt:P279* wd:Q63258405",
    "P366",
    "handwerk",
    "metallbearbeitung",
    "use",
  ],
  fibre: [
    "?s wdt:P279* wd:Q10282072",
    "P186",
    "handwerk",
    "textil",
    "material",
  ],
  weaving: ["?s wdt:P279* wd:Q2862826", "P495", "handwerk", "textil", "weave"],
};
const val = (s) => s.mainsnak?.datavalue?.value;
const id = (v) => typeof v === "string" && /^Q[1-9]\d*$/.test(v);
export function firstFact(e, prop) {
  const ls = labels(e);
  if (!ls || !e.lastrevid) return;
  const claims = (e.claims?.[prop] ?? []).filter(
    (s) => s.rank !== "deprecated",
  );
  if (claims.length !== 1) return;
  const [s] = claims,
    answer = val(s)?.id;
  if (
    !id(answer) ||
    Object.keys(s.qualifiers ?? {}).length ||
    !s.references?.length
  )
    return;
  const refs = s.references.map((r) => ({
    hash: r.hash,
    work: (r.snaks?.P248 ?? []).map((x) => x.datavalue?.value?.id).filter(id),
  }));
  return {
    subject: e.id,
    labels: ls,
    revision: e.lastrevid,
    statement: s.id,
    answer,
    refs,
  };
}
export async function collect(key, target) {
  const [type, prop] = predicates[key];
  const query = `SELECT DISTINCT ?s ?n WHERE { ${type}. ?s wdt:${prop} ?v; wikibase:sitelinks ?n . FILTER(?n >= 3) } ORDER BY DESC(?n) ?s LIMIT 360`;
  const scan = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const candidates = [
      ...new Set(scan.results.bindings.map((r) => r.s.value.split("/").at(-1))),
    ],
    rows = [];
  for (let i = 0; i < candidates.length; i += 15) {
    for (const e of await getEntityBatch(
      candidates.slice(i, i + 15),
      "labels|info|claims",
    )) {
      const f = firstFact(e, prop);
      if (f) rows.push(f);
    }
    await delay(800);
  }
  const answers = {},
    works = {};
  const needed = [
    ...new Set(
      rows.flatMap((f) => [f.answer, ...f.refs.flatMap((r) => r.work)]),
    ),
  ];
  for (let i = 0; i < needed.length; i += 35) {
    for (const e of await getEntityBatch(
      needed.slice(i, i + 35),
      "labels|info",
    )) {
      const ls = labels(e);
      if (ls) answers[e.id] = { labels: ls, revision: e.lastrevid };
    }
    await delay(800);
  }
  const filtered = rows.filter((f) => answers[f.answer]);
  for (const f of filtered) {
    const work = f.refs.flatMap((r) => r.work).find((w) => answers[w]);
    if (work) works[f.subject] = { id: work, ...answers[work] };
  }
  const values = new Set(filtered.map((r) => r.answer));
  const snap = {
    provider: "Wikidata",
    license: "CC0-1.0",
    key,
    query,
    accessed: new Date().toISOString().slice(0, 10),
    examined: candidates.length,
    rows: filtered,
    answers: Object.fromEntries(
      Object.entries(answers).filter(([id]) => values.has(id)),
    ),
    works,
  };
  await writeFile(target, json(snap), { flag: "wx" });
  console.log(key, candidates.length, filtered.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [dir, ...keys] = process.argv.slice(2);
  await mkdir(dir, { recursive: true });
  for (const key of keys.length ? keys : Object.keys(predicates)) {
    if (!predicates[key]) throw Error("Unknown predicate");
    const target = join(dir, key + ".json");
    try {
      await stat(target);
      continue;
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    try {
      await collect(key, target);
    } catch (e) {
      console.error(key, e.message);
      process.exitCode = 1;
    }
  }
}

// Collect bounded samples of structured facts. Keep snapshots outside the product repository.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

export const languages = ["en", "de", "fr", "it", "es", "pt"];
export const topics = {
  director: ["Q11424", "P57", "film-serien", "filmgeschichte"],
  novelist: ["Q8261", "P50", "literatur", "romane"],
  painter: ["Q3305213", "P170", "kunst-kultur", "malerei"],
  composer: ["Q1344", "P86", "musik", "klassik"],
  developer: ["Q7889", "P178", "gaming", "gaming-geschichte"],
  designer: ["Q9143", "P287", "technologie", "informatik"],
  element: ["Q11344", "P1086", "wissenschaft", "chemie"],
  constellation: ["Q523", "P59", "weltraum", "astronomie"],
};
const headers = {
  "User-Agent":
    "MINDCLASH-Quiz/1.0 (https://github.com/Philip222111/crazyquizbro)",
  Accept: "application/json",
};
async function get(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = await fetch(url, { headers, signal: AbortSignal.timeout(75000) });
    if (r.ok) return r.json();
    if (![429, 502, 503, 504].includes(r.status) || attempt === 2)
      throw Error("HTTP " + r.status);
    await delay(
      Math.max(5000, Number(r.headers.get("retry-after") || 0) * 1000),
    );
  }
}
async function entities(ids, claims) {
  const entities = [];
  for (let i = 0; i < ids.length; i += 12) {
    const args = new URLSearchParams({
      action: "wbgetentities",
      format: "json",
      ids: ids.slice(i, i + 12).join("|"),
      languages: languages.join("|"),
      props: claims ? "info|labels|claims" : "info|labels",
      maxlag: "5",
    });
    const result = await get("https://www.wikidata.org/w/api.php?" + args);
    if (!result.entities)
      throw Error("Wikidata " + (result.error?.code || "response"));
    entities.push(...Object.values(result.entities));
    await delay(1100);
  }
  return entities;
}
function labels(item) {
  const out = Object.fromEntries(
    languages.map((lang) => [lang, item.labels?.[lang]?.value]),
  );
  return languages.every(
    (lang) =>
      out[lang] && out[lang].length < 110 && !/^Q[0-9]+$/.test(out[lang]),
  )
    ? out
    : null;
}
export function selectFact(entity, prop) {
  const values = (entity.claims?.[prop] || []).filter(
    (s) => s.rank !== "deprecated",
  );
  if (values.length !== 1) return null;
  const [claim] = values;
  if (
    Object.keys(claim.qualifiers || {}).length ||
    claim.mainsnak.snaktype !== "value"
  )
    return null;
  const v = claim.mainsnak.datavalue?.value;
  const value =
    prop === "P1086" && v?.unit === "1" && /^\+[0-9]+$/.test(v.amount)
      ? Number(v.amount)
      : v?.id;
  if (!value || !entity.lastrevid || !labels(entity)) return null;
  return {
    subject: entity.id,
    labels: labels(entity),
    revision: entity.lastrevid,
    property: prop,
    value,
    statement: claim.id,
    referenceCount: claim.references?.length || 0,
  };
}
async function collect(key, dir) {
  const [kind, prop] = topics[key];
  const query =
    "SELECT DISTINCT ?s WHERE { ?s wdt:P31 wd:" +
    kind +
    "; wdt:" +
    prop +
    " ?v; wikibase:sitelinks ?n. FILTER(?n >= " +
    (key === "element" ? 10 : 25) +
    ") } LIMIT 130";
  const list = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const ids = list.results.bindings
    .map((r) => r.s.value.split("/").at(-1))
    .filter((id) => /^Q[1-9][0-9]*$/.test(id));
  const facts = (await entities(ids, true))
    .map((e) => selectFact(e, prop))
    .filter(Boolean);
  const answerIds = [
    ...new Set(facts.map((f) => f.value).filter((x) => typeof x === "string")),
  ];
  const answers = Object.fromEntries(
    (await entities(answerIds, false))
      .filter((e) => labels(e))
      .map((e) => [e.id, { labels: labels(e), revision: e.lastrevid }]),
  );
  const rows = facts.filter(
    (f) => typeof f.value === "number" || answers[f.value],
  );
  const output = {
    provider: "Wikidata",
    license: "CC0-1.0",
    fetched: new Date().toISOString(),
    query,
    examined: ids.length,
    rows,
    answers,
  };
  await writeFile(
    join(dir, key + ".json"),
    JSON.stringify(output, null, 2) + "\n",
  );
  console.log(key, ids.length, rows.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const dir = resolve(process.argv[2]);
  await mkdir(dir, { recursive: true });
  for (const key of Object.keys(topics)) {
    try {
      const prev = JSON.parse(await readFile(join(dir, key + ".json")));
      if (prev.rows?.length) {
        console.log(key, "cached");
        continue;
      }
    } catch {}
    try {
      await collect(key, dir);
    } catch (e) {
      console.error(key, e.message);
      process.exitCode = 1;
    }
  }
}

import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentLocales } from "../../question-content.mjs";
import { json } from "../packages.mjs";

export const query = `SELECT ?country ?iso ?rev ?capital ?cityrev ?city ?lang WHERE {
  ?country wdt:P31 wd:Q3624078; wdt:P297 ?iso; p:P36 ?statement; schema:version ?rev.
  ?statement a wikibase:BestRank; ps:P36 ?capital .
  FILTER NOT EXISTS { ?statement pq:P582 ?end }
  ?capital rdfs:label ?city; schema:version ?cityrev.
  BIND(LANG(?city) AS ?lang)
  FILTER(?lang IN ("en","de","fr","it","es","pt"))
}`;
const omit = new Set([
  "BO",
  "CH",
  "CI",
  "GQ",
  "ID",
  "IL",
  "LK",
  "MY",
  "NL",
  "PS",
  "SD",
  "SZ",
  "YE",
  "ZA",
  "NR",
]);
export function groupCapitals(bindings) {
  const regions = new Map();
  for (const { country, iso, rev, capital, cityrev, city, lang } of bindings) {
    if (
      !/^[A-Z]{2}$/.test(iso.value) ||
      omit.has(iso.value) ||
      !contentLocales.includes(lang.value)
    )
      continue;
    const qid = country.value.split("/").at(-1),
      id = capital.value.split("/").at(-1);
    if (
      ![qid, id].every((k) => /^Q[1-9]\d*$/.test(k)) ||
      ![rev, cityrev].every((v) => /^\d+$/.test(v.value))
    )
      throw Error("Invalid Wikidata identifiers");
    const group = regions.get(iso.value) ?? new Map();
    const key = qid + "/" + id;
    const item = group.get(key) ?? {
      iso: iso.value,
      country: qid,
      city: id,
      countryRevision: rev.value,
      cityRevision: cityrev.value,
      labels: {},
    };
    item.labels[lang.value] = city.value;
    group.set(key, item);
    regions.set(iso.value, group);
  }
  return [...regions.values()]
    .filter((g) => g.size === 1)
    .map((g) => [...g.values()][0])
    .filter((r) =>
      contentLocales.every((l) => r.labels[l] && !/^Q\d+$/.test(r.labels[l])),
    )
    .sort((a, b) => a.iso.localeCompare(b.iso, "en"));
}
export async function collect(target) {
  const url =
    "https://query.wikidata.org/sparql?format=json&query=" +
    encodeURIComponent(query);
  const res = await fetch(url, {
    headers: {
      Accept: "application/sparql-results+json",
      "User-Agent":
        "MINDCLASH-Quiz/1.0 (https://github.com/Philip222111/crazyquizbro)",
    },
    signal: AbortSignal.timeout(90000),
  });
  if (!res.ok) throw Error("Wikidata HTTP " + res.status);
  const data = await res.json();
  const records = groupCapitals(data.results.bindings);
  if (!records.length) throw Error("Wikidata returned no eligible records");
  const snapshot = {
    source: "Wikidata",
    license: "CC0-1.0",
    date: new Date().toISOString().slice(0, 10),
    query,
    records,
  };
  await writeFile(target, json(snapshot), { flag: "wx" });
  return records.length;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (!process.argv[2])
    throw Error("Usage: provide a new private snapshot path");
  console.log(await collect(process.argv[2]));
}

import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { get } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";

export async function families(input, target) {
  const datasets = [];
  for (const key of ["birds", "mammals"])
    datasets.push(
      JSON.parse(await readFile(join(input, key + ".json"), "utf8")),
    );
  const old = JSON.parse(await readFile(join(input, "manifest.json"), "utf8"));
  const excluded = new Set(
    old.records
      .filter((r) => ["birds", "mammals"].includes(r.topic))
      .map((r) => r.subject),
  );
  const genera = Object.assign({}, ...datasets.map((d) => d.answers));
  const query = `SELECT DISTINCT ?g ?family ?latin ?grev ?frev WHERE { VALUES ?g { ${Object.keys(
    genera,
  )
    .map((q) => "wd:" + q)
    .join(
      " ",
    )} } ?g wdt:P171+ ?family; schema:version ?grev. ?family wdt:P105 wd:Q35409; wdt:P225 ?latin; schema:version ?frev. }`;
  const wd = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const graph = new Map();
  for (const r of wd.results.bindings) {
    const g = r.g.value.split("/").at(-1),
      f = r.family.value.split("/").at(-1),
      m = graph.get(g) ?? new Map();
    m.set(f, {
      id: f,
      latin: r.latin.value,
      genusRevision: r.grev.value,
      revision: r.frev.value,
    });
    graph.set(g, m);
  }
  const verified = {},
    answers = {};
  for (const d of datasets)
    for (const [g, item] of Object.entries(d.answers)) {
      const options = graph.get(g);
      if (!options || options.size !== 1) continue;
      const [f] = options.values(),
        cl = d.key === "birds" ? "Aves" : "Mammalia";
      const url =
        "https://api.gbif.org/v2/species/match?" +
        new URLSearchParams({
          scientificName: item.latin,
          taxonRank: "GENUS",
          class: cl,
        });
      const gbif = await get(url);
      if (
        gbif.synonym ||
        gbif.usage?.canonicalName !== item.latin ||
        gbif.usage?.rank !== "GENUS" ||
        gbif.usage?.status !== "ACCEPTED" ||
        gbif.diagnostics?.matchType !== "EXACT" ||
        gbif.classification?.find((t) => t.rank === "CLASS")?.name !== cl ||
        gbif.classification?.find((t) => t.rank === "FAMILY")?.name !== f.latin
      )
        continue;
      if (!/^[A-Z][a-z]+idae$/.test(f.latin)) continue;
      verified[g] = {
        id: g,
        latin: item.latin,
        revision: f.genusRevision,
        family: f.id,
        gbifKey: gbif.usage.key,
      };
      answers[f.id] = { latin: f.latin, revision: f.revision };
      await delay(120);
    }
  const rows = [];
  for (const d of datasets)
    for (const f of d.rows) {
      const g = verified[f.answer];
      if (!g || excluded.has(f.subject) || f.binomial.split(" ")[0] !== g.latin)
        continue;
      rows.push({ ...f, category: d.key, genus: f.answer, answer: g.family });
    }
  const result = {
    key: "families",
    provider: "Wikidata",
    license: "CC0-1.0",
    accessed: new Date().toISOString().slice(0, 10),
    query,
    verified,
    answers,
    rows,
    examined: datasets.reduce((n, d) => n + d.rows.length, 0),
  };
  await writeFile(target, json(result), { flag: "wx" });
  console.log("confirmed family", Object.keys(verified).length, rows.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await families(process.argv[2], process.argv[3]);

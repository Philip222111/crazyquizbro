import { mkdir, writeFile, access } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { contentLocales } from "../../question-content.mjs";
import { readSnapshotRow } from "./qlever-snapshot.mjs";
import { families } from "./world-families.mjs";

export const wdqs = "https://query.wikidata.org/sparql";
const langs = contentLocales.map((code) => JSON.stringify(code)).join(",");
// Fetch labels in a single column to avoid a six-way self join on rdfs:label.
// Keep all best-rank values so that ambiguous subjects can be rejected locally.
export function statementQuery(family) {
  if (
    !family.type ||
    family.value !== "item" ||
    (family.extra && !family.extra.startsWith("?s wdt:P571 ?built."))
  )
    throw Error("This collector takes simple item properties only.");
  return `SELECT ?subject ?revision ?links ?statement ?value ?label WHERE {
    hint:Query hint:optimizer "None".
    ?subject wdt:${family.classProperty ?? "P31"} wd:${family.type}.
    ?subject wikibase:sitelinks ?links. FILTER(?links >= 5)
    ${family.extra ? family.extra.replace(/\?s\b/g, "?subject") + "\n    " : ""}?subject schema:version ?revision. ?subject p:${family.property} ?statement.
    ?statement a wikibase:BestRank; ps:${family.property} ?value.
    FILTER NOT EXISTS { ?statement pq:P580|pq:P582|pq:P518|pq:P3831|pq:P1310 ?condition. }
    ?subject rdfs:label ?label. FILTER(LANG(?label) IN (${langs}))
  }`;
}

async function query(sparql) {
  const url = new URL(wdqs);
  url.searchParams.set("query", sparql);
  const res = await fetch(url, {
    headers: {
      Accept: "application/sparql-results+json",
      "User-Agent": "MINDCLASH-Quiz/1.0 (GitHub: Philip222111/crazyquizbro)",
    },
    signal: AbortSignal.timeout(70000),
  });
  if (!res.ok) {
    await res.body?.cancel();
    if (res.status === 429)
      await delay(
        Math.max(60, Number(res.headers.get("retry-after")) || 60) * 1000,
      );
    throw Error("WDQS HTTP " + res.status);
  }
  return (await res.json()).results.bindings;
}

export function groupStatements(data) {
  const statements = new Map(),
    owners = new Map();
  for (const { label, ...binding } of data) {
    const id = binding.subject.value;
    const key = binding.statement.value;
    const row = statements.get(key) ?? binding;
    statements.set(key, row);
    row["s" + label["xml:lang"]] = label;
    if (!owners.has(id)) owners.set(id, key);
    else if (owners.get(id) !== key) owners.set(id, null);
  }
  return [...statements.values()].filter(
    (row) =>
      owners.get(row.subject.value) === row.statement.value &&
      row.subject.value !== row.value.value &&
      /^http:\/\/www\.wikidata\.org\/entity\/Q[1-9]\d*$/.test(
        row.value.value,
      ) &&
      contentLocales.every((code) => row["s" + code]),
  );
}

async function collect(target, keys) {
  await mkdir(target, { recursive: true });
  const answers = new Map();
  for (const key of keys) {
    const file = join(target, key + ".json");
    if (
      await access(file).then(
        () => true,
        () => false,
      )
    )
      continue;
    const family = families[key];
    const request = statementQuery(family);
    try {
      const data = await query(request);
      const facts = groupStatements(data);
      const missing = [...new Set(facts.map((row) => row.value.value))].filter(
        (id) => !answers.has(id),
      );
      for (let start = 0; start < missing.length; start += 120) {
        const ids = missing
          .slice(start, start + 120)
          .map((url) => "wd:" + url.split("/").at(-1));
        await delay(1200);
        const labels = await query(`SELECT ?id ?label WHERE {
          VALUES ?id { ${ids.join(" ")} }
          ?id rdfs:label ?label. FILTER(LANG(?label) IN (${langs}))
        }`);
        for (const { id, label } of labels) {
          const result = answers.get(id.value) ?? {};
          result["a" + label["xml:lang"]] = label;
          answers.set(id.value, result);
        }
      }
      const rows = facts.flatMap(
        (row) =>
          readSnapshotRow(
            { ...row, ...answers.get(row.value.value) },
            family,
          ) ?? [],
      );
      rows.sort(
        (a, b) => b.links - a.links || a.subject.localeCompare(b.subject, "en"),
      );
      await writeFile(
        file,
        JSON.stringify({
          provider: "Wikidata",
          license: "CC0-1.0",
          endpoint: wdqs,
          family: key,
          fetched: new Date().toISOString(),
          query: request,
          examined: facts.length,
          rows,
        }) + "\n",
        { flag: "wx" },
      );
      console.log(key, facts.length, rows.length);
    } catch (error) {
      console.error(key, error.message);
      process.exitCode = 1;
    }
    await delay(2800);
  }
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [directory, ...keys] = process.argv.slice(2);
  if (
    !directory ||
    !keys.length ||
    keys.some((key) => !Object.hasOwn(families, key))
  )
    throw Error("Specify a private snapshot directory and known family keys.");
  await collect(directory, keys);
}

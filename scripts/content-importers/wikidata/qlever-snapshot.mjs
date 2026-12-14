import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { contentLocales } from "../../question-content.mjs";
import { families } from "./world-families.mjs";

export const endpoint = "https://qlever.dev/api/wikidata";
const prefixes = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/>
PREFIX ps: <http://www.wikidata.org/prop/statement/>
PREFIX psv: <http://www.wikidata.org/prop/statement/value/>
PREFIX pq: <http://www.wikidata.org/prop/qualifier/>
PREFIX schema: <http://schema.org/>
PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>`;

const labelQuery = (variable, prefix) =>
  contentLocales
    .map((locale) => {
      const result = `?${prefix}${locale}`;
      return `?${variable} rdfs:label ${result}. FILTER(LANG(${result}) = "${locale}")`;
    })
    .join("\n");

export function factQuery(family, limit) {
  const { property, type, value, bounds, extra } = family;
  const scope = type
    ? `?subject wdt:${family.classProperty ?? "P31"} wd:${type}.`
    : "";
  const answer = value === "item" ? labelQuery("value", "a") : "";
  const dateFilter =
    value === "year"
      ? `?statement psv:${property}/wikibase:timePrecision ?precision.
       BIND(YEAR(?value) AS ?year)
       FILTER(?precision >= 9 && ?year >= ${bounds[0]} && ?year <= ${bounds[1]})`
      : "";
  return `${prefixes}
SELECT DISTINCT * WHERE {
  { SELECT DISTINCT ?subject ?revision ?links ?statement ?value${value === "year" ? " ?year" : ""} WHERE {
      ${scope}
      ?subject p:${property} ?statement;
        wikibase:sitelinks ?links; schema:version ?revision.
      ?statement a wikibase:BestRank; ps:${property} ?value.
      FILTER(?links >= 5)
      ${value === "item" ? "FILTER(?subject != ?value)" : ""}
      FILTER NOT EXISTS {
        ?subject p:${property} ?otherStatement.
        ?otherStatement a wikibase:BestRank; ps:${property} ?otherValue.
        FILTER(?otherValue != ?value)
      }
      FILTER NOT EXISTS {
        VALUES ?condition { pq:P580 pq:P582 pq:P518 pq:P3831 pq:P1310 }
        ?statement ?condition ?ignored.
      }
      ${extra.replace(/\?s\b/g, "?subject")}
      ${dateFilter}
    } ORDER BY DESC(?links) ?subject LIMIT ${limit} }
  ${labelQuery("subject", "s")}
  ${answer}
} ORDER BY DESC(?links) ?subject ?statement`;
}

const validLabel = (value) =>
  typeof value === "string" &&
  value.length <= 110 &&
  value.trim() === value &&
  value.length > 0 &&
  !/[<>\p{Cf}\p{Cc}]/u.test(value);
const idOf = (value) =>
  /^https?:\/\/www\.wikidata\.org\/entity\/(Q[1-9][0-9]*)$/.exec(
    value ?? "",
  )?.[1];
const labels = (row, prefix) =>
  Object.fromEntries(
    contentLocales.map((locale) => [locale, row[prefix + locale]?.value]),
  );

export function readSnapshotRow(row, family) {
  const subject = idOf(row.subject?.value);
  const match =
    /^https?:\/\/www\.wikidata\.org\/entity\/statement\/(q[1-9][0-9]*)-([0-9a-f-]{36})$/i.exec(
      row.statement?.value ?? "",
    );
  const revision = Number(row.revision?.value);
  const links = Number(row.links?.value);
  if (
    !subject ||
    match?.[1]?.toUpperCase() !== subject ||
    !Number.isSafeInteger(revision) ||
    revision < 1 ||
    !Number.isSafeInteger(links)
  )
    return;
  const subjectLabels = labels(row, "s");
  if (!Object.values(subjectLabels).every(validLabel)) return;
  let answer = row.value?.value;
  let answerLabels;
  if (family.value === "item") {
    answer = idOf(answer);
    answerLabels = labels(row, "a");
    if (!answer || !Object.values(answerLabels).every(validLabel)) return;
  } else if (family.value === "year") {
    answer = Number(row.year?.value);
    if (
      !Number.isSafeInteger(answer) ||
      answer < family.bounds[0] ||
      answer > family.bounds[1]
    )
      return;
  } else if (
    !validLabel(answer) ||
    !new RegExp(family.pattern).test(answer.normalize("NFKC"))
  )
    return;
  return {
    subject,
    revision,
    links,
    statement: subject + "$" + match[2].toLowerCase(),
    property: family.property,
    answer,
    labels: subjectLabels,
    ...(answerLabels ? { answerLabels } : {}),
  };
}

async function fetchFacts(query) {
  const url = new URL(endpoint);
  url.searchParams.set("query", query);
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, {
      headers: {
        Accept: "application/sparql-results+json",
        "User-Agent": "MINDCLASH-Quiz/1.0 (GitHub: Philip222111/crazyquizbro)",
      },
      signal: AbortSignal.timeout(70_000),
    });
    if (response.ok) return (await response.json()).results.bindings;
    await response.arrayBuffer();
    if (![429, 502, 503, 504].includes(response.status) || attempt === 2)
      throw Error(`QLever HTTP ${response.status}`);
    const retryAfter = Number(response.headers.get("retry-after"));
    await delay(
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : 5000 * (attempt + 1),
    );
  }
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [directory, ...keys] = process.argv.slice(2);
  if (!directory) throw Error("Snapshot-Verzeichnis angeben.");
  await mkdir(directory, { recursive: true });
  for (const key of keys.length ? keys : Object.keys(families)) {
    const family = families[key];
    if (!family) throw Error(`Unbekannte Themenfamilie ${key}`);
    const file = join(directory, key + ".json");
    try {
      const stored = JSON.parse(await readFile(file, "utf8"));
      if (
        stored.endpoint !== endpoint ||
        stored.family !== key ||
        !Array.isArray(stored.rows)
      )
        throw Error("Ungültiger Snapshot");
      console.log(key, "cached", stored.rows.length);
      continue;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    try {
      const query = factQuery(family, 1550);
      const found = await fetchFacts(query);
      const rows = found.flatMap((row) => readSnapshotRow(row, family) ?? []);
      await writeFile(
        file,
        JSON.stringify({
          provider: "Wikidata",
          license: "CC0-1.0",
          endpoint,
          family: key,
          fetched: new Date().toISOString(),
          query,
          examined: found.length,
          rows,
        }) + "\n",
        { flag: "wx" },
      );
      console.log(key, found.length, rows.length);
    } catch (error) {
      console.error(key, error.message);
      process.exitCode = 1;
    }
    await delay(600);
  }
}

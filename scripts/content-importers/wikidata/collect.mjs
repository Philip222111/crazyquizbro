// Collect bounded samples of structured facts. Keep snapshots outside the product repository.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

export const languages = ["en", "de", "fr", "it", "es", "pt"];
const searchQueries = {
  satellite: "haswbstatement:P31=Q2537 haswbstatement:P397",
  browser: "haswbstatement:P31=Q6368 haswbstatement:P178",
  database: "haswbstatement:P31=Q3932296 haswbstatement:P178",
  gameMusic: "haswbstatement:P31=Q7889 haswbstatement:P86",
  languageCode: "haswbstatement:P218",
  currencyCode: "haswbstatement:P498",
  bird: "haswbstatement:P3444 haswbstatement:P105=Q7432",
  news: "haswbstatement:P31=Q192283 haswbstatement:P571",
  bias: "haswbstatement:P31=Q1127759 haswbstatement:P138",
  illusion: "haswbstatement:P31=Q174923 haswbstatement:P138",
  constellation: "haswbstatement:P31=Q523 haswbstatement:P59",
  composer: "haswbstatement:P7937=Q1344 haswbstatement:P86",
  symphony: "haswbstatement:P7937=Q9734 haswbstatement:P86",
  poem: "haswbstatement:P7937=Q5185279 haswbstatement:P50",
  book: "haswbstatement:P7937=Q8261 haswbstatement:P50",
  play: "haswbstatement:P7937=Q25379 haswbstatement:P50",
};
export const topics = {
  hardware: ["Q68", "P176", "technologie", "informatik"],
  launcher: ["Q148578", "P375", "weltraum", "raumfahrt"],
  grape: ["Q958314", "P495", "essen-trinken", "zutaten"],
  satellite: ["Q2537", "P397", "weltraum", "astronomie"],
  browser: ["Q6368", "P178", "technologie", "internet"],
  database: ["Q3932296", "P178", "technologie", "informatik"],
  gameMusic: ["Q7889", "P86", "gaming", "gaming-geschichte"],
  currencyCode: ["Q8142", "P498", "wirtschaft", "maerkte"],
  bird: ["Q7432", "P225", "natur-tiere", "voegel"],
  news: ["Q192283", "P571", "aktualitaet", "medienkompetenz"],
  bias: ["Q1127759", "P138", "psychologie", "wahrnehmung"],
  illusion: ["Q174923", "P138", "mystery", "optische-taeuschungen"],
  languageCode: [
    "Q34770",
    "P218",
    "sprachen",
    "wortschatz",
    " ?s wdt:P218 ?v. ",
  ],
  bridge: ["Q12280", "P84", "kunst-kultur", "architektur"],
  symphony: ["Q9734", "P86", "musik", "klassik"],
  book: [
    "Q8261",
    "P50",
    "literatur",
    "romane",
    " VALUES ?kind { wd:Q8261 wd:Q208505 wd:Q192782 } ?s wdt:P31 ?kind; wdt:P50 ?v. ",
  ],
  poem: ["Q5185279", "P50", "literatur", "lyrik"],
  play: ["Q25379", "P50", "literatur", "drama"],
  architecture: ["Q11303", "P84", "kunst-kultur", "architektur"],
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
async function entities(ids, claims, byTitle = false) {
  const entities = [];
  for (let i = 0; i < ids.length; i += 12) {
    const args = new URLSearchParams({
      action: "wbgetentities",
      format: "json",
      ...(byTitle
        ? {
            sites: "enwiki",
            titles: ids.slice(i, i + 12).join("|"),
            redirects: "yes",
          }
        : { ids: ids.slice(i, i + 12).join("|") }),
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
function vernacularNames(entity, scientific) {
  const candidate = {};
  for (const language of languages) {
    const names = (entity.claims?.P1843 ?? [])
      .filter(
        (c) =>
          c.rank !== "deprecated" &&
          c.mainsnak.datavalue?.value?.language === language,
      )
      .map((c) => c.mainsnak.datavalue.value.text)
      .filter(
        (text) =>
          typeof text === "string" &&
          text.trim() &&
          text.length < 100 &&
          !text.toLowerCase().includes(scientific.toLowerCase()),
      );
    const known = entity.labels?.[language]?.value;
    const name =
      known &&
      !known.toLowerCase().includes(scientific.toLowerCase()) &&
      names.includes(known)
        ? known
        : names.sort(
            (a, b) => a.length - b.length || a.localeCompare(b, language),
          )[0];
    if (!name) return null;
    candidate[language] = name;
  }
  return candidate;
}

export function selectFact(entity, prop) {
  const values = (entity.claims?.[prop] || []).filter(
    (s) => s.rank !== "deprecated",
  );
  if (values.length !== 1) return null;
  const [claim] = values;
  const qualifiers = Object.keys(claim.qualifiers ?? {});
  // Author and publication-date qualifiers describe a taxonomic name's attribution.
  if (
    qualifiers.some(
      (q) =>
        prop !== "P225" ||
        (!["P405", "P574"].includes(q) &&
          !(
            q === "P3831" &&
            claim.qualifiers[q].every(
              (v) => v.datavalue?.value?.id === "Q14594740",
            )
          )),
    ) ||
    claim.mainsnak.snaktype !== "value"
  )
    return null;
  const v = claim.mainsnak.datavalue?.value;
  let value = v?.id;
  if (prop === "P218" && typeof v === "string" && /^[a-z]{2}$/.test(v))
    value = v;
  if (prop === "P498" && typeof v === "string" && /^[A-Z]{3}$/.test(v))
    value = v;
  if (
    prop === "P225" &&
    typeof v === "string" &&
    /^[A-Z][a-z]+ [a-z-]+$/.test(v)
  )
    value = v;
  if (prop === "P571" && v?.precision >= 9 && /^\+\d{4}-/.test(v.time))
    value = Number(v.time.slice(1, 5));
  if (prop === "P1086" && v?.unit === "1" && /^\+[0-9]+$/.test(v.amount))
    value = Number(v.amount);
  const names =
    prop === "P225" && typeof value === "string"
      ? vernacularNames(entity, value)
      : labels(entity);
  if (!value || !entity.lastrevid || !names) return null;
  return {
    subject: entity.id,
    labels: names,
    revision: entity.lastrevid,
    property: prop,
    value,
    statement: claim.id,
    qualifiers,
    referenceCount: claim.references?.length || 0,
  };
}
async function collect(key, dir, page) {
  const [kind, prop, , , pattern] = topics[key];
  const core = pattern ?? "?s wdt:P31 wd:" + kind + "; wdt:" + prop + " ?v.";
  const search = searchQueries[key];
  let query =
    search ??
    "SELECT DISTINCT ?s WHERE { " +
      core +
      " ?s wikibase:sitelinks ?n. FILTER(?n >= " +
      (key === "element" ? 10 : 25) +
      ") } LIMIT 130";
  let ids;
  let byTitle = false;
  try {
    const selected = JSON.parse(
      await readFile(join(dir, key + ".titles.json"), "utf8"),
    );
    if (
      !Array.isArray(selected) ||
      selected.length > 150 ||
      !selected.length ||
      !selected.every(
        (title) =>
          typeof title === "string" &&
          title.length > 0 &&
          title.length < 160 &&
          !title.includes("|"),
      )
    )
      throw Error("Invalid private title selection");
    ids = [...new Set(selected)];
    byTitle = true;
    query = "wbgetentities enwiki titles: " + key + ".titles.json";
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
  if (!byTitle && search) {
    const params = new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: query,
      srnamespace: "0",
      srlimit: "130",
      ...(page ? { sroffset: String(page * 130) } : {}),
      srprop: "",
      format: "json",
    });
    const found = await get("https://www.wikidata.org/w/api.php?" + params);
    ids = found.query.search.map((e) => e.title);
  } else if (!byTitle) {
    if (page) throw Error("Additional pages require a Wikidata search query");
    const list = await get(
      "https://query.wikidata.org/sparql?format=json&query=" +
        encodeURIComponent(query),
    );
    ids = list.results.bindings.map((r) => r.s.value.split("/").at(-1));
  }
  if (!byTitle)
    ids = [...new Set(ids.filter((id) => /^Q[1-9][0-9]*$/.test(id)))];
  const facts = (await entities(ids, true, byTitle))
    .filter(
      (e) =>
        key !== "bird" ||
        (e.claims?.P3444?.length &&
          e.claims?.P105?.some(
            (c) => c.mainsnak.datavalue?.value?.id === "Q7432",
          )),
    )
    .filter(
      (e) =>
        key !== "grape" ||
        e.claims?.P31?.some(
          (c) => c.mainsnak.datavalue?.value?.id === "Q958314",
        ),
    )
    .map((e) => selectFact(e, prop))
    .filter(Boolean);
  const answerIds = [
    ...new Set(
      facts
        .map((f) => f.value)
        .filter((x) => typeof x === "string" && /^Q[0-9]+$/.test(x)),
    ),
  ];
  const answers = Object.fromEntries(
    (await entities(answerIds, false))
      .filter((e) => labels(e))
      .map((e) => [e.id, { labels: labels(e), revision: e.lastrevid }]),
  );
  const rows = facts.filter(
    (f) =>
      typeof f.value === "number" ||
      ["P218", "P498", "P225"].includes(prop) ||
      answers[f.value],
  );
  const output = {
    provider: "Wikidata",
    license: "CC0-1.0",
    fetched: new Date().toISOString(),
    query,
    ...(page ? { searchOffset: page * 130 } : {}),
    examined: ids.length,
    rows,
    answers,
  };
  await writeFile(
    join(dir, key + ".json"),
    JSON.stringify(output, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(key, ids.length, rows.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const dir = resolve(process.argv[2]);
  await mkdir(dir, { recursive: true });
  const args = process.argv.slice(3);
  const pageArg = args.find((value) => value.startsWith("--page="));
  const page = Number(pageArg?.slice("--page=".length) ?? 0);
  const selected = args.filter((value) => value !== pageArg);
  if (!Number.isSafeInteger(page) || page < 0 || page > 8 || (page && !selected.length))
    throw Error("Select known topics and a search page from 0 to 8");
  if (selected.some((key) => !Object.hasOwn(topics, key))) throw Error("Unknown topic");
  for (const key of selected.length ? selected : Object.keys(topics)) {
    try {
      const prev = JSON.parse(await readFile(join(dir, key + ".json")));
      if (Array.isArray(prev.rows)) {
        if ((prev.searchOffset ?? 0) !== page * 130)
          throw Error("Use a separate snapshot directory for each search page");
        console.log(key, "cached");
        continue;
      }
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }
    try {
      await collect(key, dir, page);
    } catch (e) {
      console.error(key, e.message);
      process.exitCode = 1;
    }
  }
}

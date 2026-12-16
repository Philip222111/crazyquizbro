import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { contentLocales } from "../../question-content.mjs";
import { json } from "../packages.mjs";

export const topics = {
  clubs: {
    types: ["Q476028"],
    prop: "P571",
    world: "sport",
    category: "fussball",
    date: true,
  },
  companies: {
    types: ["Q4830453", "Q891723"],
    prop: "P571",
    world: "wirtschaft",
    category: "unternehmen",
    date: true,
  },
  organisations: {
    types: ["Q245065", "Q484652"],
    prop: "P571",
    world: "politik",
    category: "internationale-organisationen",
    date: true,
  },
  cheese: {
    types: ["Q10943"],
    prop: "P495",
    world: "essen-trinken",
    category: "zutaten",
  },
  medicine: {
    award: "Q80061",
    prop: "P166",
    world: "medizin",
    category: "medizingeschichte",
  },
  medieval: {
    types: ["Q178561"],
    prop: "P585",
    world: "geschichte",
    category: "mittelalter",
    date: true,
    medieval: true,
  },
  birds: {
    genera: [
      "Aquila",
      "Falco",
      "Strix",
      "Bubo",
      "Tyto",
      "Corvus",
      "Anas",
      "Anser",
      "Cygnus",
      "Larus",
      "Parus",
      "Turdus",
      "Carduelis",
      "Spheniscus",
      "Melanerpes",
      "Puffinus",
      "Ardea",
      "Columba",
      "Psittacula",
      "Cacatua",
    ],
    prop: "P171",
    world: "natur-tiere",
    category: "voegel",
  },
  mammals: {
    genera: [
      "Panthera",
      "Felis",
      "Lynx",
      "Acinonyx",
      "Canis",
      "Vulpes",
      "Ursus",
      "Mustela",
      "Lutra",
      "Martes",
      "Elephas",
      "Loxodonta",
      "Rhinoceros",
      "Equus",
      "Cervus",
      "Gazella",
      "Macaca",
      "Pan",
      "Pongo",
      "Callithrix",
      "Balaenoptera",
      "Delphinus",
      "Tursiops",
      "Phoca",
      "Lepus",
      "Sciurus",
    ],
    prop: "P171",
    world: "natur-tiere",
    category: "saeugetiere",
  },
};
const headers = {
  Accept: "application/json",
  "User-Agent":
    "MINDCLASH-Quiz/1.0 (https://github.com/Philip222111/crazyquizbro)",
};
export async function get(url) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(75000),
    });
    if (res.ok) return res.json();
    if (![429, 502, 503, 504].includes(res.status) || i === 2)
      throw Error("HTTP " + res.status);
    await delay(
      Math.max(2000, Number(res.headers.get("retry-after") ?? 0) * 1000),
    );
  }
}
function queryFor(t) {
  if (t.genera)
    return `SELECT DISTINCT ?s ?n WHERE { VALUES ?name { ${t.genera.map((v) => JSON.stringify(v)).join(" ")} } ?g wdt:P225 ?name; wdt:P105 wd:Q34740. ?s wdt:P171 ?g; wdt:P105 wd:Q7432; wikibase:sitelinks ?n . FILTER(?n >= 15) } ORDER BY DESC(?n) ?s LIMIT 380`;
  if (t.medieval)
    return `SELECT DISTINCT ?s ?n WHERE { ?s wdt:P31 wd:Q178561; wdt:P585 ?d; wikibase:sitelinks ?n . FILTER(?d >= "0500-01-01T00:00:00Z"^^xsd:dateTime && ?d < "1500-01-01T00:00:00Z"^^xsd:dateTime && ?n >= 10) } ORDER BY DESC(?n) ?s LIMIT 380`;
  if (t.award)
    return `SELECT DISTINCT ?s WHERE { ?s wdt:P166 wd:${t.award}; wdt:P31 wd:Q5 . } ORDER BY ?s LIMIT 600`;
  return `SELECT DISTINCT ?s ?n WHERE { VALUES ?class { ${t.types.map((id) => "wd:" + id).join(" ")} } ?s wdt:P31 ?class; wdt:${t.prop} ?value; wikibase:sitelinks ?n . FILTER(?n >= 10) } ORDER BY DESC(?n) ?s LIMIT 380`;
}
export async function getEntityBatch(ids, props) {
  const query = new URLSearchParams({
    action: "wbgetentities",
    format: "json",
    ids: ids.join("|"),
    languages: contentLocales.join("|"),
    props,
    maxlag: "5",
  });
  const response = await get("https://www.wikidata.org/w/api.php?" + query);
  if (!response.entities) throw Error("No entities / " + response.error?.code);
  return Object.values(response.entities);
}
export function labels(e) {
  const ls = Object.fromEntries(
    contentLocales.map((l) => [l, e.labels?.[l]?.value]),
  );
  return contentLocales.every(
    (l) =>
      ls[l] &&
      ls[l].length < 115 &&
      !/[<>\p{Cf}\p{Cc}]/u.test(ls[l]) &&
      !/^Q\d+$/.test(ls[l]),
  )
    ? ls
    : null;
}
const value = (s) => s.mainsnak?.datavalue?.value;
const validYear = (val, min, max, medieval = false) => {
  if (
    !val ||
    val.precision < 9 ||
    !(
      val.calendarmodel?.endsWith("/Q1985727") ||
      (medieval &&
        val.calendarmodel?.endsWith("/Q1985786") &&
        !/-12-/.test(val.time))
    ) ||
    !/^\+\d{4}-/.test(val.time)
  )
    return null;
  const year = Number(val.time.slice(1, 5));
  return year >= min && year <= max ? year : null;
};
export function extract(entity, t) {
  const names = labels(entity);
  if (!names || !entity.lastrevid) return;
  let candidates = (entity.claims?.[t.prop] ?? []).filter(
    (s) => s.rank !== "deprecated",
  );
  if (t.award) candidates = candidates.filter((s) => value(s)?.id === t.award);
  if (candidates.length !== 1) return;
  const [s] = candidates;
  const qs = s.qualifiers ?? {};
  let answer;
  if (t.award) {
    if (qs.P585?.length !== 1) return;
    answer = validYear(qs.P585[0].datavalue?.value, 1901, 2025);
  } else if (Object.keys(qs).length) return;
  else if (t.date)
    answer = t.medieval
      ? validYear(value(s), 500, 1499, true)
      : validYear(value(s), 1550, 2019);
  else answer = value(s)?.id;
  if (!answer) return;
  const refs = (s.references ?? []).map((r) => r.hash).filter(Boolean);
  if (!refs.length) return;
  const taxon = (entity.claims?.P225 ?? [])
    .filter((s) => s.rank !== "deprecated")
    .map(value);
  if (
    t.genera &&
    (taxon.length !== 1 || !/^[A-Z][a-z]+ [a-z-]+$/.test(taxon[0]))
  )
    return;
  return {
    subject: entity.id,
    labels: names,
    revision: entity.lastrevid,
    statement: s.id,
    answer,
    refs,
    ...(t.genera ? { binomial: taxon[0] } : {}),
  };
}
export async function collect(key, path) {
  const t = topics[key],
    query = queryFor(t),
    data = await get(
      "https://query.wikidata.org/sparql?format=json&query=" +
        encodeURIComponent(query),
    );
  const ids = [
    ...new Set(data.results.bindings.map((r) => r.s.value.split("/").at(-1))),
  ];
  const rows = [];
  const answers = {};
  for (let start = 0; start < ids.length; start += 15) {
    for (const e of await getEntityBatch(
      ids.slice(start, start + 15),
      "info|labels|claims",
    )) {
      const fact = extract(e, t);
      if (fact) rows.push(fact);
    }
    await delay(550);
  }
  if (!t.date && !t.award) {
    const values = [...new Set(rows.map((r) => r.answer))];
    for (let i = 0; i < values.length; i += 35) {
      for (const e of await getEntityBatch(
        values.slice(i, i + 35),
        "info|labels|claims",
      )) {
        const ls = labels(e),
          iso = (e.claims?.P297 ?? [])
            .filter((s) => s.rank !== "deprecated")
            .map(value);
        if (t.genera) {
          const names = (e.claims?.P225 ?? [])
            .filter((s) => s.rank !== "deprecated")
            .map(value);
          if (names.length === 1 && t.genera.includes(names[0]))
            answers[e.id] = { latin: names[0], revision: e.lastrevid };
        } else if (ls && iso.length === 1 && /^[A-Z]{2}$/.test(iso[0]))
          answers[e.id] = { labels: ls, revision: e.lastrevid, iso: iso[0] };
      }
      await delay(550);
    }
  }
  const facts = rows.filter((r) => t.date || t.award || answers[r.answer]);
  const result = {
    provider: "Wikidata",
    license: "CC0-1.0",
    key,
    query,
    accessed: new Date().toISOString().slice(0, 10),
    examined: ids.length,
    rows: facts,
    answers,
  };
  await writeFile(path, json(result), { flag: "wx" });
  return result;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [dir, ...keys] = process.argv.slice(2);
  await mkdir(dir, { recursive: true });
  for (const key of keys.length ? keys : Object.keys(topics)) {
    if (!topics[key]) throw Error("Unknown topic");
    const path = join(dir, key + ".json");
    try {
      await readFile(path);
      console.log("existing", key);
      continue;
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    try {
      const s = await collect(key, path);
      console.log(key, s.examined, s.rows.length);
    } catch (e) {
      console.error(key, e.message);
      process.exitCode = 1;
    }
  }
}

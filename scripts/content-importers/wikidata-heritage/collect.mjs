import { mkdir, writeFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { get, getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";
export const specs = {
  dynasties: {
    where:
      "VALUES ?position { wd:Q37110 wd:Q842606 } ?s wdt:P39 ?position; wdt:P53 ?v.",
    prop: "P53",
  },
  textilesMuseum: {
    where: "?s wdt:P31/wdt:P279* wd:Q184296; wdt:P195 ?v.",
    prop: "P195",
  },
  sport2020: {
    where:
      "VALUES ?games { wd:Q181278 wd:Q193074 wd:Q995653 } ?s wdt:P361/wdt:P361? ?games; wdt:P1346 ?win .",
    prop: "P1346",
  },
  heroes: {
    where:
      "VALUES ?c { wd:Q22988604 wd:Q22989102 wd:Q11688446 wd:Q16513881 } ?s wdt:P31 ?c; wdt:P25 ?v.",
    prop: "P25",
  },
  weavingArts: {
    where:
      "VALUES ?type { wd:Q163446 wd:Q18281 wd:Q28823 } ?s wdt:P31 ?type; wdt:P195 ?v.",
    prop: "P195",
  },
  woodcut: { where: "?s wdt:P31 wd:Q18219090; wdt:P170 ?v.", prop: "P170" },
  woodcarving: {
    where: "?s wdt:P31/wdt:P279* wd:Q860861; wdt:P186 wd:Q287; wdt:P170 ?v.",
    prop: "P170",
  },
  astronomyNames: {
    where:
      "?s wdt:P31 wd:Q3863; wdt:P138 ?v . ?v wdt:P17 ?country; wdt:P1082 ?population.",
    prop: "P138",
    chain: true,
  },
};
const value = (s) => s.mainsnak?.datavalue?.value;
function claim(e, p) {
  const cs = e.claims?.[p]?.filter((s) => s.rank !== "deprecated");
  if (!cs || cs.length !== 1 || !cs[0].references?.length) return null;
  const [s] = cs;
  if (Object.keys(s.qualifiers ?? {}).length) return null;
  return s;
}
async function entities(ids, props, callback) {
  for (let i = 0; i < ids.length; i += 16) {
    for (const e of await getEntityBatch(ids.slice(i, i + 16), props))
      callback(e);
    await delay(650);
  }
}
export async function collect(key, target, cfg = specs[key]) {
  const query = `SELECT DISTINCT ?s ?n WHERE { ${cfg.where} ?s wikibase:sitelinks ?n . FILTER(?n >= 5) } ORDER BY DESC(?n) ?s LIMIT 600`;
  const result = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const ids = [
    ...new Set(result.results.bindings.map((r) => r.s.value.split("/").at(-1))),
  ];
  const rows = [],
    answers = {},
    places = {};
  await entities(ids, "info|claims|labels", (e) => {
    const ls = labels(e),
      statement = claim(e, cfg.prop),
      answer = statement && value(statement)?.id;
    if (!ls || !answer || !e.lastrevid) return;
    rows.push({
      subject: e.id,
      labels: ls,
      revision: e.lastrevid,
      answer,
      statement: statement.id,
      refs: statement.references.map((r) => r.hash),
    });
  });
  if (cfg.chain) {
    await entities(
      [...new Set(rows.map((r) => r.answer))],
      "info|claims|labels",
      (e) => {
        const p = claim(e, "P17"),
          ls = labels(e),
          country = p && value(p)?.id;
        if (country && ls && e.lastrevid)
          places[e.id] = {
            labels: ls,
            revision: e.lastrevid,
            country,
            statement: p.id,
          };
      },
    );
  }
  const answerIds = [
    ...new Set(
      cfg.chain
        ? Object.values(places).map((p) => p.country)
        : rows.map((f) => f.answer),
    ),
  ];
  await entities(answerIds, "labels|info", (e) => {
    const ls = labels(e);
    if (ls && e.lastrevid)
      answers[e.id] = { labels: ls, revision: e.lastrevid };
  });
  const accepted = rows.filter((f) =>
    cfg.chain ? answers[places[f.answer]?.country] : answers[f.answer],
  );
  const snap = {
    key,
    provider: "Wikidata",
    license: "CC0-1.0",
    query,
    accessed: new Date().toISOString().slice(0, 10),
    examined: ids.length,
    rows: accepted,
    places,
    answers,
  };
  await writeFile(target, json(snap), { flag: "wx" });
  console.log(key, ids.length, accepted.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [dir, ...keys] = process.argv.slice(2);
  await mkdir(dir, { recursive: true });
  for (const k of keys.length ? keys : Object.keys(specs)) {
    const path = join(dir, k + ".json");
    try {
      await stat(path);
      continue;
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    try {
      await collect(k, path);
    } catch (e) {
      console.error(k, e.message);
      process.exitCode = 1;
    }
  }
}

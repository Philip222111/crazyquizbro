import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as wait } from "node:timers/promises";
import { getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";
const value = (s) => s?.mainsnak?.datavalue?.value;
const ids = (s) =>
  (s ?? [])
    .filter((c) => c.rank !== "deprecated")
    .map(value)
    .map((o) => o?.id)
    .filter(Boolean);
async function batch(keys, props, cb) {
  for (let i = 0; i < keys.length; i += 15) {
    for (const e of await getEntityBatch(keys.slice(i, i + 15), props)) cb(e);
    await wait(630);
  }
}
export async function enrich(dir) {
  const optIds = {
    museums: ["Q19675", "Q6373", "Q188740", "Q160236", "Q182955"],
  };
  const result = {
    dynasties: {},
    heroes: {},
    works: {},
    museums: {},
  };
  for (const key of ["heroes", "dynasties"]) {
    const d = JSON.parse(await readFile(join(dir, key + ".json"), "utf8")),
      f = new Map(d.rows.map((r) => [r.subject, r]));
    await batch([...f.keys()], "info|claims", (e) => {
      const record = f.get(e.id);
      if (String(e.lastrevid) !== String(record.revision)) return;
      if (key === "dynasties") {
        const bef = (e.claims?.P570 ?? [])
          .filter((c) => c.rank !== "deprecated")
          .map(value)
          .filter((v) => v?.precision >= 7 && /^[-+]\d{4}-/.test(v.time))
          .map((v) => Number(v.time.slice(0, 5)));
        if (bef.length && bef.every((v) => v >= -3500 && v <= 499))
          result.dynasties[e.id] = { latestDeathYear: Math.max(...bef) };
      } else {
        const claim = e.claims?.P25?.find((c) => c.id === record.statement);
        const works =
          claim?.references?.flatMap((r) =>
            (r.snaks?.P248 ?? [])
              .map((s) => s.datavalue?.value?.id)
              .filter(Boolean),
          ) ?? [];
        if (works.length) result.heroes[e.id] = { cited: [...new Set(works)] };
      }
    });
  }
  const citations = [
      ...new Set(Object.values(result.heroes).flatMap((v) => v.cited)),
    ],
    aux = {};
  await batch(citations, "info|labels|claims", (e) => {
    const title = e.labels?.en?.value;
    if (title)
      aux[e.id] = {
        title,
        revision: e.lastrevid,
        parents: ids(e.claims?.P1433),
      };
  });
  const parents = [...new Set(Object.values(aux).flatMap((v) => v.parents))],
    parent = {};
  await batch(parents, "labels|info", (e) => {
    if (e.labels?.en?.value)
      parent[e.id] = { title: e.labels.en.value, revision: e.lastrevid };
  });
  for (const [q, w] of Object.entries(aux)) {
    const id = w.parents.find((p) => parent[p]);
    result.works[q] = id
      ? { id, ...parent[id] }
      : { id: q, title: w.title, revision: w.revision };
  }
  for (const [kind, values] of Object.entries(optIds))
    await batch(values, "labels|info", (e) => {
      const ls = labels(e);
      if (ls) result[kind][e.id] = { labels: ls, revision: e.lastrevid };
    });
  const path = join(dir, "context.json");
  await writeFile(path, json(result), { flag: "wx" });
  console.log(
    "contexts",
    Object.keys(result.heroes).length,
    Object.keys(result.dynasties).length,
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await enrich(process.argv[2]);

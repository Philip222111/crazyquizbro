import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { get, getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";
export const awards = {
  lit: "Q37922",
  che: "Q44585",
  phy: "Q38104",
  pea: "Q35637",
  eco: "Q47170",
};
export async function collectAwards(target) {
  const from = 2020,
    to = 2025,
    query = `SELECT DISTINCT ?s WHERE { VALUES ?prize { ${Object.values(awards)
      .map((a) => "wd:" + a)
      .join(
        " ",
      )} } ?s p:P166 ?st. ?st ps:P166 ?prize; pq:P585 ?d. FILTER(YEAR(?d) >= ${from} && YEAR(?d) <= ${to}) }`;
  const response = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const ids = [
    ...new Set(
      response.results.bindings.map((r) => r.s.value.split("/").at(-1)),
    ),
  ];
  const rows = [];
  for (let i = 0; i < ids.length; i += 20)
    for (const e of await getEntityBatch(
      ids.slice(i, i + 20),
      "info|claims|labels",
    )) {
      const ls = labels(e),
        official = (e.claims?.P8024 ?? []).map(
          (s) => s.mainsnak?.datavalue?.value,
        );
      if (!ls || !e.lastrevid || official.length !== 1) continue;
      for (const claim of e.claims?.P166 ?? []) {
        const code = Object.keys(awards).find(
          (key) => awards[key] === claim.mainsnak.datavalue?.value?.id,
        );
        const date = claim.qualifiers?.P585;
        if (
          claim.rank === "deprecated" ||
          !code ||
          date?.length !== 1 ||
          !claim.references?.length
        )
          continue;
        const year = Number(date[0].datavalue?.value?.time?.slice(1, 5));
        if (year < from || year > to) continue;
        rows.push({
          code,
          year,
          subject: e.id,
          labels: ls,
          nobelId: official[0],
          revision: e.lastrevid,
          statement: claim.id,
          refs: claim.references.map((r) => r.hash),
        });
      }
    }
  const url =
    "https://api.nobelprize.org/2.1/nobelPrizes?nobelPrizeYear=" +
    from +
    "&yearTo=" +
    to +
    "&limit=200";
  const official = await get(url);
  const codes = {
    Literature: "lit",
    Chemistry: "che",
    Physics: "phy",
    Peace: "pea",
    "Economic Sciences": "eco",
  };
  const verified = [];
  for (const p of official.nobelPrizes) {
    const code = codes[p.category?.en],
      year = Number(p.awardYear);
    if (!code || !p.laureates?.length) continue;
    const matches = p.laureates.map((o) =>
      rows.find(
        (r) => r.nobelId === o.id && r.year === year && r.code === code,
      ),
    );
    if (matches.some((r) => !r)) continue;
    verified.push({ code, year, recipients: matches });
  }
  const result = {
    key: "awards",
    provider: "Wikidata",
    license: "CC0-1.0",
    accessed: new Date().toISOString().slice(0, 10),
    query,
    verificationUrl: url,
    examined: ids.length,
    years: verified,
  };
  await writeFile(target, json(result), { flag: "wx" });
  console.log("verified award-years", verified.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await collectAwards(process.argv[2]);

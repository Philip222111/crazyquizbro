import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { get, getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";
export async function peers(path) {
  const ids = [],
    requested = new Map();
  const norm = (s) =>
    s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
  for (const name of [
    "Roger Federer",
    "Novak Djokovic",
    "Andy Murray",
    "Lleyton Hewitt",
    "Andy Roddick",
    "Carlos Moyá",
    "Juan Carlos Ferrero",
    "Marat Safin",
    "Maria Sharapova",
    "Venus Williams",
    "Ana Ivanovic",
    "Justine Henin",
  ]) {
    const q = new URLSearchParams({
      action: "wbsearchentities",
      format: "json",
      language: "en",
      limit: 1,
      search: name,
    });
    const d = await get("https://www.wikidata.org/w/api.php?" + q);
    if (d.search?.[0]) {
      ids.push(d.search[0].id);
      requested.set(d.search[0].id, norm(name));
    }
    await delay(650);
  }
  const out = {};
  for (const e of await getEntityBatch(ids, "info|labels|claims")) {
    const occupation = (e.claims?.P106 ?? []).map(
      (s) => s.mainsnak?.datavalue?.value?.id,
    );
    const gender = e.claims?.P21?.[0]?.mainsnak.datavalue?.value?.id;
    const ls = labels(e);
    if (
      ls &&
      Object.values(ls).every((s) => norm(s) === requested.get(e.id)) &&
      occupation.includes("Q10833314") &&
      ["Q6581097", "Q6581072"].includes(gender)
    )
      out[e.id] = {
        labels: ls,
        revision: e.lastrevid,
        gender: gender === "Q6581097" ? "men" : "women",
      };
  }
  await writeFile(path, json(out), { flag: "wx" });
  console.log("verified player alternatives", Object.keys(out).length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await peers(process.argv[2]);

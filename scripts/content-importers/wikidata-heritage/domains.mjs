import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { contentLocales } from "../../question-content.mjs";
import { get, getEntityBatch, labels } from "../wikidata-topics/snapshot.mjs";
import { json } from "../packages.mjs";

export const query = `SELECT DISTINCT ?s WHERE { ?s wdt:P31 wd:Q3624078; wdt:P297 ?iso; wdt:P78 ?item. }`;
export async function collect(target) {
  const raw = await get(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
  );
  const iana = "https://data.iana.org/TLD/tlds-alpha-by-domain.txt";
  const res = await fetch(iana, {
    headers: {
      "User-Agent":
        "MINDCLASH-Quiz/1.0 (https://github.com/Philip222111/crazyquizbro)",
    },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw Error("IANA HTTP " + res.status);
  const content = await res.text(),
    active = new Set(
      content
        .split(/\r?\n/)
        .filter((s) => /^[A-Z]{2}$/.test(s))
        .map((s) => "." + s.toLowerCase()),
    );
  const ids = raw.results.bindings.map((r) => r.s.value.split("/").at(-1)),
    unresolved = [],
    domains = {};
  for (let i = 0; i < ids.length; i += 14) {
    for (const e of await getEntityBatch(
      ids.slice(i, i + 14),
      "info|labels|claims",
    )) {
      const iso = (e.claims?.P297 ?? [])
        .filter((s) => s.rank !== "deprecated")
        .map((s) => s.mainsnak?.datavalue?.value);
      const names = labels(e);
      if (
        !names ||
        iso.length !== 1 ||
        !/^[A-Z]{2}$/.test(iso[0]) ||
        !e.lastrevid
      )
        continue;
      for (const s of e.claims?.P78 ?? []) {
        const item = s.mainsnak?.datavalue?.value?.id;
        if (!item || s.rank === "deprecated" || s.qualifiers?.P582) continue;
        unresolved.push({
          subject: e.id,
          statement: s.id,
          revision: e.lastrevid,
          iso: iso[0],
          labels: names,
          item,
        });
      }
    }
    await new Promise((r) => setTimeout(r, 680));
  }
  const dids = [...new Set(unresolved.map((r) => r.item))];
  for (let i = 0; i < dids.length; i += 35)
    for (const e of await getEntityBatch(
      dids.slice(i, i + 35),
      "labels|info",
    )) {
      if (e.labels?.en?.value && e.lastrevid)
        domains[e.id] = { code: e.labels.en.value, revision: e.lastrevid };
    }
  const records = new Map();
  for (const f of unresolved) {
    const d = domains[f.item];
    if (!d || !active.has(d.code) || f.iso.toLowerCase() !== d.code.slice(1))
      continue;
    records.set(f.subject + "/" + f.statement, {
      ...f,
      code: d.code,
      domainRevision: d.revision,
    });
  }
  const out = [...records.values()];
  const rows = out.filter(
    (f) =>
      out.filter((o) => o.subject === f.subject || o.code === f.code).length ===
        1 &&
      contentLocales.every(
        (l) =>
          f.labels[l] &&
          f.labels[l].length < 120 &&
          !/[<>\p{Cf}\p{Cc}]/u.test(f.labels[l]),
      ),
  );
  const result = {
    key: "domains",
    provider: "Wikidata",
    license: "CC0-1.0",
    accessed: new Date().toISOString().slice(0, 10),
    query,
    iana,
    ianaVersion: content.split(/\r?\n/)[0],
    ianaSha256: createHash("sha256").update(content).digest("hex"),
    examined: new Set(raw.results.bindings.map((r) => r.s.value)).size,
    rows,
  };
  await writeFile(target, json(result), { flag: "wx" });
  console.log(result.examined, rows.length);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await collect(process.argv[2]);

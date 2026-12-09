import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { json } from "../packages.mjs";

const wdQuery =
  "SELECT DISTINCT ?s ?id WHERE { ?s wdt:P166 wd:Q80061; wdt:P8024 ?id . }";
const official =
  "https://api.nobelprize.org/2.1/nobelPrizes?nobelPrizeCategory=med&limit=200";
export async function verifyPrizeYears(path) {
  const hdr = {
    "User-Agent":
      "MINDCLASH-Quiz/1.0 (https://github.com/Philip222111/crazyquizbro)",
    Accept: "application/json",
  };
  const [wd, nobel] = await Promise.all(
    [
      "https://query.wikidata.org/sparql?format=json&query=" +
        encodeURIComponent(wdQuery),
      official,
    ].map(async (url) => {
      const r = await fetch(url, {
        headers: hdr,
        signal: AbortSignal.timeout(60000),
      });
      if (!r.ok) throw Error("HTTP " + r.status);
      return r.json();
    }),
  );
  const ids = new Map(
    wd.results.bindings.map((r) => [r.id.value, r.s.value.split("/").at(-1)]),
  );
  const years = {};
  for (const p of nobel.nobelPrizes) {
    const recipients = p.laureates?.map((l) => ({
      subject: ids.get(l.id),
      nobelId: l.id,
    }));
    if (
      p.category?.en !== "Physiology or Medicine" ||
      !recipients?.length ||
      recipients.some((r) => !r.subject) ||
      Number(p.awardYear) > 2025
    )
      continue;
    years[p.awardYear] = recipients;
  }
  if (Object.keys(years).length < 70)
    throw Error("Insufficient independent award confirmations");
  // The official list verifies identifiers and year only. No citation text or descriptions are copied.
  await writeFile(
    path,
    json({
      query: wdQuery,
      verificationUrl: official,
      accessed: new Date().toISOString().slice(0, 10),
      years,
    }),
    { flag: "wx" },
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await verifyPrizeYears(process.argv[2]);

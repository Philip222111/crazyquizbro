import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { collect } from "../wikidata-heritage/collect.mjs";
export const spec = {
  where:
    "?edition wdt:P31 wd:Q41520 . ?s wdt:P361 ?edition; wdt:P31 wd:Q46190676; wdt:P1346 ?winner.",
  prop: "P1346",
};
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await collect("wimbledon", process.argv[2], spec);

import { readFile } from "node:fs/promises";
import { writeCatalog } from "./catalog.mjs";
const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Usage: node build.mjs <snapshot.json> <content-directory>");
const result = await writeCatalog(JSON.parse(await readFile(input, "utf8")), output);
console.log(JSON.stringify({ count: result.count, worlds: Object.keys(result.worlds).length }));

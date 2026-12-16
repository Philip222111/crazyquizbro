import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

const directory = process.argv[2];
if (!directory) throw new Error("Usage: node fetch.mjs <snapshot-directory>");
const cache = resolve(directory);
await mkdir(cache, { recursive: true });
const statePath = resolve(cache, "download-progress.json");
const snapshotPath = resolve(cache, "snapshot.json");
const origin = "https://opentdb.com";
let lastRequest = 0;

async function request(path, parameters = {}) {
  const url = new URL(path, origin);
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
  for (let retry = 0; retry < 8; retry++) {
    await wait(Math.max(0, lastRequest + 5300 - Date.now()));
    lastRequest = Date.now();
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000), cache: "no-store" });
      if (response.ok) {
        const body = await response.json();
        if (body.response_code !== 5) return body;
      } else if (response.status !== 429 && response.status < 500) {
        throw new Error("OpenTDB HTTP " + response.status);
      }
    } catch (error) {
      if (error.message.startsWith("OpenTDB HTTP")) throw error;
      if (retry === 7) throw error;
    }
    await wait(Math.min(60000, 6000 * (retry + 1)));
  }
  throw new Error("OpenTDB request exhausted its retries");
}
const key = (row) => JSON.stringify([row.category, row.question, row.correct_answer, row.incorrect_answers.toSorted(), row.difficulty, row.type]);
const expected = (counts) => counts.overall.total_num_of_verified_questions;
const catalog = await request("/api_category.php");
const counts = await request("/api_count_global.php");
let prior;
try {
  prior = JSON.parse(await readFile(statePath, "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const rows = new Map((prior?.rows ?? []).map((row) => [key(row), row]));
async function newToken() {
  const reply = await request("/api_token.php", { command: "request" });
  if (reply.response_code !== 0 || !reply.token) throw new Error("No OpenTDB session token");
  return reply.token;
}
let token = prior?.token ?? await newToken();
let batchSize = Math.min(50, Math.max(1, expected(counts) - rows.size));
while (true) {
  const batch = await request("/api.php", { amount: batchSize, token, encode: "url3986" });
  if (batch.response_code === 3) {
    token = await newToken();
    continue;
  }
  if (batch.response_code === 1 || batch.response_code === 4) {
    if (batchSize > 1) {
      batchSize = Math.max(1, Math.floor(batchSize / 2));
      continue;
    }
    break;
  }
  if (batch.response_code !== 0 || batch.results?.length !== batchSize)
    throw new Error("Unexpected OpenTDB response code " + batch.response_code);
  for (const row of batch.results) rows.set(key(row), row);
  await writeFile(statePath, JSON.stringify({ token, rows: [...rows.values()] }));
  batchSize = Math.min(batchSize, Math.max(1, expected(counts) - rows.size));
  console.log(rows.size + " / " + expected(counts) + " distinct records");
}
const verified = await request("/api_count_global.php");
const byCategory = new Map();
for (const row of rows.values()) {
  const name = decodeURIComponent(row.category);
  byCategory.set(name, (byCategory.get(name) ?? 0) + 1);
}
const discrepancies = catalog.trivia_categories.flatMap(({ id, name }) => {
  const required = verified.categories[id]?.total_num_of_verified_questions;
  const seen = byCategory.get(name) ?? 0;
  return seen === required ? [] : [{ id, name, required, seen }];
});
if (discrepancies.length || rows.size !== expected(verified)) {
  console.error(JSON.stringify({ expected: expected(verified), seen: rows.size, discrepancies }));
  throw new Error("Snapshot is incomplete or the upstream catalog changed during download");
}
await writeFile(snapshotPath, JSON.stringify({ encoding: "url3986", retrievedAt: new Date().toISOString(), catalog: catalog.trivia_categories, counts: verified, rows: [...rows.values()] }));
console.log("Verified complete snapshot saved");

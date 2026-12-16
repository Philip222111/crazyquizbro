import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const sourceUrl = "https://opentdb.com/";
export const licenseUrl = "https://creativecommons.org/licenses/by-sa/4.0/";
export const snapshotFormat = "opentdb-mindclash-v1";

const mappings = {
  9: ["kuriositaeten", "General Knowledge"],
  10: ["literatur", "Books"],
  11: ["film-serien", "Film"],
  12: ["musik", "Music"],
  13: ["kunst-kultur", "Musicals & Theatre"],
  14: ["film-serien", "Television"],
  15: ["gaming", "Video Games"],
  16: ["gaming", "Board Games"],
  17: ["wissenschaft", "Science & Nature"],
  18: ["technologie", "Computers"],
  19: ["mathematik", "Mathematics"],
  20: ["mystery", "Mythology"],
  21: ["sport", "Sports"],
  22: ["geografie", "Geography"],
  23: ["geschichte", "History"],
  24: ["politik", "Politics"],
  25: ["kunst-kultur", "Art"],
  26: ["kuriositaeten", "Celebrities"],
  27: ["natur-tiere", "Animals"],
  28: ["technologie", "Vehicles"],
  29: ["literatur", "Comics"],
  30: ["technologie", "Gadgets"],
  31: ["film-serien", "Anime & Manga"],
  32: ["film-serien", "Cartoons & Animation"],
};
const difficulties = { easy: "EASY", medium: "MEDIUM", hard: "HARD" };

export function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}

export function prepareSnapshot(snapshot) {
  if (snapshot.encoding !== "url3986" || !Number.isFinite(Date.parse(snapshot.retrievedAt)))
    throw new Error("Invalid OpenTDB snapshot metadata");
  const day = snapshot.retrievedAt.slice(0, 10);
  const categories = new Map(snapshot.catalog.map(({ id, name }) => {
    if (!Object.hasOwn(mappings, id)) throw new Error("Unmapped OpenTDB category " + id);
    const [world, title] = mappings[id];
    return [name, { id, name, title, world, slug: "opentdb-" + id }];
  }));
  if (categories.size !== Object.keys(mappings).length) throw new Error("Incomplete category catalog");

  const byWorld = new Map();
  const byCategory = new Map();
  const uniqueKeys = new Set();
  for (const row of snapshot.rows) {
    const category = categories.get(decodeURIComponent(row.category));
    const type = row.type;
    const difficulty = difficulties[row.difficulty];
    if (!category || !difficulty || !["boolean", "multiple"].includes(type) ||
        row.incorrect_answers.length !== (type === "boolean" ? 1 : 3))
      throw new Error("Invalid OpenTDB entry structure");
    const question = decodeURIComponent(row.question).normalize("NFC").trim();
    const correct = decodeURIComponent(row.correct_answer).normalize("NFC").trim();
    const distractors = row.incorrect_answers.map((text) => decodeURIComponent(text).normalize("NFC").trim()).sort();
    const key = "en.opentdb." + digest(JSON.stringify([category.id, type, difficulty, question, correct, distractors]));
    if (uniqueKeys.has(key)) throw new Error("Duplicated source record in snapshot");
    uniqueKeys.add(key);
    byCategory.set(category.id, (byCategory.get(category.id) ?? 0) + 1);
    const questions = byWorld.get(category.world) ?? [];
    questions.push({ key, category: category.id, type, difficulty, question, correct, distractors });
    byWorld.set(category.world, questions);
  }
  for (const { id } of categories.values()) {
    if (byCategory.get(id) !== snapshot.counts.categories[id]?.total_num_of_verified_questions)
      throw new Error("Incomplete OpenTDB category " + id);
  }
  if (uniqueKeys.size !== snapshot.counts.overall.total_num_of_verified_questions)
    throw new Error("Incomplete OpenTDB snapshot");

  return {
    day,
    categories: [...categories.values()].sort((a, b) => a.id - b.id),
    byWorld,
    count: uniqueKeys.size,
  };
}

export async function writeCatalog(snapshot, directory) {
  const prepared = prepareSnapshot(snapshot);
  const worlds = {};
  await mkdir(join(directory, "worlds"), { recursive: true });
  for (const [world, questions] of [...prepared.byWorld.entries()].sort()) {
    questions.sort((a, b) => a.key.localeCompare(b.key));
    const content = JSON.stringify(questions, null, 2) + "\n";
    worlds[world] = { count: questions.length, sha256: digest(content) };
    await writeFile(join(directory, "worlds", world + ".json"), content);
  }
  const manifest = {
    format: snapshotFormat, source: sourceUrl, license: licenseUrl,
    retrievedOn: prepared.day, count: prepared.count, categories: prepared.categories, worlds,
  };
  await writeFile(join(directory, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  return manifest;
}

export async function readCatalog(directory) {
  const manifest = JSON.parse(await readFile(join(directory, "manifest.json"), "utf8"));
  if (manifest.format !== snapshotFormat || manifest.source !== sourceUrl || manifest.license !== licenseUrl)
    throw new Error("Invalid OpenTDB manifest");
  const byCategory = new Map(manifest.categories.map((item) => [item.id, item]));
  for (const [id, [world, title]] of Object.entries(mappings)) {
    const category = byCategory.get(Number(id));
    if (category?.world !== world || category.title !== title || category.slug !== "opentdb-" + id)
      throw new Error("Invalid OpenTDB category mapping");
  }
  const rows = [];
  const keys = new Set();
  for (const world of new Set(Object.values(mappings).map(([slug]) => slug))) {
    const file = await readFile(join(directory, "worlds", world + ".json"), "utf8");
    const questions = JSON.parse(file);
    if (digest(file) !== manifest.worlds[world]?.sha256 || questions.length !== manifest.worlds[world]?.count)
      throw new Error("Question file and manifest differ for " + world);
    for (const entry of questions) {
      if (byCategory.get(entry.category)?.world !== world || keys.has(entry.key) ||
          !/^en\.opentdb\.[0-9a-f]{64}$/.test(entry.key))
        throw new Error("Invalid OpenTDB question key or category");
      keys.add(entry.key);
      rows.push(entry);
    }
  }
  if (rows.length !== manifest.count) throw new Error("Question count does not match OpenTDB manifest");
  return { manifest, rows };
}

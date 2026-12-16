// Run against the private, variant-screened review selection. No question text in the report.
import assert from "node:assert/strict";
import { contentLocales, inspectContent, worlds } from "./question-content.mjs";

const root = process.argv[2];
assert.ok(root, "Supply a screened world bank path");
const { rows, issues } = await inspectContent(root);
assert.equal(issues.filter(({ level }) => level === "error").length, 0);
const groups = new Map();
for (const { identity, draft } of rows) {
  const { canonicalId, answerIds, languageSpecific } = draft.international;
  const correct =
    answerIds[draft.solution.options.findIndex((option) => option.correct)];
  const key = [
    identity.world,
    identity.category,
    draft.difficulty,
    languageSpecific,
    correct,
    ...[...answerIds].sort(),
  ];
  const group = groups.get(canonicalId) ?? { key, locales: new Set() };
  assert.deepEqual(group.key, key);
  assert.ok(correct && !group.locales.has(draft.language));
  group.locales.add(draft.language);
  groups.set(canonicalId, group);
}
const plan = [];
let missingForBalance = 0;
let shortfall = 0;
let total = 0;
let previous = 0;
console.log(
  "| Welt | Kandidaten | Fehlend | Früher leicht/mittel | Unterthemen |",
);
console.log("| --- | ---: | ---: | ---: | --- |");
for (const [world, categories] of worlds) {
  const pool = [...groups.values()].filter(
    ({ key, locales }) =>
      key[0] === world &&
      key[3] === false &&
      contentLocales.every((language) => locales.has(language)),
  );
  const gap = Math.max(0, 1000 - pool.length);
  const normal = pool.filter(({ key }) =>
    ["EASY", "MEDIUM"].includes(key[2]),
  ).length;
  const topics = categories.map((topic) => ({
    name: topic.slice(world.length + 1),
    size: pool.filter(({ key }) => key[1] === topic).length,
  }));
  const counts = topics.map(({ name, size }) => name + " " + size);
  const needs = topics
    .sort((a, b) => b.size - a.size)
    .map(({ name, size }, index) => {
      const quota =
        Math.floor(1000 / topics.length) + Number(index < 1000 % topics.length);
      return { name, add: Math.max(0, quota - size) };
    })
    .filter(({ add }) => add);
  const missing = needs.reduce((sum, { add }) => sum + add, 0);
  missingForBalance += missing;
  plan.push([
    world,
    missing,
    needs.map(({ name, add }) => name + " +" + add).join(", "),
  ]);
  console.log(
    "|",
    world,
    "|",
    pool.length,
    "|",
    gap,
    "|",
    normal,
    "|",
    counts.join(", "),
    "|",
  );
  shortfall += gap;
  total += pool.length;
  previous += normal;
}
console.log("| Gesamt |", total, "|", shortfall, "|", previous, "| |");
console.log("\n| Welt | Ergänzungen | Offener Bedarf bei Gleichverteilung |");
console.log("| --- | ---: | --- |");
for (const row of plan) console.log("| " + row.join(" | ") + " |");
console.log("| Gesamt |", missingForBalance, "| |");

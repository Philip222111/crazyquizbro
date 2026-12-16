import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { CoreOnline } from "../apps/server/dist/game/core-online.js";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { getPinned } from "./game-engine-fixture.mjs";
import { contentLocales, worlds } from "../scripts/question-content.mjs";

const levels = ["EASY", "MEDIUM", "HARD", "EXPERT"];

// Run after schema validation. Never put private texts or answers in diagnostics.
export function assertBankBalance(rows) {
  const groups = new Map();
  for (const { draft, identity } of rows) {
    const { canonicalId, answerIds, languageSpecific } = draft.international;
    const { world, category } = identity;
    const { language, difficulty, solution } = draft;
    assert.equal(languageSpecific, false);
    assert.equal(solution.format, "MULTIPLE_CHOICE");
    assert.equal(solution.options.length, 4);
    assert.equal(new Set(answerIds).size, 4);
    assert.equal(solution.options.filter((o) => o.correct).length, 1);
    assert.ok(draft.explanation.trim() && draft.sources.length);
    const answer = answerIds[solution.options.findIndex((o) => o.correct)];
    const signature = JSON.stringify([
      world,
      category,
      difficulty,
      answer,
      [...answerIds].sort(),
    ]);
    const entry = groups.get(canonicalId) ?? {
      signature,
      world,
      category,
      difficulty,
      locales: new Set(),
    };
    assert.ok(
      entry.signature === signature,
      "Inconsistent translations in " + world,
    );
    assert.ok(!entry.locales.has(language), "Repeated translation in " + world);
    entry.locales.add(language);
    groups.set(canonicalId, entry);
  }
  const expected = new Set(contentLocales);
  assert.equal(groups.size, worlds.size * 1000);
  const counts = new Map();
  for (const group of groups.values()) {
    assert.deepEqual(group.locales, expected);
    assert.ok(worlds.get(group.world)?.includes(group.category));
    const vector = counts.get(group.category) ?? [0, 0, 0, 0];
    const index = levels.indexOf(group.difficulty);
    assert.ok(index >= 0);
    vector[index]++;
    counts.set(group.category, vector);
  }
  for (const [world, topics] of worlds) {
    const vectors = topics.map((name) => counts.get(name));
    assert.ok(vectors.every(Boolean), world);
    assert.deepEqual(
      vectors.map((v) => v.reduce((a, b) => a + b)).sort(),
      [333, 333, 334],
      world,
    );
    assert.deepEqual(
      levels.map((_, j) => vectors.reduce((n, v) => n + v[j], 0)),
      [250, 400, 250, 100],
      world,
    );
    for (let j = 0; j < levels.length; j++) {
      const sizes = vectors.map((v) => v[j]);
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, world);
    }
  }
}

export async function checkBankDuel(database, en, pt, groups) {
  const core = new CoreOnline(database);
  const { db } = database;
  let time;
  const engine = new GameEngine(
    database,
    async () => time ?? new Date(),
    undefined,
    undefined,
    ["RANKED"],
  );
  await db.userSettings.updateMany({
    where: { userId: { in: [en.user.id, pt.user.id] } },
    data: { profileVisibility: "PUBLIC" },
  });
  assert.equal((await core.enqueue(en, "RANKED", 2, "en")).status, "waiting");
  const { matchId } = await core.enqueue(pt, "RANKED", 2, "pt");
  assert.ok(matchId);
  const slots = await getPinned(db, matchId);
  assert.equal(
    new Set(slots.map((slot) => slot.snapshot.canonicalId)).size,
    10,
  );
  const tick = async () => {
    time = (await db.match.findUniqueOrThrow({ where: { id: matchId } }))
      .gameDueAt;
    assert.ok(time);
    await engine.advanceDue();
  };
  const read = async (actor) => (await engine.get(actor, matchId)).round;
  for (const slot of slots) {
    await tick();
    const translations = groups.get(slot.snapshot.canonicalId);
    let optionId, deadline;
    const players = [
      [pt, "pt"],
      [en, "en"],
    ];
    for (const [actor, language] of players) {
      const draft = translations.get(language).mapped;
      const { question, deadlineAt, resolution } = await read(actor);
      assert.equal(resolution, null);
      assert.ok(question.text === draft.text, "Unexpected question language");
      assert.equal(question.options.length, 4);
      const target = draft.solution.options.find((o) => o.correct).text;
      const selected = question.options.find((o) => o.text === target);
      assert.ok(selected);
      assert.deepEqual(Object.keys(selected).sort(), ["id", "text"]);
      deadline ??= deadlineAt;
      optionId ??= selected.id;
      assert.equal(deadlineAt, deadline);
      assert.equal(selected.id, optionId);
      await engine.answer(actor, matchId, slot.roundId, {
        requestId: randomUUID(),
        optionId,
      });
      if (actor === pt) assert.equal((await read(actor)).resolution, null);
    }
    for (const [actor, language] of players) {
      const result = (await read(actor)).resolution;
      assert.equal(result.outcome, "CORRECT");
      assert.ok(
        result.explanation === translations.get(language).mapped.explanation,
        "Unexpected explanation language",
      );
    }
    await tick();
  }
  await tick();
  for (const actor of [pt, en])
    assert.equal((await engine.result(actor, matchId)).own.correct, 10);
}

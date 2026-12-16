import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { CoreOnline } from "../apps/server/dist/game/core-online.js";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  actorFor,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

async function setup(t, size) {
  const env = await authEnvironment(t, undefined, {
    CORE_MULTIPLAYER_ENABLED: "true",
  });
  const { db } = env.database;
  const { player, editor, admin, category } = await editorialFixture(env);
  await db.userSettings.updateMany({
    where: { userId: { in: [player.id, editor.id, admin.id] } },
    data: { profileVisibility: "PUBLIC" },
  });
  const topics = await Promise.all(
    ["a", "b"].map((slug) => subcategory(db, category.id, "test-" + slug)),
  );
  const core = new CoreOnline(env.database);
  const actors = await Promise.all(
    [player, editor, admin].map(({ id }) => actorFor(db, id)),
  );
  let time;
  const engine = new GameEngine(
    env.database,
    async () => time ?? new Date(),
    undefined,
    undefined,
    ["RANKED", "UNRANKED"],
  );
  async function tick(id) {
    time = (await db.match.findUniqueOrThrow({ where: { id } })).gameDueAt;
    assert.ok(time);
    await engine.advanceDue();
  }
  for (let index = 0; index < size; index++) {
    const canonicalId = randomUUID();
    const ids = [randomUUID(), randomUUID()];
    for (const language of ["en", "pt"]) {
      const options =
        language === "en"
          ? [
              { text: "One", correct: true },
              { text: "Two", correct: false },
            ]
          : [
              { text: "Dois", correct: false },
              { text: "Um", correct: true },
            ];
      await publishFixture(db, editor, admin, topics[index % 2].id, {
        language,
        difficulty: index % 2 ? "HARD" : "EXPERT",
        text: language + " test " + index + "?",
        explanation: language + " explanation " + index,
        solution: { format: "MULTIPLE_CHOICE", options },
        international: {
          canonicalId,
          answerIds: language === "pt" ? [...ids].reverse() : ids,
          languageSpecific: false,
          provenance: {
            source: "mindclash",
            reference: "test/fair-" + index,
            version: "1",
            license: "MINDCLASH",
          },
        },
      });
    }
  }
  return { db, core, engine, actors, tick, topics, editor, admin };
}

test("a new opponent does not reset the other player's history, even across languages and modes", async (t) => {
  const { db, core, actors, tick, topics } = await setup(t, 23);
  const previous = new Set();
  for (const [i, language] of ["en", "pt", "en"].entries()) {
    const mode = i === 1 ? "UNRANKED" : "RANKED";
    assert.equal(
      (await core.enqueue(actors[0], mode, 2, language)).status,
      "waiting",
    );
    const { matchId } = await core.enqueue(
      actors[i === 0 ? 1 : 2],
      mode,
      2,
      language,
    );
    assert.ok(matchId);
    const rows = await getPinned(db, matchId);
    assert.equal(rows.length, 10);
    const facts = rows.map((row) => row.snapshot.canonicalId);
    assert.equal(new Set(facts).size, 10);
    assert.equal(
      facts.filter((id) => previous.has(id)).length,
      i === 2 ? 7 : 0,
    );
    if (i < 2)
      assert.equal(
        rows.filter((row) => row.snapshot.categoryId === topics[0].id).length,
        5,
      );
    for (const fact of facts) previous.add(fact);
    for (let step = 0; step < 31; step++) await tick(matchId);
  }
  assert.equal(previous.size, 23);
});

test("Portuguese and English players share a rated duel and private rematch without sharing a language", async (t) => {
  const {
    db,
    core,
    engine,
    actors: [pt, en],
    tick,
  } = await setup(t, 11);
  await db.userSettings.update({
    where: { userId: pt.user.id },
    data: { language: "pt" },
  });
  await db.userSettings.update({
    where: { userId: en.user.id },
    data: { language: "en" },
  });
  assert.equal((await core.enqueue(pt, "RANKED", 2)).status, "waiting");
  const { matchId } = await core.enqueue(en, "RANKED", 2);
  assert.ok(matchId);
  const slots = await getPinned(db, matchId);
  assert.equal(slots.length, 10);
  for (const slot of slots) {
    await tick(matchId);
    const read = async (actor) => (await engine.get(actor, matchId)).round;
    const a = await read(pt);
    const b = await read(en);
    assert.equal(a.deadlineAt, b.deadlineAt);
    assert.equal(a.question.text, b.question.text.replace(/^en/, "pt"));
    assert.equal(a.resolution, null);
    assert.equal(b.resolution, null);
    assert.deepEqual(
      a.question.options.map((o) => o.id),
      b.question.options.map((o) => o.id),
    );
    for (const option of a.question.options)
      assert.deepEqual(Object.keys(option).sort(), ["id", "text"]);
    const correct = a.question.options.find((o) => o.text === "Um").id;
    assert.equal(correct, b.question.options.find((o) => o.text === "One").id);
    await engine.answer(pt, matchId, slot.roundId, {
      requestId: randomUUID(),
      optionId: correct,
    });
    assert.equal((await read(pt)).resolution, null);
    await engine.answer(en, matchId, slot.roundId, {
      requestId: randomUUID(),
      optionId: correct,
    });
    for (const [actor, code] of [
      [pt, "pt"],
      [en, "en"],
    ]) {
      const result = (await read(actor)).resolution;
      assert.equal(result.correctOptionId, correct);
      assert.equal(result.outcome, "CORRECT");
      assert.ok(result.explanation.startsWith(code + " explanation"));
    }
    await tick(matchId);
  }
  await tick(matchId);
  for (const actor of [pt, en])
    assert.equal((await engine.result(actor, matchId)).own.correct, 10);
  const room = await core.rematch(pt, matchId);
  await core.joinInvite(en, room.matchId);
  for (const actor of [pt, en])
    await engine.change(actor, room.matchId, "ready", randomUUID());
  await engine.change(pt, room.matchId, "start", randomUUID());
  await tick(room.matchId);
  const first = (await engine.get(pt, room.matchId)).round.question;
  assert.match(first.text, /^pt /);
  assert.match(
    (await engine.get(en, room.matchId)).round.question.text,
    /^en /,
  );
  const [translation] =
    await db.$queryRaw`SELECT "questionId" FROM "DuelTranslation" WHERE "matchQuestionId"=${(await getPinned(db, room.matchId))[0].id}::uuid`;
  await db.question.update({
    where: { id: translation.questionId },
    data: { status: "ARCHIVED", publishedVersion: null },
  });
  assert.equal((await engine.get(en, room.matchId)).round.question, null);
  await tick(room.matchId);
  assert.equal(
    (await engine.get(pt, room.matchId)).endReason,
    "CONTENT_WITHDRAWN",
  );
});

test("nine shared facts and unlinked extras cannot form a bilingual ten-round match", async (t) => {
  const {
    core,
    db,
    topics,
    actors: [pt, en],
    editor,
    admin,
  } = await setup(t, 9);
  for (const language of ["pt", "en"])
    await publishFixture(db, editor, admin, topics[0].id, { language });
  assert.equal((await core.enqueue(pt, "RANKED", 2, "pt")).status, "waiting");
  assert.equal((await core.enqueue(en, "RANKED", 2, "en")).status, "waiting");
  assert.equal(await db.match.count(), 0);
});

test("mixed training uses BANK-02 slots and excludes inline diagrams from pool counts and draws", async (t) => {
  const { selectGameQuestions, trainingAvailability } =
    await import("../apps/server/dist/game/questions.js");
  const { db, topics, editor, admin } = await setup(t, 0);
  const levels = ["EASY", "MEDIUM", "HARD", "EXPERT"];
  for (let i = 0; i < 32; i++)
    await publishFixture(db, editor, admin, topics[0].id, {
      language: "en",
      difficulty: levels[i % 4],
      text: "Training fixture " + i + "?",
    });
  for (const text of [
    "Diagram ■□ / ■■?",
    "Lights 10101010 / 10011001?",
    "Mirror bpdqpb?",
  ]) {
    await publishFixture(db, editor, admin, topics[0].id, {
      language: "en",
      difficulty: "EASY",
      text,
    });
  }
  const config = {
    mode: "TRAINING",
    language: "en",
    categoryIds: [topics[0].id],
    rootIds: [],
    format: "MULTIPLE_CHOICE",
    questionCount: 20,
    difficulties: levels,
  };
  const now = new Date();
  assert.equal((await trainingAvailability(db, config, now, "")).available, 32);
  const draw = await selectGameQuestions(db, config, now, "quota", () => 0);
  assert.deepEqual(
    levels.map((l) => draw.filter((q) => q.difficulty === l).length),
    [5, 8, 5, 2],
  );
  const only = await selectGameQuestions(
    db,
    { ...config, difficulties: ["EASY"], questionCount: 8 },
    now,
    "one",
    () => 0,
  );
  assert.ok(only.every((q) => q.difficulty === "EASY"));
});

test("the last 1000 facts are protected per player, including after a language switch", async (t) => {
  const { selectGameQuestions } =
    await import("../apps/server/dist/game/questions.js");
  const { rememberShowFact, repeatWindow } =
    await import("../apps/server/dist/game/question-history.js");
  assert.equal(repeatWindow, 1000);
  const { db, actors, topics } = await setup(t, 3);
  const ids = actors.map((a) => a.user.id);
  const pt = await db.question.findMany({
    where: { language: "pt", categoryId: { in: topics.map((r) => r.id) } },
    orderBy: { text: "asc" },
  });
  assert.equal(pt.length, 3);
  const facts = pt.map((row) => row.editorial.international.canonicalId);
  const at = (i) => new Date(Date.UTC(2025, 0, 1) + i * 1000);
  // The newest thousand for the prolific player must not push the
  // infrequent opponent's most recent (but older by date) out of protection.
  await rememberShowFact(db, [ids[1]], facts[0], at(1));
  await rememberShowFact(db, [ids[0]], facts[1], at(2));
  await rememberShowFact(db, [ids[0]], facts[2], at(3));
  const draw = async (members, count = 1) => {
    const rows = await selectGameQuestions(
      db,
      {
        language: "pt",
        mode: "UNRANKED",
        format: "MULTIPLE_CHOICE",
        rootIds: [],
        categoryIds: topics.map((r) => r.id),
        difficulties: ["HARD", "EXPERT"],
        questionCount: count,
      },
      at(5000),
      "window",
      () => 0,
      members[0],
      members,
    );
    return rows.map((r) => r.id);
  };
  assert.deepEqual(await draw([ids[0]]), [pt[0].id]);
  assert.deepEqual(await draw(ids.slice(0, 2)), [pt[0].id]);
  await db.quizshowExposure.createMany({
    data: Array.from({ length: 999 }, (_, i) => ({
      userId: ids[0],
      canonical: randomUUID(),
      seenAt: at(i + 4),
    })),
  });
  assert.deepEqual(await draw(ids.slice(0, 2)), [pt[1].id]);
  assert.deepEqual(await draw(ids.slice(0, 2), 2), [pt[1].id, pt[0].id]);
  await rememberShowFact(db, [ids[0]], facts[1], at(3000));
  await rememberShowFact(db, [ids[0]], facts[1], at(1));
  assert.deepEqual(await draw(ids.slice(0, 2)), [pt[2].id]);
  assert.equal(
    await db.quizshowExposure.count({ where: { userId: ids[0] } }),
    1001,
  );
});

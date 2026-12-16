import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  actorFor,
  clockFixture,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { sharedDuelPool } from "../apps/server/dist/game/questions.js";

test("MC-033 | five-second availability and selection agree, mixed duels require both texts to fit", async (t) => {
  const env = await authEnvironment(t);
  const { db } = env.database;
  const { player, editor, admin, category } = await editorialFixture(env);
  const child = await subcategory(db, category.id);
  const { engine } = await clockFixture(env.database);
  const actor = await actorFor(db, player.id);
  const create = (extra) => publishFixture(db, editor, admin, child.id, extra);
  for (let i = 0; i < 5; i++)
    await create({ text: "Welche Zahl ist größer als " + i + "?" });
  const longPrompt = await create({ text: "W".repeat(212) + "?" });
  const longOption = await create({
    text: "Welche Antwort passt?",
    solution: {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "x".repeat(97), correct: false },
        { text: "ja", correct: true },
      ],
    },
  });
  const combined = await create({
    text: "a".repeat(49) + "?",
    solution: {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "y".repeat(16), correct: false },
        { text: "z".repeat(16), correct: true },
      ],
    },
  });
  const config = {
    trainingMode: "SOLO_STANDARD",
    language: "de",
    answerMs: 5000,
    questionCount: 5,
    autoStart: true,
  };
  assert.equal((await engine.trainingAvailability(actor, config)).available, 5);
  assert.equal(
    (await engine.trainingAvailability(actor, { ...config, answerMs: 15000 }))
      .available,
    8,
  );
  const { matchId } = await engine.createTraining(actor, {
    requestId: randomUUID(),
    config,
  });
  const slots = await getPinned(db, matchId);
  assert.equal(slots.length, 5);
  for (const q of [longPrompt, longOption, combined])
    assert.ok(!slots.some((slot) => slot.questionId === q.id));
  const common = randomUUID(),
    oneTooLong = randomUUID();
  for (const canonicalId of [common, oneTooLong]) {
    const answerIds = [randomUUID(), randomUUID()];
    for (const language of ["en", "pt"]) {
      const text =
        language === "pt" && canonicalId === oneTooLong
          ? "a".repeat(175) + "?"
          : language + " " + canonicalId + "?";
      await create({
        language,
        text,
        international: {
          canonicalId,
          answerIds,
          languageSpecific: false,
          provenance: {
            source: "mindclash",
            reference: "test/reading",
            version: "1",
            license: "MINDCLASH",
          },
        },
      });
    }
  }
  const pool = await sharedDuelPool(db, new Date(), ["en", "pt"]);
  assert.deepEqual(pool(new Set(["en", "pt"])), [common]);
});

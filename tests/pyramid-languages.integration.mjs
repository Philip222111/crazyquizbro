import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { showLevels } from "../packages/shared/dist/quizshow.js";
import { QuizshowService } from "../apps/server/dist/game/quizshow.service.js";
import { finishShowDraw } from "./quizshow-fixture.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  actorFor,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

test(
  "Pyramid pins each participant's menu language, including swaps, without exposing answers",
  { timeout: 120000 },
  async (t) => {
    const env = await authEnvironment(t, undefined, {
      CORE_MULTIPLAYER_ENABLED: "true",
    });
    const { db } = env.database;
    const { player, editor, admin, category } = await editorialFixture(env);
    const child = await subcategory(db, category.id);
    const service = new QuizshowService(env.database);
    const host = await actorFor(db, player.id);
    const guest = await actorFor(db, editor.id);
    await db.userSettings.update({
      where: { userId: player.id },
      data: { language: "en" },
    });
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { language: "de" },
    });
    for (const [i, difficulty] of [...showLevels, ...showLevels].entries()) {
      const canonicalId = randomUUID();
      const answerIds = Array.from({ length: 4 }, () => randomUUID());
      for (const language of ["en", "de"]) {
        const de = language === "de";
        await publishFixture(db, editor, admin, child.id, {
          difficulty,
          language,
          text:
            (de
              ? "Welche Zahl ist die grösste? "
              : "Which number is largest? ") + i,
          explanation: de
            ? "Vier ist die grösste Zahl."
            : "Four is the largest number.",
          solution: {
            format: "MULTIPLE_CHOICE",
            options: (de
              ? ["Eins", "Zwei", "Drei", "Vier"]
              : ["One", "Two", "Three", "Four"]
            ).map((text, i) => ({ text, correct: i === 3 })),
          },
          international: {
            canonicalId,
            answerIds,
            languageSpecific: false,
            provenance: {
              source: "mindclash",
              reference: "test/show-" + i,
              version: "1",
              license: "MINDCLASH",
            },
          },
        });
      }
    }
    const { roomId } = await service.create(host, randomUUID(), "en", true);
    await service.join(guest, { id: roomId });
    const draw = await service.change(host, roomId, { kind: "start" });
    const other = await service.snapshot(guest, roomId);
    assert.deepEqual(draw.preparation, other.preparation);
    assert.equal(other.question, null);
    await finishShowDraw(service, draw);
    const en = await service.snapshot(host, roomId);
    assert.equal(en.question.categoryId, draw.preparation.categoryId);
    const de = await service.snapshot(guest, roomId);
    assert.match(en.question.text, /^Which/);
    assert.match(de.question.text, /^Welche/);
    assert.equal(
      en.question.text.split(" ").at(-1),
      de.question.text.split(" ").at(-1),
    );
    const verify = (a, b) => {
      const words = { One: "Eins", Two: "Zwei", Three: "Drei", Four: "Vier" };
      assert.equal(b.reveal, null);
      assert.ok(!JSON.stringify(b).includes("isCorrect"));
      assert.ok(!Object.hasOwn(b, "translations"));
      assert.deepEqual(
        b.question.options,
        a.question.options.map(({ id, text }) => ({ id, text: words[text] })),
      );
    };
    verify(en, de);
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { language: "fr" },
    });
    const swap = { kind: "joker", joker: "swap", round: 1 };
    const first = await service.change(host, roomId, swap);
    const second = await service.change(guest, roomId, swap);
    assert.notEqual(second.question.text, de.question.text);
    verify(first, second);
    const answer = first.question.options.find((o) => o.text === "Four").id;
    const vote = { kind: "answer", round: 1, option: answer };
    await service.change(host, roomId, vote);
    const result = await service.change(guest, roomId, vote);
    assert.equal(result.reveal.language, "de");
    assert.equal(result.reveal.ownCorrect, true);
    assert.equal(result.reveal.correct, answer);
    assert.match(result.reveal.explanation, /^Vier/);
  },
);

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { gameConfigSchema } from "../packages/shared/dist/game.js";
import { questionDraftSchema } from "../packages/shared/dist/questions.js";
import { create } from "../apps/server/dist/admin/questions/question-store.js";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  draftFor,
  editorialFixture,
  editorialRequest,
} from "./question-fixture.mjs";
import {
  actorFor,
  clockFixture,
  config,
  editFixture,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";

const words = {
  en: ["One", "Two"],
  de: ["Eins", "Zwei"],
  fr: ["Un", "Deux"],
  it: ["Uno", "Due"],
  es: ["Uno", "Dos"],
  pt: ["Um", "Dois"],
};

test("six localized releases share one solution and keep the language, order and revision of each played round", async (t) => {
  const { database, server } = await authEnvironment(t);
  const { db } = database;
  const { editor, admin, category, player } = await editorialFixture({
    database,
    server,
  });
  const topic = await subcategory(db, category.id);
  const actor = await actorFor(db, player.id);
  const clock = await clockFixture(database);
  const { engine } = clock;
  const [correct, wrong, canonicalId] = [
    randomUUID(),
    randomUUID(),
    randomUUID(),
  ];
  const createMatch = (language) =>
    engine.create(actor, {
      requestId: randomUUID(),
      config: config({ language, categoryIds: [topic.id] }),
      invitees: [],
    });
  const releases = {};
  function localized(language, reverse) {
    const options = words[language].map((text, index) => ({
      text,
      correct: index === 0,
    }));
    const ids = [correct, wrong];
    if (reverse) {
      options.reverse();
      ids.reverse();
    }
    return {
      ...draftFor(topic.id, `Test ${language}: 1 + 0 = ?`),
      language,
      explanation: `${language}: 1 + 0 = 1.`,
      solution: { format: "MULTIPLE_CHOICE", options },
      international: {
        canonicalId,
        answerIds: ids,
        languageSpecific: false,
        provenance: {
          source: "mindclash",
          reference: "test/one-plus-zero",
          version: "1",
          license: "MINDCLASH",
        },
      },
    };
  }
  const en = localized("en", false);
  assert.equal(
    gameConfigSchema.safeParse(config({ language: "ja" })).success,
    false,
  );
  assert.equal(
    questionDraftSchema.safeParse({ ...en, language: "ja" }).success,
    false,
  );
  releases.en = await publishFixture(db, editor, admin, topic.id, en);
  await assert.rejects(() => publishFixture(db, editor, admin, topic.id, en));
  const contradictory = localized("de", true);
  contradictory.international.answerIds.reverse();
  await assert.rejects(
    () => publishFixture(db, editor, admin, topic.id, contradictory),
    /canonical answer key/,
  );
  const pending = localized("fr", false);
  const fr = await db.$transaction((tx) =>
    create(tx, pending, editor.id, "MANUAL"),
  );
  await assert.rejects(createMatch("fr"), { code: "GAME_POOL_INSUFFICIENT" });
  const protectedDraft = await editorialRequest(server, releases.en.id, {
    cookie: player.cookie,
  });
  assert.equal(protectedDraft.status, 403);
  const review = await editorialRequest(server, releases.en.id, {
    cookie: admin.cookie,
  });
  assert.equal(review.status, 200);
  assert.deepEqual(
    review.data.languageVersions
      .filter((v) => v.playable)
      .map((v) => v.language),
    ["en"],
  );
  assert.equal(
    review.data.languageVersions.find((v) => v.language === "fr").status,
    "DRAFT",
  );
  assert.equal(
    review.data.languageVersions.find((v) => v.language === "de").status,
    null,
  );
  // Release this isolated fixture through the same two-person review states.
  await db.$transaction(async (tx) => {
    await tx.question.update({
      where: { id: fr.id },
      data: { status: "IN_REVIEW" },
    });
    const checked = await tx.questionReview.create({
      data: {
        questionId: fr.id,
        version: fr.version,
        status: "APPROVED",
        reviewerId: admin.id,
        comment: "Testfixture",
      },
    });
    await tx.question.update({
      where: { id: fr.id },
      data: { status: "APPROVED", reviewedAt: checked.reviewedAt },
    });
    await tx.question.update({
      where: { id: fr.id },
      data: { status: "PUBLISHED", publishedVersion: fr.version },
    });
  });
  releases.fr = { ...fr, draft: pending };
  for (const [index, language] of Object.keys(words).entries()) {
    if (!releases[language])
      releases[language] = await publishFixture(
        db,
        editor,
        admin,
        topic.id,
        localized(language, index % 2 === 1),
      );
    // An unpublished edit must leave the original approved release selectable.
    if (language === "en")
      await editFixture(
        db,
        releases.en.id,
        { ...en, text: "An unpublished English revision" },
        editor.id,
      );
    const { matchId } = await createMatch(
      language === "de" ? undefined : language,
    );
    const [question] = await getPinned(db, matchId);
    assert.equal(question.snapshot.language, language);
    assert.equal(question.snapshot.canonicalId, canonicalId);
    assert.equal(question.snapshot.text, releases[language].draft.text);
    assert.equal(question.questionVersion, 1);
    assert.deepEqual([...question.optionOrder].sort(), [correct, wrong].sort());
    assert.equal(
      question.snapshot.options.find((o) => o.id === correct).text,
      words[language][0],
    );
    assert.equal(
      (await db.match.findUniqueOrThrow({ where: { id: matchId } })).gameConfig
        .language,
      language,
    );
    await engine.change(actor, matchId, "ready", randomUUID());
    await engine.change(actor, matchId, "start", randomUUID());
    clock.forward(100);
    await engine.advanceDue();
    const shown = await engine.get(actor, matchId);
    assert.doesNotMatch(
      JSON.stringify(shown.round.question),
      /isCorrect|explanation|answerIds|canonicalId/,
    );
    await engine.answer(actor, matchId, question.roundId, {
      requestId: randomUUID(),
      optionId: correct,
    });
    clock.forward(1000);
    await engine.advanceDue();
    clock.forward(100);
    await engine.advanceDue();
    await engine.advanceDue();
    assert.deepEqual((await engine.result(actor, matchId)).own, {
      correct: 1,
      incorrect: 0,
      timeout: 0,
    });
    assert.deepEqual(
      (await getPinned(db, matchId))[0].snapshot,
      question.snapshot,
    );
  }
  await assert.rejects(
    editFixture(db, releases.en.id, { ...en, language: "de" }, editor.id),
    /immutable/,
  );
});

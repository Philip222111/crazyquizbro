import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { test } from "node:test";
import { gameConfigSchema } from "../packages/shared/dist/game.js";
import { questionDraftSchema } from "../packages/shared/dist/questions.js";
import { create } from "../apps/server/dist/admin/questions/question-store.js";
import { importDigest } from "../apps/server/dist/admin/questions/content-import.js";
import {
  playableCoverage,
  trainingAvailability,
} from "../apps/server/dist/game/questions.js";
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
  let italian;
  const tomorrow = new Date(clock.timestamp() + 86400000)
    .toISOString()
    .slice(0, 10);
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
      ...(language === "it" && {
        currency: { nextReview: tomorrow, validUntil: tomorrow },
      }),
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
  const outOfScope = await editorialRequest(server, "", {
    cookie: editor.cookie,
    body: {
      draft: { ...draftFor(topic.id), language: "ja" },
      reason: "Isolierter Sprachvertragstest",
    },
  });
  assert.equal(outOfScope.status, 400);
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
  assert.equal(protectedDraft.data, undefined);
  const anonymous = await editorialRequest(server, releases.en.id);
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.data, undefined);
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
    if (language === "it") italian = { matchId, snapshot: question.snapshot };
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
      JSON.stringify(shown),
      /isCorrect|explanation|correctOptionId|answerIds|canonicalId|provenance/,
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
  const lastValid = Date.parse(tomorrow + "T23:59:59.999Z");
  const afterExpiry = new Date(lastValid + 1);
  for (const offset of [-1, 0, 1]) {
    const inventory = await trainingAvailability(
      db,
      config({ language: "it" }),
      new Date(lastValid + offset),
      player.id,
    );
    assert.equal(inventory.available, offset === 1 ? 0 : 1);
  }
  assert.deepEqual(
    (await getPinned(db, italian.matchId))[0].snapshot,
    italian.snapshot,
  );
  const available = async (language) =>
    (
      await trainingAvailability(
        db,
        config({ language }),
        afterExpiry,
        player.id,
      )
    ).available;
  assert.equal(await available("en"), 1);
  assert.equal(await available("it"), 0);
  const coverage = await playableCoverage(db, afterExpiry);
  assert.equal(coverage.total, 1);
  assert.deepEqual(
    coverage.languages.filter((v) => v.count === 0).map((v) => v.language),
    ["it"],
  );
  await db.question.update({
    where: { id: releases.pt.id },
    data: { status: "ARCHIVED", publishedVersion: null },
  });
  await assert.rejects(createMatch("pt"), { code: "GAME_POOL_INSUFFICIENT" });
  assert.equal(await available("es"), 1);
});

test("a reviewed legacy equivalence deduplicates the available fact and preserves earlier local options", async (t) => {
  const env = await authEnvironment(t);
  const { db } = env.database;
  const { editor, admin, player, category } = await editorialFixture(env);
  const topic = await subcategory(db, category.id);
  const clock = await clockFixture(env.database);
  const actor = await actorFor(db, player.id);
  const keys = {
    legacy: "de.test.legacy-sum",
    equivalent: "de.test.translated-sum",
  };
  const input = {
    ...keys,
    legacyVersion: 1,
    equivalentVersion: 1,
    reason: "Isolierter Vergleich der Aufgabe und Antwort.",
  };
  const call = (cookie, body = input) =>
    editorialRequest(env.server, "canonical-alias", { cookie, body });
  const game = (count) =>
    clock.engine.create(actor, {
      requestId: randomUUID(),
      invitees: [],
      config: config({
        language: "de",
        categoryIds: [topic.id],
        questionCount: count,
      }),
    });
  const available = async () =>
    (
      await trainingAvailability(
        db,
        config({ language: "de" }),
        new Date(),
        player.id,
      )
    ).available;
  const original = await publishFixture(
    db,
    editor,
    admin,
    topic.id,
    {
      ...draftFor(topic.id, "Welche Testmarke zeigt genau zwei Punkte?"),
      language: "de-ch",
    },
    "IMPORTED",
  );
  const registerContent = (record, key) =>
    db.question.update({
      where: { id: record.id },
      data: {
        contentKey: key,
        contentRevision: 1,
        contentQuestionVersion: record.version,
        contentDigest: importDigest(record.draft, {
          world: category.slug,
          category: topic.slug,
        }),
      },
    });
  await registerContent(original, keys.legacy);
  const { matchId } = await game(1);
  const oldPin = (await getPinned(db, matchId))[0];
  const draft = {
    ...draftFor(topic.id, "Welche der Testmarken trägt zwei Punkte?"),
    international: {
      canonicalId: randomUUID(),
      answerIds: [randomUUID(), randomUUID()],
      languageSpecific: false,
      provenance: {
        source: "mindclash",
        reference: "test/legacy-equivalence",
        version: "1",
        license: "MINDCLASH",
      },
    },
  };
  const target = await publishFixture(
    db,
    editor,
    admin,
    topic.id,
    draft,
    "IMPORTED",
  );
  await registerContent(target, keys.equivalent);
  assert.equal(await available(), 2);
  assert.equal((await call()).status, 401);
  assert.equal((await call(editor.cookie)).status, 403);
  assert.equal(
    (await call(admin.cookie, { ...input, legacyVersion: 9 })).status,
    409,
  );
  const linked = await call(admin.cookie);
  assert.equal(linked.status, 201);
  assert.deepEqual(linked.data, {
    questionId: original.id,
    canonicalId: draft.international.canonicalId,
    linked: true,
    changed: true,
  });
  assert.equal((await call(admin.cookie)).data.changed, false);
  assert.equal(
    await db.adminAuditEvent.count({
      where: { action: "question-alias-link", resourceId: original.id + ":1" },
    }),
    1,
  );
  assert.equal(await available(), 1);
  assert.equal((await playableCoverage(db, new Date())).total, 1);
  await assert.rejects(game(2), { code: "GAME_POOL_INSUFFICIENT" });
  const selected = (await getPinned(db, (await game(1)).matchId))[0];
  assert.equal(selected.questionId, target.id);
  assert.deepEqual(
    [...selected.optionOrder].sort(),
    [...draft.international.answerIds].sort(),
  );
  assert.deepEqual((await getPinned(db, matchId))[0].snapshot, oldPin.snapshot);
  const inverseText = "Wie viele Punkte zeigt die Testmarke Erste Option?";
  const changed = await editFixture(
    db,
    original.id,
    {
      ...original.draft,
      text: inverseText,
      solution: {
        format: "MULTIPLE_CHOICE",
        options: [
          { text: "Zwei", correct: true },
          { text: "Drei", correct: false },
        ],
      },
    },
    editor.id,
  );
  assert.equal(
    (await call(admin.cookie, { ...input, legacyVersion: changed.version }))
      .status,
    409,
  );
  const digest = (text, correct) =>
    createHash("sha256")
      .update(JSON.stringify({ text, correct }))
      .digest("hex");
  const inverse = {
    ...input,
    legacyVersion: changed.version,
    inverseEvidence: {
      legacy: digest(inverseText, "Zwei"),
      equivalent: digest(draft.text, "Erste Option"),
    },
  };
  assert.equal(
    (
      await call(admin.cookie, {
        ...inverse,
        inverseEvidence: { ...inverse.inverseEvidence, legacy: "0".repeat(64) },
      })
    ).status,
    409,
  );
  assert.equal((await call(admin.cookie, inverse)).data.changed, true);
  assert.equal(
    (
      await db.adminAuditEvent.findFirstOrThrow({
        where: {
          action: "question-alias-link",
          resourceId: original.id + ":" + changed.version,
        },
      })
    ).details.relation,
    "inverse-fact",
  );
  await db.question.update({
    where: { id: target.id },
    data: { status: "ARCHIVED", publishedVersion: null },
  });
  const remaining = (await getPinned(db, (await game(1)).matchId))[0];
  assert.equal(remaining.questionId, original.id);
  assert.deepEqual(
    [...remaining.optionOrder].sort(),
    [...oldPin.optionOrder].sort(),
  );
  assert.equal(
    (await call(admin.cookie, { ...input, action: "unlink" })).data.changed,
    true,
  );
  assert.equal(
    await db.adminAuditEvent.count({
      where: {
        action: "question-alias-unlink",
        resourceId: original.id + ":1",
      },
    }),
    1,
  );
});

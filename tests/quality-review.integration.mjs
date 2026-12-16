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
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";

async function setup(t, size) {
  const env = await authEnvironment(t, undefined, {
    CORE_MULTIPLAYER_ENABLED: "true",
    TRAINING_ENABLED: "true",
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
  return {
    ...env,
    db,
    core,
    engine,
    actors,
    tick,
    topics,
    editor,
    admin,
    player,
  };
}

test("MC-029 | completed reviews survive a new reader and remain private in mixed-language play", async (t) => {
  const {
    db,
    core,
    engine,
    actors: [pt, en, outsider],
    tick,
    database,
    server,
    editor,
    player,
    admin,
  } = await setup(t, 16);
  assert.equal((await core.enqueue(pt, "RANKED", 2, "pt")).status, "waiting");
  const { matchId } = await core.enqueue(en, "RANKED", 2, "en");
  const tickets = "/api/v1/admin/question-reports";
  const route = "/api/v1/matches/" + matchId + "/question-reports";
  const report = (user, extra = {}) =>
    editorialRequest(server, route, {
      cookie: user.cookie,
      body: { number: 1, reason: "WORDING", ...extra },
    });
  const slots = await getPinned(db, matchId);
  assert.equal(slots.length, 10);
  for (const [index, slot] of slots.entries()) {
    await tick(matchId);
    const { round } = await engine.get(pt, matchId);
    assert.equal(round.resolution, null);
    const [correct, incorrect] = ["Um", "Dois"].map(
      (name) => round.question.options.find((o) => o.text === name).id,
    );
    const answer = { requestId: randomUUID(), optionId: incorrect };
    await engine.answer(pt, matchId, slot.roundId, answer);
    // The HTTP acknowledgment was lost. A retry carries the identical command.
    await engine.answer(pt, matchId, slot.roundId, answer);
    if (index === 6) {
      const reloaded = await engine.get(pt, matchId);
      assert.equal(reloaded.round.submitted, true);
      assert.doesNotMatch(
        JSON.stringify(reloaded),
        /correctOptionId|explanation|"review"|isCorrect/,
      );
      await assert.rejects(engine.result(pt, matchId), {
        code: "GAME_STATE_CONFLICT",
      });
      assert.equal((await report(player)).status, 409);
    }
    if (index === 9) await tick(matchId);
    else
      await engine.answer(en, matchId, slot.roundId, {
        requestId: randomUUID(),
        optionId: correct,
      });
    await tick(matchId);
  }
  await tick(matchId);
  const afterReload = new GameEngine(
    database,
    undefined,
    undefined,
    undefined,
    ["RANKED"],
  );
  await assert.rejects(afterReload.result(outsider, matchId), {
    code: "GAME_NOT_FOUND",
  });
  const a = await afterReload.result(pt, matchId);
  const b = await afterReload.result(en, matchId);
  assert.deepEqual(a.own, { correct: 0, incorrect: 10, timeout: 0 });
  assert.deepEqual(b.own, { correct: 9, incorrect: 0, timeout: 1 });
  assert.deepEqual(
    a.review.map((e) => e.number),
    Array.from({ length: 10 }, (_, i) => i + 1),
  );
  assert.equal(b.review.length, 10);
  assert.ok(
    a.review.every(
      (e) =>
        e.language === "pt" &&
        e.question.startsWith("pt ") &&
        e.explanation.startsWith("pt ") &&
        e.selected === "Dois" &&
        e.solution === "Um",
    ),
  );
  assert.ok(
    b.review.every(
      (e) =>
        e.language === "en" &&
        e.question.startsWith("en ") &&
        e.explanation.startsWith("en ") &&
        e.solution === "One",
    ),
  );
  assert.equal(b.review.at(-1).selected, null);
  assert.doesNotMatch(
    JSON.stringify(a.review),
    /One|Two|participantId|snapshot|canonicalId|isCorrect|options/,
  );
  const translation = await db.duelTranslation.findFirstOrThrow({
    where: { matchQuestionId: slots[0].id },
  });
  await t.test(
    "MC-030 | tickets are idempotent, scoped to the pinned translation and only reviewable by verified reviewers",
    async () => {
      const reporter =
        a.review[0].language === translation.language ? player : editor;
      assert.equal((await report(admin)).status, 404);
      assert.equal(
        (await report(reporter, { questionVersion: 99 })).status,
        400,
      );
      const [one, two] = await Promise.all([
        report(reporter),
        report(reporter),
      ]);
      assert.equal(one.status, 201);
      assert.deepEqual(one.data, two.data);
      assert.equal(one.data.status, "OPEN");
      assert.equal(await db.questionReport.count(), 1);
      for (const user of [player, editor]) {
        assert.equal(
          (await editorialRequest(server, tickets, { cookie: user.cookie }))
            .status,
          403,
        );
      }
      const {
        data: { items },
      } = await editorialRequest(server, tickets, { cookie: admin.cookie });
      assert.equal(items[0].questionId, translation.questionId);
      assert.equal(items[0].questionVersion, translation.questionVersion);
      assert.equal(items[0].language, translation.language);
      assert.equal(items[0].reason, "WORDING");
      assert.ok(!Object.hasOwn(items[0], "reporterId"));
      const close = (who) =>
        editorialRequest(server, tickets + "/" + one.data.id + "/close", {
          cookie: who.cookie,
          body: { reason: "Isolierter Prüfvorgang" },
        });
      assert.equal((await close(editor)).status, 403);
      assert.equal((await close(admin)).data.status, "CLOSED");
      assert.equal(
        await db.adminAuditEvent.count({
          where: { resourceId: one.data.id, action: "question.report.close" },
        }),
        1,
      );
      assert.equal(
        (await afterReload.result(reporter === player ? pt : en, matchId))
          .review[0].ticket.status,
        "CLOSED",
      );
      assert.equal(
        (await afterReload.result(reporter === player ? en : pt, matchId))
          .review[0].ticket,
        null,
      );
    },
  );
  await t.test(
    "MC-031 | weak topic starts unranked practice in the pinned language excluding the previous facts",
    async () => {
      const practice = "/api/v1/training/matches/" + matchId + "/practice";
      const body = { requestId: randomUUID(), topicId: a.review[0].topic.id };
      const start = (who) =>
        editorialRequest(server, practice, { cookie: who.cookie, body });
      assert.equal((await start(editor)).status, 409);
      assert.equal((await start(admin)).status, 404);
      const initial = await start(player);
      assert.equal(initial.status, 201);
      assert.deepEqual((await start(player)).data, initial.data);
      const session = await db.match.findUniqueOrThrow({
        where: { id: initial.data.matchId },
      });
      assert.equal(session.mode, "TRAINING");
      assert.equal(session.ranked, false);
      assert.equal(session.gameConfig.language, "pt");
      assert.deepEqual(session.gameConfig.rootIds, [body.topicId]);
      const facts = new Set(slots.map((q) => q.snapshot.canonicalId));
      const next = await getPinned(db, session.id);
      assert.equal(next.length, 5);
      assert.ok(next.every((q) => !facts.has(q.snapshot.canonicalId)));
    },
  );
  await db.question.update({
    where: { id: translation.questionId },
    data: { status: "ARCHIVED", publishedVersion: null },
  });
  for (const actor of [pt, en]) {
    const { review } = await afterReload.result(actor, matchId);
    assert.equal(review.length, 9);
    assert.equal(review[0].number, 2);
  }
});

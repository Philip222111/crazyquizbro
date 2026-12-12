import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  draftFor,
  editorialFixture,
  editorialRequest,
} from "./question-fixture.mjs";
import { create as createDraft } from "../apps/server/dist/admin/questions/question-store.js";
import {
  actorFor,
  clockFixture,
  config,
  editFixture,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { until } from "./realtime-fixture.mjs";

async function setup(t) {
  const env = await authEnvironment(t);
  const users = await editorialFixture(env);
  const { db } = env.database;
  const child = await subcategory(db, users.category.id);
  const [host, guest, outsider] = await Promise.all([
    actorFor(db, users.editor.id),
    actorFor(db, users.player.id),
    db.authenticationSession.findUniqueOrThrow({where:{tokenHash:createHash("sha256").update(users.admin.cookie.split("=")[1]).digest("hex")}}).then(s=>({sessionId:s.id,user:{id:users.admin.id}})),
  ]);
  const clock = await clockFixture(env.database);
  return {
    ...env,
    db,
    users,
    child,
    host,
    guest,
    outsider,
    clock,
    engine: clock.engine,
  };
}

const key = randomUUID;
const err = (code) => ({ code });
const ready = (engine, actor, matchId) =>
  engine.change(actor, matchId, "ready", key());
async function makeMatch(engine, host, options, invitees = []) {
  return (
    await engine.create(host, {
      requestId: key(),
      config: config(options),
      invitees,
    })
  ).matchId;
}
const attempt = (optionId, requestId = key()) => ({ requestId, optionId });

test(
  "ten rounds with two participants, unique revisions, exact deadlines, replay and scheduler restart",
  { timeout: 100000 },
  async (t) => {
    const { db, users, child, host, guest, outsider, clock, engine } =
      await setup(t);
    const source = [];
    for (let index = 0; index < 10; index++)
      source.push(
        await publishFixture(db, users.editor, users.admin, child.id),
      );
    const oldRelease = source[0];
    const newDraft = {
      ...oldRelease.draft,
      text: "Neue Arbeitsfassung einer isolierten Testfrage",
      solution: {
        ...oldRelease.draft.solution,
        options: oldRelease.draft.solution.options.map((o) => ({
          ...o,
          correct: !o.correct,
        })),
      },
    };
    await editFixture(db, oldRelease.id, newDraft, users.editor.id);

    const plan = {
      requestId: key(),
      config: config({
        questionCount: 10,
        rootIds: [users.category.id],
        categoryIds: [child.id],
      }),
      invitees: [guest.user.id],
    };
    const creationStart = performance.now();
    const [one, two] = await Promise.all([
      engine.create(host, plan),
      clock.newWorker().create(host, plan),
    ]);
    const creationMs = performance.now() - creationStart;
    assert.deepEqual(one, two);
    const { matchId } = one;
    assert.equal(await db.match.count(), 1);
    await assert.rejects(
      engine.create(host, { ...plan, invitees: [] }),
      err("GAME_REQUEST_CONFLICT"),
    );
    assert.equal((await engine.get(guest, matchId)).ownPhase, "INVITED");
    await assert.rejects(engine.get(outsider, matchId), err("GAME_NOT_FOUND"));
    await assert.rejects(
      engine.change(host, matchId, "start", key()),
      err("GAME_STATE_CONFLICT"),
    );
    await assert.rejects(
      engine.change(guest, matchId, "ready", key()),
      err("GAME_STATE_CONFLICT"),
    );
    await engine.change(guest, matchId, "join", key());
    await Promise.all([
      ready(engine, host, matchId),
      ready(engine, guest, matchId),
    ]);
    await assert.rejects(
      engine.change(guest, matchId, "start", key()),
      err("FORBIDDEN"),
    );
    const startId = key();
    const [firstStart, retryStart] = await Promise.all([
      engine.change(host, matchId, "start", startId),
      clock.newWorker().change(host, matchId, "start", startId),
    ]);
    assert.deepEqual(firstStart, retryStart);
    await assert.rejects(
      engine.change(host, matchId, "start", key()),
      err("GAME_STATE_CONFLICT"),
    );

    const pool = await getPinned(db, matchId);
    assert.equal(pool.length, 10);
    assert.equal(new Set(pool.map((q) => q.questionId)).size, 10);
    const pinnedOld = pool.find((q) => q.questionId === oldRelease.id);
    assert.equal(pinnedOld.questionVersion, 1);
    assert.equal(pinnedOld.snapshot.text, oldRelease.draft.text);
    assert.equal(
      pinnedOld.optionOrder.length,
      pinnedOld.snapshot.options.length,
    );
    await assert.rejects(
      db.matchQuestion.update({
        where: { id: pinnedOld.id },
        data: { position: 10 },
      }),
    );
    await assert.rejects(
      engine.answer(
        host,
        matchId,
        pool[0].roundId,
        attempt(pool[0].optionOrder[0]),
      ),
      err("GAME_WINDOW_CLOSED"),
    );

    const answersMs = [],
      resolvingMs = [];
    for (const [index, question] of pool.entries()) {
      const worker = clock.newWorker();
      const otherWorker = clock.newWorker();
      clock.forward(100);
      assert.deepEqual(
        (
          await Promise.all([worker.advanceDue(), otherWorker.advanceDue()])
        ).sort(),
        [0, 1],
      );
      const shown = await worker.get(host, matchId);
      assert.equal(shown.round.id, question.roundId);
      assert.equal(shown.round.phase, "QUESTION_ACTIVE");
      assert.deepEqual(
        shown.round.question.options.map(({ id }) => id),
        question.optionOrder,
      );
      assert.deepEqual(
        (await worker.get(guest, matchId)).round.question,
        shown.round.question,
      );
      assert.doesNotMatch(
        JSON.stringify(shown),
        /isCorrect|explanation|correctOptionId|snapshot|optionOrder|currency|questionVersion/,
      );

      const correct = question.snapshot.options.find((o) => o.isCorrect).id;
      const incorrect = question.snapshot.options.find((o) => !o.isCorrect).id;
      const selected = index < 5 ? correct : incorrect;
      if (index === 0) {
        await assert.rejects(
          worker.answer(outsider, matchId, question.roundId, attempt(correct)),
          err("GAME_NOT_FOUND"),
        );
        await assert.rejects(
          worker.answer(host, matchId, pool[1].roundId, attempt(correct)),
          err("GAME_WINDOW_CLOSED"),
        );
        await assert.rejects(
          worker.answer(host, matchId, question.roundId, attempt(key())),
          err("GAME_ANSWER_INVALID"),
        );
        await assert.rejects(
          worker.change(host, matchId, "cancel", key()),
          err("FORBIDDEN"),
        );
        await editFixture(
          db,
          question.questionId,
          {
            ...source.find((row) => row.id === question.questionId).draft,
            text: "Während des Matches überarbeitete Testfrage",
          },
          users.editor.id,
        );
      }
      const input = attempt(selected);
      const beginAnswer = performance.now();
      const response = await worker.answer(
        host,
        matchId,
        question.roundId,
        input,
      );
      answersMs.push(performance.now() - beginAnswer);
      assert.deepEqual(
        await otherWorker.answer(host, matchId, question.roundId, input),
        response,
      );
      if (index === 0) {
        await assert.rejects(
          worker.answer(
            host,
            matchId,
            question.roundId,
            attempt(incorrect, input.requestId),
          ),
          err("GAME_REQUEST_CONFLICT"),
        );
        await assert.rejects(
          worker.answer(host, matchId, question.roundId, attempt(incorrect)),
          err("GAME_ANSWER_SUBMITTED"),
        );
      }
      assert.equal(
        (await otherWorker.get(host, matchId)).round.resolution,
        null,
      );

      clock.at(new Date(shown.round.deadlineAt).valueOf() - 1);
      if (index < 3) {
        const guestOptions = await Promise.allSettled([
          worker.answer(guest, matchId, question.roundId, attempt(correct)),
          otherWorker.answer(
            guest,
            matchId,
            question.roundId,
            attempt(correct),
          ),
        ]);
        assert.equal(
          guestOptions.filter((entry) => entry.status === "fulfilled").length,
          1,
        );
        assert.equal(
          guestOptions.find((entry) => entry.status === "rejected").reason.code,
          "GAME_ANSWER_SUBMITTED",
        );
      }
      clock.forward(1);
      if (index === 3) {
        const [tooLate, concurrentPoll] = await Promise.allSettled([
          worker.answer(guest, matchId, question.roundId, attempt(correct)),
          otherWorker.advanceDue(),
        ]);
        assert.equal(tooLate.status, "rejected");
        assert.equal(tooLate.reason.code, "GAME_WINDOW_CLOSED");
        assert.equal(concurrentPoll.status, "fulfilled");
        // The first poll may skip the row locked by the rejected answer.
        // The next poll at the same authoritative time must complete it exactly once.
        const followupCount = await otherWorker.advanceDue();
        assert.equal(concurrentPoll.value + followupCount, 1);
      } else {
        const beginResolution = performance.now();
        await Promise.all([worker.advanceDue(), otherWorker.advanceDue()]);
        resolvingMs.push(performance.now() - beginResolution);
      }
      const resolved = (await worker.get(host, matchId)).round;
      assert.equal(resolved.resolution.correctOptionId, correct);
      assert.equal(
        resolved.resolution.outcome,
        index < 5 ? "CORRECT" : "INCORRECT",
      );
      const theirs = (await worker.get(guest, matchId)).round.resolution;
      assert.equal(theirs.outcome, index < 3 ? "CORRECT" : "TIMEOUT");
      assert.equal(theirs.responseTimeMs, index < 3 ? 999 : null);
      clock.forward(100);
      await Promise.all([worker.advanceDue(), otherWorker.advanceDue()]);
      await worker.advanceDue();
    }

    const restarted = clock.newWorker();
    assert.equal((await restarted.get(host, matchId)).phase, "COMPLETED");
    assert.deepEqual((await restarted.result(host, matchId)).own, {
      correct: 5,
      incorrect: 5,
      timeout: 0,
    });
    assert.deepEqual((await restarted.result(guest, matchId)).own, {
      correct: 3,
      incorrect: 0,
      timeout: 7,
    });
    assert.equal(await db.playerAnswer.count({ where: { matchId } }), 20);
    const events = await restarted.events(host, matchId, 0);
    assert.equal(
      events.filter((event) => event.type === "ROUND_RESOLVED").length,
      10,
    );
    assert.equal(
      events.filter((event) => event.type === "MATCH_COMPLETED").length,
      1,
    );
    assert.equal(
      events.some((event) => event.type === "ANSWER_ACCEPTED"),
      false,
    );
    assert.ok(
      events.every(
        (event, index) => !index || events[index - 1].version < event.version,
      ),
    );
    assert.equal(await restarted.advanceDue(), 0);
    await assert.rejects(
      restarted.change(host, matchId, "start", key()),
      err("GAME_STATE_CONFLICT"),
    );
    await assert.rejects(
      restarted.answer(
        host,
        matchId,
        pool[0].roundId,
        attempt(pool[0].optionOrder[0]),
      ),
      err("GAME_WINDOW_CLOSED"),
    );
    console.log(
      JSON.stringify({
        creationPairMs: creationMs,
        meanAnswerMs: answersMs.reduce((a, b) => a + b, 0) / answersMs.length,
        meanResolutionPairMs:
          resolvingMs.reduce((a, b) => a + b, 0) / resolvingMs.length,
      }),
    );
  },
);

test(
  "eligibility rejects drafts, archived or expired releases, categories and unsupported types",
  { timeout: 100000 },
  async (t) => {
    const { db, users, child, host, engine, clock } = await setup(t);
    await db.$transaction((tx) =>
      createDraft(tx, draftFor(child.id), users.editor.id, "MANUAL"),
    );
    await publishFixture(db, users.editor, users.admin, users.category.id);
    await assert.rejects(
      makeMatch(engine, host, { categoryIds: [child.id] }),
      err("GAME_POOL_INSUFFICIENT"),
    );
    await assert.rejects(
      makeMatch(engine, host, { categoryIds: [users.category.id] }),
      err("GAME_CATEGORY_INVALID"),
    );
    await assert.rejects(
      makeMatch(engine, host, { rootIds: [child.id] }),
      err("GAME_CATEGORY_INVALID"),
    );
    await assert.rejects(
      makeMatch(engine, host, { rootIds: [key()] }),
      err("GAME_CATEGORY_INVALID"),
    );
    await assert.rejects(
      makeMatch(engine, host, { format: "TRUE_FALSE" }),
      err("VALIDATION_FAILED"),
    );
    await publishFixture(db, users.editor, users.admin, child.id, {
      currency: { nextReview: "2000-01-01", validUntil: "2000-01-02" },
    });
    await publishFixture(db, users.editor, users.admin, child.id, {
      currency: { nextReview: "2000-01-01" },
    });
    const archived = await publishFixture(
      db,
      users.editor,
      users.admin,
      child.id,
    );
    await db.question.update({
      where: { id: archived.id },
      data: { status: "ARCHIVED", publishedVersion: null },
    });
    await publishFixture(db, users.editor, users.admin, child.id, {
      difficulty: "EXPERT",
    });
    await publishFixture(db, users.editor, users.admin, child.id, {
      solution: { format: "TRUE_FALSE", answer: true },
    });
    const elect = await publishFixture(db, users.editor, users.admin, child.id);
    const first = await makeMatch(engine, host, {
      rootIds: [users.category.id],
      categoryIds: [child.id],
    });
    const second = await makeMatch(engine, host, {
      rootIds: [users.category.id],
      categoryIds: [child.id],
    });
    const firstQuestion = (await getPinned(db, first))[0];
    assert.equal(firstQuestion.questionId, elect.id);
    assert.deepEqual(
      (await getPinned(db, second))[0].optionOrder,
      firstQuestion.optionOrder,
    );
    await assert.rejects(
      makeMatch(engine, host, { categoryIds: [child.id], questionCount: 2 }),
      err("GAME_POOL_INSUFFICIENT"),
    );

    await db.category.update({
      where: { id: users.category.id },
      data: { active: false },
    });
    await assert.rejects(
      makeMatch(engine, host, { categoryIds: [child.id] }),
      err("GAME_CATEGORY_INVALID"),
    );
    await db.category.update({
      where: { id: users.category.id },
      data: { active: true },
    });
    await makeMatch(engine, host, { categoryIds: [child.id] });
    await assert.rejects(
      makeMatch(engine, host, {}),
      err("GAME_LIMIT_REACHED"),
    );

    await ready(engine, host, first);
    await engine.change(host, first, "start", key());
    await db.question.update({
      where: { id: elect.id },
      data: { status: "ARCHIVED", publishedVersion: null },
    });
    clock.forward(100);
    await engine.advanceDue();
    const failed = await engine.get(host, first);
    assert.equal(failed.phase, "FAILED");
    assert.equal(failed.endReason, "CONTENT_WITHDRAWN");
    assert.equal(failed.round.question, null);
  },
);

test(
  "explicit cancellation, scheduler rollback and recovery are durable",
  { timeout: 100000 },
  async (t) => {
    const { db, users, child, host, outsider, clock, engine } = await setup(t);
    await publishFixture(db, users.editor, users.admin, child.id);
    const abandoned = await makeMatch(engine, host, {});
    await ready(engine, host, abandoned);
    await engine.change(host, abandoned, "start", key());
    clock.forward(100);
    await engine.advanceDue();
    const cancelId = key();
    const result = await engine.change(host, abandoned, "cancel", cancelId);
    assert.deepEqual(
      await engine.change(host, abandoned, "cancel", cancelId),
      result,
    );
    assert.equal((await engine.get(host, abandoned)).round.question, null);
    await assert.rejects(
      engine.change(host, abandoned, "start", key()),
      err("GAME_STATE_CONFLICT"),
    );

    const matchId = await makeMatch(engine, host, {});
    await ready(engine, host, matchId);
    await engine.change(host, matchId, "start", key());
    clock.forward(100);
    await engine.advanceDue();
    const round = (await engine.get(host, matchId)).round;
    await engine.answer(
      host,
      matchId,
      round.id,
      attempt(round.question.options[0].id),
    );
    clock.forward(1000);

    // An isolated database trigger deliberately interrupts the event insert at commit.
    await db.$executeRaw`CREATE FUNCTION reject_game_test_event() RETURNS TRIGGER LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.type = 'ROUND_RESOLVED' THEN RAISE EXCEPTION 'Isolated fixture failure'; END IF;
      RETURN NEW;
    END $$`;
    await db.$executeRaw`CREATE TRIGGER reject_game_test_event BEFORE INSERT ON "GameEvent"
    FOR EACH ROW EXECUTE FUNCTION reject_game_test_event()`;
    await assert.rejects(clock.newWorker().advanceDue());
    assert.equal(
      (await engine.get(host, matchId)).round.phase,
      "QUESTION_ACTIVE",
    );
    assert.equal(
      (await db.playerAnswer.findFirstOrThrow({ where: { matchId } }))
        .gameOutcome,
      "PENDING",
    );
    await db.$executeRaw`DROP TRIGGER reject_game_test_event ON "GameEvent"`;
    assert.equal(await clock.newWorker().advanceDue(), 1);
    assert.equal((await engine.get(host, matchId)).round.phase, "RESOLVED");
    assert.equal(
      await db.gameEvent.count({ where: { matchId, type: "ROUND_RESOLVED" } }),
      1,
    );
    const passwordOnly = await actorFor(db, outsider.user.id);
    await assert.rejects(engine.change(passwordOnly, matchId, "cancel", key()), err("GAME_NOT_FOUND"));
    await engine.change(outsider, matchId, "cancel", key());
    assert.equal(
      (await engine.get(host, matchId)).endReason,
      "ADMIN_CANCELLED",
    );
    assert.equal(
      await db.adminAuditEvent.count({
        where: { resourceId: matchId, action: "game-cancel" },
      }),
      1,
    );

    const stalled = await makeMatch(engine, host, {});
    await ready(engine, host, stalled);
    await engine.change(host, stalled, "start", key());
    clock.forward(61_000);
    await clock.newWorker().advanceDue();
    assert.equal(
      (await engine.get(host, stalled)).endReason,
      "RECOVERY_EXPIRED",
    );
  },
);

test(
  "internal REST routes require a feature flag, origin, membership and current account",
  { timeout: 100000 },
  async (t) => {
    const env = await setup(t);
    const { db, users, child } = env;
    await publishFixture(db, users.editor, users.admin, child.id);
    const enabled = await env.node({ GAME_ENGINE_ENABLED: "true" });
    const peer = await env.node({ GAME_ENGINE_ENABLED: "true" });
    const call = (screen, user, suffix, body, csrf = true) =>
      editorialRequest(screen, "/api/v1/matches" + suffix, {
        cookie: user?.cookie,
        body,
        csrf,
      });

    const input = { requestId: key(), config: config({ answerMs: 5000 }) };
    assert.equal((await call(env.server, users.editor, "", input)).status, 404);
    assert.equal(
      (await call(enabled, users.editor, "", input, false)).status,
      403,
    );
    assert.equal((await call(enabled, null, "", input)).status, 401);
    const created = await call(enabled, users.editor, "", input);
    assert.equal(created.status, 201, created.code);
    const { matchId } = created.data;
    const path = "/" + matchId;
    const read = await call(enabled, users.editor, path);
    assert.equal(read.data.phase, "WAITING_FOR_PLAYERS");
    assert.equal(read.headers.get("cache-control"), "no-store");
    assert.equal((await call(enabled, users.player, path)).status, 404);
    assert.equal(
      (await call(enabled, users.editor, path + "/ready", { requestId: key() }))
        .status,
      201,
    );
    const startRequest = { requestId: key() };
    const starts = await Promise.all(
      [enabled, peer].map((instance) =>
        call(instance, users.editor, path + "/start", startRequest),
      ),
    );
    assert.ok(starts.every((response) => response.status === 201));
    assert.deepEqual(starts[0].data, starts[1].data);
    const active = await until(async () => {
      const result = await call(enabled, users.editor, path);
      return result.data?.round?.question ? result.data : null;
    });
    assert.equal(
      await db.gameEvent.count({ where: { matchId, type: "QUESTION_OPENED" } }),
      1,
    );
    const events = await call(peer, users.editor, path + "/events?after=0");
    assert.equal(events.status, 200);
    assert.equal(
      events.data.filter(({ type }) => type === "QUESTION_OPENED").length,
      1,
    );
    const answerPath = path + "/rounds/" + active.round.id + "/answer";
    assert.equal(
      (
        await call(enabled, users.editor, answerPath, {
          ...attempt(active.round.question.options[0].id),
          responseTimeMs: 1,
        })
      ).status,
      400,
    );
    const answerInput = attempt(active.round.question.options[0].id);
    const replies = await Promise.all(
      [enabled, peer].map((instance) =>
        call(instance, users.editor, answerPath, answerInput),
      ),
    );
    assert.ok(replies.every((response) => response.status === 201));
    assert.deepEqual(replies[0].data, replies[1].data);
    assert.equal(await db.playerAnswer.count({ where: { matchId } }), 1);
    await db.platformControl.update({
      where: { id: 1 },
      data: { maintenance: true },
    });
    assert.equal((await call(enabled, users.editor, path)).status, 503);
    await db.platformControl.update({
      where: { id: 1 },
      data: { maintenance: false },
    });
    await db.user.update({
      where: { id: users.editor.id },
      data: {
        status: "SUSPENDED",
        suspendedUntil: new Date(Date.now() + 60000),
      },
    });
    assert.equal((await call(enabled, users.editor, path)).status, 401);
  },
);

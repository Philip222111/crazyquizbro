import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import {
  actorFor,
  clockFixture,
  config,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { auditMatchScoring } from "../apps/server/dist/game/scoring/persistence.js";
import { readMatch } from "../apps/server/dist/game/store.js";
import { until } from "./realtime-fixture.mjs";

const id = randomUUID;
const basePoints = { EASY: 100, MEDIUM: 150, HARD: 225, EXPERT: 300 };
const correct = (responseTimeMs) => ({ outcome: "CORRECT", responseTimeMs });
const wrong = (responseTimeMs) => ({ outcome: "INCORRECT", responseTimeMs });
const missed = { outcome: "TIMEOUT", responseTimeMs: null };

async function setup(t, difficulties = ["EASY"]) {
  const env = await authEnvironment(t);
  const users = await editorialFixture(env);
  const { db } = env.database;
  const child = await subcategory(db, users.category.id);
  await Promise.all(
    difficulties.map((difficulty) =>
      publishFixture(db, users.editor, users.admin, child.id, { difficulty }),
    ),
  );
  const actors = await Promise.all(
    [users.editor, users.player, users.admin].map((user) =>
      actorFor(db, user.id),
    ),
  );
  const clock = await clockFixture(env.database);
  return { ...env, users, db, child, actors, clock, engine: clock.engine };
}
async function start(setup, participants, values = {}) {
  const [host, ...guests] = participants;
  const input = config({
    categoryIds: [setup.child.id],
    difficulties: ["EASY", "MEDIUM", "HARD", "EXPERT"],
    ...values,
  });
  const { matchId } = await setup.engine.create(host, {
    requestId: id(),
    config: input,
    invitees: guests.map((guest) => guest.user.id),
  });
  for (const guest of guests)
    await setup.engine.change(guest, matchId, "join", id());
  await Promise.all(
    participants.map((actor) =>
      setup.engine.change(actor, matchId, "ready", id()),
    ),
  );
  await setup.engine.change(host, matchId, "start", id());
  return matchId;
}
const audit = async (db, matchId) =>
  db.$transaction(async (tx) =>
    auditMatchScoring(tx, await readMatch(tx, matchId)),
  );
const roundTime = { answerMs: 1000, prep: 100, reveal: 100 };

function expected(question, response, before, pure) {
  if (response.outcome !== "CORRECT")
    return { base: 0, speed: 0, combo: 0, after: 0, total: 0 };
  const base = basePoints[question.difficulty];
  const speed = pure
    ? 0
    : Number(BigInt(base * 35 * (1000 - response.responseTimeMs)) / 100000n);
  const combo = pure ? 0 : Math.floor((base * Math.min(before * 5, 45)) / 100);
  return { base, speed, combo, after: before + 1, total: base + speed + combo };
}

async function play(setup, plan, strategy = "STANDARD") {
  const participants = setup.actors.slice(0, plan.length);
  const { engine, db, clock } = setup;
  const matchId = await start(setup, participants, {
    questionCount: plan[0].length,
    scoringStrategy: strategy,
  });
  const questions = await getPinned(db, matchId);
  const totals = participants.map(() => ({
    base: 0,
    total: 0,
    combo: 0,
    longest: 0,
  }));
  const pure = strategy === "PURE_ACCURACY";
  for (const [index, question] of questions.entries()) {
    clock.forward(roundTime.prep);
    await Promise.all([engine.advanceDue(), clock.newWorker().advanceDue()]);
    const opened = clock.timestamp();
    const answers = participants
      .map((actor, row) => ({ actor, response: plan[row][index], row }))
      .filter(({ response }) => response.outcome !== "TIMEOUT")
      .sort((a, b) => a.response.responseTimeMs - b.response.responseTimeMs);
    for (const [indexOfAnswer, { actor, response, row }] of answers.entries()) {
      clock.at(opened + response.responseTimeMs);
      const option = question.snapshot.options.find(
        ({ isCorrect }) => isCorrect === (response.outcome === "CORRECT"),
      );
      if (index === 1 && row === 0 && totals[row].combo > 0) {
        await assert.rejects(
          engine.answer(actor, matchId, question.roundId, {
            requestId: id(),
            optionId: id(),
          }),
          { code: "GAME_ANSWER_INVALID" },
        );
        assert.equal(
          (await engine.get(actor, matchId)).scoring.combo,
          totals[row].combo,
        );
      }
      const request = { requestId: id(), optionId: option.id };
      const ack = await engine.answer(
        actor,
        matchId,
        question.roundId,
        request,
      );
      assert.deepEqual(
        await clock
          .newWorker()
          .answer(actor, matchId, question.roundId, request),
        ack,
      );
      const { scoring, round } = await engine.get(actor, matchId);
      if (indexOfAnswer === participants.length - 1) {
        assert.equal(round.phase, "RESOLVED");
      } else {
        assert.equal(scoring.total, totals[row].total);
        assert.equal(scoring.combo, totals[row].combo);
        assert.equal(scoring.round, null);
        assert.equal(round.resolution, null);
      }
    }
    if (answers.length < participants.length) {
      clock.at(opened + roundTime.answerMs);
      await Promise.all([engine.advanceDue(), clock.newWorker().advanceDue()]);
    }
    for (const [row, actor] of participants.entries()) {
      const previous = totals[row];
      const points = expected(question, plan[row][index], previous.combo, pure);
      previous.total += points.total;
      previous.base += points.base;
      previous.combo = points.after;
      previous.longest = Math.max(previous.longest, points.after);
      const { scoring } = await engine.get(actor, matchId);
      assert.equal(scoring.total, previous.total);
      assert.equal(scoring.combo, points.after);
      assert.equal(scoring.longestCombo, previous.longest);
      assert.deepEqual(
        [
          scoring.round.base,
          scoring.round.speedBonus,
          scoring.round.comboBonus,
          scoring.round.total,
        ],
        [points.base, points.speed, points.combo, points.total],
      );
    }
    clock.forward(roundTime.reveal);
    await Promise.all([engine.advanceDue(), clock.newWorker().advanceDue()]);
  }
  await Promise.all([engine.advanceDue(), clock.newWorker().advanceDue()]);
  const results = await Promise.all(
    participants.map((actor) => engine.result(actor, matchId)),
  );
  for (const [row, result] of results.entries()) {
    const perfect =
      plan[row].length >= 5 &&
      plan[row].every(({ outcome }) => outcome === "CORRECT");
    const bonus = perfect && !pure ? Math.floor(totals[row].base / 10) : 0;
    assert.equal(result.scoring.own.total, totals[row].total + bonus);
    assert.equal(result.scoring.own.perfectBonus, bonus);
    assert.equal(result.scoring.own.longestCombo, totals[row].longest);
    assert.equal(result.scoring.rounds.length, questions.length);
    assert.equal(result.scoring.own.base, totals[row].base);
  }
  assert.equal(
    await db.matchResult.count({ where: { matchId } }),
    participants.length,
  );
  assert.equal(
    await db.playerAnswer.count({ where: { matchId } }),
    questions.length * participants.length,
  );
  assert.equal(
    await db.gameEvent.count({
      where: { matchId, type: "MATCH_SCORE_FINALIZED" },
    }),
    1,
  );
  assert.deepEqual(await audit(db, matchId), []);
  return { matchId, results, questions };
}

test(
  "scoring simulations: standard, perfect, combo loss, multiplayer, tie and pure accuracy",
  { timeout: 120000 },
  async (t) => {
    const fixture = await setup(t, [
      "EASY",
      "MEDIUM",
      "HARD",
      "EXPERT",
      "EASY",
      "MEDIUM",
      "HARD",
      "EXPERT",
      "EASY",
      "MEDIUM",
    ]);
    const mixed = await play(fixture, [
      [
        correct(0),
        correct(100),
        missed,
        wrong(700),
        correct(100),
        correct(200),
        correct(600),
        wrong(500),
        missed,
        correct(999),
      ],
    ]);
    assert.equal(
      new Set(mixed.questions.map(({ difficulty }) => difficulty)).size,
      4,
    );
    assert.equal(mixed.results[0].scoring.own.longestCombo, 3);
    assert.equal(mixed.results[0].scoring.standings[0].outcome, "SOLO");
    await assert.rejects(
      fixture.db.match.update({
        where: { id: mixed.matchId },
        data: { scoringVersion: "PURE_ACCURACY_V1" },
      }),
    );
    const perfect = await play(fixture, [
      Array.from({ length: 5 }, () => correct(250)),
    ]);
    assert.ok(perfect.results[0].scoring.own.perfectBonus > 0);
    assert.equal(
      await fixture.db.gameEvent.count({
        where: { matchId: perfect.matchId, type: "PERFECT_MATCH_ACHIEVED" },
      }),
      1,
    );
    await assert.rejects(
      fixture.db.playerAnswer.updateMany({
        where: { matchId: perfect.matchId },
        data: { points: 0 },
      }),
    );
    await assert.rejects(
      fixture.db.matchResult.updateMany({
        where: { matchId: perfect.matchId },
        data: { placement: 99 },
      }),
    );
    await fixture.db.matchParticipant.updateMany({
      where: { matchId: perfect.matchId },
      data: { score: { increment: 1 } },
    });
    assert.match(
      (await audit(fixture.db, perfect.matchId))[0],
      /^PARTICIPANT_TOTAL/,
    );
    const recoveredResult = await fixture.engine.result(
      fixture.actors[0],
      perfect.matchId,
    );
    assert.equal(
      recoveredResult.scoring.own.total,
      perfect.results[0].scoring.own.total,
    );

    const reset = await play(fixture, [
      [correct(200), correct(300), wrong(400), correct(500), missed],
    ]);
    assert.deepEqual(
      reset.results[0].scoring.rounds.map((round) => round.comboAfter),
      [1, 2, 0, 1, 0],
    );
    assert.equal(
      await fixture.db.gameEvent.count({
        where: { matchId: reset.matchId, type: "COMBO_BROKEN" },
      }),
      2,
    );
    const multiplayer = await play(fixture, [
      [correct(100), correct(200), correct(999)],
      [correct(0), wrong(100), correct(0)],
    ]);
    assert.equal(multiplayer.results[0].scoring.standings[0].outcome, "WON");
    assert.notEqual(multiplayer.results[0].scoring.winnerParticipantId, null);
    const tie = await play(fixture, [
      [correct(200), missed],
      [correct(200), missed],
    ]);
    assert.deepEqual(
      tie.results[0].scoring.standings.map(({ outcome, placement }) => [
        outcome,
        placement,
      ]),
      [
        ["DRAW", 1],
        ["DRAW", 1],
      ],
    );
    assert.equal(tie.results[1].scoring.winnerParticipantId, null);
    const shared = await fixture.engine.events(
      fixture.actors[0],
      tie.matchId,
      0,
    );
    const ownId = (await fixture.engine.get(fixture.actors[0], tie.matchId))
      .scoring.participantId;
    assert.ok(
      shared.every(
        ({ participantId }) =>
          participantId === null || participantId === ownId,
      ),
    );

    const pure = await play(
      fixture,
      [Array.from({ length: 5 }, () => correct(0))],
      "PURE_ACCURACY",
    );
    const stats = pure.results[0].scoring.own;
    assert.deepEqual(
      [stats.speedBonus, stats.comboBonus, stats.perfectBonus],
      [0, 0, 0],
    );
    assert.equal(stats.total, stats.base);
  },
);

test(
  "rollback and a fresh worker recover scoring and finalize a bonus exactly once",
  { timeout: 100000 },
  async (t) => {
    const fixture = await setup(t, Array(5).fill("HARD"));
    const { engine, db, clock } = fixture;
    const [actor] = fixture.actors;
    const matchId = await start(fixture, [actor], { questionCount: 5 });
    const board = await getPinned(db, matchId);
    for (const question of board) {
      clock.forward(100);
      await clock.newWorker().advanceDue();
      await engine.answer(actor, matchId, question.roundId, {
        requestId: id(),
        optionId: question.snapshot.options.find((option) => option.isCorrect)
          .id,
      });
      clock.forward(100);
      await clock.newWorker().advanceDue();
    }
    const before = await engine.get(actor, matchId);
    assert.equal(before.phase, "FINISHING");
    assert.equal(before.scoring.total, 1626);

    await db.$executeRaw`CREATE FUNCTION reject_score_test_event() RETURNS TRIGGER LANGUAGE plpgsql AS $$
    BEGIN IF NEW.type = 'MATCH_SCORE_FINALIZED' THEN RAISE EXCEPTION 'Isolated score fixture failure'; END IF; RETURN NEW; END $$`;
    await db.$executeRaw`CREATE TRIGGER reject_score_test_event BEFORE INSERT ON "GameEvent"
    FOR EACH ROW EXECUTE FUNCTION reject_score_test_event()`;
    await assert.rejects(clock.newWorker().advanceDue());
    assert.equal((await engine.get(actor, matchId)).phase, "FINISHING");
    assert.equal(
      (await engine.get(actor, matchId)).scoring.total,
      before.scoring.total,
    );
    assert.equal(await db.matchResult.count({ where: { matchId } }), 0);
    await db.$executeRaw`DROP TRIGGER reject_score_test_event ON "GameEvent"`;
    await Promise.all([
      clock.newWorker().advanceDue(),
      clock.newWorker().advanceDue(),
    ]);
    const final = (await engine.result(actor, matchId)).scoring;
    assert.equal(final.own.total, 1738);
    assert.equal(final.own.perfectBonus, 112);
    assert.equal(
      await db.gameEvent.count({
        where: { matchId, type: "PERFECT_MATCH_ACHIEVED" },
      }),
      1,
    );
    assert.equal(
      await db.gameEvent.count({
        where: { matchId, type: "MATCH_SCORE_FINALIZED" },
      }),
      1,
    );
    assert.equal(await clock.newWorker().advanceDue(), 0);
    assert.deepEqual(await audit(db, matchId), []);

    const cancelled = await start(fixture, [actor]);
    clock.forward(100);
    await engine.advanceDue();
    const state = await engine.get(actor, cancelled);
    assert.equal(state.round.phase, "QUESTION_ACTIVE");
    await engine.change(actor, cancelled, "cancel", id());
    clock.forward(1000);
    await clock.newWorker().advanceDue();
    assert.equal((await engine.get(actor, cancelled)).scoring.total, 0);
    assert.equal(
      await db.matchResult.count({ where: { matchId: cancelled } }),
      0,
    );
    await assert.rejects(engine.result(actor, cancelled), {
      code: "GAME_STATE_CONFLICT",
    });
  },
);

test(
  "REST rejects client score fields and publishes scoring only after closure across two nodes",
  { timeout: 100000 },
  async (t) => {
    const env = await setup(t);
    const { users, db, child } = env;
    const [left, right] = await Promise.all([
      env.node({ GAME_ENGINE_ENABLED: "true" }),
      env.node({ GAME_ENGINE_ENABLED: "true" }),
    ]);
    const call = (server, user, path, body) =>
      editorialRequest(server, "/api/v1/matches" + path, {
        cookie: user.cookie,
        body,
      });
    const matchConfig = config({
      answerMs: 10_000,
      categoryIds: [child.id],
      revealMs: 5000,
    });
    for (const invalid of [
      { ...matchConfig, scoringStrategy: "SPEEDRUN" },
      { ...matchConfig, scoringVersion: "STANDARD_V1" },
      { ...matchConfig, comboMultiplierBps: 14500 },
    ])
      assert.equal(
        (
          await call(left, users.editor, "", {
            requestId: id(),
            config: invalid,
          })
        ).status,
        400,
      );
    const creation = await call(left, users.editor, "", {
      requestId: id(),
      config: matchConfig,
      invitees: [users.player.id],
    });
    assert.equal(creation.status, 201, creation.code);
    const matchId = creation.data.matchId;
    const path = "/" + matchId;
    assert.equal(
      (await call(right, users.admin, path + "/result")).status,
      404,
    );
    assert.equal(
      (await call(right, users.player, path + "/join", { requestId: id() })).status,
      201,
    );
    assert.equal(
      (await call(right, users.player, path + "/ready", { requestId: id() })).status,
      201,
    );
    assert.equal(
      (await call(left, users.editor, path + "/ready", { requestId: id() }))
        .status,
      201,
    );
    assert.equal(
      (
        await call(right, users.editor, path + "/start", {
          requestId: id(),
          scoringStrategy: "PURE_ACCURACY",
        })
      ).status,
      400,
    );
    assert.equal(
      (await call(right, users.editor, path + "/start", { requestId: id() }))
        .status,
      201,
    );
    const active = await until(
      async () => (await call(left, users.editor, path)).data?.round?.question,
    );
    const pinned = (await getPinned(db, matchId))[0];
    assert.equal(active.options.length, 2);
    const optionId = pinned.snapshot.options.find(
      (option) => option.isCorrect,
    ).id;
    const answer = path + "/rounds/" + pinned.roundId + "/answer";
    for (const extra of [
      { score: 500 },
      { combo: 10 },
      { difficulty: "EXPERT" },
      { responseTimeMs: 0 },
    ])
      assert.equal(
        (
          await call(left, users.editor, answer, {
            requestId: id(),
            optionId,
            ...extra,
          })
        ).status,
        400,
      );
    const request = { requestId: id(), optionId };
    const replies = await Promise.all([
      call(left, users.editor, answer, request),
      call(right, users.editor, answer, request),
    ]);
    assert.ok(replies.every((response) => response.status === 201));
    assert.deepEqual(replies[0].data, replies[1].data);
    const early = (await call(right, users.editor, path)).data;
    assert.equal(early.scoring.total, 0);
    assert.equal(early.scoring.combo, 0);
    assert.equal(early.scoring.round, null);
    assert.equal(early.round.resolution, null);
    assert.equal(
      (await call(right, users.editor, path + "/events")).data.some(
        (event) => event.type === "ROUND_SCORE_CALCULATED",
      ),
      false,
    );
    assert.equal((await call(right, users.player, answer, { requestId: id(), optionId })).status, 201);
    const settled = (await call(left, users.editor, path)).data;
    assert.equal(settled.round.phase, "RESOLVED");
    assert.equal(settled.round.resolution.correctOptionId, optionId);
    const eventRows = await db.gameEvent.count({
      where: { matchId, type: "ROUND_SCORE_CALCULATED" },
    });
    assert.equal(eventRows, 2);
    assert.equal(await db.playerAnswer.count({ where: { matchId } }), 2);
  },
);

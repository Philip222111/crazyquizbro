import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  QUIZSHOW_PATH,
  defaultShowSettings,
} from "../packages/shared/dist/quizshow.js";
import { CORE_PATH } from "../packages/shared/dist/game.js";
import { QuizshowService } from "../apps/server/dist/game/quizshow.service.js";
import { until } from "./realtime-fixture.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import { actorFor, subcategory } from "./game-engine-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import {
  finishShowDraw,
  publishQuizshowQuestions,
} from "./quizshow-fixture.mjs";

test(
  "Pyramid quizshow keeps private answers, settles individual runs, and retains a rematch room",
  { timeout: 120_000 },
  async (t) => {
    const env = await authEnvironment(t, undefined, {
      CORE_MULTIPLAYER_ENABLED: "true",
      RATE_LIMIT_MAX: "600",
    });
    const { db } = env.database;
    const {
      player: host,
      editor: guest,
      admin: outsider,
      category,
    } = await editorialFixture(env);
    const child = await subcategory(db, category.id);
    const service = new QuizshowService(env.database);
    const api = (actor, path, body) =>
      editorialRequest(env.server, QUIZSHOW_PATH + path, {
        cookie: actor.cookie,
        body,
      });
    async function good(actor, path, body) {
      const result = await api(actor, path, body);
      assert.ok(
        [200, 201].includes(result.status),
        `${path}: ${result.status} ${result.code}`,
      );
      return result.data;
    }
    const requestId = randomUUID();
    await db.userSettings.update({
      where: { userId: host.id },
      data: { language: "en" },
    });
    const germanRoom = { requestId, language: "de" };
    const { roomId } = await good(host, "/rooms", germanRoom);
    assert.equal((await good(host, "/rooms", germanRoom)).roomId, roomId);
    assert.equal(
      (await api(host, "/rooms", { ...germanRoom, language: "en" })).code,
      "GAME_REQUEST_CONFLICT",
    );
    const path = `/${roomId}`;
    const act = (actor, action) => good(actor, path, { action });
    const can = (actor, action) => api(actor, path, { action });
    const { code } = await good(host, path);
    assert.equal((await api(outsider, path)).status, 404);
    assert.equal((await api(outsider, "/join", { id: roomId })).status, 404);
    assert.equal(
      (await can(host, { kind: "start" })).code,
      "GAME_POOL_INSUFFICIENT",
    );
    await publishQuizshowQuestions(db, guest, outsider, child.id);
    const settings = {
      ...defaultShowSettings,
      capacity: 2,
      public: true,
      roots: [category.id],
    };
    await act(host, { kind: "settings", settings });
    assert.equal((await good(guest, "/rooms")).rooms[0].id, roomId);
    await good(outsider, "/join", { id: roomId });
    const outsiderView = await good(outsider, path);
    assert.equal((await can(outsider, { kind: "start" })).status, 403);
    await act(host, { kind: "kick", seat: outsiderView.own });
    assert.equal((await api(outsider, "/join", { code })).status, 404);
    await act(host, {
      kind: "settings",
      settings: { ...settings, public: false },
    });
    const core = (actor, path, body) =>
      editorialRequest(env.server, CORE_PATH + path, {
        cookie: actor.cookie,
        body,
      });
    const invite = (actor) =>
      core(actor, "/lobbies/" + roomId + "/invite", {
        kind: "show",
        userId: guest.id,
      });
    const candidates = (actor) =>
      core(actor, "/lobbies/" + roomId + "/friends?kind=show");
    assert.equal((await invite(host)).status, 404);
    await core(host, "/friends", { action: "request", userId: guest.id });
    assert.deepEqual((await candidates(host)).data, []);
    await core(guest, "/friends", { action: "accept", userId: host.id });
    assert.equal((await candidates(outsider)).status, 404);
    assert.equal((await invite(outsider)).status, 404);
    assert.equal((await candidates(host)).data[0].invited, false);
    assert.equal((await invite(host)).data.roomId, roomId);
    assert.equal((await invite(host)).data.roomId, roomId);
    assert.equal((await candidates(host)).data[0].invited, true);
    const inbox = async () => (await core(guest, "/friends")).data.invitations;
    assert.deepEqual(
      (await inbox()).map((item) => item.roomId),
      [roomId],
    );
    assert.equal((await api(outsider, "/join", { id: roomId })).status, 404);
    await core(guest, "/friends", { action: "remove", userId: host.id });
    assert.deepEqual(await inbox(), []);
    assert.equal((await api(guest, "/join", { id: roomId })).status, 404);
    await core(host, "/friends", { action: "request", userId: guest.id });
    await core(guest, "/friends", { action: "accept", userId: host.id });
    await invite(host);
    await good(guest, "/join", { id: roomId });
    assert.deepEqual(await inbox(), []);
    assert.equal((await invite(host)).status, 404);
    await good(guest, "/join", { code });
    const personalised = await act(guest, {
      kind: "identity",
      name: "Isolierter Showgast",
      avatar: "wissenschaft",
    });
    assert.equal(
      personalised.players.find(({ id }) => id === personalised.own).name,
      "Isolierter Showgast",
    );
    assert.equal(
      (
        await can(host, {
          kind: "settings",
          settings: { ...settings, capacity: 1 },
        })
      ).status,
      409,
    );

    const dbState = () =>
      db.quizshowRoom.findUniqueOrThrow({ where: { id: roomId } });
    async function next() {
      const { dueAt } = await dbState();
      assert.ok(dueAt);
      await service.advanceDue(dueAt);
      const view = await good(host, path);
      if (view.phase === "RESULTS") return view;
      await finishShowDraw(service, view);
      const shown = await good(host, path);
      assert.equal(shown.question.categoryId, view.preparation.categoryId);
      return shown;
    }
    async function vote(actor, correct = true) {
      const view = await good(actor, path);
      const { state } = await dbState();
      const pinned =
        state.questions[state.round - 1][
          state.turns[view.own].swapped ? "spare" : "primary"
        ];
      const option = pinned.options.find(
        ({ isCorrect }) => isCorrect === correct,
      ).id;
      return act(actor, { kind: "answer", round: state.round, option });
    }

    const draw = await act(host, { kind: "start" });
    assert.deepEqual(draw.preparation, {
      categoryId: child.id,
      name: child.name,
      rootSlug: category.slug,
      slug: child.slug,
      opensAt: draw.serverTime + 3000,
    });
    assert.deepEqual((await good(guest, path)).preparation, draw.preparation);
    assert.deepEqual((await dbState()).state.recent, []);
    assert.equal(await db.quizshowExposure.count(), 0);
    for (const action of [
      { kind: "joker", joker: "time", round: 1 },
      { kind: "answer", round: 1, option: randomUUID() },
      { kind: "bank", round: 1 },
    ])
      assert.equal((await can(host, action)).code, "GAME_WINDOW_CLOSED");
    const paused = await act(host, { kind: "pause" });
    assert.equal((await dbState()).dueAt, null);
    await service.advanceDue(new Date(draw.preparation.opensAt + 1));
    assert.deepEqual((await good(guest, path)).preparation, draw.preparation);
    const resumed = await act(host, { kind: "resume" });
    assert.equal(
      resumed.preparation.opensAt - resumed.serverTime,
      paused.preparation.opensAt - paused.serverTime,
    );
    await service.advanceDue(new Date(resumed.preparation.opensAt - 1));
    assert.equal((await good(guest, path)).question, null);
    // Use the real scheduler here so subsequent answers and swaps share the
    // same database clock as the original question's exposure.
    const opened = await until(async () => {
      const current = await good(host, path);
      return current.question ? current : null;
    });
    assert.equal(opened.question.categoryId, draw.preparation.categoryId);
    assert.ok(opened.timer.deadline >= resumed.preparation.opensAt + 20_000);
    assert.equal(opened.preparation, undefined);
    assert.equal(opened.question.options.length, 4);
    assert.equal(opened.timer.total, 20_000);
    assert.equal(opened.reveal, null);
    assert.deepEqual(opened.question, (await good(guest, path)).question);
    assert.ok(
      opened.question.options.every(
        (option) => !Object.hasOwn(option, "isCorrect"),
      ),
    );
    const bank = (await dbState()).state.questions.flatMap(
      ({ primary, spare }) => [primary.id, spare.id],
    );
    assert.equal((await dbState()).language, "de");
    assert.equal(new Set(bank).size, 30);
    assert.deepEqual((await dbState()).state.recent, [bank[0]]);
    assert.ok(!Object.hasOwn(opened, "recent"));
    assert.ok(!JSON.stringify(opened).includes("primaryFact"));
    const exposure = async (userId) =>
      (
        await db.quizshowExposure.findMany({
          where: { userId },
          orderBy: { seenAt: "asc" },
        })
      ).map((row) => row.canonical);
    assert.deepEqual(await exposure(host.id), [bank[0]]);
    assert.deepEqual(await exposure(guest.id), [bank[0]]);
    assert.deepEqual(await exposure(outsider.id), []);
    const { quizshowQuestions, selectGameQuestions } =
      await import("../apps/server/dist/game/questions.js");
    const otherRoom = await quizshowQuestions(
      db,
      settings,
      "de",
      new Date(),
      [],
      [host.id],
    );
    assert.ok(!otherRoom.slice(0, 5).some((r) => r.primary.id === bank[0]));
    assert.equal((await act(host, { kind: "pause" })).paused, true);
    assert.equal(
      (await can(guest, { kind: "joker", joker: "fifty", round: 1 })).status,
      409,
    );
    const unpaused = await act(host, { kind: "resume" });
    assert.equal(unpaused.paused, false);
    const swap = await act(guest, { kind: "joker", joker: "swap", round: 1 });
    assert.notEqual(swap.question.text, opened.question.text);
    assert.deepEqual((await dbState()).state.recent, bank.slice(0, 2));
    assert.deepEqual(await exposure(host.id), [bank[0]]);
    assert.deepEqual(await exposure(guest.id), bank.slice(0, 2));
    const training = await selectGameQuestions(
      db,
      {
        mode: "TRAINING",
        format: "MULTIPLE_CHOICE",
        language: "de",
        questionCount: 8,
        rootIds: [],
        categoryIds: [child.id],
        difficulties: ["EASY"],
      },
      new Date(),
      "after-show",
      () => 0,
      guest.id,
    );
    assert.ok(training.every((q) => !bank.slice(0, 2).includes(q.id)));
    assert.deepEqual((await good(host, path)).question, opened.question);
    assert.equal(
      (await act(guest, { kind: "joker", joker: "time", round: 1 })).timer
        .total,
      50_000,
    );
    assert.equal(
      (await act(guest, { kind: "joker", joker: "fifty", round: 1 })).hidden
        .length,
      2,
    );
    const hinted = await act(guest, {
      kind: "joker",
      joker: "audience",
      round: 1,
    });
    assert.equal(
      hinted.audience.reduce((sum, value) => sum + value, 0),
      100,
    );
    assert.equal(
      (await can(guest, { kind: "joker", joker: "fifty", round: 1 })).status,
      409,
    );
    await vote(guest);
    const secret = await good(host, path);
    assert.equal(
      secret.players.find(({ id }) => id === hinted.own).submitted,
      true,
    );
    assert.equal(secret.submitted, null);
    assert.equal(secret.reveal, null);
    await vote(host);
    assert.equal((await good(host, path)).phase, "REVEAL");
    for (let round = 2; round <= 5; round++) {
      assert.equal((await next()).round, round);
      await vote(host);
      await vote(guest);
    }
    assert.equal((await next()).round, 6);
    const live = await good(guest, path);
    assert.equal(live.timer.total, 30_000);
    await act(host, { kind: "bank", round: 6 });
    await vote(guest, false);
    const result = await next();
    assert.equal(result.phase, "RESULTS");
    assert.deepEqual(
      result.players.map(({ status, secured }) => [status, secured]).sort(),
      [
        ["BANKED", 5],
        ["OUT", 5],
      ],
    );
    assert.equal(await db.quizshowResult.count({ where: { roomId } }), 1);

    const seen = (await dbState()).state.recent;
    assert.equal(seen.length, 7);
    const rematch = await act(host, { kind: "rematch" });
    assert.deepEqual((await dbState()).state.recent, seen);
    assert.equal(rematch.code, code);
    assert.equal(rematch.players.length, 2);
    await act(host, {
      kind: "settings",
      settings: { ...settings, seconds: settings.seconds.map(() => 0) },
    });
    await finishShowDraw(service, await act(host, { kind: "start" }));
    assert.equal((await good(host, path)).timer, null);
    const replay = (await dbState()).state.questions;
    // Of ten easy questions six were displayed. Prioritise all four unseen
    // ones as primary questions before reusing any, even with jokers enabled.
    assert.ok(
      replay.slice(0, 4).every(({ primary }) => !seen.includes(primary.id)),
    );
    assert.ok(seen.includes(replay[4].primary.id));
    assert.ok(!seen.includes(replay[5].primary.id));
    for (let round = 1; round <= 15; round++) {
      await vote(host);
      await vote(guest);
      const view = await next();
      assert.equal(view.phase, round === 15 ? "RESULTS" : "QUESTION");
    }
    const jackpot = await good(host, path);
    assert.ok(
      jackpot.players.every(
        ({ status, secured, correct }) =>
          status === "JACKPOT" && secured === 15 && correct === 15,
      ),
    );
    assert.equal(await db.quizshowResult.count({ where: { roomId } }), 2);
    const progress = await editorialRequest(
      env.server,
      "/api/v1/play/progress",
      {
        cookie: host.cookie,
      },
    );
    assert.equal(progress.status, 200);
    assert.deepEqual(progress.data.quizshow, {
      matches: 2,
      correct: 20,
      reached: 15,
      secured: 15,
    });
    assert.deepEqual(progress.data.milestones, {
      correct: 20,
      bestCombo: 0,
      pyramid: 15,
      worlds: 0,
      xp: 200,
      level: 1,
      nextLevel: 250,
    });
    const exported = await editorialRequest(
      env.server,
      "/api/v1/profiles/me/export",
      { cookie: host.cookie },
    );
    assert.equal(exported.status, 200);
    assert.deepEqual(
      exported.data.shop.entries.map((r) => r.amount),
      exported.data.quizshow[0].results.map(
        (r) => r.correct * 10 + (r.correct >= 8 ? 10 : 0),
      ),
    );
    assert.deepEqual(
      exported.data.quizshow[0].results.map(({ secured }) => secured),
      [5, 15],
    );

    assert.equal(
      (await db.userSettings.findUniqueOrThrow({ where: { userId: host.id } }))
        .language,
      "en",
    );
    await db.userSettings.update({
      where: { userId: host.id },
      data: { language: "de" },
    });
    const timed = (await good(host, "/rooms", { requestId: randomUUID() }))
      .roomId;
    const timedPath = `/${timed}`;
    await good(host, timedPath, {
      action: {
        kind: "settings",
        settings: {
          ...defaultShowSettings,
          capacity: 1,
          seconds: [1, ...defaultShowSettings.seconds.slice(1)],
        },
      },
    });
    await good(host, timedPath, { action: { kind: "start" } });
    const timedRoom = await db.quizshowRoom.findUniqueOrThrow({
      where: { id: timed },
    });
    assert.equal(timedRoom.phase, "QUESTION");
    const published = +timedRoom.dueAt + 750;
    await service.advanceDue(new Date(published));
    const short = await good(host, timedPath);
    assert.deepEqual(short.timer, { deadline: published + 1000, total: 1000 });
    await service.advanceDue(new Date(short.timer.deadline));
    const expired = await good(host, timedPath);
    assert.equal(expired.phase, "REVEAL");
    assert.equal(expired.players[0].status, "OUT");
    const late = await api(host, timedPath, {
      action: { kind: "answer", round: 1, option: expired.reveal.correct },
    });
    assert.equal(late.status, 409);

    const full = (await good(host, "/rooms", { requestId: randomUUID() }))
      .roomId;
    const fullPath = `/${full}`;
    const fullCode = (await good(host, fullPath)).code;
    const additional = [];
    for (let index = 0; index < 10; index++) {
      const alias = `quizshow_fixture_${index}`;
      const { id } = await db.user.create({
        data: {
          username: alias,
          email: alias + "@example.test",
          emailVerified: true,
          profile: { create: { displayName: alias } },
        },
      });
      additional.push(await actorFor(db, id));
    }
    await Promise.all(
      additional
        .slice(0, 9)
        .map((actor) => service.join(actor, { code: fullCode })),
    );
    await assert.rejects(service.join(additional[9], { code: fullCode }), {
      code: "GAME_LIMIT_REACHED",
    });
    assert.equal((await good(host, fullPath)).players.length, 10);

    // F06. Use a complete timed-out solo game for a solo rematch, then a
    // separate ten-seat run. Only the fixture reads the pinned answer key.
    const captain = await actorFor(db, host.id);
    async function advanceReveal(id) {
      const { dueAt, phase } = await db.quizshowRoom.findUniqueOrThrow({
        where: { id },
      });
      assert.equal(phase, "REVEAL");
      assert.ok(dueAt);
      await service.advanceDue(dueAt);
      return service.snapshot(captain, id);
    }
    assert.equal((await advanceReveal(timed)).phase, "RESULTS");
    await service.change(captain, timed, { kind: "rematch" });
    for (const [id, members] of [
      [timed, [captain]],
      [full, [captain, ...additional.slice(0, 9)]],
    ]) {
      const play = (actor, action) => service.change(actor, id, action);
      await play(captain, {
        kind: "settings",
        settings: {
          ...defaultShowSettings,
          capacity: members.length,
          seconds: defaultShowSettings.seconds.map(() => 0),
        },
      });
      let view = await play(captain, { kind: "start" });
      const before = await db.quizshowResult.count({ where: { roomId: id } });
      for (let round = 1; round <= 15; round++) {
        assert.equal(view.round, round);
        const { categoryId } = view.preparation;
        await finishShowDraw(service, view);
        view = await service.snapshot(captain, id);
        assert.equal(view.question.categoryId, categoryId);
        assert.equal(view.phase, "QUESTION");
        assert.equal(view.reveal, null);
        assert.ok(
          view.question.options.every((option) => !("isCorrect" in option)),
        );
        const { state } = await db.quizshowRoom.findUniqueOrThrow({
          where: { id },
        });
        const { options } = state.questions[round - 1].primary;
        const answer = (actor, correct = true) =>
          play(actor, {
            kind: "answer",
            round,
            option: options.find((option) => option.isCorrect === correct).id,
          });
        await answer(captain);
        if (id === full) {
          if (round === 1) {
            const other = await service.snapshot(members[1], id);
            assert.equal(other.reveal, null);
            assert.equal(other.submitted, null);
            assert.equal(
              other.players.filter((player) => player.submitted).length,
              1,
            );
            await assert.rejects(answer(captain), {
              code: "GAME_WINDOW_CLOSED",
            });
            await db.quizshowSeat.update({
              where: { id: other.own },
              data: { seenAt: new Date(Date.now() - 60000) },
            });
            const offline = await service.snapshot(captain, id);
            assert.equal(
              offline.players.find((player) => player.id === other.own)
                .connected,
              false,
            );
            const resumed = await service.snapshot(members[1], id, true);
            assert.equal(
              resumed.players.find((player) => player.id === other.own)
                .connected,
              true,
            );
            assert.equal(resumed.own, other.own);
            assert.equal(resumed.version, other.version);
          }
          // One player misses level eleven after securing level ten.
          for (const actor of members.slice(1)) {
            if (actor === members[9] && round > 11) continue;
            await answer(actor, actor !== members[9] || round !== 11);
          }
        }
        view = await advanceReveal(id);
        if (round === 5 || round === 10)
          assert.ok(view.players.every((player) => player.secured === round));
      }
      assert.equal(view.phase, "RESULTS");
      assert.equal(
        view.players.filter((player) => player.status === "JACKPOT").length,
        id === full ? 9 : 1,
      );
      if (id === full)
        assert.equal(
          view.players.find((player) => player.status === "OUT").secured,
          10,
        );
      await service.advanceDue();
      assert.equal(
        await db.quizshowResult.count({ where: { roomId: id } }),
        before + 1,
      );
      assert.equal(
        await db.coinEntry.count({
          where: { reference: "show:" + id + ":" + (before + 1) },
        }),
        members.length,
      );
      const saved = await db.quizshowResult.findFirstOrThrow({
        where: { roomId: id, run: before + 1 },
      });
      const order = (rows) =>
        rows.map(({ id, status, secured, correct, averageMs }) => ({
          id,
          status,
          secured,
          correct,
          averageMs,
        }));
      assert.deepEqual(order(saved.standings), order(view.players));
      for (const actor of members) {
        const personal = await service.snapshot(actor, id);
        assert.deepEqual(order(personal.players), order(saved.standings));
        const own = saved.standings.find((row) => row.id === personal.own);
        const credit = await db.coinEntry.findFirstOrThrow({
          where: {
            userId: actor.user.id,
            reference: "show:" + id + ":" + (before + 1),
          },
        });
        assert.equal(credit.amount, own.correct * 10 + 10);
      }
      const rematch = await play(captain, { kind: "rematch" });
      assert.equal(rematch.phase, "LOBBY");
      assert.equal(rematch.players.length, members.length);
      assert.equal(rematch.code, view.code);
    }
  },
);

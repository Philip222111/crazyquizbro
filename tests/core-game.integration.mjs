import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { until } from "./realtime-fixture.mjs";
import { authEnvironment, request } from "./auth-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import {
  actorFor,
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { seasonBoard } from "../apps/server/dist/game/core-rating.js";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import {
  CORE_PATH,
  cosmetics,
  GAME_PATH,
  ratingTier,
} from "../packages/shared/dist/game.js";

async function interruptRankedWorker({ db, schema }, due) {
  assert.match(schema, /^test_[a-f0-9]{32}$/);
  await db.$executeRaw`CREATE TABLE "RankedTestGuard" (id int)`;
  await db.$executeRaw`CREATE OR REPLACE FUNCTION reject_ranked_settlement() RETURNS TRIGGER LANGUAGE plpgsql AS $$
    BEGIN IF NEW.type = 'MATCH_SCORE_FINALIZED' THEN LOCK TABLE "RankedTestGuard" IN ACCESS EXCLUSIVE MODE; END IF; RETURN NEW; END $$`;
  await db.$transaction(
    async (tx) => {
      await tx.$executeRaw`LOCK TABLE "RankedTestGuard" IN ACCESS SHARE MODE`;
      const child = fork(
        new URL("./ranked-settlement-worker.mjs", import.meta.url),
        [schema, due.toISOString()],
        {
          env: { ...process.env, NODE_ENV: "test" },
          windowsHide: true,
          stdio: ["ignore", "ignore", "ignore", "ipc"],
        },
      );
      const stopped = once(child, "exit");
      try {
        // Wait for the worker to reach the transaction's final event. Only
        // inspect locks on this fixture's table, never another database session.
        await until(
          async () => {
            const [row] = await tx.$queryRaw`SELECT EXISTS (
          SELECT 1 FROM pg_locks WHERE relation='"RankedTestGuard"'::regclass
            AND mode='AccessExclusiveLock' AND NOT granted
        ) AS waiting`;
            return row.waiting;
          },
          10000,
          30,
        );
        assert.ok(child.kill("SIGKILL"));
      } finally {
        if (!child.killed && child.exitCode === null) child.kill("SIGKILL");
        await stopped;
      }
    },
    { timeout: 15000 },
  );
}

test(
  "Core V1 verifies private lobbies, rematches, rating, matchmaking, and account privacy",
  { timeout: 120_000 },
  async (t) => {
    const env = await authEnvironment(t, undefined, {
      RATE_LIMIT_MAX: "600",
      CORE_MULTIPLAYER_ENABLED: "true",
      TRAINING_ENABLED: "true",
    });
    const { server } = env;
    const { db } = env.database;
    const { player, editor, admin, category } = await editorialFixture(env);
    const child = await subcategory(db, category.id);
    for (const language of ["de", "en"]) {
      for (let index = 0; index < 10; index++) {
        await publishFixture(db, editor, admin, child.id, { language });
      }
    }
    const actors = await Promise.all(
      [player, editor, admin].map((who) => actorFor(db, who.id)),
    );
    let time;
    const engine = new GameEngine(
      env.database,
      async () => time,
      () => "core-v1-test",
      () => 0,
      ["RANKED", "UNRANKED"],
    );
    const core = (who, path, body, extra) =>
      editorialRequest(server, CORE_PATH + path, {
        cookie: who?.cookie,
        body,
        ...extra,
      });
    const game = (who, path, body) =>
      editorialRequest(server, GAME_PATH + path, { cookie: who.cookie, body });
    async function good(who, path, body) {
      const result = await core(who, path, body);
      assert.ok(
        [200, 201].includes(result.status),
        path + ": " + JSON.stringify(result),
      );
      return result.data;
    }
    const daily = await good(undefined, "/daily");
    assert.deepEqual(Object.keys(daily).sort(), [
      "a",
      "b",
      "day",
      "kind",
      "options",
    ]);
    assert.equal(new Set(daily.options).size, 4);
    const reveal = await good(undefined, "/daily", {
      day: daily.day,
      choice: 0,
    });
    assert.equal(reveal.right, reveal.correct === 0);
    assert.equal(
      (await core(undefined, "/daily", { day: daily.day, choice: 4 })).status,
      400,
    );
    assert.equal(
      (await core(undefined, "/daily", { day: daily.day - 1, choice: 0 }))
        .status,
      404,
    );
    assert.equal((await core(undefined, "/shop")).status, 401);
    assert.equal((await core(undefined, "/question-languages")).status, 401);
    assert.deepEqual(await good(player, "/question-languages"), {
      training: ["en", "de"],
      online: ["en", "de"],
      pyramid: [],
    });
    assert.equal(
      (await request(server, "guest", { body: {}, csrf: false })).status,
      403,
    );
    assert.equal(
      (await request(server, "guest", { body: {}, cookie: player.cookie }))
        .status,
      409,
    );
    const guest = await request(server, "guest", { body: {} });
    assert.equal(guest.status, 200);
    assert.equal(guest.data.guest, true);
    const prices = Object.fromEntries(
      cosmetics
        .filter((item) => item.price)
        .map((item) => [item.id, item.price]),
    );
    assert.deepEqual(await good(guest, "/shop"), {
      prices,
      balance: 0,
      owned: [],
      outfit: {},
    });
    assert.equal(
      (await core(guest, "/shop", { action: "buy", item: "paint.ember" }))
        .status,
      409,
    );
    assert.equal(
      (await core(guest, "/shop", { action: "equip", item: "paint.ember" }))
        .status,
      409,
    );
    assert.equal(
      (
        await core(guest, "/shop", {
          action: "buy",
          item: "paint.ember",
          amount: 9999,
        })
      ).status,
      400,
    );
    assert.equal(guest.data.role, "PLAYER");
    assert.ok(guest.cookie);
    assert.equal(
      (await request(server, "guest", { body: {}, cookie: guest.cookie })).data
        .id,
      guest.data.id,
    );
    assert.equal(
      (await request(server, "me", { cookie: guest.cookie })).data.id,
      guest.data.id,
    );
    assert.deepEqual((await good(guest, "/question-languages")).training, [
      "en",
      "de",
    ]);
    assert.equal(
      (
        await core(guest, "/queue", {
          mode: "RANKED",
          capacity: 2,
          language: "de",
        })
      ).status,
      403,
    );
    assert.equal(
      (await request(server, "sessions", { cookie: guest.cookie })).status,
      403,
    );
    const anonymousPlayer = await db.user.findUniqueOrThrow({
      where: { id: guest.data.id },
    });
    assert.equal(anonymousPlayer.emailVerified, false);
    assert.equal(anonymousPlayer.passwordHash, null);
    await db.authenticationSession.updateMany({
      where: { userId: guest.data.id },
      data: { expiresAt: new Date(0) },
    });
    assert.equal(
      (await request(server, "me", { cookie: guest.cookie })).status,
      401,
    );
    async function tick(matchId) {
      const match = await db.match.findUniqueOrThrow({
        where: { id: matchId },
      });
      time = match.gameDueAt;
      assert.ok(time);
      await engine.advanceDue();
    }
    async function finish(matchId, participants, interrupt = false) {
      const questions = await getPinned(db, matchId);
      assert.equal(questions.length, 10);
      assert.equal(
        new Set(questions.map((question) => question.questionId)).size,
        10,
      );
      for (const [i, row] of questions.entries()) {
        await tick(matchId);
        const snapshot = await engine.get(participants[0], matchId);
        assert.equal(snapshot.round.number, i + 1);
        assert.equal(snapshot.round.resolution, null);
        assert.ok(
          snapshot.round.question.options.every(
            (option) => !Object.hasOwn(option, "isCorrect"),
          ),
        );
        for (const [index, actor] of participants.entries()) {
          const option = row.snapshot.options.find(
            ({ isCorrect }) => isCorrect === (index === 0),
          );
          await engine.answer(actor, matchId, row.roundId, {
            requestId: randomUUID(),
            optionId: option.id,
          });
          if (index === 0)
            assert.equal(
              (await engine.get(actor, matchId)).round.resolution,
              null,
            );
        }
        const revealed = await engine.get(participants[0], matchId);
        assert.equal(revealed.round.phase, "RESOLVED");
        assert.equal(
          revealed.round.resolution.correctOptionId,
          row.snapshot.options.find((option) => option.isCorrect).id,
        );
        await tick(matchId);
      }
      if (interrupt) {
        // This trigger exists only in this test's generated schema. Stop the
        // settlement after it has attempted its writes, then use fresh workers.
        assert.match(env.database.schema, /^test_[a-f0-9]{32}$/);
        const ratings = () =>
          db.coreRating.findMany({ orderBy: { userId: "asc" } });
        const original = await ratings();
        const coins = () =>
          db.coinEntry.count({ where: { reference: "game:" + matchId } });
        await db.$executeRaw`CREATE FUNCTION reject_ranked_settlement() RETURNS TRIGGER LANGUAGE plpgsql AS $$
          BEGIN IF NEW.type = 'MATCH_SCORE_FINALIZED' THEN RAISE EXCEPTION 'Isolated ranked rollback'; END IF; RETURN NEW; END $$`;
        await db.$executeRaw`CREATE TRIGGER reject_ranked_settlement BEFORE INSERT ON "GameEvent"
          FOR EACH ROW EXECUTE FUNCTION reject_ranked_settlement()`;
        await assert.rejects(
          tick(matchId),
          (error) =>
            error instanceof AggregateError &&
            error.errors.some((cause) =>
              cause.message.includes("Isolated ranked rollback"),
            ),
        );
        assert.equal(
          (await engine.get(participants[0], matchId)).phase,
          "FINISHING",
        );
        assert.deepEqual(await ratings(), original);
        assert.equal(await coins(), 0);
        assert.equal(await db.matchResult.count({ where: { matchId } }), 0);
        await interruptRankedWorker(env.database, time);
        // Dropping the trigger waits for the killed connection to release
        // its transactional lock before inspecting the persisted state.
        await db.$executeRaw`DROP TRIGGER reject_ranked_settlement ON "GameEvent"`;
        assert.deepEqual(await ratings(), original);
        assert.equal(await coins(), 0);
        assert.equal(await db.matchResult.count({ where: { matchId } }), 0);
        const recover = () =>
          new GameEngine(env.database, async () => time, undefined, undefined, [
            "RANKED",
          ]).advanceDue();
        await Promise.all([recover(), recover()]);
        await recover();
        assert.equal(await coins(), participants.length);
        assert.equal(
          await db.matchResult.count({ where: { matchId } }),
          participants.length,
        );
      } else await tick(matchId);
      assert.equal(
        (await engine.get(participants[0], matchId)).phase,
        "COMPLETED",
      );
    }

    assert.deepEqual(await good(null, "/features"), {
      training: true,
      online: true,
    });
    assert.equal((await core(null, "/friends")).status, 401);
    assert.equal(
      (
        await core(
          player,
          "/friends",
          { userId: editor.id, action: "request" },
          { csrf: false },
        )
      ).status,
      403,
    );
    const preflight = await fetch(server.base + CORE_PATH + "/queue", {
      method: "OPTIONS",
      headers: {
        Origin: env.origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers":
          "content-type,x-mindclash-auth,x-mindclash-account",
      },
    });
    assert.equal(
      preflight.headers.get("access-control-allow-credentials"),
      "true",
    );
    assert.match(preflight.headers.get("access-control-allow-methods"), /POST/);
    assert.equal(
      (await good(player, "/players?q=" + editor.username)).at(0).id,
      editor.id,
    );
    assert.deepEqual(
      await good(player, "/players?q=" + editor.username.slice(0, -2)),
      [],
    );
    assert.deepEqual(await good(player, "/players?q=%25%25"), []);
    assert.equal(
      (await good(player, "/players?q=%40" + editor.username))[0].id,
      editor.id,
    );
    assert.deepEqual(
      await good(player, "/players?q=%40" + editor.username.slice(0, -2)),
      [],
    );
    await good(player, "/friends", { userId: editor.id, action: "request" });
    assert.equal((await good(editor, "/friends")).incoming[0].id, player.id);
    assert.equal(
      (await core(player, "/friends", { userId: editor.id, action: "accept" }))
        .status,
      404,
    );
    assert.equal(
      (await good(editor, "/friends")).incoming[0].details,
      undefined,
    );
    const challenge = {
      capacity: 2,
      requestId: randomUUID(),
      inviteUserId: editor.id,
    };
    assert.equal((await core(player, "/lobbies", challenge)).status, 404);
    await good(editor, "/friends", { userId: player.id, action: "accept" });
    assert.equal(
      (await good(player, "/friends")).friends[0].details,
      undefined,
    );
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { profileVisibility: "PUBLIC" },
    });
    const info = (await good(player, "/friends")).friends[0].details;
    assert.deepEqual(Object.keys(info).sort(), ["avatar", "level", "status"]);
    assert.equal(info.status, "online");
    assert.equal(info.level, 1);
    await db.authenticationSession.updateMany({
      where: { userId: editor.id },
      data: { lastSeenAt: new Date(Date.now() - 180_000) },
    });
    assert.equal(
      (await good(player, "/friends")).friends[0].details.status,
      "offline",
    );
    await good(editor, "/friends");
    assert.equal(
      (await good(player, "/friends")).friends[0].details.status,
      "online",
    );
    assert.equal(
      (await good(player, "/players?q=" + editor.username))[0].details,
      undefined,
    );
    assert.equal(
      (await core(player, "/lobbies", { ...challenge, capacity: 4 })).status,
      400,
    );
    assert.equal((await good(player, "/friends")).friends[0].id, editor.id);
    await good(player, "/friends", { userId: admin.id, action: "block" });
    assert.deepEqual(await good(admin, "/players?q=" + player.username), []);
    assert.deepEqual(await good(admin, "/players?q=%40" + player.username), []);

    assert.equal(
      (await core(player, "/lobbies", { capacity: 3, requestId: randomUUID() }))
        .status,
      400,
    );
    const input = challenge;
    const [lobby, repeated] = await Promise.all([
      good(player, "/lobbies", input),
      good(player, "/lobbies", input),
    ]);
    assert.deepEqual(lobby, repeated);
    assert.equal((await core(null, "/invitation-count")).status, 401);
    assert.deepEqual(await good(editor, "/invitation-count"), { count: 1 });
    assert.deepEqual(await good(admin, "/invitation-count"), { count: 0 });
    assert.deepEqual(
      (await good(editor, "/friends")).invitations.map((i) => i.matchId),
      [lobby.matchId],
    );
    assert.equal(
      (await core(player, "/lobbies", { ...challenge, inviteUserId: admin.id }))
        .status,
      409,
    );
    assert.match(lobby.code, /^[A-F0-9]{10}$/);
    assert.equal(
      (await core(admin, "/lobbies/join", { code: lobby.code })).status,
      404,
    );
    assert.equal((await core(editor, "/lobbies/" + lobby.matchId)).status, 404);
    assert.equal((await game(admin, "/" + lobby.matchId)).status, 404);
    const choices = "/lobbies/" + lobby.matchId + "/friends?kind=match";
    assert.equal((await core(editor, choices)).status, 404);
    assert.deepEqual(
      (await good(player, choices)).map((f) => [f.id, f.invited]),
      [[editor.id, true]],
    );
    await good(player, "/lobbies/" + lobby.matchId + "/invite", {
      userId: editor.id,
    });
    assert.equal(
      (await good(editor, "/friends")).invitations[0].matchId,
      lobby.matchId,
    );
    await good(editor, "/lobbies/" + lobby.matchId + "/join", {});
    assert.deepEqual(await good(editor, "/invitation-count"), { count: 0 });
    assert.equal(
      (await good(player, "/friends")).friends[0].details.status,
      "busy",
    );
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { profileVisibility: "PRIVATE" },
    });
    for (const who of [player, editor]) {
      assert.equal(
        (
          await game(who, "/" + lobby.matchId + "/ready", {
            requestId: randomUUID(),
          })
        ).status,
        201,
      );
    }
    assert.equal((await game(player, "/" + lobby.matchId)).data.phase, "READY");
    await good(player, "/friends", { userId: admin.id, action: "unblock" });
    assert.equal(
      (
        await game(player, "/" + lobby.matchId + "/start", {
          requestId: randomUUID(),
        })
      ).status,
      201,
    );
    await finish(lobby.matchId, actors.slice(0, 2));
    assert.equal(await db.coreRating.count(), 0);
    const rematch = await good(
      editor,
      "/matches/" + lobby.matchId + "/rematch",
      {},
    );
    assert.notEqual(rematch.matchId, lobby.matchId);
    assert.equal(
      (await good(player, "/friends")).invitations[0].matchId,
      rematch.matchId,
    );
    assert.deepEqual(
      await good(player, "/matches/" + lobby.matchId + "/rematch", {}),
      rematch,
    );
    assert.equal(
      (
        await game(editor, "/" + rematch.matchId + "/cancel", {
          requestId: randomUUID(),
        })
      ).status,
      201,
    );

    await db.userSettings.update({
      where: { userId: editor.id },
      data: { language: "en" },
    });
    const queue = { mode: "RANKED", capacity: 2 };
    const rejected = await core(player, "/queue", queue);
    assert.equal(rejected.status, 403);
    assert.equal(rejected.code, "RANKED_PUBLIC_REQUIRED");
    assert.equal(await db.coreQueue.count({ where: { userId: player.id } }), 0);
    const visibility = (userId, profileVisibility) =>
      db.userSettings.update({
        where: { userId },
        data: { profileVisibility },
      });
    await visibility(editor.id, "PUBLIC");
    await visibility(player.id, "PUBLIC");
    assert.equal((await good(player, "/queue", queue)).language, "de");
    // Simulate a stale pre-upgrade queue row. Never select a hidden opponent.
    await visibility(player.id, "PRIVATE");
    assert.equal((await good(player, "/queue")).status, "idle");
    assert.equal(
      (await good(editor, "/queue", { ...queue, language: "de" })).status,
      "waiting",
    );
    await good(editor, "/queue/cancel", {});
    await visibility(player.id, "PUBLIC");
    await good(player, "/queue", queue);
    assert.equal((await good(editor, "/queue", queue)).language, "en");
    assert.equal((await good(editor, "/queue/cancel", {})).status, "idle");
    assert.equal(
      (await core(editor, "/queue", { ...queue, language: "fr" })).code,
      "GAME_POOL_INSUFFICIENT",
    );
    const germanQueue = { ...queue, language: "de" };
    await db.coreRating.create({ data: { userId: editor.id, value: 1400 } });
    assert.equal((await good(editor, "/queue", germanQueue)).status, "waiting");
    assert.equal((await good(editor, "/queue/cancel", {})).status, "idle");
    await db.coreRating.update({
      where: { userId: editor.id },
      data: { value: 1000 },
    });
    const duel = await good(editor, "/queue", germanQueue);
    assert.equal(duel.status, "matched");
    assert.deepEqual(await good(player, "/queue"), duel);
    const row = await db.match.findUniqueOrThrow({
      where: { id: duel.matchId },
    });
    assert.equal(row.ranked, true);
    assert.equal(row.gameConfig.language, "de");
    assert.equal(
      (
        await db.userSettings.findUniqueOrThrow({
          where: { userId: editor.id },
        })
      ).language,
      "en",
    );
    assert.equal(row.gameConfig.answerMs, 15_000);
    await finish(duel.matchId, actors.slice(0, 2), true);
    assert.equal(
      (await game(player, "/" + duel.matchId + "/result")).data.ratingDelta,
      16,
    );
    assert.equal(
      (await game(editor, "/" + duel.matchId + "/result")).data.ratingDelta,
      -16,
    );
    await engine.advanceDue();
    assert.equal(
      (await db.coreRating.findUniqueOrThrow({ where: { userId: player.id } }))
        .matches,
      1,
    );
    const buy = (item) => good(player, "/shop", { action: "buy", item });
    assert.equal((await good(player, "/shop")).balance, 220);
    assert.equal(
      (await game(player, "/" + duel.matchId + "/result")).data.coins,
      110,
    );
    assert.equal(
      (await game(editor, "/" + duel.matchId + "/result")).data.coins,
      40,
    );
    for (const expectedPrice of [19, 21]) {
      const stale = await core(player, "/shop", {
        action: "buy",
        item: "paint.ember",
        expectedPrice,
      });
      assert.equal(stale.status, 409);
      assert.equal((await good(player, "/shop")).balance, 220);
    }
    await Promise.all([
      good(player, "/shop", {
        action: "buy",
        item: "paint.ember",
        expectedPrice: 20,
      }),
      buy("paint.ember"),
    ]);
    assert.deepEqual(await good(player, "/shop"), {
      prices,
      balance: 200,
      owned: ["paint.ember"],
      outfit: { paint: "paint.ember" },
    });
    const concurrent = await Promise.all(
      ["paint.jade", "shell.marine"].map((item) =>
        core(player, "/shop", { action: "buy", item }),
      ),
    );
    assert.equal(concurrent.filter((r) => r.status === 409).length, 1);
    assert.equal((await good(player, "/shop")).balance, 80);
    assert.equal(
      (await good(player, "/shop", { action: "equip", item: "paint.classic" }))
        .outfit.paint,
      undefined,
    );
    assert.equal(
      (await good(player, "/shop", { action: "equip", item: "paint.ember" }))
        .balance,
      80,
    );
    assert.deepEqual((await good(editor, "/shop")).owned, []);
    const progress = await good(player, "/progress");
    assert.equal(progress.matches, 2);
    assert.equal(progress.wins, 2);
    for (const mode of ["ranked", "unranked"]) {
      assert.deepEqual(progress.byMode[mode], {
        matches: 1,
        wins: 1,
        losses: 0,
        accuracy: 100,
      });
    }
    assert.equal(progress.accuracy, 100);
    assert.deepEqual(progress.rank, { value: 1016, matches: 1, position: 1 });
    assert.equal(progress.categories[0].correct, 20);
    assert.deepEqual(progress.milestones, {
      correct: 20,
      bestCombo: 10,
      worlds: 1,
      pyramid: 0,
      xp: 200,
      level: 1,
      nextLevel: 250,
    });
    const board = await good(null, "/leaderboard");
    assert.deepEqual(
      board.map((row) => [row.id, row.winRate]),
      [
        [player.id, 1],
        [editor.id, 0],
      ],
    );
    assert.deepEqual((await good(null, "/leaderboard/season")).rows, board);
    await visibility(player.id, "PRIVATE");
    assert.equal((await good(player, "/progress")).rank, null);
    const onlyEditor = await good(null, "/leaderboard");
    assert.equal(onlyEditor.length, 1);
    assert.equal(onlyEditor[0].id, editor.id);
    assert.equal(onlyEditor[0].position, 1);
    assert.deepEqual(
      (await good(null, "/leaderboard/season")).rows,
      onlyEditor,
    );
    await visibility(editor.id, "PRIVATE");
    assert.deepEqual(await good(null, "/leaderboard"), []);
    assert.deepEqual((await good(null, "/leaderboard/season")).rows, []);
    await visibility(player.id, "PUBLIC");
    assert.equal((await good(null, "/leaderboard"))[0].value, 1016);
    const season = await good(null, "/leaderboard/season");
    assert.equal(season.rows.length, 1);
    assert.equal(season.rows[0].id, player.id);
    assert.equal(season.rows[0].username, player.username);
    assert.deepEqual(await good(null, "/leaderboard"), season.rows);
    assert.equal(season.rows[0].value, 1016);
    assert.equal(season.rows[0].matches, 1);
    assert.deepEqual((await seasonBoard(db, new Date(season.end))).rows, []);
    assert.deepEqual(
      (await seasonBoard(db, new Date(Date.parse(season.start) - 1))).rows,
      [],
    );
    assert.deepEqual(
      (await seasonBoard(db, new Date(season.start))).rows,
      season.rows,
    );
    const winter = await seasonBoard(db, new Date("2026-12-31T23:59:59Z"));
    assert.equal(winter.end, "2027-01-01T00:00:00.000Z");
    assert.equal((await good(null, "/leaderboard"))[0].value, 1016);
    const exported = await editorialRequest(
      server,
      "/api/v1/profiles/me/export",
      { cookie: player.cookie },
    );
    assert.equal(exported.status, 200);
    assert.equal(exported.data.shop.entries.length, 4);
    assert.deepEqual(exported.data.multiplayer.rating, {
      value: 1016,
      matches: 1,
    });
    assert.equal(
      exported.data.matches.find(({ match }) => match.id === duel.matchId).match
        .gameConfig.mode,
      "RANKED",
    );
    // A previous quarter's draw contributes only to the all-time denominator.
    const previous = new Date(Date.parse(season.start) - 1);
    const draw = await db.match.create({
      data: {
        mode: "RANKED",
        ranked: true,
        status: "COMPLETED",
        gamePhase: "COMPLETED",
        ruleVersion: "test",
        creatorId: player.id,
        gameConfig: { mode: "RANKED" },
        createdAt: previous,
        endedAt: previous,
        participants: {
          create: [player, editor].map(({ id }) => ({
            playerId: id,
            outcome: "DRAW",
          })),
        },
      },
      include: { participants: true },
    });
    await db.matchResult.createMany({
      data: draw.participants.map(({ id }) => ({
        matchId: draw.id,
        participantId: id,
        outcome: "DRAW",
        placement: 1,
      })),
    });
    await db.coreRating.updateMany({
      where: { userId: { in: [player.id, editor.id] } },
      data: { matches: { increment: 1 } },
    });
    assert.deepEqual(
      (await good(null, "/leaderboard")).map((row) => [
        row.id,
        row.matches,
        row.winRate,
      ]),
      [[player.id, 2, 0.5]],
    );
    assert.deepEqual(
      (await good(null, "/leaderboard/season")).rows,
      season.rows,
    );
    assert.equal((await seasonBoard(db, previous)).rows[0].winRate, 0);

    const unrankedReturn = await good(
      player,
      "/matches/" + duel.matchId + "/rematch",
      {},
    );
    const returnMatch = await db.match.findUniqueOrThrow({
      where: { id: unrankedReturn.matchId },
    });
    assert.equal(returnMatch.mode, "UNRANKED");
    assert.equal(returnMatch.ranked, false);
    assert.equal(
      (
        await game(player, "/" + returnMatch.id + "/cancel", {
          requestId: randomUUID(),
        })
      ).status,
      201,
    );
    assert.deepEqual(ratingTier(1016), { name: "Silber", division: "III" });
    assert.deepEqual(ratingTier(2200), { name: "Mindmaster", division: "" });
    assert.equal((await good(player, "/queue")).status, "idle");
    assert.equal(
      (await good(player, "/queue", { mode: "UNRANKED", capacity: 2 })).status,
      "waiting",
    );
    const otherNode = await env.node({ CORE_MULTIPLAYER_ENABLED: "true" });
    const [cancel, entry] = await Promise.all([
      editorialRequest(otherNode, CORE_PATH + "/queue/cancel", {
        cookie: player.cookie,
        body: {},
      }),
      good(editor, "/queue", { mode: "UNRANKED", capacity: 2, language: "de" }),
    ]);
    assert.ok([200, 201].includes(cancel.status));
    if (cancel.data.status === "idle") {
      assert.equal(entry.status, "waiting");
      assert.equal((await good(player, "/queue")).status, "idle");
      assert.equal(
        (await good(player, "/queue", { mode: "UNRANKED", capacity: 2 }))
          .status,
        "matched",
      );
    } else {
      assert.equal(cancel.data.status, "matched");
      assert.deepEqual(cancel.data, entry);
    }
    const current = await good(editor, "/queue");
    assert.equal(current.status, "matched");
    assert.deepEqual(await good(player, "/queue/cancel", {}), current);
    assert.equal(
      await db.match.count({
        where: { mode: "UNRANKED", gameDueAt: { not: null } },
      }),
      1,
    );
    assert.equal(
      await db.matchParticipant.count({ where: { matchId: current.matchId } }),
      2,
    );
    assert.ok(
      exported.data.multiplayer.relationships.some(
        (row) =>
          row.accepted &&
          [row.requesterId, row.recipientId].includes(editor.id),
      ),
    );
    const historical = () =>
      db.matchResult.findMany({
        where: { matchId: duel.matchId },
        orderBy: { participantId: "asc" },
      });
    const retained = await historical();
    assert.equal(retained.length, 2);
    const removed = await editorialRequest(
      otherNode,
      "/api/v1/profiles/me/delete-account",
      {
        cookie: player.cookie,
        body: { password: player.password, confirmation: "KONTO LÖSCHEN" },
      },
    );
    assert.ok([200, 201].includes(removed.status));
    assert.equal(
      await db.coreRating.count({ where: { userId: player.id } }),
      0,
    );
    assert.equal(await db.coreQueue.count({ where: { userId: player.id } }), 0);
    assert.deepEqual((await good(editor, "/friends")).friends, []);
    assert.deepEqual(await historical(), retained);
    assert.equal(await db.coinEntry.count({ where: { userId: player.id } }), 0);
    assert.equal(await db.equipment.count({ where: { userId: player.id } }), 0);
    const archived = await db.matchParticipant.findFirstOrThrow({
      where: { matchId: duel.matchId, playerId: player.id },
      select: { player: { select: { displayName: true } } },
    });
    assert.equal(archived.player.displayName, "Ehemaliger Spieler");
    assert.equal((await core(player, "/shop")).status, 401);
    const remaining = await game(editor, "/" + duel.matchId + "/result");
    assert.equal(remaining.status, 200);
    assert.equal(remaining.data.ratingDelta, -16);
    for (const value of [player.username, player.email]) {
      assert.ok(!JSON.stringify(remaining.data).includes(value));
    }
  },
);

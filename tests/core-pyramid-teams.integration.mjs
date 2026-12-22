import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  AUTH_SOCKET_NAMESPACE,
  REALTIME_PATH,
} from "../packages/shared/dist/index.js";
import {
  CORE_PATH,
  GAME_PATH,
  MATCH_STREAM,
} from "../packages/shared/dist/game.js";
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
import { io, notification, proxy } from "./realtime-fixture.mjs";

test(
  "the pyramid protects votes, keeps rewards, and ranked and unranked form equal teams",
  { timeout: 120_000 },
  async (t) => {
    const env = await authEnvironment(t, undefined, {
      CORE_MULTIPLAYER_ENABLED: "true",
    });
    const { db } = env.database;
    const { player, editor, admin, category } = await editorialFixture(env);
    const child = await subcategory(db, category.id);
    const core = new CoreOnline(env.database);
    let time;
    const engine = new GameEngine(
      env.database,
      async () => time ?? new Date(),
      undefined,
      undefined,
      ["PYRAMID", "RANKED", "UNRANKED"],
    );
    const api = (who, path, body) =>
      editorialRequest(env.server, path, { cookie: who.cookie, body });
    const createPyramid = () =>
      api(player, CORE_PATH + "/lobbies", {
        mode: "PYRAMID",
        capacity: 10,
        requestId: randomUUID(),
      });
    const change = (actor, id, command) =>
      engine.change(actor, id, command, randomUUID());
    const actors = [
      await actorFor(db, player.id),
      await actorFor(db, editor.id),
    ];
    for (let index = 0; index < 9; index++) {
      const name = `pyramid_fixture_${index}`;
      const { id } = await db.user.create({
        data: {
          email: name + "@example.test",
          username: name,
          emailVerified: true,
          profile: { create: { displayName: name } },
          settings: { create: { language: "de" } },
        },
      });
      actors.push(await actorFor(db, id));
    }

    for (let index = 0; index < 10; index++)
      await publishFixture(db, editor, admin, child.id);
    assert.equal((await createPyramid()).code, "GAME_POOL_INSUFFICIENT");
    // Force a world change at the third pyramid question, regardless of seed.
    const otherWorld = await subcategory(db, null, "second-world");
    const otherTopic = await subcategory(db, otherWorld.id, "second-topic");
    const difficulties = ["EASY", "MEDIUM", "HARD", "EXPERT"];
    for (const difficulty of difficulties.slice(1)) {
      const topic = difficulty === "MEDIUM" ? otherTopic : child;
      for (let index = 0; index < 2; index++)
        await publishFixture(db, editor, admin, topic.id, { difficulty });
    }

    async function tick(id) {
      const match = await db.match.findUniqueOrThrow({ where: { id } });
      assert.ok(match.gameDueAt);
      time = match.gameDueAt;
      await engine.advanceDue();
    }
    async function checkDraw(id, question) {
      const [first, second] = await Promise.all(
        actors.slice(0, 2).map((actor) => engine.get(actor, id)),
      );
      assert.equal(first.round.phase, "PREPARING");
      assert.equal(first.round.id, question.roundId);
      assert.equal(first.round.category.id, question.snapshot.categoryId);
      assert.equal(
        first.round.category.rootSlug,
        question.difficulty === "MEDIUM" ? otherWorld.slug : category.slug,
      );
      assert.equal(first.round.question, null);
      assert.equal(first.round.resolution, null);
      assert.equal(first.round.deadlineAt, null);
      assert.deepEqual(first.round, second.round);
      await assert.rejects(vote(actors[0], id, question, true), {
        code: "GAME_WINDOW_CLOSED",
      });
    }
    async function openPyramid(count) {
      time = undefined;
      const response = await createPyramid();
      assert.equal(response.status, 201);
      const { matchId: id, code } = response.data;
      await change(actors[0], id, "ready");
      await assert.rejects(change(actors[0], id, "start"), {
        code: "GAME_STATE_CONFLICT",
      });
      assert.equal(
        (await api(editor, CORE_PATH + "/lobbies/join", { code })).status,
        201,
      );
      for (const actor of actors.slice(2, count))
        await core.joinCode(actor, code);
      if (count === 10)
        await assert.rejects(core.joinCode(actors[10], code), {
          code: "GAME_LIMIT_REACHED",
        });
      for (const actor of actors.slice(1, count))
        await change(actor, id, "ready");
      assert.equal(
        (await engine.get(actors[0], id)).presentation.canStart,
        true,
      );
      assert.equal(
        (await engine.get(actors[1], id)).presentation.canStart,
        false,
      );
      await change(actors[0], id, "start");
      return id;
    }
    const vote = (actor, id, question, correct) =>
      engine.answer(actor, id, question.roundId, {
        requestId: randomUUID(),
        optionId: question.snapshot.options.find(
          ({ isCorrect }) => isCorrect === correct,
        ).id,
      });

    const partial = await openPyramid(10);
    const questions = await getPinned(db, partial);
    assert.deepEqual(
      questions.map(({ difficulty }) => difficulty),
      difficulties.flatMap((level) => [level, level]),
    );
    assert.ok(questions.every(({ timeLimitMs }) => timeLimitMs === 20_000));
    assert.equal(
      new Set(questions.map(({ questionId }) => questionId)).size,
      8,
    );
    for (const [index, question] of questions.slice(0, 3).entries()) {
      await checkDraw(partial, question);
      await tick(partial);
      const before = await engine.get(actors[0], partial);
      assert.equal(before.round.resolution, null);
      assert.equal(before.presentation.pyramid.roundCleared, null);
      assert.ok(
        before.round.question.options.every(
          (option) => !Object.hasOwn(option, "isCorrect"),
        ),
      );
      await vote(actors[0], partial, question, true);
      await vote(actors[1], partial, question, false);
      if (index < 2) await vote(actors[2], partial, question, true);
      time = new Date(before.round.deadlineAt);
      await assert.rejects(vote(actors[3], partial, question, true), {
        code: "GAME_WINDOW_CLOSED",
      });
      await tick(partial);
      const after = await engine.get(actors[1], partial);
      assert.equal(after.presentation.pyramid.roundCleared, index < 2);
      assert.equal(
        after.round.resolution.correctOptionId,
        question.snapshot.options.find(({ isCorrect }) => isCorrect).id,
      );
      await tick(partial);
    }
    await tick(partial);
    const partialResult = await engine.result(actors[0], partial);
    assert.deepEqual(partialResult.pyramid, {
      cleared: 2,
      points: 100,
      roundCleared: false,
    });
    assert.ok(
      partialResult.scoring.standings.every(
        ({ outcome }) => outcome === "LOST",
      ),
    );
    assert.equal(
      await db.matchRound.count({
        where: { matchId: partial, gamePhase: "CANCELLED" },
      }),
      5,
    );
    const profile = await api(player, CORE_PATH + "/progress");
    assert.equal(
      profile.data.history.find(({ matchId }) => matchId === partial).total,
      100,
    );
    assert.equal(profile.data.accuracy, 100);
    const exported = await api(player, "/api/v1/profiles/me/export");
    assert.equal(exported.status, 200);
    assert.equal(
      exported.data.matches.find(({ match }) => match.id === partial).match
        .gameConfig.mode,
      "PYRAMID",
    );

    const summit = await openPyramid(2);
    for (const question of await getPinned(db, summit)) {
      await tick(summit);
      for (const actor of actors.slice(0, 2))
        await vote(actor, summit, question, true);
      await tick(summit);
    }
    await tick(summit);
    const summitResult = await engine.result(actors[1], summit);
    assert.deepEqual(summitResult.pyramid, {
      cleared: 8,
      points: 1000,
      roundCleared: true,
    });
    assert.ok(
      summitResult.scoring.standings.every(({ outcome }) => outcome === "WON"),
    );
    assert.equal(await db.coreRating.count(), 0);

    for (const mode of ["UNRANKED", "RANKED"]) {
      if (mode === "RANKED") {
        await db.userSettings.updateMany({
          where: { userId: { in: actors.map((actor) => actor.user.id) } },
          data: { profileVisibility: "PUBLIC" },
        });
      }
      for (const capacity of [2, 4, 6, 8]) {
        const group = actors.slice(0, capacity);
        const different = capacity === 2 ? 4 : 2;
        assert.equal(
          (await core.enqueue(actors[10], mode, different)).status,
          "waiting",
        );
        for (const actor of group.slice(0, -1))
          assert.equal(
            (await core.enqueue(actor, mode, capacity)).status,
            "waiting",
          );
        const queued = await core.enqueue(group.at(-1), mode, capacity);
        assert.equal(queued.status, "matched");
        assert.equal((await core.queue(actors[10])).status, "waiting");
        await core.cancelQueue(actors[10]);
        const { matchId: id } = queued;
        const members = await db.matchParticipant.findMany({
          where: { matchId: id },
        });
        const winners = new Set(
          members
            .filter(({ team }) => team === "A")
            .map(({ playerId }) => playerId),
        );
        assert.equal(winners.size, capacity / 2);
        assert.equal(
          members.filter(({ team }) => team === "B").length,
          capacity / 2,
        );
        for (const question of await getPinned(db, id)) {
          if (capacity === 2) await checkDraw(id, question);
          await tick(id);
          for (const actor of group)
            await vote(actor, id, question, winners.has(actor.user.id));
          await tick(id);
        }
        await tick(id);
        const result = await engine.result(group[0], id);
        const winningParticipants = result.scoring.standings.filter(
          ({ outcome }) => outcome === "WON",
        );
        assert.equal(winningParticipants.length, capacity / 2);
        assert.ok(
          winningParticipants.every(({ participantId }) =>
            members.some(
              ({ id, team }) => id === participantId && team === "A",
            ),
          ),
        );
        if (mode === "UNRANKED") assert.equal(await db.coreRating.count(), 0);
        else {
          assert.equal(
            Math.sign(result.ratingDelta),
            winners.has(group[0].user.id) ? 1 : -1,
          );
          const ratings = await db.coreRating.findMany({
            orderBy: { userId: "asc" },
          });
          assert.equal(ratings.length, capacity);
          assert.equal(
            ratings.reduce((sum, { value }) => sum + value, 0),
            1000 * capacity,
          );
          await engine.advanceDue();
          assert.deepEqual(
            await db.coreRating.findMany({ orderBy: { userId: "asc" } }),
            ratings,
          );
        }
        time = undefined;
      }
    }

    // The invitation still exists, but the room deadline has elapsed. Both
    // entry points must reject the join before the scheduler cleans it up.
    for (const [from, to, action] of [
      [player, editor, "request"],
      [editor, player, "accept"],
    ]) {
      const response = await api(from, CORE_PATH + "/friends", {
        userId: to.id,
        action,
      });
      assert.ok([200, 201].includes(response.status));
    }
    const invitation = await api(player, CORE_PATH + "/lobbies", {
      capacity: 2,
      inviteUserId: editor.id,
      requestId: randomUUID(),
    });
    assert.equal(invitation.status, 201);
    const expired = invitation.data.matchId;
    assert.equal(
      await db.coreInvite.count({
        where: { matchId: expired, userId: editor.id },
      }),
      1,
    );
    await db.match.update({
      where: { id: expired },
      data: { gameDueAt: new Date(Date.now() - 1000) },
    });
    await assert.rejects(core.joinInvite(actors[1], expired), {
      code: "GAME_NOT_FOUND",
    });
    await assert.rejects(core.joinCode(actors[1], invitation.data.code), {
      code: "GAME_NOT_FOUND",
    });
    assert.equal(
      await db.matchParticipant.count({ where: { matchId: expired } }),
      1,
    );
    await engine.advanceDue();
    assert.ok(
      !(await api(editor, CORE_PATH + "/friends")).data.invitations.some(
        (i) => i.matchId === expired,
      ),
    );

    const privateTeam = await api(player, CORE_PATH + "/lobbies", {
      capacity: 8,
      requestId: randomUUID(),
    });
    assert.equal(privateTeam.status, 201);
    const { matchId: id, code } = privateTeam.data;
    await assert.rejects(core.joinCode(actors[1], "invalid"), {
      code: "GAME_NOT_FOUND",
    });
    const joined = actors.slice(0, 7);
    for (const actor of joined.slice(1)) await core.joinCode(actor, code);
    const last = actors.slice(7, 9);
    const race = await Promise.allSettled(
      last.map((actor) => core.joinCode(actor, code)),
    );
    const winner = race.findIndex((result) => result.status === "fulfilled");
    assert.notEqual(winner, -1);
    assert.equal(race[1 - winner].reason.code, "GAME_LIMIT_REACHED");
    joined.push(last[winner]);
    const repeated = await Promise.all([
      core.joinCode(last[winner], code),
      core.joinInvite(last[winner], id),
    ]);
    assert.deepEqual(repeated, [{ matchId: id }, { matchId: id }]);
    assert.equal(
      await db.matchParticipant.count({ where: { matchId: id } }),
      8,
    );
    await assert.rejects(core.joinInvite(last[1 - winner], id), {
      code: "GAME_NOT_FOUND",
    });
    // Cut only the authenticated host's local socket, with the rest of the
    // room intact. The server continues to own the host seat and game state.
    const route = await proxy(t, env.server.port);
    const subscribe = async (after, catchUp = false) => {
      const socket = io(
        "http://127.0.0.1:" + route.port + AUTH_SOCKET_NAMESPACE,
        {
          path: REALTIME_PATH,
          transports: ["websocket"],
          forceNew: true,
          reconnection: false,
          extraHeaders: { Origin: env.origin, Cookie: player.cookie },
        },
      );
      t.after(() => socket.disconnect());
      const pending = catchUp
        ? notification(socket, MATCH_STREAM.events)
        : null;
      const ack = await socket
        .timeout(5000)
        .emitWithAck(MATCH_STREAM.subscribe, { matchId: id, after });
      assert.equal(ack.ok, true);
      if (pending) {
        const missed = await pending.value;
        assert.ok(missed.length > 0);
        assert.deepEqual(missed, await engine.events(actors[0], id, after));
      }
      return socket;
    };
    const connected = await engine.get(actors[0], id);
    const firstSocket = await subscribe(connected.version);
    const lost = notification(firstSocket, "disconnect");
    route.pause();
    await lost.value;
    for (const actor of joined.slice(1)) await change(actor, id, "ready");
    const waiting = await engine.get(joined[1], id);
    assert.equal(waiting.presentation.lobby.host, false);
    assert.equal(waiting.presentation.canStart, false);
    assert.equal(
      waiting.presentation.participants.find((row) => row.host).id,
      connected.presentation.ownParticipantId,
    );
    await assert.rejects(change(joined[1], id, "cancel"), {
      code: "FORBIDDEN",
    });
    route.resume();
    const restoredSocket = await subscribe(connected.version, true);
    const back = await api(player, GAME_PATH + "/" + id);
    assert.equal(back.status, 200);
    assert.equal(back.data.version, waiting.version);
    assert.equal(back.data.presentation.lobby.host, true);
    assert.equal(
      back.data.presentation.ownParticipantId,
      connected.presentation.ownParticipantId,
    );
    await change(actors[0], id, "ready");
    await assert.rejects(change(joined[1], id, "start"), { code: "FORBIDDEN" });
    assert.equal((await engine.get(actors[0], id)).presentation.canStart, true);
    await change(actors[0], id, "start");
    const assigned = await db.matchParticipant.findMany({
      where: { matchId: id },
    });
    for (const actor of joined) {
      const { presentation } = await engine.get(actor, id);
      assert.equal(presentation.teamSize, 4);
      assert.equal(
        presentation.ownParticipantId,
        assigned.find((row) => row.playerId === actor.user.id).id,
      );
      assert.equal(presentation.participants.length, 8);
      for (const member of presentation.participants) {
        assert.equal(
          member.team,
          assigned.find((row) => row.id === member.id).team,
        );
      }
    }
    await tick(id);
    const [first] = await getPinned(db, id);
    await vote(actors[0], id, first, true);
    const accepted = await engine.get(actors[0], id);
    assert.equal(accepted.round.submitted, true);
    assert.ok(accepted.round.myOptionId);
    const interrupted = notification(restoredSocket, "disconnect");
    route.pause();
    await interrupted.value;
    await vote(joined[1], id, first, false);
    route.resume();
    await subscribe(accepted.version);
    const resumed = await api(player, GAME_PATH + "/" + id);
    assert.equal(resumed.status, 200);
    assert.equal(resumed.data.round.deadlineAt, accepted.round.deadlineAt);
    assert.equal(resumed.data.round.myOptionId, accepted.round.myOptionId);
    assert.equal(
      resumed.data.presentation.ownParticipantId,
      accepted.presentation.ownParticipantId,
    );
    assert.equal(resumed.data.round.resolution, null);
    assert.equal((await engine.get(joined[2], id)).round.myOptionId, null);
    assert.equal(
      await db.matchParticipant.count({ where: { matchId: id } }),
      8,
    );
    assert.equal(
      await db.playerAnswer.count({
        where: { participantId: accepted.presentation.ownParticipantId },
      }),
      1,
    );
  },
);

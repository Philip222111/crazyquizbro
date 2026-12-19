import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { CORE_PATH } from "../packages/shared/dist/game.js";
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
    const difficulties = ["EASY", "MEDIUM", "HARD", "EXPERT"];
    for (const difficulty of difficulties.slice(1))
      for (let index = 0; index < 2; index++)
        await publishFixture(db, editor, admin, child.id, { difficulty });

    async function tick(id) {
      const match = await db.match.findUniqueOrThrow({ where: { id } });
      assert.ok(match.gameDueAt);
      time = match.gameDueAt;
      await engine.advanceDue();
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
    for (const actor of joined) await change(actor, id, "ready");
    await assert.rejects(change(joined[1], id, "cancel"), {
      code: "FORBIDDEN",
    });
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
  },
);

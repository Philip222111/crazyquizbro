import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { QuizshowService } from "../apps/server/dist/game/quizshow.service.js";
import {
  advanceShow,
  emptyPlayer,
  openShowRound,
} from "../apps/server/dist/game/quizshow-state.js";
import { showFrameSchema } from "../packages/shared/dist/quizshow.js";
import { scratchDatabase } from "./database-fixture.mjs";
import { actorFor } from "./game-engine-fixture.mjs";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");

test(
  "MC-082 room polls share work but retain personal views and session checks",
  { timeout: 120000 },
  async (t) => {
    const database = scratchDatabase();
    t.after(() => database.cleanup());
    database.migrate();
    const db = new PrismaClient({
      datasourceUrl: database.databaseUrl,
      log: [{ level: "query", emit: "event" }],
    });
    t.after(() => db.$disconnect());
    let queries = 0;
    db.$on("query", () => queries++);
    const service = new QuizshowService({ db });
    const actors = [];
    for (let i = 0; i < 10; i++) {
      const username = "show_test_" + i;
      const user = await db.user.create({
        data: {
          username,
          email: username + "@example.test",
          emailVerified: true,
          settings: { create: { language: "de" } },
          profile: { create: { displayName: username } },
        },
      });
      actors.push(await actorFor(db, user.id));
    }
    const { roomId } = await service.create(
      actors[0],
      randomUUID(),
      "de",
      true,
    );
    for (const actor of actors.slice(1))
      await service.join(actor, { id: roomId });
    const room = await db.quizshowRoom.findUniqueOrThrow({
      where: { id: roomId },
      include: { seats: true },
    });
    const { state } = room;
    const seats = actors.map((actor) =>
      room.seats.find((s) => s.userId === actor.user.id),
    );
    const fixture = (text) => ({
      id: randomUUID(),
      type: "MULTIPLE_CHOICE",
      text,
      categoryId: randomUUID(),
      difficulty: "EASY",
      explanation: "Test",
      options: Array.from({ length: 4 }, (_, i) => ({
        id: randomUUID(),
        text: String(i),
        isCorrect: i === 0,
      })),
    });
    const primary = fixture("Test"),
      spare = fixture("Test 2");
    state.questions = [{ primary, spare }];
    state.players = Object.fromEntries(
      seats.map((seat) => [seat.id, emptyPlayer()]),
    );
    const phase = openShowRound(state, Date.now());
    advanceShow(state, phase, state.preparation.opensAt);
    Object.assign(state.turns[seats[0].id], {
      option: spare.options[0].id,
      swapped: true,
      extra: 30000,
      hidden: [spare.options[2].id, spare.options[3].id],
      audience: [56, 44, 0, 0],
    });
    await db.quizshowRoom.update({
      where: { id: roomId },
      data: { phase, state },
    });
    const measure = async (fn) => {
      const before = queries;
      const start = performance.now();
      const result = await fn();
      return {
        result,
        queries: queries - before,
        ms: Math.round((performance.now() - start) * 10) / 10,
      };
    };
    for (const size of [1, 5, 10]) {
      const clients = actors.slice(0, size);
      const single = () =>
        Promise.all(
          clients.map((actor) => service.snapshot(actor, roomId, true)),
        );
      const batch = () => service.streamFrames(clients, roomId);
      await single();
      await batch();
      const singles = [],
        batches = [];
      for (let trial = 0; trial < 7; trial++) {
        singles.push(await measure(single));
        batches.push(await measure(batch));
      }
      const median = (results) => results.sort((a, b) => a.ms - b.ms)[3];
      const before = median(singles);
      const after = median(batches);
      t.diagnostic(
        JSON.stringify({
          connections: size,
          before: [before.queries, before.ms],
          after: [after.queries, after.ms],
        }),
      );
      if (size > 1) assert.ok(after.queries < before.queries);
      for (const [index, actor] of clients.entries()) {
        const actual = showFrameSchema.parse(after.result.get(actor));
        assert.deepEqual(
          { ...actual, serverTime: 0 },
          { ...before.result[index], serverTime: 0 },
        );
        assert.equal(actual.own, seats[index].id);
        assert.equal(actual.reveal, null);
        assert.equal(actual.question.text, index ? "Test" : "Test 2");
        assert.equal(actual.submitted, index ? null : spare.options[0].id);
        assert.equal(actual.timer.total, index ? 20000 : 50000);
        assert.deepEqual(actual.audience, index ? null : [56, 44, 0, 0]);
        assert.equal(actual.hidden.length, index ? 0 : 2);
      }
    }
    const replacement = await actorFor(db, actors[0].user.id);
    await db.authenticationSession.delete({
      where: { id: actors[0].sessionId },
    });
    await db.quizshowSeat.update({
      where: { id: seats[1].id },
      data: { removed: true },
    });
    await db.quizshowSeat.update({
      where: { id: seats[2].id },
      data: { seenAt: new Date(0) },
    });
    const expired = await actorFor(db, actors[3].user.id);
    await db.authenticationSession.update({
      where: { id: expired.sessionId },
      data: { expiresAt: new Date(0) },
    });
    await db.user.update({
      where: { id: actors[4].user.id },
      data: { emailVerified: false },
    });
    const mismatched = { sessionId: actors[3].sessionId, user: actors[2].user };
    const wrongGuest = {
      sessionId: actors[3].sessionId,
      user: { ...actors[3].user, guest: true },
    };
    const views = await service.streamFrames(
      [...actors, replacement, expired, mismatched, wrongGuest],
      roomId,
    );
    assert.equal(views.size, 8);
    assert.equal(views.has(expired), false);
    assert.equal(views.has(actors[4]), false);
    assert.equal(views.has(mismatched), false);
    assert.equal(views.has(wrongGuest), false);
    assert.equal(views.has(actors[0]), false);
    assert.equal(views.has(actors[1]), false);
    assert.equal(views.get(replacement).own, seats[0].id);
    assert.equal(
      views.get(actors[2]).players.find((p) => p.id === seats[2].id).connected,
      true,
    );
  },
);

test("MC-082 SSE removes disconnected clients during a poll and stops the final room timer", async (t) => {
  const { EventEmitter } = await import("node:events");
  const { QuizshowController } =
    await import("../apps/server/dist/game/quizshow.controller.js");
  const { AuthGuard } = await import("../apps/server/dist/auth/auth.guard.js");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const id = randomUUID();
  const batches = [];
  const frame = (actor, version) => ({
    version,
    own: actor.sessionId,
    players: [{ connected: true }],
  });
  const controller = new QuizshowController(
    { database: true, coreMultiplayer: true },
    {
      snapshot: async (actor) => frame(actor, 1),
      streamFrames: async (actors) => {
        batches.push(actors);
        return new Map(actors.map((actor) => [actor, frame(actor, 2)]));
      },
    },
  );
  async function connect() {
    const actor = { sessionId: randomUUID(), user: { id: randomUUID() } };
    const request = { headers: {} };
    const guard = new AuthGuard(
      { identify: async () => actor },
      { cookie: () => null },
    );
    await guard.canActivate({
      switchToHttp: () => ({ getRequest: () => request }),
    });
    const messages = [];
    const response = Object.assign(new EventEmitter(), {
      set() {},
      flushHeaders() {},
      write(payload) {
        messages.push(payload);
        return true;
      },
      end() {
        this.emit("close");
      },
    });
    await controller.live(request, { id }, response);
    return {
      actor,
      messages,
      close() {
        response.emit("close");
      },
    };
  }
  const a = await connect(),
    b = await connect();
  t.mock.timers.tick(750);
  a.close();
  await Promise.resolve();
  assert.deepEqual(batches, [[a.actor, b.actor]]);
  assert.equal(a.messages.length, 1);
  assert.equal(b.messages.length, 2);
  assert.equal(JSON.parse(b.messages[1].slice(6)).own, b.actor.sessionId);
  const c = await connect();
  t.mock.timers.tick(750);
  await Promise.resolve();
  assert.deepEqual(batches[1], [b.actor, c.actor]);
  assert.match(b.messages[2], /^event: heartbeat/);
  assert.equal(JSON.parse(c.messages[1].slice(6)).own, c.actor.sessionId);
  b.close();
  c.close();
  t.mock.timers.tick(10000);
  assert.equal(batches.length, 2);
});

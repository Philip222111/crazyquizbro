import assert from "node:assert/strict";
import { test } from "node:test";
import { API } from "../packages/shared/dist/index.js";
import { GAME_PATH, teamCapacities } from "../packages/shared/dist/game.js";
import { randomUUID } from "node:crypto";
import { authEnvironment, request } from "./auth-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import {
  fixtureUrl,
  namespace,
  startBackend,
  until,
} from "./realtime-fixture.mjs";

test("two backend processes share the application limit while keeping health accessible", async (t) => {
  const redis = fixtureUrl().toString();
  const prefix = namespace();
  const options = {
    RATE_LIMIT_SHARED: "true",
    RATE_LIMIT_MAX: "2",
    RATE_LIMIT_WINDOW_MS: "4000",
    WEBSOCKET_TEST_MODE: "false",
  };
  const first = await startBackend(t, redis, prefix, options);
  const second = await startBackend(t, redis, prefix, options);
  await until(async () => (await fetch(first.base + API.ready)).ok);
  await until(async () => (await fetch(second.base + API.ready)).ok);
  assert.equal((await fetch(first.base + API.version)).status, 200);
  assert.equal((await fetch(second.base + API.version)).status, 200);
  const limited = await fetch(first.base + API.version);
  assert.equal(limited.status, 429);
  assert.equal((await limited.json()).error.code, "RATE_LIMITED");
  await until(
    async () => (await fetch(second.base + API.version)).status === 200,
  );
});

test("application limits fail closed when Redis is unavailable without blocking liveness", async (t) => {
  const redis = fixtureUrl();
  redis.port = String(await freePort());
  const backend = await startBackend(t, redis.toString(), namespace(), {
    RATE_LIMIT_SHARED: "true",
    WEBSOCKET_TEST_MODE: "false",
  });
  const unavailable = await fetch(backend.base + API.version);
  assert.equal(unavailable.status, 503);
  assert.equal((await unavailable.json()).error.code, "SERVICE_UNAVAILABLE");
  assert.equal((await fetch(backend.base + API.live)).status, 200);
});

test("match reads have independent player, shared network and application limits", async (t) => {
  const options = {
    TRAINING_ENABLED: "true",
    WEBSOCKET_TEST_MODE: "false",
    RATE_LIMIT_SHARED: "true",
    RATE_LIMIT_MAX: "2",
    RATE_LIMIT_WINDOW_MS: "60000",
  };
  const env = await authEnvironment(t, undefined, {
    TRAINING_ENABLED: "true",
    RATE_LIMIT_SHARED: "false",
  });
  const a = await request(env.server, "guest", { body: {} });
  const b = await request(env.server, "guest", { body: {} });
  assert.ok(a.cookie && b.cookie && a.cookie !== b.cookie);
  const one = await env.node(options);
  const two = await env.node(options);
  const snapshot = (server, cookie) =>
    fetch(server.base + GAME_PATH + "/" + randomUUID(), {
      headers: { ...(cookie ? { Cookie: cookie } : {}), Origin: env.origin },
    });
  // Unknown matches still exercise the real session lookup and read limit.
  assert.equal((await snapshot(one, a.cookie)).status, 404);
  assert.equal((await snapshot(two, a.cookie)).status, 404);
  const blocked = await snapshot(one, a.cookie);
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get("retry-after")) > 0);
  assert.equal((await snapshot(two, b.cookie)).status, 404);
  for (let i = 4; i < 2 * Math.max(...teamCapacities); i++) {
    assert.equal((await snapshot(one)).status, 401);
  }
  assert.equal((await snapshot(two)).status, 429);
  assert.equal((await fetch(one.base + API.version)).status, 200);
  assert.equal((await fetch(two.base + API.version)).status, 200);
  assert.equal((await fetch(one.base + API.version)).status, 429);
  assert.equal((await fetch(one.base + API.live)).status, 200);
});

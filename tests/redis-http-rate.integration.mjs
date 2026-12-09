import assert from "node:assert/strict";
import { test } from "node:test";
import { API } from "../packages/shared/dist/index.js";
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

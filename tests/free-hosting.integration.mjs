import { test } from "node:test";
import assert from "node:assert/strict";
import { scratchDatabase } from "./database-fixture.mjs";
import { startBackend } from "./realtime-fixture.mjs";

test("A clean hosted schema starts without local publications or enabled matches", async (t) => {
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  database.migrate();
  const origin = "https://quiz.example.invalid";
  // This fixture uses a local PostgreSQL schema. It does not access hosted Redis.
  const server = await startBackend(t, "", undefined, {
    NODE_ENV: "production",
    BIND_HOST: "127.0.0.1",
    DATABASE_URL: database.databaseUrl,
    AUTH_WEB_ORIGIN: origin,
    CORS_ORIGINS: origin,
    WEBSOCKET_ALLOWED_ORIGINS: origin,
    WEBSOCKET_TEST_MODE: "false",
    TRAINING_ENABLED: "false",
    CORE_MULTIPLAYER_ENABLED: "false",
    RATE_LIMIT_SHARED: "false",
    AUTH_SMTP_URL: "",
  });
  const ready = await fetch(server.base + "/api/health/ready");
  assert.equal(ready.status, 200);
  assert.equal((await ready.json()).data.database, "available");
  const features = await fetch(server.base + "/api/v1/play/features");
  assert.deepEqual((await features.json()).data, { training: false, online: false });
  const puzzle = await fetch(server.base + "/api/v1/play/daily");
  const { data } = await puzzle.json();
  assert.equal(data.options.length, 4);
  assert.equal("correct" in data, false);
  const mail = await fetch(server.base + "/api/v1/auth/mail-status");
  assert.equal(mail.status, 200);
  assert.deepEqual((await mail.json()).data, { available: false });
  assert.equal(mail.headers.get("cache-control"), "no-store");
  const me = await fetch(server.base + "/api/v1/auth/me");
  assert.equal(me.status, 401);
  assert.equal(await database.db.user.count(), 0);
  assert.equal(await database.db.question.count(), 0);
});

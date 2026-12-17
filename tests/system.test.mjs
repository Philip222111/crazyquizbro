import { test } from "node:test";
import assert from "node:assert/strict";
import { freePort, startApi } from "./system-fixture.mjs";
import {
  databaseUrl,
  localDatabaseUrl,
} from "../apps/server/dist/database/database-url.js";
import { readConfig } from "../apps/server/dist/config.js";
import { API, APPLICATION_VERSION } from "../packages/shared/dist/index.js";
test("configuration defaults, overrides and invalid settings", () => {
  assert.equal(readConfig({}).port, 3000);
  assert.equal(readConfig({}).host, "127.0.0.1");
  assert.equal(readConfig({ BIND_HOST: "0.0.0.0" }).host, "0.0.0.0");
  assert.throws(() => readConfig({ BIND_HOST: "https://api.example" }));
  assert.throws(
    () => readConfig({ RATE_LIMIT_SHARED: "true" }),
    /requires REDIS_URL/,
  );
  assert.deepEqual(readConfig({}).origins, ["http://localhost:5173"]);
  assert.equal(readConfig({ PORT: "4123" }).port, 4123);
  for (const PORT of ["", "0", "-1", "65536", "no", "0.3"])
    assert.throws(() => readConfig({ PORT }));
  for (const WEB_ORIGIN of [
    "*",
    "null",
    "file:///",
    "http://localhost/path",
    "https://user:pwd@localhost",
  ])
    assert.throws(() => readConfig({ WEB_ORIGIN }));
});
test("compiled server serves version and degraded health, enforces origin and returns safe 404", async (t) => {
  const url = await startApi(t);
  const health = await fetch(url + API.health, {
    headers: { Origin: "http://localhost:5173" },
  });
  assert.equal(health.status, 503);
  assert.equal(health.headers.get("cache-control"), "no-store");
  assert.equal(
    health.headers.get("access-control-allow-origin"),
    "http://localhost:5173",
  );
  const data = await health.json();
  assert.equal(data.status, "degraded");
  assert.equal(data.database, "not_configured");
  assert.ok(data.uptimeSeconds > 0);
  const version = await fetch(url + API.version, {
    headers: { Origin: "https://invalid.example" },
  });
  assert.equal(version.headers.get("access-control-allow-origin"), null);
  assert.deepEqual(await version.json(), { version: APPLICATION_VERSION });
  const missing = await fetch(url + "/missing");
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).stack, undefined);
  const invalid = await fetch(url + API.version, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  assert.equal(invalid.status, 400);
  for (const response of [version, health, invalid, missing]) {
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("etag"), null);
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  }
});

test("unreachable PostgreSQL degrades readiness without leaking connection details", async (t) => {
  const port = await freePort();
  const url = await startApi(
    t,
    `postgresql://fixture:test-fixture-value@127.0.0.1:${port}/mindclash_test`,
  );
  const health = await fetch(url + API.health);
  assert.equal(health.status, 503);
  const body = await health.json();
  assert.deepEqual(Object.keys(body).sort(), [
    "database",
    "status",
    "uptimeSeconds",
  ]);
  assert.equal(body.database, "unavailable");
});

test("database URL guards isolate local development and test commands", () => {
  const local = "postgresql://fixture@127.0.0.1:55432/mindclash_test";
  assert.equal(localDatabaseUrl(local, "test"), local);
  for (const value of [
    "http://fixture@localhost/db",
    "postgresql://fixture:bad%1@localhost/db",
    "postgresql://localhost/db",
  ]) {
    assert.throws(() => databaseUrl(value), /^Error: DATABASE_URL must be/);
  }
  for (const value of [
    local + "?host=remote",
    local + "?schema=other",
    local.replace("127.0.0.1", "example.invalid"),
    local.replace("mindclash_test", "mindclash_dev"),
  ]) {
    assert.throws(() => localDatabaseUrl(value, "test"), /isolated loopback/);
  }
});

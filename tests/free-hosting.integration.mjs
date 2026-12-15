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
  assert.deepEqual((await features.json()).data, {
    training: false,
    online: false,
  });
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

test("Mail configuration trims whitespace and only identifies the invalid field", async () => {
  const { readConfig, MailConfigError } =
    await import("../apps/server/dist/config/runtime-config.js");
  const setup = {
    AUTH_MAIL_FROM: " tester@example.test ",
    AUTH_SMTP_URL:
      " smtp://tester%40example.test:qa%23key@smtp-relay.brevo.com:2525 ",
  };
  const { mail } = readConfig(setup);
  assert.equal(mail.from, setup.AUTH_MAIL_FROM.trim());
  assert.equal(mail.url, setup.AUTH_SMTP_URL.trim());
  for (const [field, value] of [
    ["AUTH_SMTP_URL", "not-a-url-sensitive"],
    ["AUTH_SMTP_URL", "smtp://test:bad%format@smtp-relay.brevo.com:2525"],
    ["AUTH_MAIL_FROM", "not-an-address"],
    ["AUTH_WEB_ORIGIN", "https://other.invalid"],
  ]) {
    assert.throws(
      () => readConfig({ ...setup, [field]: value }),
      (e) =>
        e instanceof MailConfigError &&
        e.field === field &&
        e.message === "Invalid " + field,
    );
  }
});

test("Separate Brevo credentials use only the fixed relay and fail closed", async () => {
  const { readStartupConfig } =
    await import("../apps/server/dist/config/runtime-config.js");
  const { JsonLogger } = await import("../apps/server/dist/common/logger.js");
  const entries = [];
  const logger = new JsonLogger("ERROR", (line) =>
    entries.push(JSON.parse(line)),
  );
  const setup = {
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://tester@localhost/test",
    CORS_ORIGINS: "https://quiz.example.invalid",
    WEBSOCKET_ALLOWED_ORIGINS: "https://quiz.example.invalid",
    AUTH_MAIL_FROM: "test@example.test",
    AUTH_SMTP_URL: "smtp://other.invalid:25",
    BREVO_SMTP_LOGIN: "name+test@example.test",
    BREVO_SMTP_KEY: "test#@:%32/?+!",
  };
  const url = new URL(readStartupConfig(setup, logger).mail.url);
  assert.equal(url.host, "smtp-relay.brevo.com:2525");
  assert.equal(url.protocol, "smtp:");
  assert.equal(decodeURIComponent(url.username), setup.BREVO_SMTP_LOGIN);
  assert.equal(decodeURIComponent(url.password), setup.BREVO_SMTP_KEY);
  assert.equal(entries.length, 0);
  for (const field of ["BREVO_SMTP_LOGIN", "BREVO_SMTP_KEY", "AUTH_SMTP_URL"]) {
    const env =
      field === "AUTH_SMTP_URL"
        ? {
            ...setup,
            BREVO_SMTP_LOGIN: "",
            BREVO_SMTP_KEY: "",
            AUTH_SMTP_URL: "private value",
          }
        : { ...setup, [field]: "" };
    assert.equal(readStartupConfig(env, logger).mail.url, undefined);
    const { timestamp, ...logged } = entries.pop();
    assert.ok(timestamp);
    assert.deepEqual(logged, {
      level: "ERROR",
      event: "auth.mail_disabled",
      field,
    });
  }
  assert.throws(
    () => readStartupConfig({ ...setup, AUTH_MAIL_FROM: "" }, logger),
    /Invalid AUTH_MAIL_FROM/,
  );
  assert.throws(
    () =>
      readStartupConfig(
        { ...setup, AUTH_WEB_ORIGIN: "https://other.invalid" },
        logger,
      ),
    /Invalid AUTH_WEB_ORIGIN/,
  );
});

test("SMTP diagnostics log only the failure type and numeric relay status", async () => {
  const { AuthMail } = await import("../apps/server/dist/auth/mail.service.js");
  const { JsonLogger } = await import("../apps/server/dist/common/logger.js");
  for (const responseCode of [525, 535, "535 private", 535.1, 123456, null]) {
    const lines = [];
    const mail = new AuthMail(
      { mail: { url: "smtp://127.0.0.1:1025" } },
      new JsonLogger("WARN", (line) => lines.push(JSON.parse(line))),
    );
    mail.transport.verify = async () => {
      throw Object.assign(new Error("private"), {
        code: "EAUTH",
        response: "private",
        responseCode,
      });
    };
    assert.equal(await mail.available(), false);
    assert.equal(lines.length, 1);
    const { timestamp, ...logged } = lines[0];
    assert.ok(timestamp);
    assert.deepEqual(logged, {
      level: "WARN",
      event: "auth.mail_unavailable",
      kind: "authentication",
      ...([525, 535].includes(responseCode)
        ? { smtpStatus: responseCode }
        : {}),
    });
  }
});

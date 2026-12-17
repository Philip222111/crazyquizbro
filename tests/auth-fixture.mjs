import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { AUTH_PATH } from "../packages/shared/dist/index.js";
import { scratchDatabase } from "./database-fixture.mjs";
import {
  fixtureUrl,
  namespace,
  ORIGIN,
  startBackend,
  until,
} from "./realtime-fixture.mjs";

const mail = "http://127.0.0.1:18025";
export function credentials() {
  const username = "tester_" + randomBytes(6).toString("hex");
  const password = "Abnahme-" + randomBytes(18).toString("base64url");
  return {
    username,
    email: username + "@example.test",
    password,
    confirmPassword: password,
    language: "de",
  };
}

export async function authEnvironment(t, origin = ORIGIN, options = {}) {
  const database = scratchDatabase();
  t.after(() => database.cleanup());
  database.migrate();
  const prefix = namespace();
  const redis = fixtureUrl().toString();
  const config = {
    AUTH_TOTP_KEY: randomBytes(32).toString("base64"),
    DATABASE_URL: database.databaseUrl,
    CORS_ORIGINS: origin,
    WEBSOCKET_ALLOWED_ORIGINS: origin,
    AUTH_SMTP_URL: "smtp://127.0.0.1:11025",
    AUTH_WEB_ORIGIN: origin,
    AUTH_MAIL_FROM: "auth@mindclash.test",
  };
  const node = (extra = {}, redisUrl = redis) =>
    startBackend(t, redisUrl, prefix, { ...config, ...extra });
  const server = await node(options);
  return { database, server, node, origin, redis };
}

export async function request(server, route, options = {}) {
  const {
    body,
    cookie,
    origin = ORIGIN,
    method = body ? "POST" : "GET",
    csrf = true,
  } = options;
  const response = await fetch(server.base + AUTH_PATH + "/" + route, {
    method,
    headers: {
      ...(origin ? { Origin: origin } : {}),
      ...(csrf ? { "X-Mindclash-Auth": "1" } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(options.expectedAccount
        ? { "X-Mindclash-Account": options.expectedAccount }
        : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  return {
    status: response.status,
    data: data.data,
    code: data.error?.code,
    headers: response.headers,
    cookie: response.headers.get("set-cookie")?.split(";")[0],
  };
}

export async function mailLink(email, path, ...previous) {
  return until(async () => {
    const search = await fetch(
      mail + "/api/v1/search?query=" + encodeURIComponent("to:" + email),
    );
    assert.ok(search.ok, "Mailpit search");
    const { messages } = await search.json();
    for (const { ID } of messages) {
      const data = await (await fetch(mail + "/api/v1/message/" + ID)).json();
      const url = data.Text?.match(/https?:\/\/\S+/g)
        ?.map((value) => new URL(value))
        .find((value) => value.pathname === path);
      if (url && !previous.includes(url.href)) return url.href;
    }
    return null;
  }, 8000);
}

export function linkToken(link) {
  return new URLSearchParams(new URL(link).hash.slice(1)).get("token");
}

export async function mailCode(email, ...previous) {
  return until(async () => {
    const result = await fetch(
      mail + "/api/v1/search?query=" + encodeURIComponent("to:" + email),
    );
    for (const { ID } of (await result.json()).messages) {
      const { Text } = await (
        await fetch(mail + "/api/v1/message/" + ID)
      ).json();
      const code = Text?.match(/^([0-9]{6})\r?$/m)?.[1];
      if (code && !previous.includes(code)) return code;
    }
    return null;
  }, 8000);
}

export async function registerVerified(server, input, origin = ORIGIN) {
  assert.equal(
    (await request(server, "register", { body: input, origin })).status,
    202,
  );
  const code = await mailCode(input.email);
  assert.equal(
    (
      await request(server, "verify-email", {
        body: { email: input.email, code },
        origin,
      })
    ).status,
    200,
  );
}

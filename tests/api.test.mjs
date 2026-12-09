import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { request as httpRequest } from "node:http";
import { freePort } from "./system-fixture.mjs";
import {
  API,
  CATEGORY_PATH,
  APPLICATION_VERSION,
} from "../packages/shared/dist/index.js";
import { readConfig } from "../apps/server/dist/config.js";
import { startApplication } from "../apps/server/dist/application.js";
import { JsonLogger } from "../apps/server/dist/common/logger.js";
import { classifyError } from "../apps/server/dist/common/errors.js";
import { HealthState } from "../apps/server/dist/modules/health/health.module.js";
import { pageWindow, pageMeta } from "../apps/server/dist/common/pagination.js";
import { SchemaValidationPipe } from "../apps/server/dist/common/validation.js";
import { ListCategoriesDto } from "../apps/server/dist/modules/categories/category.dto.js";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { Prisma } = require("@prisma/client");

async function serve(t, extra = {}) {
  const port = await freePort();
  const config = readConfig({ PORT: String(port), NODE_ENV: "test", ...extra });
  const logs = [];
  const app = await startApplication(
    config,
    new JsonLogger("DEBUG", (line) => logs.push(line)),
  );
  t.after(app.shutdown);
  return { base: "http://127.0.0.1:" + port, app, logs };
}

test("runtime configuration, pagination boundaries, strict schema and lifecycle states", () => {
  const config = readConfig({
    CORS_ORIGINS: "http://localhost:5173, https://example.invalid",
    API_MAX_PAGE_SIZE: "10",
  });
  assert.equal(config.pagination.defaultLimit, 10);
  assert.equal(config.origins.length, 2);
  for (const env of [
    { NODE_ENV: "invalid" },
    { NODE_ENV: "production" },
    {
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://test@localhost/db",
      WEB_ORIGIN: "http://example.invalid",
    },
    { CORS_ORIGINS: "*" },
    { LOG_LEVEL: "TRACE" },
    { API_VERSION: "2" },
    { REQUEST_TIMEOUT_MS: "0" },
    { REQUEST_BODY_LIMIT_BYTES: "-1" },
    { RATE_LIMIT_MAX: "0" },
    { RATE_LIMIT_WINDOW_MS: "5" },
    { API_PAGE_SIZE: "11", API_MAX_PAGE_SIZE: "10" },
    { PORT: "1e3" },
  ])
    assert.throws(() => readConfig(env));
  const production = readConfig({
    NODE_ENV: "production",
    DATABASE_URL: "postgresql://test@localhost/db",
    WEB_ORIGIN: "https://example.invalid",
  });
  assert.equal(production.swagger, false);
  const window = pageWindow({ page: 2, limit: 5 }, config.pagination);
  assert.deepEqual({ ...window }, { page: 2, limit: 5, skip: 5, take: 5 });
  assert.deepEqual(pageMeta(window, 11), {
    page: 2,
    limit: 5,
    total: 11,
    totalPages: 3,
  });
  assert.throws(() => pageWindow({ page: 10001 }, config.pagination));
  const pipe = new SchemaValidationPipe();
  const query = { type: "query", metatype: ListCategoriesDto };
  assert.deepEqual(pipe.transform({ page: "2", sort: "slug" }, query), {
    page: 2,
    sort: "slug",
  });
  assert.throws(() => pipe.transform({ admin: "true" }, query), {
    code: "VALIDATION_FAILED",
  });
  assert.throws(
    () => pipe.transform({ role: "ADMIN" }, { type: "body", metatype: Object }),
    { code: "INTERNAL_ERROR" },
  );
  const state = new HealthState();
  assert.equal(state.isReady(), false);
  state.running();
  assert.equal(state.isReady(), true);
  state.drain();
  state.running();
  assert.equal(state.isReady(), false);
});

test("known Prisma failures and unknown errors use safe public codes", () => {
  for (const [code, status, publicCode] of [
    ["P2002", 409, "DUPLICATE_RESOURCE"],
    ["P2003", 409, "CONFLICT"],
    ["P2025", 404, "RESOURCE_NOT_FOUND"],
    ["P2024", 503, "SERVICE_UNAVAILABLE"],
    ["P1008", 504, "REQUEST_TIMEOUT"],
    ["P9999", 500, "INTERNAL_ERROR"],
  ]) {
    const error = new Prisma.PrismaClientKnownRequestError(
      "private test details",
      { code, clientVersion: "test" },
    );
    assert.deepEqual(classifyError(error), [status, publicCode]);
  }
  assert.deepEqual(classifyError(new Error("test secret")), [
    500,
    "INTERNAL_ERROR",
  ]);
});

test("real HTTP: system probes, request correlation, body parsing and restricted writes/logs", async (t) => {
  const { base, app, logs } = await serve(t, {
    REQUEST_BODY_LIMIT_BYTES: "256",
  });
  const privateMarker = "test-sensitive-marker";
  const request = await fetch(base + API.live, {
    headers: {
      "X-Request-Id": privateMarker,
      Authorization: privateMarker,
      Cookie: "session=" + privateMarker,
    },
  });
  assert.equal(request.status, 200);
  assert.equal(request.headers.get("x-content-type-options"), "nosniff");
  assert.equal(request.headers.get("x-powered-by"), null);
  const live = await request.json();
  assert.equal(live.success, true);
  assert.equal(live.data.status, "ok");
  const requestId = request.headers.get("x-request-id");
  assert.match(requestId, /^[0-9a-f-]{36}$/);
  assert.equal(live.meta.requestId, requestId);
  assert.ok(Number.isFinite(Date.parse(live.meta.timestamp)));
  const ready = await fetch(base + API.ready, {
    headers: { Origin: "https://not-allowed.example" },
  });
  assert.equal(ready.status, 503);
  assert.equal(ready.headers.get("access-control-allow-origin"), null);
  assert.equal((await ready.json()).error.code, "SERVICE_UNAVAILABLE");
  const version = await fetch(base + API.version, {
    headers: { Origin: "http://localhost:5173" },
  });
  assert.equal(
    version.headers.get("access-control-allow-origin"),
    "http://localhost:5173",
  );
  assert.notEqual(version.headers.get("x-request-id"), requestId);
  assert.deepEqual(await version.json(), { version: APPLICATION_VERSION });
  const oversized = await fetch(base + CATEGORY_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ test: privateMarker.repeat(20) }),
  });
  assert.equal(oversized.status, 413);
  assert.equal((await oversized.json()).error.code, "PAYLOAD_TOO_LARGE");
  const malformed = await fetch(base + CATEGORY_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"value":"' + privateMarker,
  });
  assert.equal(malformed.status, 400);
  assert.equal((await malformed.json()).error.code, "BAD_REQUEST");
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    const response = await fetch(base + CATEGORY_PATH, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "ADMIN", note: privateMarker }),
    });
    assert.equal(response.status, 404);
    assert.equal((await response.json()).error.code, "RESOURCE_NOT_FOUND");
  }
  for (const path of [
    "/api/v2/categories",
    "/api/v1/questions",
    "/api/docs/json",
    "/private-" + privateMarker,
  ]) {
    const response = await fetch(base + path + "?token=" + privateMarker);
    assert.equal(response.status, 404);
    assert.ok(!(await response.text()).includes(privateMarker));
  }
  const record = logs
    .map((line) => JSON.parse(line))
    .find(
      (entry) =>
        entry.requestId === requestId && entry.event === "http.request",
    );
  assert.equal(record.route, API.live);
  assert.equal(record.status, 200);
  assert.ok(record.durationMs >= 0);
  assert.ok(!logs.join("").includes(privateMarker));
  await app.shutdown();
  await assert.rejects(fetch(base + API.live));
  assert.ok(logs.some((line) => JSON.parse(line).event === "server.stopped"));
});

test("rate limiting ignores caller-supplied forwarding headers", async (t) => {
  const { base } = await serve(t, { RATE_LIMIT_MAX: "2" });
  // The application and public-status endpoints use separate buckets. A
  // compiled server from before that split uses one bucket for both, so this
  // test fails with 429 on the first live request when apps/server/dist is
  // stale. Run `corepack pnpm build:base` before this test.
  for (const expected of [200, 200, 429]) {
    const version = await fetch(base + API.version);
    const limit = version.headers.get("ratelimit") ?? "missing";
    assert.equal(
      version.status,
      expected,
      `version request returned ${version.status}; ratelimit=${limit}`,
    );
    await version.json();
  }
  for (let i = 0; i < 3; i++) {
    const response = await fetch(base + API.live, {
      headers: {
        "X-Forwarded-For": "192.0.2." + i,
        Forwarded: "for=192.0.2." + i,
      },
    });
    const limit = response.headers.get("ratelimit") ?? "missing";
    assert.equal(
      response.status,
      i < 2 ? 200 : 429,
      `live request ${i} returned ${response.status}; ratelimit=${limit}. ` +
        "A first-request 429 usually means apps/server/dist is stale; " +
        "run corepack pnpm build:base.",
    );
    if (i === 2) {
      assert.ok(response.headers.get("retry-after"));
      assert.equal((await response.json()).error.code, "RATE_LIMITED");
    }
  }
});

test("an incomplete JSON body has a bounded deadline", async (t) => {
  const { base } = await serve(t, { REQUEST_TIMEOUT_MS: "1000" });
  const result = await new Promise((resolve, reject) => {
    const request = httpRequest(
      base + CATEGORY_PATH,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": 12,
        },
      },
      (response) => {
        response.setEncoding("utf8");
        let payload = "";
        response.on("data", (chunk) => {
          payload += chunk;
        });
        response.on("end", () =>
          resolve({ status: response.statusCode, body: JSON.parse(payload) }),
        );
        response.on("error", reject);
      },
    );
    request.setTimeout(4000, () =>
      request.destroy(new Error("No HTTP deadline response")),
    );
    request.on("error", reject);
    request.write("{");
  });
  assert.equal(result.status, 504);
  assert.equal(result.body.error.code, "REQUEST_TIMEOUT");
});

test("Swagger is generated from the local HTTP routes without internal question models", async (t) => {
  const { base } = await serve(t, { NODE_ENV: "development" });
  const html = await fetch(base + "/api/docs/");
  assert.equal(html.status, 200);
  assert.match(await html.text(), /swagger-ui-bundle/);
  const response = await fetch(base + "/api/docs/json");
  assert.equal(response.status, 200);
  const spec = await response.json();
  const category = spec.paths[CATEGORY_PATH].get;
  assert.ok(
    category.parameters.some((parameter) => parameter.name === "limit"),
  );
  assert.ok(category.responses["400"]);
  assert.ok(spec.paths[API.live] && spec.paths[API.ready]);
  assert.ok(spec.paths[CATEGORY_PATH + "/{id}/children"]);
  assert.ok(!JSON.stringify(spec).includes("isCorrect"));
  const missing = await fetch(base + CATEGORY_PATH + "/" + randomUUID());
  assert.equal(missing.status, 503);
});

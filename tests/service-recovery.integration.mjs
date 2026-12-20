import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { test } from "node:test";
import { MessageChannel } from "node:worker_threads";
import { AuthMail } from "../apps/server/dist/auth/mail.service.js";
import { JsonLogger } from "../apps/server/dist/common/logger.js";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { API } from "../packages/shared/dist/index.js";
import { serviceAlerts } from "../scripts/service-alerts.mjs";
import { fixtureUrl, proxy, startBackend, until } from "./realtime-fixture.mjs";

test(
  "H07 loopback cut and restoration of API, database, Redis and SMTP only alert once per transition",
  { timeout: 60000 },
  async (t) => {
    const started = performance.now();
    const db = new URL(localDatabaseUrl(process.env.TEST_DATABASE_URL, "test"));
    const redis = fixtureUrl();
    const pg = await proxy(t, Number(db.port || 5432));
    const cache = await proxy(t, Number(redis.port));
    db.port = String(pg.port);
    redis.port = String(cache.port);
    const processFixture = await startBackend(t, redis.toString(), undefined, {
      DATABASE_URL: db.toString(),
      AUTH_SMTP_URL: "",
    });
    const api = await proxy(t, processFixture.port);
    const origin = "http://127.0.0.1:" + api.port;
    const status = async (path) => {
      try {
        const response = await fetch(origin + path, {
          signal: AbortSignal.timeout(3500),
          redirect: "error",
        });
        await response.body?.cancel();
        return response.status;
      } catch {
        return 0;
      }
    };
    await until(async () => (await status(API.ready)) === 200);
    t.diagnostic(
      JSON.stringify({ startupMs: Math.round(performance.now() - started) }),
    );
    // SMTP greeting and verification only. No envelope or message is accepted.
    const commands = [];
    const relay = createServer((socket) => {
      socket.on("error", () => {});
      socket.write("220 local.test ESMTP\r\n");
      socket.on("data", (data) => {
        const kind = data.toString().split(/\s/)[0];
        commands.push(kind);
        if (kind === "EHLO") socket.write("250 local.test\r\n");
        else socket.end("221 closing\r\n");
      });
    });
    relay.listen(0, "127.0.0.1");
    await once(relay, "listening");
    t.after(() => relay.close());
    const mail = await proxy(t, relay.address().port);
    const logs = [];
    const checkMail = () =>
      new AuthMail(
        { environment: "test", mail: { url: "smtp://127.0.0.1:" + mail.port } },
        new JsonLogger("WARN", (line) => logs.push(JSON.parse(line))),
      ).available();
    const { port1: monitor, port2: receiver } = new MessageChannel();
    t.after(() => {
      monitor.close();
      receiver.close();
    });
    const received = [];
    receiver.on("message", (event) => {
      received.push(event);
      receiver.postMessage("ack");
    });
    const observe = serviceAlerts(async (event) => {
      const response = once(monitor, "message");
      monitor.postMessage(event);
      assert.deepEqual(await response, ["ack"]);
    });
    const healthy = { live: 200, database: 200, ready: 200, smtp: true };
    async function sample() {
      const [live, database, ready, smtp] = await Promise.all([
        status(API.live),
        status(API.health),
        status(API.ready),
        checkMail(),
      ]);
      return { live, database, ready, smtp };
    }
    assert.deepEqual(await sample(), healthy);
    const expected = [];
    for (const [service, network, fault] of [
      ["api", api, { live: 0, database: 0, ready: 0 }],
      ["database", pg, { database: 503, ready: 503 }],
      ["readiness", cache, { ready: 503 }],
      ["smtp", mail, { smtp: false }],
    ]) {
      const began = performance.now();
      network.pause();
      const failed = { ...healthy, ...fault };
      await until(async () => {
        assert.deepEqual(await sample(), failed);
        return true;
      });
      await observe(failed);
      assert.deepEqual(received, expected);
      for (let i = 0; i < 2; i++) {
        const continued = await sample();
        assert.deepEqual(continued, failed);
        await observe(continued);
      }
      expected.push({ service, phase: "outage" });
      assert.deepEqual(received, expected);
      const alarmMs = Math.round(performance.now() - began);
      network.resume();
      const resumed = performance.now();
      await until(async () => {
        assert.deepEqual(await sample(), healthy);
        return true;
      });
      for (let i = 0; i < 2; i++) {
        const restored = await sample();
        assert.deepEqual(restored, healthy);
        await observe(restored);
      }
      expected.push({ service, phase: "recovered" });
      assert.deepEqual(received, expected);
      t.diagnostic(
        JSON.stringify({
          service,
          alarmMs,
          recoveryMs: Math.round(performance.now() - resumed),
        }),
      );
    }
    assert.ok(commands.includes("EHLO"));
    assert.ok(commands.every((name) => ["EHLO", "QUIT"].includes(name)));
    assert.ok(logs.length >= 3);
    for (const { timestamp, ...event } of logs) {
      assert.ok(timestamp);
      assert.deepEqual(event, {
        level: "WARN",
        event: "auth.mail_unavailable",
        kind: "connection",
      });
    }
  },
);

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { REALTIME_EVENTS as E } from "../packages/shared/dist/index.js";
import {
  action,
  connectClient,
  namespace,
  openClient,
  startBackend,
  until,
} from "./realtime-fixture.mjs";

const capacityCheck = process.env.AUD19_CLIENTS !== undefined;
const clientCount = Number(process.env.AUD19_CLIENTS ?? 50);
assert.ok([10, 50, 80, 100].includes(clientCount));

// Snapshots include the observer and any other local test processes, never
// query text, addresses or identifiers. Realtime gameplay itself uses Redis.
function observeConnections(t) {
  assert.notEqual(process.env.NODE_ENV, "production");
  const url = new URL(localDatabaseUrl(process.env.TEST_DATABASE_URL, "test"));
  url.searchParams.set("connection_limit", "1");
  const require = createRequire(
    new URL("../apps/server/package.json", import.meta.url),
  );
  const { PrismaClient } = require("@prisma/client");
  const db = new PrismaClient({ datasourceUrl: url.toString() });
  t.after(() => db.$disconnect());
  return async () => {
    const [row] = await db.$queryRaw`SELECT count(*)::int AS connections
      FROM pg_stat_activity WHERE datname=current_database()`;
    return row.connections;
  };
}

test(
  clientCount + " concurrent clients across two instances in rooms of ten",
  { timeout: 60000 },
  async (t) => {
    const count = capacityCheck ? observeConnections(t) : undefined;
    const connections = { before: await count?.() };
    const settings = capacityCheck
      ? {
          WEBSOCKET_MAX_PER_IP: String(clientCount),
          WEBSOCKET_MAX_CONNECTIONS: String(clientCount),
        }
      : {};
    const prefix = namespace();
    const started = performance.now();
    const instances = await Promise.all([
      startBackend(t, undefined, prefix, settings),
      startBackend(t, undefined, prefix, settings),
    ]);
    const baseline = await Promise.all(
      instances.map((instance) => instance.metrics()),
    );
    const trafficStarted = performance.now();
    const opened = await Promise.allSettled(
      Array.from({ length: clientCount }, (_, index) =>
        openClient(t, instances[index % 2].base),
      ),
    );
    const failures = opened.filter((result) => result.status === "rejected");
    assert.equal(
      failures.length,
      0,
      failures.map(({ reason }) => String(reason)).join("\n"),
    );
    const clients = opened.map(({ value }) => value);
    const groups = Array.from({ length: clientCount / 10 }, (_, index) =>
      clients.slice(index * 10, (index + 1) * 10),
    );
    const roomIds = await Promise.all(
      groups.map(async ([creator, ...members]) => {
        const {
          data: { roomId },
        } = await action(creator.socket, E.join, {});
        await Promise.all(
          members.map(({ socket }) => action(socket, E.join, { roomId })),
        );
        return roomId;
      }),
    );

    let received = 0;
    let foreign = 0;
    const receipts = new Set();
    groups.forEach((members, index) => {
      members.forEach(({ socket }) => {
        socket.on(E.message, ({ data, eventId }) => {
          if (data.roomId !== roomIds[index]) foreign++;
          received++;
          receipts.add(eventId + ":" + socket.id);
        });
      });
    });

    const latency = [];
    let sent = 0;
    async function exchange(round) {
      await Promise.all(
        groups.map(async (members, index) => {
          const tick = performance.now();
          await action(members[round % members.length].socket, E.message, {
            roomId: roomIds[index],
            text: "load-" + round,
          });
          latency.push(performance.now() - tick);
          sent++;
        }),
      );
      await until(() => received >= sent * 10, 5000, 10);
    }

    for (let round = 0; round < 5; round++) await exchange(round);
    if (capacityCheck) {
      connections.connected = await count();
      const extra = await openClient(t, instances[0].base, {
        expectError: true,
      });
      assert.equal(extra.ready.data.data.code, "RATE_LIMITED");
    }
    const reconnecting = clients.filter((_, index) => index % 5 === 0);
    for (const { socket } of reconnecting) socket.disconnect();
    const resumed = await Promise.all(
      reconnecting.map(async (client) => {
        client.socket.auth = {
          protocolVersion: 1,
          proof: client.ready.data.proof,
        };
        return until(
          async () => {
            try {
              return (await connectClient(client.socket)).ready.data.resumed;
            } catch {
              client.socket.disconnect();
              return false;
            }
          },
          8000,
          100,
        );
      }),
    );
    assert.ok(resumed.every(Boolean));
    for (let round = 5; round < 10; round++) await exchange(round);
    assert.equal(foreign, 0);
    assert.equal(receipts.size, received);
    assert.equal(received, sent * 10);
    const after = await Promise.all(
      instances.map((instance) => instance.metrics()),
    );
    const trafficMs = performance.now() - trafficStarted;
    const sorted = latency.toSorted((a, b) => a - b);
    if (capacityCheck) connections.resumed = await count();
    t.diagnostic(
      JSON.stringify({
        durationMs: Math.round(performance.now() - started),
        trafficMs,
        connected: clients.length,
        capacity: capacityCheck
          ? { connections, excessRejected: true }
          : undefined,
        failed: failures.length,
        rooms: groups.length,
        resumed: resumed.length,
        sent,
        received,
        foreign,
        deliveryErrorRate:
          (Math.abs(sent * 10 - received) + foreign) / (sent * 10),
        ackMs: {
          min: sorted[0],
          mean: sorted.reduce((sum, n) => sum + n, 0) / sorted.length,
          p99: sorted[Math.ceil(sorted.length * 0.99) - 1],
          p50: sorted[Math.ceil(sorted.length * 0.5) - 1],
          p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
          max: sorted.at(-1),
        },
        instances: after.map(({ cpu, rss }, index) => {
          const before = baseline[index].cpu;
          const cpuMs =
            (cpu.user + cpu.system - before.user - before.system) / 1000;
          return {
            cpuMs,
            cpuPercentOfOneCore: (100 * cpuMs) / trafficMs,
            rssMiB: rss / 1024 ** 2,
          };
        }),
      }),
    );
    // Do not advance the local ramp after a failed delivery, a 1 s p99,
    // excessive database pressure or more than 512 MiB RSS per process.
    if (capacityCheck) {
      assert.ok(sorted[Math.ceil(sorted.length * 0.99) - 1] < 1000);
      assert.ok(after.every(({ rss }) => rss < 512 * 1024 ** 2));
      assert.ok(Math.max(...Object.values(connections)) < 64);
    }
  },
);

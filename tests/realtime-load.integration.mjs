import assert from "node:assert/strict";
import { test } from "node:test";
import { REALTIME_EVENTS as E } from "../packages/shared/dist/index.js";
import {
  action,
  connectClient,
  namespace,
  openClient,
  startBackend,
  until,
} from "./realtime-fixture.mjs";

test(
  "50 concurrent clients across two instances and five rooms",
  { timeout: 60000 },
  async (t) => {
    const prefix = namespace();
    const started = performance.now();
    const instances = await Promise.all([
      startBackend(t, undefined, prefix),
      startBackend(t, undefined, prefix),
    ]);
    const baseline = await Promise.all(
      instances.map((instance) => instance.metrics()),
    );
    const trafficStarted = performance.now();
    const opened = await Promise.allSettled(
      Array.from({ length: 50 }, (_, index) =>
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
    const groups = Array.from({ length: 5 }, (_, index) =>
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
    t.diagnostic(
      JSON.stringify({
        durationMs: Math.round(performance.now() - started),
        trafficMs,
        connected: clients.length,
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
  },
);

import assert from "node:assert/strict";
import { test } from "node:test";
import { serviceAlerts } from "../scripts/service-alerts.mjs";

test("H07 transient checks, failed acknowledgement and hidden child probe", async () => {
  const events = [];
  let unreachable = true;
  const monitor = serviceAlerts(async (event) => {
    if (unreachable) throw new Error("no acknowledgement");
    events.push(event);
  });
  const healthy = { live: 200, database: 200, ready: 200, smtp: true };
  const failed = { ...healthy, database: 503, ready: 503, detail: "private" };
  await monitor(failed);
  await monitor(healthy);
  await monitor(failed);
  await assert.rejects(monitor(failed), /acknowledgement/);
  unreachable = false;
  await monitor(failed);
  await monitor(healthy);
  await monitor({ ...healthy, live: 0 });
  await monitor(healthy);
  assert.deepEqual(events, [{ service: "database", phase: "outage" }]);
  await monitor(healthy);
  assert.deepEqual(events, [
    { service: "database", phase: "outage" },
    { service: "database", phase: "recovered" },
  ]);
});

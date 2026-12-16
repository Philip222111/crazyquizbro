import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { API } from "../packages/shared/dist/index.js";

export async function freePort() {
  const listener = createServer();
  listener.listen(0, "127.0.0.1");
  await once(listener, "listening");
  const { port } = listener.address();
  await new Promise((resolve) => listener.close(resolve));
  return port;
}

export async function startApi(t, databaseUrl = "") {
  const port = await freePort();
  const HOST = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, ["apps/server/dist/main.js"], {
    env: {
      ...process.env,
      LOCAL_SOLO_EDITORIAL: "false",
      NODE_ENV: "test",
      PORT: String(port),
      WEB_ORIGIN: "http://localhost:5173",
      DATABASE_URL: databaseUrl,
      REDIS_URL: process.env.TEST_REDIS_URL ?? "",
    },
    stdio: "ignore",
  });
  const exited = once(child, "exit");
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exited;
  });
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(HOST + API.version);
      if (response.ok) return HOST;
    } catch {
      // The process may still be starting.
    }
    await delay(75);
  }
  throw new Error("API did not start");
}

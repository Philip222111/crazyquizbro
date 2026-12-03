import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { proxy, startBackend, until } from "./realtime-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);

test(
  "two independent browser contexts use the real lab and recover from transport loss",
  { timeout: 45000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://localhost:" + port;
    const backend = await startBackend(t, undefined, undefined, {
      CORS_ORIGINS: origin,
      WEBSOCKET_ALLOWED_ORIGINS: origin,
    });
    const transport = await proxy(t, backend.port);
    const overwrite = {
      VITE_API_URL: "http://127.0.0.1:" + transport.port,
      VITE_REALTIME_LAB: "true",
    };
    const previous = Object.fromEntries(
      Object.keys(overwrite).map((name) => [name, process.env[name]]),
    );
    Object.assign(process.env, overwrite);
    t.after(() => {
      for (const [name, value] of Object.entries(previous)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    });
    const { createServer } = await import(require.resolve("vite"));
    const vite = await createServer({
      root: fileURLToPath(new URL("../apps/web/", import.meta.url)),
      server: { port, strictPort: true },
    });
    t.after(() => vite.close());
    await vite.listen();
    const browser = await chromium.launch({
      executablePath: process.env.BROWSER_EXECUTABLE || undefined,
      channel: process.env.BROWSER_EXECUTABLE
        ? undefined
        : process.env.BROWSER_CHANNEL || "chrome",
    });
    t.after(() => browser.close());
    const a = await browser.newPage();
    const b = await browser.newPage();
    const errors = [];
    for (const page of [a, b]) {
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(origin + "/dev/realtime");
      await page.getByRole("heading", { name: "Echtzeit-Testlabor" }).waitFor();
      await page.getByRole("button", { name: "Verbindung herstellen" }).click();
      await until(
        async () =>
          (await page.getByTestId("socket-status").textContent()) ===
          "Verbunden",
      );
    }
    await a.getByRole("button", { name: "Ping ausführen" }).click();
    await until(async () =>
      /[0-9.]+ ms/.test(await a.getByTestId("latency").textContent()),
    );
    await a.getByRole("button", { name: "Testraum erstellen" }).click();
    const room = await until(async () => {
      const id = await a.getByTestId("room-id").textContent();
      return id?.length === 36 ? id : undefined;
    });
    await b.getByLabel("Raum-ID eingeben").fill(room);
    await b.getByRole("button", { name: "Testraum beitreten" }).click();
    await until(
      async () => (await a.getByTestId("room-count").textContent()) === "2",
    );
    await a.getByLabel("Testnachricht").fill("Browserübergreifend");
    await a.getByRole("button", { name: "Testnachricht senden" }).click();
    await b
      .getByText("room:message: Browserübergreifend", { exact: true })
      .waitFor();

    transport.pause();
    await b.getByText("Wiederverbindung läuft", { exact: true }).waitFor();
    await b
      .getByText("Echtzeitserver nicht erreichbar oder Sitzung noch belegt.", {
        exact: true,
      })
      .waitFor();
    transport.resume();
    await until(
      async () => (await b.getByTestId("room-count").textContent()) === "2",
    );
    assert.equal(await b.getByTestId("room-id").textContent(), room);
    await b.getByRole("button", { name: "Testraum verlassen" }).click();
    await until(
      async () => (await a.getByTestId("room-count").textContent()) === "1",
    );
    await b.close();
    await a.getByRole("button", { name: "Verbindung trennen" }).click();
    await until(async () => {
      const response = await fetch(backend.base + "/api/v1/realtime/status");
      return (await response.json()).data.metrics.connections === 0;
    });
    assert.deepEqual(errors, []);
  },
);

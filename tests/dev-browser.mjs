// Run from the repository root. Prebuilt mode isolates ports from a running dev stack.
import { launchBrowser, germanPage } from "./browser-fixture.mjs";
import { spawn, spawnSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import { freePort } from "./system-fixture.mjs";

const prebuilt = process.env.MINDCLASH_TEST_PREBUILT === "1";
const webPort = prebuilt ? await freePort() : 5173;
const apiPort = prebuilt ? await freePort() : 3000;
assert.notEqual(webPort, apiPort);
const host = prebuilt ? "127.0.0.1" : "localhost";
const web = "http://" + host + ":" + webPort;
const api = "http://" + host + ":" + apiPort;
const health = api + "/api/health";
const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? "";
const expectedStatus = testDatabaseUrl ? 200 : 503;
const requestTimeoutMs = 5000; // Match the development setting in .env.example.
const expectedLabel = testDatabaseUrl ? "Verbunden" : "Datenbank nicht bereit";
for (const url of [web, health]) {
  if (
    await fetch(url).then(
      () => true,
      () => false,
    )
  )
    throw new Error("Port already in use: " + url);
}
const windows = process.platform === "win32";
const children = [];
let browser;
let scratch;
try {
  if (testDatabaseUrl) {
    const { scratchDatabase } = await import("./database-fixture.mjs");
    scratch = scratchDatabase(testDatabaseUrl);
    scratch.migrate();
    // On Windows, an in-process Prisma query locks the DLL against the dev build.
    const seed = spawnSync(process.execPath, ["tests/browser-seed.mjs"], {
      env: {
        ...process.env,
        TEST_DATABASE_URL: testDatabaseUrl,
        BROWSER_TEST_SCHEMA: scratch.schema,
      },
      stdio: "inherit",
    });
    assert.equal(seed.status, 0, "Browser fixture seed failed");
  }
  const env = {
    ...process.env,
    LOCAL_SOLO_EDITORIAL: "false",
    NODE_ENV: "development",
    BIND_HOST: "127.0.0.1",
    DATABASE_URL: scratch?.databaseUrl ?? "",
    REDIS_URL: process.env.TEST_REDIS_URL ?? "",
    PORT: String(apiPort),
    WEB_ORIGIN: web,
    CORS_ORIGINS: web,
    AUTH_WEB_ORIGIN: web,
    WEBSOCKET_ALLOWED_ORIGINS: web,
    VITE_API_URL: api,
    VITE_API_TIMEOUT_MS: String(requestTimeoutMs),
  };
  const launch = (command, args, shell = false) =>
    children.push(
      spawn(command, args, {
        shell,
        detached: !windows,
        stdio: "inherit",
        env,
      }),
    );
  const corepack = windows ? "corepack.cmd" : "corepack";
  if (prebuilt) {
    launch(process.execPath, ["apps/server/dist/main.js"]);
    launch(
      corepack,
      [
        "pnpm",
        "--filter",
        "@mindclash/web",
        "exec",
        "vite",
        "--host",
        host,
        "--port",
        String(webPort),
        "--strictPort",
      ],
      windows,
    );
  } else {
    launch(corepack, ["pnpm", "dev"], windows);
  }
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (children.some((child) => child.exitCode !== null))
      throw new Error("Development process exited");
    ready = await Promise.all(
      [web, health].map((url) =>
        fetch(url).then(
          async (r) =>
            url === health
              ? r.status === expectedStatus &&
                (await r.json()).uptimeSeconds >= 2
              : r.ok,
          () => false,
        ),
      ),
    ).then((values) => values.every(Boolean));
    if (ready) break;
    await delay(500);
  }
  assert.ok(ready, "Both development services should respond");
  browser = await launchBrowser();
  const page = await germanPage(browser);
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(web + "/system");
    // The initial TypeScript watch pass can restart the API during the first GET.
    // Wait out loading and retry only while the API is in that startup window.
    const status = page.locator(".panel").getByRole("status");
    for (let attempt = 0; attempt < 10; attempt++) {
      await page
        .getByText("Prüfung läuft …", { exact: true })
        .waitFor({ state: "hidden" });
      if ((await status.innerText()) === expectedLabel) break;
      await delay(400);
      await page.getByRole("button", { name: "Erneut prüfen" }).click();
    }
    assert.equal(
      await status.innerText(),
      expectedLabel,
      "Unexpected status at " + width + "px",
    );
    await page.getByText(expectedLabel, { exact: true }).waitFor();
    if (scratch) {
      await page.getByRole("heading", { name: "24 Hauptkategorien" }).waitFor();
      const names = await page.locator(".category-panel li").allTextContents();
      assert.equal(names.length, 24);
      assert.ok(names.includes("Geografie") && names.includes("Mystery"));
      await page.getByText("API-Version:", { exact: false }).waitFor();
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "No horizontal overflow at " + width,
    );
  }
  await page.route(health, (route) => route.abort());
  await page.getByRole("button", { name: "Erneut prüfen" }).click();
  await page.getByText("Nicht erreichbar", { exact: true }).waitFor();
  await page.unroute(health);
  await page.getByRole("button", { name: "Erneut prüfen" }).click();
  await page.getByText(expectedLabel, { exact: true }).waitFor();
  await page.route(health, async (route) => {
    await delay(requestTimeoutMs + 1000);
    await route.abort().catch(() => {});
  });
  await page.getByRole("button", { name: "Erneut prüfen" }).click();
  await page
    .getByText("Die Anfrage hat zu lange gedauert.", { exact: true })
    .waitFor();
  await page.unroute(health);
  if (scratch) {
    const swagger = await germanPage(browser);
    swagger.setDefaultTimeout(10000);
    await swagger.goto(api + "/api/docs/");
    const title = swagger.locator(".swagger-ui .info .title");
    await title.waitFor();
    assert.match(await title.innerText(), /^MINDCLASH REST API/);
    assert.ok(
      (
        await swagger.locator(".opblock-summary-path").allTextContents()
      ).includes("/api/v1/categories"),
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS: " +
      expectedLabel +
      " at 360/768/1440px, actual category data when available, request failure, retry, recovery and timeout.",
  );
} finally {
  await browser?.close();
  for (const child of children) {
    if (!child.pid || child.exitCode !== null) continue;
    if (windows)
      spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
      });
    else process.kill(-child.pid, "SIGTERM");
  }
  await scratch?.cleanup();
}

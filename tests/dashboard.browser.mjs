import assert from "node:assert/strict";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import {
  launchBrowser,
  germanContext,
  germanPage,
} from "./browser-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import { startBackend } from "./realtime-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer, preview } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const root = fileURLToPath(web);
const categoryRequests = "**/api/v1/categories?*";
const screenshotDir = process.env.DASHBOARD_SCREENSHOT_DIR;

async function checkLayout(page, variant, capture) {
  for (const [width, height] of [
    [320, 740],
    [390, 844],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= innerWidth) return null;
      const elements = [...document.querySelectorAll("body *")]
        .filter(
          (node) =>
            node instanceof HTMLElement &&
            node.getBoundingClientRect().right > innerWidth + 1,
        )
        .slice(0, 12)
        .map((node) => [
          node.tagName,
          node.className,
          Math.round(node.getBoundingClientRect().right),
        ]);
      return { scrollWidth: document.documentElement.scrollWidth, elements };
    });
    assert.equal(
      overflow,
      null,
      variant + " overflow at " + width + " " + JSON.stringify(overflow),
    );
    if (capture && screenshotDir && [390, 768, 1440, 1920].includes(width)) {
      await mkdir(screenshotDir, { recursive: true });
      await page.screenshot({
        path: join(screenshotDir, `${variant}-${width}x${height}.png`),
      });
      if (width === 1440) {
        await page.screenshot({
          path: join(screenshotDir, `${variant}-gesamt.png`),
          fullPage: true,
        });
      }
    }
  }
}

test(
  "dashboard against PostgreSQL, failure recovery, responsive guest and development views",
  { timeout: 85000 },
  async (t) => {
    const db = scratchDatabase();
    const originalApi = process.env.VITE_API_URL;
    t.after(() =>
      originalApi === undefined
        ? delete process.env.VITE_API_URL
        : (process.env.VITE_API_URL = originalApi),
    );
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    db.migrate();
    const api = await startBackend(t, undefined, undefined, {
      CORS_ORIGINS: origin,
      DATABASE_URL: db.databaseUrl,
      WEBSOCKET_TEST_MODE: "false",
    });
    t.after(() => db.cleanup());
    process.env.VITE_API_URL = api.base;
    const server = await createServer({
      root,
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await server.listen();
    t.after(() => server.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await germanContext(browser, { reducedMotion: "reduce" });
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    page.setDefaultNavigationTimeout(30000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    let resume;
    const release = new Promise((resolve) => {
      resume = resolve;
    });
    await page.route(categoryRequests, async (route) => {
      await release;
      await route.continue();
    });
    await page.goto(origin, { waitUntil: "domcontentloaded" });
    await page
      .getByRole("heading", { level: 1, name: /Schnellstart/ })
      .waitFor();
    await page
      .getByRole("status")
      .filter({ hasText: "Wissenswelten werden geladen" })
      .waitFor();
    resume();
    await page
      .getByText("Der Katalog enthält aktuell keine aktiven Wissenswelten.")
      .waitFor();
    await page.unroute(categoryRequests);
    const seed = spawnSync(process.execPath, ["tests/browser-seed.mjs"], {
      env: { ...process.env, BROWSER_TEST_SCHEMA: db.schema },
      stdio: "inherit",
    });
    assert.equal(seed.status, 0);
    const read = page.waitForResponse((response) =>
      response.url().startsWith(api.base + "/api/v1/categories"),
    );
    await page.reload();
    const payload = await (await read).json();
    assert.equal(payload.data.length, 6);
    const worlds = page.locator(".dash-worlds .ds-world");
    await worlds.first().waitFor();
    assert.deepEqual(
      await worlds.locator("h3").allTextContents(),
      payload.data.map((category) => category.name),
    );
    await page.getByText("Gastprofil", { exact: true }).waitFor();
    assert.equal(await page.getByRole("progressbar").count(), 0);
    assert.equal(
      await page.getByText("Nova Pilot", { exact: false }).count(),
      0,
    );
    assert.equal(
      await page.getByRole("button", { name: /jetzt spielen/i }).count(),
      0,
    );
    await page
      .getByRole("status")
      .filter({ hasText: "Backend bereit" })
      .waitFor();
    await checkLayout(page, "gast", true);

    await page.getByRole("link", { name: "Zum Wissensuniversum" }).click();
    await page.waitForURL("**/universe");
    await page.goBack();
    await page.getByRole("link", { name: "Spielmodi entdecken" }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/play");
    await page.getByRole("heading", { level: 1, name: "Spielen" }).waitFor();
    await page.waitForFunction(() => document.activeElement?.id === "page");
    assert.equal(await page.locator(".mode-card").count(), 9);
    const duel = page.getByRole("link", { name: /Geplant Ranked Duel/ });
    await duel.focus();
    assert.deepEqual(
      await duel.evaluate((node) => [
        node === document.activeElement,
        getComputedStyle(node).outlineStyle,
      ]),
      [true, "solid"],
    );
    await page.keyboard.press("Enter");
    await page
      .getByRole("heading", { name: "Ranked Duel", exact: true })
      .waitFor();
    await page.goto(origin);
    await page
      .getByRole("link", { name: "Training öffnen", exact: true })
      .click();
    await page.waitForURL("**/training");
    await page.goto(origin);
    const compact = page.getByRole("switch", { name: "Kompakte Ansicht" });
    await compact.check();
    await page.reload();
    assert.ok(await compact.isChecked());
    assert.equal(
      await page.getByRole("heading", { name: "Wissens-DNA" }).count(),
      0,
    );
    await compact.uncheck();
    assert.equal(
      await page
        .locator(".dash-hero .ds-button")
        .first()
        .evaluate((node) => getComputedStyle(node).transitionDuration),
      "0s",
    );

    await page.route(categoryRequests, (route) => route.abort());
    await page.reload();
    await page
      .getByRole("alert")
      .filter({ hasText: "Wissenswelten konnten nicht geladen" })
      .waitFor();
    await page
      .getByRole("status")
      .filter({ hasText: "Backend bereit" })
      .waitFor();
    await page.unroute(categoryRequests);
    await page
      .getByRole("button", { name: "Wissenswelten erneut laden" })
      .click();
    await worlds.first().waitFor();
    await context.setOffline(true);
    await page
      .getByText("Dein Browser ist offline.", { exact: false })
      .waitFor();
    await context.setOffline(false);
    await worlds.first().waitFor();

    await page.goto(origin + "/dev/dashboard");
    await page.getByText("Entwicklungsvorschau", { exact: true }).waitFor();
    await page.getByRole("heading", { name: /Nova Pilot/ }).waitFor();
    await page.getByRole("progressbar", { name: "Erfahrung" }).waitFor();
    await worlds.first().waitFor();
    await checkLayout(page, "vorschau", true);
    await page.goto(origin);
    await worlds.first().waitFor();
    await checkLayout(page, "gast", false);
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
    await api.close();
    await page.reload();
    await page
      .getByRole("status")
      .filter({ hasText: "Backend nicht erreichbar" })
      .waitFor();
    await page
      .getByRole("alert")
      .filter({ hasText: "Wissenswelten konnten nicht geladen" })
      .waitFor();
    await page.getByRole("link", { name: "Spielmodi entdecken" }).click();
    await page.waitForURL("**/play");
    assert.deepEqual(errors, []);
  },
);

test("dashboard preview and personal fixtures are absent from production", async (t) => {
  const port = await freePort();
  const server = await preview({
    root,
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await germanPage(browser);
  await page.goto("http://127.0.0.1:" + port + "/dev/dashboard");
  await page.getByRole("heading", { name: "404" }).waitFor();
  const assets = new URL("dist/assets/", web);
  for (const name of await readdir(assets)) {
    if (!name.endsWith(".js")) continue;
    assert.doesNotMatch(
      await readFile(new URL(name, assets), "utf8"),
      /Nova Pilot|DashboardPreview|\/dev\/dashboard/,
    );
  }
});

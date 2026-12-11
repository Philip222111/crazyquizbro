import assert from "node:assert/strict";
import test from "node:test";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser, germanPage } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);
test("deep links, history, guest navigation and persistent display settings", async (t) => {
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const root = fileURLToPath(new URL("../apps/web/", import.meta.url)),
    port = await freePort();
  const server = await preview({
    root,
    preview: { port, host: "127.0.0.1", strictPort: true },
  });
  t.after(() => new Promise((r) => server.httpServer.close(r)));
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await germanPage(browser);
  page.setDefaultTimeout(5000);
  const base = "http://127.0.0.1:" + port;
  for (const path of [
    "/",
    "/play",
    "/universe",
    "/universe/geografie",
    "/leaderboards",
    "/training",
    "/statistics",
    "/friends",
    "/clans",
    "/messages",
    "/events",
    "/profile",
    "/achievements",
    "/inventory",
    "/settings",
    "/shop",
    "/laboratory",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/offline",
    "/error",
    "/maintenance",
    "/system",
    "/profile/Ada",
    ...[
      "duel",
      "casual",
      "conquest",
      "royale",
      "team",
      "speedrun",
      "boss-raid",
      "private",
      "bots",
    ].map((s) => "/play/" + s),
  ]) {
    await page.goto(base + path);
    await page.locator("#page h1").waitFor();
    assert.ok(!(await page.title()).includes("nicht gefunden"));
  }
  await page.goto(base + "/play");
  await page.getByRole("link", { name: /Geplant Ranked Duel/ }).click();
  await page.goBack();
  await page.goForward();
  await page
    .getByRole("heading", { name: "Ranked Duel", exact: true })
    .waitFor();
  await page.goto(base + "/settings?bereich=Darstellung");
  const colorScheme = () =>
    page.locator("html").evaluate((root) => getComputedStyle(root).colorScheme);
  assert.equal(await colorScheme(), "dark");
  const theme = page.getByLabel("Farbschema", { exact: true });
  await theme.selectOption("light");
  await page.reload();
  assert.equal(await theme.inputValue(), "light");
  assert.equal(await colorScheme(), "light");
  await theme.selectOption("system");
  assert.equal(await colorScheme(), "light dark");
  await theme.selectOption("dark");
  await page.getByRole("switch", { name: "Sidebar einklappen" }).check();
  await page.reload();
  assert.ok(
    await page.getByRole("switch", { name: "Sidebar einklappen" }).isChecked(),
  );
  await page.getByRole("switch", { name: "Sidebar einklappen" }).uncheck();
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "/play");
    await page
      .getByRole("link", {
        name: /Fragenbestand im Trainingszentrum prüfen Training gegen Bots/,
      })
      .waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.NAV_SCREENSHOT_DIR) {
      await mkdir(process.env.NAV_SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({
        path: process.env.NAV_SCREENSHOT_DIR + "/play-" + width + ".png",
      });
    }
    if (width === 390) {
      await page.getByRole("button", { name: "Mehr" }).click();
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Mehr" }).click();
      await page
        .getByRole("dialog")
        .getByRole("link", { name: "Einstellungen" })
        .click();
      await page
        .locator("#page h1")
        .filter({ hasText: "Einstellungen" })
        .waitFor();
      assert.equal(await page.getByRole("dialog").count(), 0);
    }
  }
  for (const path of [
    "/dev/realtime",
    "/unknown",
    "/dev/design-system",
    "/dev/dashboard",
    "/dev/universe",
  ]) {
    await page.goto(base + path);
    await page.getByRole("heading", { name: "404" }).waitFor();
  }

  let polls = 0;
  await page.route("**/api/v1/platform", (route) => {
    polls++;
    return route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: {
        data: {
          maintenance: false,
          announcements: [
            { id: "test", title: "Testhinweis", message: "Inhalt " + polls },
          ],
        },
      },
    });
  });
  await page.addInitScript(() => {
    window.testVisibility = "hidden";
    Object.defineProperty(document, "visibilityState", {
      get: () => window.testVisibility,
    });
  });
  await page.clock.install();
  await page.goto(base + "/");
  await page.locator("#page h1").waitFor();
  await page.clock.runFor(60_000);
  assert.equal(polls, 0);
  const setVisibility = (visibility) =>
    page.evaluate((state) => {
      window.testVisibility = state;
      document.dispatchEvent(new Event("visibilitychange"));
    }, visibility);
  await setVisibility("visible");
  await page.getByText("Inhalt 1", { exact: true }).waitFor();
  await page.clock.runFor(30_000);
  await page.getByText("Inhalt 2", { exact: true }).waitFor();
  await setVisibility("hidden");
  await page.clock.runFor(60_000);
  assert.equal(polls, 2);
  await setVisibility("visible");
  await page.getByText("Inhalt 3", { exact: true }).waitFor();
});

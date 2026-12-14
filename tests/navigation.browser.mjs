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
  // The standalone production preview has no session endpoint.
  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({ status: 401, json: {} }),
  );
  let online = true;
  await page.route("**/api/v1/play/features", (route) =>
    route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { data: { training: true, online } },
    }),
  );
  const navigation = page.getByRole("navigation", { name: "Hauptnavigation" });
  for (const path of [
    "/",
    "/play",
    "/universe",
    "/universe/geografie",
    "/leaderboards",
    "/training",
    "/friends",
    "/shop",
    "/profile",
    "/settings",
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
  await page.getByRole("link", { name: /^Ranked / }).click();
  await page.goBack();
  await page.goForward();
  await page.waitForURL("**/play?modus=ranked");
  await page.getByText("Melde dich an, um zu spielen.").waitFor();
  await page.locator('[data-scene="ranked"][data-incoming="false"]').waitFor();
  await page.goto(base + "/settings?bereich=Allgemein");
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
  await page.evaluate(() => {
    const preferences = JSON.parse(
      localStorage.getItem("mindclash.display") ?? "{}",
    );
    localStorage.setItem(
      "mindclash.display",
      JSON.stringify({ ...preferences, collapsed: true }),
    );
  });
  await page.reload();
  assert.equal(await theme.inputValue(), "dark");
  assert.equal(
    await page.getByRole("button", { name: "Sidebar umschalten" }).count(),
    0,
  );
  assert.equal(await navigation.count(), 1);

  online = false;
  const offlineFeatures = page.waitForResponse((response) =>
    response.url().endsWith("/api/v1/play/features"),
  );
  await page.reload();
  await offlineFeatures;
  assert.deepEqual(await navigation.getByRole("link").allTextContents(), [
    "Start",
    "Spielen",
    "Wissenswelten",
  ]);
  online = true;

  // The play page focuses the selected training panel for guest entry.
  await page.goto(base + "/");
  await navigation.getByRole("link", { name: "Rangliste" }).waitFor();
  await page.keyboard.press("Tab");
  assert.equal(
    await page
      .locator(".skip")
      .evaluate((node) => node === document.activeElement),
    true,
  );
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => document.activeElement?.id === "page");
  const worlds = navigation.getByRole("link", { name: "Wissenswelten" });
  await worlds.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/universe");
  assert.equal(await worlds.getAttribute("aria-current"), "page");
  await page.waitForFunction(() => document.activeElement?.id === "page");

  const account = page.locator(".guest summary");
  await account.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await page
    .locator(".guest")
    .getByRole("link", { name: "Profil", exact: true })
    .waitFor();
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent),
    "Profil",
  );
  await page.keyboard.press("Escape");
  assert.equal(
    await account.evaluate((node) => node === document.activeElement),
    true,
  );
  assert.equal(await page.locator(".guest[open]").count(), 0);
  await account.click();
  await page.locator("#page h1").click();
  assert.equal(await page.locator(".guest[open]").count(), 0);

  for (const [width, height] of [
    [320, 740],
    [390, 844],
    [768, 1024],
    [844, 390],
    [1440, 900],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(base + "/play");
    await page
      .getByRole("link", {
        name: /^Training(?: |$)/,
      })
      .waitFor();
    await page
      .locator('[data-scene="training"][data-incoming="false"]')
      .waitFor();
    const playLink = navigation.getByRole("link", {
      name: "Spielen",
      exact: true,
    });
    await navigation.getByRole("link", { name: "Rangliste" }).waitFor();
    assert.equal(await playLink.getAttribute("aria-current"), "page");
    const dock = await navigation.boundingBox();
    const play = await playLink.boundingBox();
    // The desktop header reserves space to the right for the shop and account.
    assert.ok(dock && play);
    assert.ok(
      Math.abs(play.x + play.width / 2 - (dock.x + dock.width / 2)) < 2,
    );
    if (width <= 844) {
      assert.ok(Math.abs(dock.x + dock.width / 2 - width / 2) < 2);
      assert.ok(dock.y > height / 2 && dock.y + dock.height <= height);
    } else assert.ok(dock.y < 28 && dock.y + dock.height <= 88);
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
      assert.equal(await navigation.getByRole("link").count(), 5);
      await page.locator(".guest summary").click();
      await page
        .locator(".guest")
        .getByRole("link", { name: "Einstellungen" })
        .click();
      await page
        .locator("#page h1")
        .filter({ hasText: "Einstellungen" })
        .waitFor();
      assert.equal(await page.locator(".guest[open]").count(), 0);
    }
  }
  for (const path of [
    "/dev/realtime",
    "/unknown",
    "/dev/design-system",
    "/dev/dashboard",
    "/dev/universe",
    "/dev/training",
    "/statistics",
    "/clans",
    "/messages",
    "/events",
    "/achievements",
    "/inventory",
    "/laboratory",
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

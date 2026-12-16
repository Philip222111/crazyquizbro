import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("public lobby and play page during a cold start", async (t) => {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const vite = await createServer({
    root: fileURLToPath(web),
    define: {
      "import.meta.env.VITE_API_TIMEOUT_MS": '"60000"',
      "import.meta.env.VITE_API_URL": '"same-origin"',
    },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(8000);
  const gate = Promise.withResolvers();
  let calls = 0;
  await page.route("**/api/**", async (route) => {
    if (route.request().url().endsWith("/play/features")) {
      calls++;
      await gate.promise;
      return route.fulfill({
        json: { data: { training: true, online: true } },
      });
    }
    if (route.request().url().endsWith("/leaderboard/season"))
      return route.fulfill({
        json: {
          data: {
            start: "2026-10-01T00:00:00Z",
            end: "2027-01-01T00:00:00Z",
            rows: [],
          },
        },
      });
    if (route.request().url().endsWith("/leaderboard"))
      return route.fulfill({
        json: {
          data: [
            { id: "fixture", username: "test_player_with_long_name", displayName: "TestspielerMitLangemNamen", value: 1870, matches: 212, position: 1 },
            { id: null, username: null, displayName: null, value: 960, matches: 5, position: 2 },
          ],
        },
      });
    return route.fulfill({ status: 401, json: {} });
  });
  await page.clock.install();
  await page.goto(origin);
  await page.locator(".tip-card").waitFor();
  await page.waitForTimeout(250);
  const initial = calls;
  assert.ok(initial > 0);
  await page.clock.fastForward(31000);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await page.waitForTimeout(150);
  assert.equal(calls, initial);
  const success = page.waitForResponse(
    (r) => r.url().endsWith("/play/features") && r.ok(),
  );
  gate.resolve();
  await success;
  await page.clock.resume();
  const locker = page.locator(".flight .locker");
  await locker.focus();
  const scan = () =>
    page
      .locator(".flight-center .launch-site")
      .evaluate((node) => getComputedStyle(node, "::after").animationName);
  assert.equal(await scan(), "suit-scan");
  const rect = await locker.boundingBox();
  await page.mouse.move(700, 400);
  assert.deepEqual(await locker.boundingBox(), rect);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await scan(), "none");
  const labels = new Set();
  for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
    await page.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      locale,
    );
    await page.goto(origin + "/play");
    const summary = page.locator(".play-guide summary");
    await summary.focus();
    await summary.press("Enter");
    await page.locator(".play-guide[open] li").first().waitFor();
    assert.equal(await page.locator(".play-guide li").count(), 4);
    labels.add(await summary.innerText());
    for (const width of [1440, 360]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await summary.press("Space");
    assert.equal(await page.locator(".play-guide[open]").count(), 0);
    await page.goto(origin + "/leaderboards");
    await page.locator(".ranking-player").waitFor();
    assert.equal(await page.locator(".ranking-anonymous").count(), 1);
    assert.ok(await page.locator(".core-table").evaluate(
      (el) => el.scrollWidth <= el.clientWidth,
    ), locale);
    const tabs = page.locator(".core-standings button[aria-pressed]");
    await tabs.nth(1).click();
    await page.locator(".season-dates").waitFor();
    assert.match(await page.locator(".season-dates").innerText(), /2026.*UTC/);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await tabs.first().click();
    assert.equal(await page.locator(".season-dates").count(), 0);
  }
  assert.equal(labels.size, 6);
});

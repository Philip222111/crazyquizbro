import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { germanPage, launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

async function visibleTarget(locator) {
  await locator.waitFor();
  const target = await locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const hit = document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2,
    );
    const dock = document.querySelector(".app-nav").getBoundingClientRect();
    return {
      reachable: element.contains(hit),
      fits:
        box.left >= 0 &&
        box.right <= innerWidth &&
        box.top >= 0 &&
        box.bottom <= (element.closest(".app-nav") ? innerHeight : dock.top),
      large: box.width >= 44 && box.height >= 44,
    };
  });
  assert.deepEqual(
    target,
    { reachable: true, fits: true, large: true },
    locator.toString(),
  );
}

test("MC-R9 mobile guest can reach both launch actions, change modes and type with a resized viewport", async (t) => {
  const port = await freePort();
  const server = await createServer({
    root: fileURLToPath(web),
    define: {
      "import.meta.env.VITE_PUBLIC_TRIAL": '"true"',
      "import.meta.env.VITE_API_URL": '"same-origin"',
    },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await server.listen();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await germanPage(browser, {
    baseURL: "http://127.0.0.1:" + port,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  // Isolated guest. Never start a match or contact a real account.
  await page.route("**/api/**", (route) => {
    if (route.request().url().endsWith("/play/features"))
      return route.fulfill({
        json: { success: true, data: { online: true, training: true } },
      });
    return route.fulfill({ status: 401, json: {} });
  });

  await page.goto("/");
  const launch = page.locator(".quick-play button");
  const change = page.locator('.quick-play a[href="/play"]');
  const dock = page.locator(".app-nav");
  await launch.waitFor();
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [375, 667],
    [430, 932],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    await visibleTarget(launch);
    if (width < height) {
      await visibleTarget(change);
      await visibleTarget(page.locator(".locker"));
    }
    assert.equal(await dock.locator("a").count(), 5);
    for (const link of await dock.locator("a").all()) await visibleTarget(link);
  }

  await change.tap();
  await page.locator(".play-choice").first().waitFor();
  assert.equal(await page.locator(".play-choice").count(), 4);
  for (const mode of await page.locator(".play-choice").all())
    await visibleTarget(mode);
  await page.locator('.play-choice[href*="training"]').tap();
  await visibleTarget(page.locator(".sign-in-actions .ds-button--primary"));
  await page.goto("/login");
  const identity = page.locator('input[name="identity"]');
  await identity.tap();
  assert.ok(
    await identity.evaluate(
      (input) => parseFloat(getComputedStyle(input).fontSize) >= 16,
    ),
  );
  // Android resizes-content shrinks the layout and visual viewport together.
  await page.setViewportSize({ width: 390, height: 490 });
  await dock.waitFor({ state: "hidden" });
  await identity.fill("mobile-fixture");
  await page.setViewportSize({ width: 390, height: 844 });
  await dock.waitFor();
  assert.equal(await identity.inputValue(), "mobile-fixture");
  await dock.locator('a[href="/"]').tap();
  await visibleTarget(launch);
});

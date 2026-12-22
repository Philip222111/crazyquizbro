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

async function mobilePage(t, plugins = []) {
  const port = await freePort();
  const server = await createServer({
    root: fileURLToPath(web),
    plugins,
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
  return germanPage(browser, {
    baseURL: "http://127.0.0.1:" + port,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
}

test("MC-R9 mobile guest can reach both launch actions, change modes and type with a resized viewport", async (t) => {
  const page = await mobilePage(t);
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
  assert.equal(await page.locator(".trial-notice").count(), 0);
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
  assert.ok(await page.locator(".trial-notice").isVisible());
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
  assert.equal(await page.locator(".trial-notice").count(), 0);
});

test("MC-R10-01 protected mobile preview loads modes and worlds with its same-origin cookie", async (t) => {
  // Check the actual Cookie header at the HTTP boundary, including on retry.
  const responses = new Map([
    ["/api/v1/play/features", { online: true, training: true }],
    [
      "/api/v1/categories/tree",
      [
        {
          id: "92377b66-c72a-46dd-b5e8-f6c27589c604",
          slug: "geografie",
          name: "Geografie",
          description: "Testwelt",
          iconRef: "",
          themeColor: "",
          sortOrder: 0,
          parentId: null,
          children: [],
        },
      ],
    ],
  ]);
  const page = await mobilePage(t, [
    {
      name: "test-protected-preview",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url.startsWith("/api/")) return next();
          const data = responses.get(req.url);
          if (!data) return res.writeHead(401).end("{}");
          if (!req.headers.cookie?.split("; ").includes("preview=fixture"))
            return res.writeHead(302, { Location: "/preview-login" }).end();
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true, data }));
        });
      },
    },
  ]);
  const previewCookie = {
    name: "preview",
    value: "fixture",
    httpOnly: true,
  };
  await page.goto("/play");
  const retry = page.getByRole("button", { name: "Erneut laden" });
  async function restorePreviewAndRetry(message) {
    await page.getByText(message).waitFor();
    await visibleTarget(retry);
    await page.context().addCookies([{ ...previewCookie, url: page.url() }]);
    await retry.tap();
  }
  await restorePreviewAndRetry("Die Spielmodi konnten nicht geladen werden.");
  const modes = page.locator(".play-choice");
  await modes.first().waitFor();
  assert.equal(await modes.count(), 4);
  await page.locator('.app-nav a[href="/universe"]').tap();
  const world = page.locator('.core-world a[href="/universe/geografie"]');
  await world.tap();
  await page.waitForURL("**/universe/geografie");
  await page.getByRole("heading", { name: "Geografie" }).waitFor();
  // A fresh document forces a fresh tree request, bypassing the in-memory cache.
  await page.context().clearCookies();
  await page.goto("/universe");
  await restorePreviewAndRetry(
    "Die Wissenswelten konnten nicht geladen werden.",
  );
  await world.waitFor();
});

// Run against two built production checkouts, alternating cold anonymous navigations.
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright-core";

const checkouts = process.argv.slice(2);
if (checkouts.length !== 2)
  throw new Error("Expected baseline and redesign checkout directories");
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_EXECUTABLE,
});
const servers = [];
async function setup(checkout) {
  const root = resolve(checkout, "apps/web");
  const require = createRequire(join(root, "package.json"));
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const server = await preview({
    root,
    logLevel: "silent",
    preview: { host: "127.0.0.1", port: 0 },
  });
  servers.push(server);
  const html = await readFile(join(root, "dist/index.html"), "utf8");
  const entry = {};
  for (const [, path] of html.matchAll(
    /(?:src|href)="([/]assets[/][^"]+[.](?:css|js))"/g,
  )) {
    const bytes = await readFile(join(root, "dist", path.slice(1)));
    entry[path] = { bytes: bytes.length, gzipBytes: gzipSync(bytes).length };
  }
  return {
    origin: "http://127.0.0.1:" + server.httpServer.address().port,
    entry,
    samples: [],
  };
}
async function sample(target) {
  const context = await browser.newContext({
    viewport: { width: 412, height: 823 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
    locale: "en",
    colorScheme: "light",
    serviceWorkers: "block",
  });
  try {
    const page = await context.newPage();
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/api/")) {
        if (url.pathname.endsWith("/categories"))
          return route.fulfill({
            json: { success: true, data: [], meta: { totalPages: 1 } },
          });
        return route.fulfill({
          status: url.pathname.endsWith("/auth/me") ? 401 : 503,
          json: { success: false },
        });
      }
      if (url.origin !== target.origin) return route.abort();
      return route.continue();
    });
    await page.addInitScript(() => {
      window.metrics = { lcpMs: null, candidate: null, cls: 0 };
      new PerformanceObserver((list) => {
        const e = list.getEntries().at(-1);
        window.metrics.lcpMs = Math.round(e.startTime);
        window.metrics.candidate = e.element?.tagName ?? null;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      let firstShift = -Infinity,
        lastShift = -Infinity,
        score = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.hadRecentInput) continue;
          if (
            e.startTime - lastShift >= 1000 ||
            e.startTime - firstShift >= 5000
          ) {
            firstShift = e.startTime;
            score = 0;
          }
          lastShift = e.startTime;
          score += e.value;
          window.metrics.cls = Math.max(window.metrics.cls, score);
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 204800,
      uploadThroughput: 204800,
    });
    await page.goto(target.origin, { waitUntil: "load", timeout: 90000 });
    await page.locator(".dashboard h1").waitFor({ timeout: 45000 });
    await page.waitForLoadState("networkidle");
    await page.waitForFunction(() => window.metrics.lcpMs !== null);
    await page.waitForTimeout(1500);
    return await page.evaluate(() => {
      const assets = performance
        .getEntriesByType("resource")
        .filter((e) => e.name.startsWith(location.origin + "/assets/"));
      const sum = (name) => assets.reduce((total, e) => total + e[name], 0);
      return {
        ...window.metrics,
        assetRequests: assets.length,
        encodedAssetBytes: sum("encodedBodySize"),
        decodedAssetBytes: sum("decodedBodySize"),
      };
    });
  } finally {
    await context.close();
  }
}
try {
  const targets = [];
  for (const path of checkouts) targets.push(await setup(path));
  for (let pass = 0; pass < 3; pass++) {
    for (const target of pass % 2 === 0 ? targets : targets.toReversed())
      target.samples.push(await sample(target));
  }
  console.log(
    JSON.stringify(
      { chromium: browser.version(), before: targets[0], after: targets[1] },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await Promise.all(
    servers.map((s) => new Promise((done) => s.httpServer.close(done))),
  );
}

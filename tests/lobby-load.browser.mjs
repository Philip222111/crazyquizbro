import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { launchBrowser } from "./browser-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { build, preview } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("D03 mobile first visit defers online progress and profile art", async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), "mc-guest-load-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const options = {
    root: fileURLToPath(web),
    logLevel: "error",
    build: { outDir },
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    // Intercept before the static server. Playwright routing disables HTTP cache.
    plugins: [
      {
        name: "local-guest-fixture",
        configurePreviewServer(server) {
          server.middlewares.use("/api", (request, response) => {
            const enabled = request.url.endsWith("/play/features");
            response.writeHead(enabled ? 200 : 401, {
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            });
            response.end(
              JSON.stringify(
                enabled ? { data: { training: true, online: true } } : {},
              ),
            );
          });
        },
      },
    ],
  };
  await build(options);
  const server = await preview({
    ...options,
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const origin = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const deferred = new Set();
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    if (browser.browserType().name() === "chromium") {
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    }
    for (const cache of ["empty", "warm"]) {
      await page.goto(origin, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => {
        const btn = document.querySelector(".quick-play button");
        if (!btn || btn.disabled) return false;
        const rect = btn.getBoundingClientRect();
        return btn.contains(
          document.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
          ),
        );
      });
      const readyMs = await page.evaluate(() => Math.round(performance.now()));
      await page.evaluate(() => document.fonts.ready.then(() => {}));
      await page.locator(".flight-account a").first().waitFor();
      const { js, transfer, extra } = await page.evaluate(() => {
        const files = performance.getEntriesByType("resource");
        return {
          js: files
            .filter((f) => f.name.endsWith(".js"))
            .reduce((sum, f) => sum + f.decodedBodySize, 0),
          transfer: files.reduce((sum, f) => sum + f.transferSize, 0),
          extra: files
            .filter((f) =>
              /\/(CoreOnlinePages|ProfileArt)-.+\.js$/.test(f.name),
            )
            .map((f) => new URL(f.name).pathname),
        };
      });
      for (const file of extra) deferred.add(file);
      t.diagnostic(JSON.stringify({ cache, readyMs, js, transfer }));
    }
    await context.close();
  }
  assert.deepEqual([...deferred], []);
});

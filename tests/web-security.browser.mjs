import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { webHeaders } from "../apps/web/hosting.ts";
import { launchBrowser } from "./browser-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { build, preview } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("production pages load with the hosted same-origin policy", async (t) => {
  const outDir = await mkdtemp(join(tmpdir(), "mindclash-policy-"));
  t.after(() => rm(outDir, { recursive: true, force: true }));
  const options = {
    root: fileURLToPath(web),
    logLevel: "error",
    build: { outDir },
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
  };
  await build(options);
  const headers = Object.fromEntries(
    webHeaders("same-origin").map(({ key, value }) => [key, value]),
  );
  const server = await preview({
    ...options,
    preview: { host: "127.0.0.1", port: 0, strictPort: true, headers },
  });
  t.after(() => server.close());
  const baseURL = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.policyBlocks = [];
    document.addEventListener("securitypolicyviolation", (event) =>
      window.policyBlocks.push(event.effectiveDirective),
    );
  });
  await page.route("**/api/**", (route) => {
    assert.equal(new URL(route.request().url()).origin, baseURL);
    if (route.request().url().endsWith("/play/features"))
      return route.fulfill({
        json: { data: { training: true, online: true } },
      });
    return route.fulfill({ status: 401, json: {} });
  });
  for (const [path, selector] of [
    ["/login", 'input[type="password"]'],
    ["/play", '.mode-gallery a[href="/play?modus=training"]'],
    ["/play?modus=training", ".core-configuration"],
    ["/settings", ".settings-nav"],
  ]) {
    const response = await page.goto(path);
    assert.equal(
      response.headers()["content-security-policy"],
      headers["Content-Security-Policy"],
    );
    await page.locator(selector).first().waitFor({ timeout: 10000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    assert.deepEqual(await page.evaluate(() => window.policyBlocks), [], path);
    assert.deepEqual(errors, [], path);
  }
});

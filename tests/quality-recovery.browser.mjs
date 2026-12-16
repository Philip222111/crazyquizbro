import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
test("Public help, route failure recovery and offline bootstrap work in six languages", async (t) => {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const vite = await createServer({
    root: fileURLToPath(web),
    define: {
      "import.meta.env.VITE_API_URL": '"same-origin"',
      "import.meta.env.VITE_PRIVACY_URL":
        '"https://docs.example.invalid/privacy"',
      "import.meta.env.VITE_TERMS_URL": '"http://docs.example.invalid/terms"',
      "import.meta.env.VITE_CONTACT_URL":
        '"https://user@docs.example.invalid/contact"',
    },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 320, height: 640 },
    baseURL: origin,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  await page.route("**/api/**", (route) =>
    route.request().url().endsWith("/mail-status")
      ? route.fulfill({ json: { success: true, data: { available: true } } })
      : route.fulfill({ status: 401, json: {} }),
  );
  await page.goto("/register");
  await page.locator('form a[href="/help"]').waitFor();
  const titles = new Set();
  for (const lang of ["en", "de", "fr", "it", "es", "pt"]) {
    await page.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      lang,
    );
    await page.goto("/help");
    await page
      .locator('a[href="https://docs.example.invalid/privacy"]')
      .waitFor();
    titles.add(await page.locator("article h1").textContent());
    assert.equal(
      await page.locator('article a[href*="docs.example.invalid"]').count(),
      1,
    );
    assert.ok(
      await page.evaluate(async () => {
        await document.fonts.ready;
        return document.documentElement.scrollWidth <= innerWidth;
      }),
      lang,
    );
  }
  assert.equal(titles.size, 6);
  const chunk = /\/src\/(match\/MatchPage|quizshow\/QuizshowPage)\.tsx/;
  await page.route(chunk, (r) => r.abort());
  for (const path of ["/match/example", "/quizshow/example"]) {
    await page.goto(path);
    await page.locator('main a[href="/play"]').waitFor();
    assert.equal(await page.locator("main button").count(), 1);
  }
  const main = /\/src\/main\.tsx/;
  await page.route(main, (r) => r.abort());
  await page.goto("/");
  const reload = page.getByRole("button", { name: "Recarregar o jogo" });
  await reload.waitFor();
  assert.ok(await reload.evaluate((el) => el === document.activeElement));
  await page.unroute(main);
  await reload.click();
  await page.locator(".app-nav").waitFor();
});

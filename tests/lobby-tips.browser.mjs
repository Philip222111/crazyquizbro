import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));

test("Lobby tips use the supplied list, shuffle without repeats, and respect pause and motion preferences", async (t) => {
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const port = await freePort();
  const server = await preview({
    root: fileURLToPath(web),
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  // No user account or game backend needed to exercise this local lobby widget.
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/play/features"))
      return route.fulfill({
        json: { data: { training: true, online: false } },
      });
    return route.fulfill({ status: 401, json: {} });
  });
  await page.goto("http://127.0.0.1:" + port);
  const card = page.locator(".tip-card");
  const text = card.locator("p");
  const bar = card.locator(".tip-track > div");
  const toggle = card.locator(".tip-toggle");
  const next = card.locator("button:last-child");
  await toggle.waitFor();
  const first = await text.innerText();
  const elapsed = () =>
    bar.evaluate((node) => node.getAnimations()[0].currentTime);
  assert.equal(
    await bar.evaluate(
      (node) => node.getAnimations()[0].effect.getTiming().duration,
    ),
    8000,
  );
  await toggle.press("Space");
  assert.equal(await toggle.getAttribute("aria-label"), "Resume tips");
  const frozen = await elapsed();
  await page.waitForTimeout(200);
  assert.equal(await elapsed(), frozen);
  await toggle.press("Enter");
  await page.waitForFunction(
    (old) => document.querySelector(".tip-card p").textContent !== old,
    first,
    { timeout: 10500 },
  );
  const second = await text.innerText();
  await next.press("Enter");
  assert.notEqual(await text.innerText(), second);
  assert.ok((await elapsed()) < 1500);
  assert.ok(await next.evaluate((node) => node.matches(":focus-visible")));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  assert.ok(
    await card.locator("h2").evaluate(
      (heading) => heading.clientHeight < 2 * parseFloat(getComputedStyle(heading).lineHeight),
    ),
  );
  assert.ok(await card.evaluate((node) => node.scrollWidth <= node.clientWidth));

  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle.waitFor({ state: "hidden" });
  assert.equal(await bar.evaluate((node) => node.getAnimations().length), 0);
  const original = await readFile(
    new URL("../docs/requirements/sources/LOBBY_TIPS.md", import.meta.url),
    "utf8",
  );
  const supplied = Array.from(
    original.matchAll(/^\d+\. (.+)$/gm),
    (match) => match[1],
  );
  assert.equal(supplied.length, 100);
  for (const [locale, width] of [
    ["de", 320],
    ["fr", 1001],
    ["en", 1440],
    ["it", 768],
    ["pt", 390],
    ["es", 1280],
  ]) {
    await page.setViewportSize({ width, height: 850 });
    await page.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      locale,
    );
    await page.reload();
    await next.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const { default: catalog } = await import(
      new URL("src/i18n/locales/" + locale + ".ts", web).href
    );
    const translated = supplied.map(
      (_, index) => catalog["lobby.tip." + String(index + 1).padStart(3, "0")],
    );
    if (locale === "de") assert.deepEqual(translated, supplied);
    assert.equal(new Set(translated).size, 100);
    const sequence = await card.evaluate(async (node) => {
      const values = [];
      const button = node.querySelector("button:last-child");
      for (let i = 0; i <= 100; i++) {
        const paragraph = node.querySelector("p");
        if (
          paragraph.scrollWidth > paragraph.clientWidth + 1 ||
          node.scrollWidth > node.clientWidth + 1
        )
          throw Error("overflow");
        values.push(paragraph.textContent);
        button.click();
        await Promise.resolve();
      }
      return values;
    });
    assert.deepEqual(new Set(sequence.slice(0, 100)), new Set(translated));
    assert.notDeepEqual(sequence.slice(0, 100), translated);
    assert.notEqual(sequence[99], sequence[100]);
    assert.equal(await toggle.isVisible(), false);
  }
  await page.evaluate(() =>
    localStorage.setItem(
      "mindclash.display",
      JSON.stringify({ motion: "off" }),
    ),
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await next.waitFor();
  assert.equal(await toggle.isVisible(), false);
  assert.equal(await bar.evaluate((node) => node.getAnimations().length), 0);
});

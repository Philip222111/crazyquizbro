import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { dailyPuzzle } from "../apps/server/src/game/daily-puzzle.ts";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("UTC rotation, tab-only practice and server explanation in two time zones", async (t) => {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  for (const [timezoneId, expected] of [
    ["America/Los_Angeles", "4:00 PM"],
    ["Asia/Tokyo", "9:00 AM"],
  ]) {
    const context = await browser.newContext({
      timezoneId,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      baseURL: origin,
    });
    let now = Date.UTC(2026, 11, 18, 23, 55);
    const start = dailyPuzzle(now);
    const midnight = Date.UTC(2026, 11, 19);
    await context.route("**/api/**", (route) => {
      const path = route.request().url();
      const send = (data) => route.fulfill({ json: { data } });
      if (path.endsWith("/play/features"))
        return send({ online: false, training: true });
      if (path.endsWith("/play/daily")) {
        const { question, reveal } = dailyPuzzle(now);
        if (route.request().method() === "POST") {
          const { day, choice } = route.request().postDataJSON();
          assert.equal(day, question.day);
          return send({ ...reveal, right: choice === reveal.correct });
        }
        return send(question);
      }
      return route.fulfill({ status: 401, json: {} });
    });
    const [first, second] = await Promise.all([
      context.newPage(),
      context.newPage(),
    ]);
    for (const page of [first, second]) {
      page.setDefaultTimeout(12000);
      await page.clock.install({ time: new Date(now) });
      await page.goto("/");
      await page.locator(".daily-grid button").first().waitFor();
      const time = page.locator(".daily-card time");
      assert.equal(
        await time.getAttribute("datetime"),
        new Date(midnight).toISOString(),
      );
      assert.ok(
        (await time.innerText()).includes(expected),
        await time.innerText(),
      );
      assert.equal(await page.locator(".daily-feedback [role=status]").textContent(), "");
    }
    const tips = first.locator(".tip-card");
    const introduction = await tips.locator("p").innerText();
    assert.match(introduction, /first answer/i);
    const advance = tips.locator("button:last-child");
    await advance.press("Enter");
    assert.notEqual(await tips.locator("p").innerText(), introduction);
    assert.ok(
      await advance.evaluate((button) => button.matches(":focus-visible")),
    );
    await first.locator(".daily-grid button").first().press("Enter");
    const result = first.locator(".daily-card [role=status] .daily-reason");
    await result.waitFor();
    assert.ok((await result.innerText()).includes(start.reveal.equation));
    await first.reload();
    await result.filter({ hasText: start.reveal.equation }).waitFor();
    assert.notEqual(await tips.locator("p").innerText(), introduction);
    assert.equal(
      await second.locator(".daily-grid [aria-disabled=false]").count(),
      4,
    );
    now = midnight;
    for (const page of [first, second]) {
      await page.clock.fastForward(301000);
      await page
        .locator('.daily-card time[datetime="2026-12-20T00:00:00.000Z"]')
        .waitFor();
      assert.equal(
        await page.locator(".daily-grid [aria-disabled=false]").count(),
        4,
      );
      assert.equal(await page.locator(".daily-feedback [role=status]").textContent(), "");
    }
    await context.close();
  }
});

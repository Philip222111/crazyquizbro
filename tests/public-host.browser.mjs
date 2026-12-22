import test from "node:test";
import assert from "node:assert/strict";
import { launchBrowser } from "./browser-fixture.mjs";
import { supportedLocales } from "../packages/shared/dist/index.js";

const base = "https://crazyquizbro-beryl.vercel.app";
test(
  "HOST-03 public domain has all worlds, test labels and operable quick start",
  {
    skip: process.env.MINDCLASH_PUBLIC_SMOKE !== "1",
    timeout: 150000,
  },
  async (t) => {
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(65000);
    let worlds;
    await t.test("catalog reachable and complete", async () => {
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => r.url() === base + "/api/v1/categories/tree",
        ),
        page.goto(base + "/universe"),
      ]);
      assert.equal(response.status(), 200);
      worlds = (await response.json()).data;
      assert.equal(new Set(worlds.map((w) => w.slug)).size, 24);
      assert.equal(worlds.length, 24);
    });
    await t.test("equal counts in all six languages", () => {
      assert.ok(worlds?.length);
      for (const topic of worlds.flatMap((w) => [w, ...w.children])) {
        const counts = supportedLocales.map(
          (l) => topic.trainingCounts[l] ?? 0,
        );
        assert.equal(new Set(counts).size, 1, topic.slug);
      }
    });
    await t.test("release target of 1000 playable questions per world", () => {
      assert.ok(worlds?.length);
      const short = worlds.filter((w) =>
        supportedLocales.some((l) => !(w.trainingCounts[l] >= 1000)),
      );
      assert.deepEqual(
        short.map((w) => w.slug),
        [],
      );
    });
    const notices = new Set();
    for (const code of supportedLocales) {
      await t.test(code + " trial notice", async () => {
        await page.locator(".top-language select").selectOption(code);
        await page.waitForFunction(
          (l) => document.documentElement.lang.startsWith(l),
          code,
        );
        notices.add(await page.locator(".trial-notice").innerText());
      });
      await t.test(code + " fits viewport", async () => {
        assert.equal(await page.locator("html").getAttribute("lang"), code);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      });
    }
    await t.test("distinct trial labels", () => assert.equal(notices.size, 6));
    await t.test(
      "quick start actionable without creating a match",
      async () => {
        await page.goto(base);
        const start = page.locator(".quick-play button");
        await start.click({ trial: true });
        assert.equal(await page.locator(".trial-notice").count(), 0);
        await page.setViewportSize({ width: 1366, height: 768 });
        await start.click({ trial: true });
      },
    );
  },
);

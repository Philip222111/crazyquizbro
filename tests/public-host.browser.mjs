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
    const tree = page.waitForResponse(
      (r) => r.url() === base + "/api/v1/categories/tree",
    );
    await page.goto(base + "/universe");
    const response = await tree;
    assert.equal(response.status(), 200);
    const { data } = await response.json();
    assert.equal(data.length, 24);
    const notices = new Set();
    for (const code of supportedLocales) {
      assert.ok(
        data.every((w) => w.trainingCounts[code] >= 1000),
        code,
      );
      await page.locator(".top-language select").selectOption(code);
      await page.waitForFunction(
        (l) => document.documentElement.lang.startsWith(l),
        code,
      );
      notices.add(await page.locator(".trial-notice").innerText());
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.equal(notices.size, 6);
    await page.goto(base);
    const start = page.locator(".quick-play button");
    await start.click({ trial: true });
    await page.setViewportSize({ width: 1366, height: 768 });
    await start.click({ trial: true });
  },
);

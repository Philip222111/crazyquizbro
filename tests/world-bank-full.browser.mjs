import assert from "node:assert/strict";
import test from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
import { supportedLocales } from "../packages/shared/dist/index.js";

const port = Number(process.env.WORLD_PREVIEW_PORT);
test(
  "All 24 draft worlds offer 1000 questions per language and preserve the language on guest entry",
  {
    skip: !port || process.env.WORLD_PREVIEW_FULL !== "1",
    timeout: 90000,
  },
  async (t) => {
    assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 375, height: 800 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(18000);
    const tree = page.waitForResponse(
      (r) => new URL(r.url()).pathname.endsWith("/categories/tree") && r.ok(),
    );
    await page.goto("http://127.0.0.1:" + port + "/universe");
    await page
      .getByText(/TEST · Drafts/)
      .first()
      .waitFor();
    const { data } = await (await tree).json();
    assert.equal(data.length, 24);
    for (const world of data) {
      for (const locale of supportedLocales) {
        assert.equal(
          world.trainingCounts[locale],
          1000,
          world.slug + "/" + locale,
        );
      }
    }
    const trigger = page.locator(".top-language select");
    await trigger.selectOption("de");
    await page.waitForFunction(() =>
      document.documentElement.lang.startsWith("de"),
    );
    await page.locator(".core-world > a").first().click();
    const language = trigger;
    await language.waitFor();
    assert.equal(await language.locator("option").count(), 6);
    assert.equal(await language.inputValue(), "de");
    await language.selectOption("fr");
    await page.waitForFunction(() => document.documentElement.lang === "fr");
    await page.locator(".core-world-actions a").click();
    await page.locator(".mode-entry button").first().click();
    await page
      .locator(".core-setup [role=status]")
      .filter({ hasText: /1.?000/ })
      .first()
      .waitFor();
    assert.equal(
      await page.locator("html").getAttribute("lang"),
      "fr",
    );
    await page.locator(".core-setup select").nth(1).selectOption("20");
    await page.locator(".core-setup > button").last().click();
    await page.locator(".match-answer").first().waitFor();
    await page
      .locator(
        '.environment[data-quiet="true"][data-animated="false"] [data-scene="training"]',
      )
      .waitFor();
    assert.equal(await page.locator(".environment i").count(), 0);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  },
);

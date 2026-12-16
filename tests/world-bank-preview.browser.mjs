import assert from "node:assert/strict";
import test from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser } from "./browser-fixture.mjs";
import { contentLocales } from "../scripts/question-content.mjs";

test(
  "Guest training serves all six question languages in the isolated preview",
  { skip: process.env.TEST_WORLD_PREVIEW !== "1", timeout: 150000 },
  async (t) => {
    const browser = await launchBrowser();
    t.after(() => browser.close());
    for (const language of contentLocales) {
      const context = await browser.newContext({
        viewport: { width: language === "de" ? 1280 : 320, height: 800 },
        reducedMotion: "reduce",
      });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        await page.addInitScript(
          (locale) => localStorage.setItem("mindclash.locale", locale),
          language,
        );
        await page.goto("http://127.0.0.1:5175/universe");
        await page.locator(".core-world").first().waitFor();
        assert.equal(await page.locator(".core-world a p").count(), 24);
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
        );
        const result = await new AxeBuilder({ page }).analyze();
        assert.deepEqual(
          result.violations.map((v) => v.id),
          [],
        );
        const link = page.locator('a[href="/universe/handwerk"]');
        await link.focus();
        await link.press("Enter");
        await page.locator(".core-world-actions a").click();
        await page.locator(".core-configuration button").first().click();
        await page
          .locator(".core-setup [role=status]")
          .filter({ hasText: /5/ })
          .waitFor();
        const selections = page.locator(".core-setup select");
        assert.equal(await page.locator("html").getAttribute("lang"), language);
        assert.equal(await selections.nth(1).inputValue(), "5");
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
        );
        await page.locator(".core-setup > button").last().click();
        await page.locator(".match-answer").first().click();
        t.diagnostic(language + " guest answered");
      } finally {
        await context.close();
      }
    }
  },
);

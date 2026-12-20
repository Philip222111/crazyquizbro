import { checkAction } from "./action-style.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { guestTraining } from "./guest-training-fixture.mjs";
import { soloPresets } from "../packages/shared/dist/training.js";

test(
  "six isolated guests finish solo presets and review five answers",
  { timeout: 180000 },
  async (t) => {
    const port = await freePort();
    const base = "http://127.0.0.1:" + port;
    const languages = ["en", "de", "fr", "pt", "es", "it"];
    await guestTraining(t, port, base, languages);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    await Promise.all(
      languages.map(async (language, i) => {
        const preset = i % 2 ? "relaxed" : "sprint";
        const context = await browser.newContext({
          viewport: { width: i % 3 ? 390 : 1440, height: 860 },
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        page.setDefaultTimeout(20000);
        await page.addInitScript(
          (lang) => localStorage.setItem("mindclash.locale", lang),
          language,
        );
        await page.goto(base + "/play?modus=training");
        await page.locator(".mode-entry .ds-actions button").click();
        await page
          .locator(".core-form select:has(option[value=sprint])")
          .selectOption(preset);
        const fits = async () =>
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            language,
          );
        await fits();
        if (preset === "relaxed") {
          await page.locator(".core-form select").filter({
            has: page.getByText("20", { exact: true }),
          }).selectOption({label: "5"});
        }
        await page.reload();
        assert.equal(await page.locator(".core-form select").first().inputValue(), preset);
        const [sent] = await Promise.all([
          page.waitForRequest(r => r.method() === "POST" && r.url().endsWith("/training/matches")),
          page.locator(".core-setup > button.ds-button--primary").click(),
        ]);
        const { config } = sent.postDataJSON();
        assert.equal(config.questionCount, 5);
        assert.equal(config.language, language);
        assert.equal(config.answerMs, soloPresets[preset].answerMs);
        assert.deepEqual(config.bots, []);
        for (let n = 0; n < 5; n++) {
          const answer = page
            .locator('.match-answer[aria-disabled="false"]')
            .first();
          await answer.click();
          await page.locator(".answer-reveal").first().waitFor();
          await fits();
          await answer.waitFor({ state: "hidden" });
        }
        const replay = page.locator(".match-finish .result-actions .ds-button--primary");
        await checkAction(replay, "primary");
        await checkAction(page.locator(".match-finish .match-return"), "outline");
        if (page.viewportSize().width >= 1000) {
          assert.ok(await replay.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight), language);
        }
        if (process.env.RESULT_SHOTS) {
          await page.screenshot({path: process.env.RESULT_SHOTS + "/" + language + ".png"});
        }
        await page.locator(".answer-review summary").click();
        assert.equal(await page.locator(".answer-review li").count(), 5);
        await fits();
        const completed = new URL(page.url()).pathname;
        if (i === 0) {
          const previous = page.url();
          await replay.click();
          await page.waitForURL(url => url.href !== previous && url.pathname.startsWith("/match/"));
          await page.locator(".match-answer").first().waitFor();
        }
        await page.goto(base + "/shop");
        await page.locator(".budget-filter input").check();
        await fits();
        if (i === 1) {
          await page.goto(base);
          const last = page.locator(".flight-account .flight-login");
          await last.waitFor();
          await page.reload();
          assert.equal(await last.getAttribute("href"), completed);
          await page.getByText(/wiederhergestellten Tab/).waitFor();
          const cleanTab = async () => {
            const other = await context.newPage();
            await other.goto(base);
            await other.locator('.flight-account a[href="/login"]').waitFor();
            assert.equal(await other.locator(".flight-account .flight-login").count(), 0);
            assert.equal(await other.evaluate(() => Object.keys(sessionStorage).some(key=>key.startsWith("mindclash.guestResult."))),false);
            return other;
          };
          const other = await cleanTab();
          await page.locator('.flight-account a[href="/login"]').click();
          await page.locator('main [name="identity"]').waitFor();
          await page.close();
          await (await cleanTab()).close();
          await other.close();
          await context.close();
          return;
        }
        await context.close();
      }),
    );
  },
);

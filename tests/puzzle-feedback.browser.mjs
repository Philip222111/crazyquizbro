import assert from "node:assert/strict";
import test from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
const port = Number(process.env.WORLD_PREVIEW_PORT);
test(
  "Mobile mask questions have equal SVG cells and a single localized explanation after answering",
  {
    skip: !port || process.env.WORLD_PREVIEW_FULL !== "1",
    timeout: 60000,
  },
  async (t) => {
    assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(18000);
    await page.addInitScript(() =>
      localStorage.setItem("mindclash.locale", "de"),
    );
    await page.goto(
      "http://127.0.0.1:" +
        port +
        "/universe/mystery/mystery-optische-taeuschungen",
    );
    await page.locator(".core-world-actions a").click();
    await page.locator(".mode-entry button").first().click();
    await page.locator(".core-setup select").nth(2).selectOption("hard");
    await page.locator(".core-setup > button").last().click();
    const first = page.locator(".match-answer[aria-disabled=false]").first();
    await first.waitFor();
    assert.equal(await page.locator(".answer-reveal").count(), 0);
    assert.equal(
      await page.locator(".match-question-heading h1 .puzzle-strip").count(),
      4,
    );
    assert.equal(await page.locator(".match-answer .puzzle-strip").count(), 4);
    assert.ok(
      await page
        .locator(".match-answer .puzzle-strip")
        .evaluateAll((strips) =>
          strips.every(
            (s) =>
              s.getAttribute("aria-label")?.includes("Feld") &&
              s.querySelectorAll("rect").length === 10 &&
              s.getBoundingClientRect().width >= 100,
          ),
        ),
    );
    await first.press("Enter");
    const reason = page.locator(".answer-reveal .match-explanation p");
    await reason.waitFor();
    assert.equal(await reason.getAttribute("lang"), "de");
    assert.match(await reason.innerText(), /Licht/);
    assert.equal(await page.locator(".answer-reveal").count(), 1);
    assert.equal(
      await page.locator(".answer-reveal strong .puzzle-strip").count(),
      1,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  },
);

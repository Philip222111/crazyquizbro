import { checkAction, checkSelection } from "./action-style.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
import { cosmetics, slots } from "../packages/shared/dist/game.js";
import AxeBuilder from "@axe-core/playwright";
import { freePort } from "./system-fixture.mjs";
import { guestTraining } from "./guest-training-fixture.mjs";

test(
  "Guest earns coins in five rounds, tries all cosmetics, buys and equips an item in the isolated preview",
  { timeout: 180000 },
  async (t) => {
    const external = process.env.WORLD_PREVIEW_PORT;
    const port = external ? Number(external) : await freePort();
    assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
    const base = "http://127.0.0.1:" + port;
    if (!external) await guestTraining(t, port, base);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await browser.newContext({
      viewport: { width: 390, height: 800 },
      reducedMotion: "reduce",
    });
    const p = await context.newPage();
    p.setDefaultTimeout(22000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base);
    if (external)
      await p
        .locator("aside,div[role=status]")
        .filter({ hasText: "TEST · Drafts" })
        .first()
        .waitFor();
    await p.locator('.flight[data-suit="0"] .locker').waitFor();
    const starts = [];
    p.on("request", (request) => {
      if (
        request.method() === "POST" &&
        request.url().endsWith("/training/matches")
      )
        starts.push(request.postDataJSON().config);
    });
    await p.locator(".quick-play button").click();
    await p.waitForURL("**/match/*");
    assert.equal(starts.length, 1);
    assert.equal(starts[0].questionCount, 5);
    assert.equal(starts[0].language, "en");
    assert.equal(starts[0].bots.length, 1);
    for (let i = 0; i < 5; i++) {
      const choice = p.locator('.match-answer[aria-disabled="false"]').first();
      await choice.click();
      await choice.waitFor({ state: "hidden" });
    }
    const stats = p.locator(".match-finish .match-rules dd");
    await stats.first().waitFor();
    const [right, wrong] = (await stats.allTextContents()).map(Number);
    const total = right * 10 + wrong * 4;
    assert.equal(right + wrong, 5);
    await p.locator(".answer-review summary").click();
    assert.equal(await p.locator(".answer-review li").count(), 5);
    assert.equal(
      await p.locator('.answer-review li[data-result="CORRECT"]').count(),
      right,
    );
    await p.locator('.match-finish a[href="/shop"]').click();
    await p
      .locator(".wallet .credits")
      .filter({ hasText: String(total) })
      .waitFor();
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      0,
    );
    const violations = (
      await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa"])
        .analyze()
    ).violations;
    assert.deepEqual(
      violations.map((v) => v.id),
      [],
    );
    const budget = p.getByLabel("Only affordable new items");
    await budget.check();
    const affordable = cosmetics.filter(
      (item) => item.slot === "suit" && item.price > 0 && item.price <= total,
    );
    assert.equal(await p.locator(".item-tile").count(), affordable.length);
    assert.equal(
      await p.locator(".remaining-budget .credits").innerText(),
      String(total - 20),
    );
    await budget.uncheck();
    let count = 0;
    for (const [i, slot] of slots.entries()) {
      await p.locator(".filters button").nth(i).click();
      const tiles = await p.locator(".item-tile").all();
      assert.equal(
        tiles.length,
        cosmetics.filter((c) => c.slot === slot && c.price > 0).length,
      );
      for (const tile of tiles) {
        await tile.click();
        assert.equal(await tile.getAttribute("aria-pressed"), "true");
        count++;
      }
    }
    assert.equal(count, 100);
    await p.locator(".filters button").nth(slots.indexOf("suit")).click();
    await p.locator('[data-item="suit.ion"]').click();
    const buy = p.locator("button.shop-buy");
    await checkAction(buy, "primary");
    await checkSelection(p.locator(".market-tabs"));
    await buy.click();
    await p.locator(".withdraw").click();
    assert.equal(
      await p.locator(".wallet .credits").innerText(),
      String(total),
    );
    await buy.click();
    await buy.click();
    await p.locator(".purchase-saved").waitFor();
    assert.equal(
      await p.locator(".wallet .credits").innerText(),
      String(total - 20),
    );
    await budget.check();
    assert.equal(await p.locator('[data-item="suit.ion"]').count(), 0);
    await p
      .getByText("No new items in this category fit your budget.")
      .waitFor();
    await budget.uncheck();
    await p.reload();
    await p.locator(".wearing").waitFor();
    await p.locator(".market-tabs button").nth(1).click();
    await p.locator('[data-item="suit.classic"]').waitFor();
    assert.equal(await p.locator(".item-tile").count(), 2);
    await p.locator('[data-item="suit.classic"]').click();
    await buy.click();
    await p.locator(".purchase-saved").waitFor();
    await p.locator('[data-item="suit.ion"]').click();
    await buy.click();
    await p.locator(".purchase-saved").waitFor();
    assert.equal(
      await p.locator(".wallet .credits").innerText(),
      String(total - 20),
    );
    await p.locator(".wallet").click();
    await p.locator(".coin-store").waitFor();
    assert.equal(await p.locator(".coin-store .pack").count(), 4);
    assert.equal(
      await p.locator(".coin-store :is(button,a,input,form)").count(),
      0,
    );
    await p.locator(".shop-top a").click();
    await p.locator('.flight[data-suit="1"] .pilot').waitFor();
    await p
      .locator(".flight-center[data-new-outfit=true] .suit-name [role=status]")
      .waitFor();
    await p.setViewportSize({ width: 320, height: 568 });
    assert.ok(
      await p.locator(".quick-play button").evaluate((button) => {
        const rect = button.getBoundingClientRect();
        return button.contains(
          document.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
          ),
        );
      }),
    );
    await p.reload();
    await p
      .locator('.flight[data-suit="1"] .flight-center[data-new-outfit=false]')
      .waitFor();
    assert.deepEqual(errors, []);
  },
);

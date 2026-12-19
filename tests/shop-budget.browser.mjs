import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("K08 estimates use fresh quotes, never require history and observe purchases from a separate tab", async (t) => {
  const port = await freePort();
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    baseURL: "http://127.0.0.1:" + port,
  });
  context.setDefaultTimeout(10000);
  const errors = [];
  context.on("weberror", (event) => errors.push(event.error().message));
  const account = {
    id: "test-budget",
    username: "test",
    displayName: "Test budget",
    role: "PLAYER",
    guest: true,
  };
  let inventory = {
    balance: 0,
    owned: [],
    outfit: {},
    prices: { "suit.ion": 160 },
  };
  const purchases = [];
  let offline = false;
  let training = true;
  await context.route("**/api/**", (route) => {
    const request = route.request();
    const path = request.url();
    const ok = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/auth/me")) return ok(account);
    if (path.endsWith("/play/features")) return ok({ training, online: true });
    if (path.endsWith("/play/shop")) {
      if (offline) return route.fulfill({ status: 503, json: {} });
      if (request.method() === "POST") {
        const command = request.postDataJSON();
        purchases.push(command);
        const price = inventory.prices["suit.ion"];
        if (command.expectedPrice !== price)
          return route.fulfill({ status: 409, json: {} });
        inventory = {
          ...inventory,
          balance: inventory.balance - price,
          owned: ["suit.ion"],
          outfit: { suit: "suit.ion" },
        };
      }
      return ok(inventory);
    }
    return route.fulfill({ status: 401, json: {} });
  });
  const page = await context.newPage();
  const estimate = page.locator(".shop-estimate");
  const gap = page.locator(".missing .credits");
  await page.goto("/shop");
  for (const [locale, plural, width] of [
    ["en", "games", 390],
    ["de", "Partien", 320],
    ["fr", "parties", 390],
    ["it", "partite", 768],
    ["es", "partidas", 1440],
    ["pt", "partidas", 320],
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      locale,
    );
    await page.reload();
    assert.equal(await gap.innerText(), "160");
    assert.equal(
      await estimate.locator("strong").innerText(),
      "≈ 2–3 " + plural,
    );
    assert.match(await estimate.innerText(), /4.+8.+10.+64–98/s);
    assert.equal(
      await page.locator('[data-item="suit.ion"] .credits').innerText(),
      "160",
    );
    await page.locator("a.shop-buy").focus();
    assert.ok(
      await page.locator("a.shop-buy").evaluate((el) => el.matches(":focus")),
    );
    if (locale === "pt") {
      await page.emulateMedia({ forcedColors: "active" });
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      locale,
    );
    await page.locator('[data-item="suit.lynx"]').focus();
    await page.keyboard.press("Enter");
    assert.equal(await gap.innerText(), "40");
    assert.match(await estimate.innerText(), /^≈ 1 /);
  }
  await page.emulateMedia({ forcedColors: "none" });
  await page.setViewportSize({ width: 390, height: 844 });
  training = false;
  await page.reload();
  await page.locator("a.shop-buy").waitFor();
  assert.equal(await estimate.count(), 0);
  training = true;
  offline = true;
  await page.reload();
  await page.locator(".shop-error").waitFor();
  assert.equal(await estimate.count(), 0);
  offline = false;
  inventory.balance = 160;
  await page.locator(".shop-error button").click();
  const buy = page.locator("button.shop-buy");
  await buy.click();
  assert.equal(await estimate.count(), 0);
  inventory.prices["suit.ion"] = 240;
  await buy.click();
  assert.equal(await gap.innerText(), "80");
  assert.match(await estimate.innerText(), /^≈ 1–2 /);
  assert.equal(purchases.length, 1);
  inventory.balance = 240;
  const second = await context.newPage();
  await second.goto("/shop");
  const buySecond = second.locator("button.shop-buy");
  await buySecond.click();
  await buySecond.click();
  await second.locator(".wearing").waitFor();
  await page.locator(".wearing").waitFor();
  assert.equal(await estimate.count(), 0);
  assert.equal(await page.locator(".wallet .credits").innerText(), "0");
  assert.deepEqual(
    purchases.map((p) => p.expectedPrice),
    [160, 240],
  );
  assert.deepEqual(errors, []);
});

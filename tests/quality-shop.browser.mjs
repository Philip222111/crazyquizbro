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
const topicId = "92377b66-c72a-46dd-b5e8-f6c27589c604";
const topic = {
  id: topicId,
  slug: "quality",
  name: "Quality",
  description: "",
  iconRef: "",
  themeColor: "",
  parentId: null,
  sortOrder: 0,
  children: [],
};
const ok = (route, data) => route.fulfill({ json: { success: true, data } });
const unavailable = (route) => route.fulfill({ status: 503, json: {} });
async function isolated(t) {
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
  const page = await browser.newPage({
    viewport: { width: 390, height: 800 },
    reducedMotion: "reduce",
    baseURL: origin,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  const account = {
    id: "test-guest",
    username: "qa",
    displayName: "Test guest",
    role: "PLAYER",
    guest: true,
  };
  await page.route("**/api/**", (route) => {
    const path = route.request().url();
    if (path.endsWith("/auth/me")) return ok(route, account);
    if (path.endsWith("/play/features"))
      return ok(route, { training: true, online: true });
    if (path.endsWith("/categories/tree")) return ok(route, [topic]);
    return route.fulfill({ status: 401, json: {} });
  });
  return { page, account };
}
test("B13 topic thresholds, search, favorites, locale changes and explicit parent fallback", async (t) => {
  const { page } = await isolated(t);
  const levels = [0, 1, 4, 5, 9, 10, 19, 20];
  const locales = ["en", "de", "fr", "it", "es", "pt"];
  const children = levels.map((count, i) => ({
    ...topic,
    name: "Inventory " + count,
    slug: "inventory-" + count,
    id: "92377b66-c72a-46dd-b5e8-f6c27589c61" + i,
    parentId: topic.id,
    trainingCounts: Object.fromEntries(
      locales.map((language, j) => [language, levels[(i + j) % levels.length]]),
    ),
  }));
  const imported = {
    ...topic,
    name: "Geography",
    slug: "opentdb-22",
    parentId: topic.id,
    id: "92377b66-c72a-46dd-b5e8-f6c27589c690",
    trainingCounts: {},
  };
  const root = {
    ...topic,
    trainingCounts: Object.fromEntries(locales.map((lang) => [lang, 50])),
    children: [...children, imported],
  };
  await page.route("**/categories/tree", (r) => ok(r, [root]));
  await page.route("**/environments/*.webp", (r) => r.abort("failed"));
  let parentAvailable = 50;
  await page.route("**/training/availability", (r) => {
    const { language, categoryIds, rootIds } = r.request().postDataJSON();
    const child = root.children.find((c) => c.id === categoryIds[0]);
    return ok(r, {
      available: child
        ? (child.trainingCounts[language] ?? 0)
        : rootIds.length
          ? parentAvailable
          : 100,
    });
  });
  const starts = [];
  await page.route("**/training/matches", (r) => {
    starts.push(r.request().postDataJSON().config);
    return unavailable(r);
  });
  await page.goto("/universe");
  const input = page.locator(".core-search input");
  const toggle = page.locator(".core-world-filter button");
  const cards = page.locator(".core-world");
  await input.fill("inventory");
  await cards.nth(7).waitFor();
  for (const child of children) {
    const card = cards.filter({
      has: page.locator('a[href$="/' + child.slug + '"]'),
    });
    await card.locator("button").click();
  }
  await toggle.last().click();
  assert.equal(await cards.count(), 8);
  for (const lang of locales) {
    await page.locator(".top-language select").selectOption(lang);
    await page.waitForFunction(
      (language) => document.documentElement.lang === language,
      lang,
    );
    assert.equal(await input.inputValue(), "inventory");
    for (const child of children) {
      const count = child.trainingCounts[lang];
      const card = page.locator('.core-world a[href$="/' + child.slug + '"]');
      assert.ok(
        (await card.locator("p").innerText()).includes(
          count < 5 ? count + "/5" : "· " + count,
        ),
        lang + " " + count,
      );
    }
    await toggle.first().click();
    assert.equal(await cards.count(), 5);
    for (const child of children) {
      assert.equal(
        await page
          .locator('.core-world a[href$="/' + child.slug + '"]')
          .count(),
        Number(child.trainingCounts[lang] >= 5),
      );
    }
    await toggle.first().click();
    assert.equal(await cards.count(), 8);
  }
  await page.locator(".top-language select").selectOption("en");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  const training = "/play?modus=training&welt=";
  const topicInput = page.locator(".core-form select").nth(3);
  const start = page.locator(".core-setup > button.ds-button--primary");
  for (const child of [...children, imported]) {
    const count = child.trainingCounts.en ?? 0;
    await page.goto("/universe/quality/" + child.slug);
    const link = page.locator(".core-world-actions a");
    assert.equal(
      await link.getAttribute("href"),
      training + (count < 5 ? topic.id : child.id),
    );
    if (count < 5) assert.match(await link.innerText(), /Quality/);
    await page.goto(training + child.id);
    await page
      .locator('.core-form option[value="' + child.id + '"]')
      .waitFor({ state: "attached" });
    await page
      .locator('.core-setup [role="status"]')
      .filter({ hasText: new RegExp(count + " questions") })
      .waitFor();
    assert.equal(await topicInput.inputValue(), child.id);
    assert.equal(await start.isEnabled(), count >= 5);
    for (const n of [5, 10, 20]) {
      const option = page
        .locator(".core-form select")
        .nth(1)
        .locator("option")
        .filter({ hasText: new RegExp("^" + n + "$") });
      assert.equal(await option.isDisabled(), count < n);
    }
    if (count < 5) {
      await page.locator("button[data-parent-topic]").waitFor();
      assert.equal(await topicInput.inputValue(), child.id);
    }
  }
  assert.deepEqual(starts, []);
  await page.locator("button[data-parent-topic]").click();
  await page
    .locator('.core-setup [role="status"]')
    .filter({ hasText: /50 questions/ })
    .waitFor();
  assert.equal(await topicInput.inputValue(), topic.id);
  await start.click();
  await page.locator(".core-setup [role=alert]").waitFor();
  assert.equal(starts.length, 1);
  assert.deepEqual(starts[0].rootIds, [topic.id]);
  assert.deepEqual(starts[0].categoryIds, []);
  // Stale discovery totals must not cause an unverified world switch.
  parentAvailable = 4;
  const limited = page.waitForResponse(
    (response) =>
      response.url().endsWith("/training/availability") &&
      response.request().postDataJSON().rootIds?.includes(topic.id),
  );
  await page.goto(training + imported.id);
  await limited;
  await page
    .locator(".core-setup button.ds-button--outline")
    .filter({ hasText: /All/ })
    .first()
    .waitFor();
  assert.equal(await topicInput.inputValue(), imported.id);
  assert.equal(await page.locator("button[data-parent-topic]").count(), 0);
  assert.equal(await start.isDisabled(), true);
  assert.equal(starts.length, 1);
});

test("E02 restored variant survives navigation and is scoped to one player", async (t) => {
  const { page, account } = await isolated(t);
  await page.route("**/training/availability", (route) =>
    ok(route, { available: 20 }),
  );
  const path = "/play?modus=training";
  const controls = page.locator(".core-form select");
  const format = controls.first();
  const start = page.locator(".core-setup > button.ds-button--primary:enabled");
  await page.goto(path);
  const player = account.id;
  for (const name of ["relaxed", "bots", "sprint"]) {
    await format.selectOption(name);
    if (name !== "sprint") await controls.nth(1).selectOption("20");
    await start.waitFor();
    await page.reload();
    assert.equal(await format.inputValue(), name);
    assert.equal(
      await controls.nth(1).inputValue(),
      name === "sprint" ? "5" : "20",
    );
    await page.goto("/play");
    await page.goBack();
    assert.equal(await format.inputValue(), name);
  }
  account.id = "other-guest";
  await page.reload();
  assert.equal(await format.inputValue(), "bots");
  account.id = player;
  await page.reload();
  assert.equal(await format.inputValue(), "sprint");
  await page.addInitScript(() => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key.endsWith(".training"))
        throw new DOMException("Unavailable", "SecurityError");
      return original.call(this, key);
    };
  });
  await page.reload();
  assert.equal(await format.inputValue(), "bots");
  await format.selectOption("relaxed");
  await start.waitFor();
});
test("unknown inventory is checked, wider options require proof and short rounds give bonus guidance", async (t) => {
  const { page } = await isolated(t);
  let globalCount = 12;
  await page.route("**/training/availability", (r) =>
    ok(r, {
      available:
        r.request().postDataJSON().rootIds.length ||
        r.request().postDataJSON().answerMs === 5000
          ? 4
          : globalCount,
    }),
  );
  let flagsFailed = true;
  let requests = 0;
  await page.route("**/play/features", (r) => {
    requests++;
    return flagsFailed
      ? unavailable(r)
      : ok(r, { training: true, online: true });
  });
  await page.goto("/play?modus=training&welt=" + topicId);
  const retry = page.locator(".core-play-layout > [role=alert] button");
  await retry.waitFor();
  flagsFailed = false;
  await retry.evaluate((button) => {
    button.click();
    button.click();
  });
  const setup = page.locator(".core-setup");
  await setup.getByText(/4 questions/).waitFor();
  assert.equal(requests, 2);
  assert.ok(await setup.getByText(/Question count unknown/).count());
  const strength = setup.locator("select").last();
  await strength.selectOption("EXPERT");
  flagsFailed = true;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await retry.waitFor();
  flagsFailed = false;
  await retry.click();
  await retry.waitFor({ state: "hidden" });
  assert.equal(await strength.inputValue(), "EXPERT");
  const start = setup.locator("button.ds-button--primary");
  assert.ok(await start.isDisabled());
  await setup.locator("button.ds-button--outline").click();
  await setup.getByText(/12 questions/).waitFor();
  assert.ok(await start.isEnabled());
  await setup.getByText(/Choose 10 or 20/).waitFor();
  await page.goto("/play?modus=training&goal=bonus");
  assert.equal(await setup.locator("select").nth(1).inputValue(), "10");
  await setup.locator("select").first().selectOption("sprint");
  await setup.getByText(/Choose 10 or 20/).waitFor();
  await setup.getByText(/4 questions/).waitFor();
  assert.ok(await start.isDisabled());
  const relaxed = setup.locator("button[data-relaxed-fallback]");
  await relaxed.waitFor();
  assert.equal(await setup.locator("select").first().inputValue(), "sprint");
  await relaxed.click();
  await setup.getByText(/12 questions/).waitFor();
  assert.equal(await setup.locator("select").first().inputValue(), "relaxed");
  assert.equal(await setup.locator("select").nth(1).inputValue(), "5");
  assert.ok(await start.isEnabled());
  globalCount = 4;
  await page.reload();
  await setup.getByText(/4 questions/).waitFor();
  assert.equal(await setup.locator("button.ds-button--outline").count(), 0);
  assert.ok(await start.isDisabled());
});
test("shop preview, interrupted debit, two-tab ownership and same-tab return", async (t) => {
  const { page, account } = await isolated(t);
  let inventory = { owned: [], outfit: {}, balance: 50 };
  let writes = 0;
  let offline = false;
  await page.route("**/play/shop", (r) => {
    if (offline) return unavailable(r);
    if (r.request().method() === "POST") {
      writes++;
      if (writes === 1) {
        inventory = {
          balance: 30,
          owned: ["suit.ion"],
          outfit: { suit: "suit.ion" },
        };
        return r.abort("failed");
      }
      inventory = {
        ...inventory,
        balance: 10,
        owned: [...inventory.owned, "paint.ember"],
      };
    }
    return ok(r, inventory);
  });
  await page.goto("/shop");
  await page.locator(".wallet .credits").waitFor();
  assert.match(await page.locator(".wallet").innerText(), /Preview/);
  assert.match(await page.locator(".market-tabs").innerText(), /Coin preview/);
  await page.evaluate(() => document.fonts.ready);
  if (process.env.SHOP_VISUAL_DIR)
    await page.screenshot({
      path: process.env.SHOP_VISUAL_DIR + "/shop-en-390.png",
    });
  const firstRow = page.locator(".item-tile");
  assert.equal(await firstRow.count(), 2);
  for (const tile of await firstRow.all()) {
    assert.ok(
      await tile.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [box.top + 8, box.bottom - 8].every((y) =>
          el.contains(document.elementFromPoint(box.left + box.width / 2, y)),
        );
      }),
      "first row is fully clickable above mobile navigation",
    );
  }
  const buy = page.locator("button.shop-buy");
  await buy.click();
  await buy.click();
  await page.locator(".wearing").waitFor();
  assert.equal(writes, 1);
  assert.equal(await page.locator(".wallet .credits").innerText(), "30");
  await page.locator(".filters button").nth(1).click();
  await buy.click();
  await buy.click();
  await page
    .locator(".purchase-saved")
    .filter({ hasText: "In your inventory" })
    .waitFor();
  assert.equal(await page.locator(".wearing").count(), 0);
  await page.locator('[data-item="paint.mango"]').click();
  assert.equal(await page.locator(".missing .credits").innerText(), "30");
  await page.locator("a.shop-buy").click();
  await page.waitForURL("**/play?modus=training&goal=bonus");
  inventory.balance = 34;
  await page.goto("/shop");
  await page.locator(".missing .credits").filter({ hasText: "6" }).waitFor();
  assert.equal(await page.locator(".buy-panel h2").innerText(), "Mango");
  offline = true;
  await page.locator(".shop-top a").click();
  await page.locator(".flight-account [role=alert]").waitFor();
  await page.locator('.flight[data-suit="1"]').waitFor();
  offline = false;
  await page.locator(".flight-account [role=alert] button").click();
  await page
    .locator(".flight-account [role=alert]")
    .waitFor({ state: "hidden" });
  account.id = "second-guest";
  inventory = { balance: 0, outfit: {}, owned: [] };
  await page.goto("/shop");
  await page.locator(".wallet .credits").waitFor();
  assert.equal(await page.locator(".buy-panel h2").innerText(), "Ion");
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ forcedColors: "active" });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.locator(".filters button").last().focus();
  await page.keyboard.press("Enter");
  assert.equal(
    await page.locator(".filters button").last().getAttribute("aria-pressed"),
    "true",
  );
});
test("empty quick pool checks a broader five-question duel before offering it", async (t) => {
  const { page } = await isolated(t);
  await page.route("**/play/shop", (route) =>
    ok(route, { owned: [], balance: 0, outfit: {} }),
  );
  await page.route("**/training/matches", (route) =>
    route.fulfill({
      status: 409,
      json: { error: { code: "GAME_POOL_INSUFFICIENT" } },
    }),
  );
  await page.route("**/training/availability", (route) =>
    ok(route, {
      available:
        route.request().postDataJSON().difficulties.length === 4 ? 5 : 0,
    }),
  );
  await page.goto("/");
  await page.getByText("5 quiz questions against a bot").waitFor();
  await page.locator(".quick-play button").click();
  await page.locator('.quick-play a[href*="goal=quick"]').click();
  await page
    .locator(".core-setup")
    .getByText(/5 questions available/)
    .waitFor();
  assert.ok(
    await page.locator(".core-setup button.ds-button--primary").isEnabled(),
  );
});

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
const shell = [
  ".app-mark",
  ".app-nav a",
  ".shop-tab",
  ".language-trigger",
  ".guest summary",
];
const screens = {
  "/": [
    ".flight-info",
    ".locker",
    ".quick-play button",
    ".daily-grid button",
    ".tip-card",
    ".flight-account .ds-actions a",
  ],
  "/play": [".play-guide summary", ".play-choice", ".choice-start"],
  "/play?modus=training": [
    ".play-guide summary",
    ".sign-in-actions .ds-actions > *",
  ],
  "/universe?offline": [
    ".core-world-heading",
    ".core-worlds [role=alert] + button",
  ],
  "/universe": [
    ".core-world-heading",
    ".core-search input",
    ".core-world-filter button",
  ],
  "/settings": [".settings-nav a"],
  "/login": [
    'input[name="identity"]',
    ".auth-password input",
    ".auth-password button",
  ],
  "/leaderboards": [".rank-heading", ".core-standings .ds-segments button"],
  "/shop": [".wallet", ".market-tabs button"],
};

async function checkpoint(page, selectors) {
  return page.evaluate(async (list) => {
    await document.fonts.ready;
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
    return Object.fromEntries(
      list.map((selector) => {
        const boxes = Array.from(
          document.querySelectorAll(selector),
          (node) => {
            const { x, y, width, height } = node.getBoundingClientRect();
            return [x, y, width, height];
          },
        );
        if (!boxes.length || boxes.some(([, , w, h]) => !w || !h))
          throw new Error("Missing control " + selector);
        return [selector, boxes.flat()];
      }),
    );
  }, selectors);
}

function stable(initial, current, context) {
  for (const [name, coords] of Object.entries(initial)) {
    assert.equal(current[name].length, coords.length, context + " " + name);
    const delta = Math.max(
      ...coords.map((v, i) => Math.abs(v - current[name][i])),
    );
    assert.ok(delta <= 1, context + " " + name + " moved by " + delta + "px");
  }
}

test(
  "LAY-01/02 language and control changes keep the same click targets",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const server = await createServer({
      root: fileURLToPath(web),
      define: {
        "import.meta.env.VITE_PUBLIC_TRIAL": '"true"',
        "import.meta.env.VITE_API_URL": '"same-origin"',
      },
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await server.listen();
    t.after(() => server.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      baseURL: "http://127.0.0.1:" + port,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(8000);
    // Isolated guest with a synthetic puzzle. Never contact a live service.
    await page.route("**/api/**", (route) => {
      const path = new URL(route.request().url()).pathname;
      const ok = (data) => route.fulfill({ json: { success: true, data } });
      if (path.endsWith("/features"))
        return ok({ training: true, online: true });
      if (path.endsWith("/play/daily"))
        return route.request().method() === "GET"
          ? ok({
              kind: "triangle",
              a: 40,
              b: 68,
              day: 20805,
              options: [66, 72, 80, 83],
            })
          : ok({ right: false, correct: 1, equation: "180 - 40 - 68 = 72" });
      if (path.endsWith("/leaderboard")) return ok([]);
      if (path.endsWith("/categories/tree") && !page.url().endsWith("?offline"))
        return ok([
          {
            id: "92377b66-c72a-46dd-b5e8-f6c27589c604",
            slug: "geografie",
            name: "Geografie",
            description: "Wissensgebiet: Geografie",
            iconRef: "",
            themeColor: "",
            sortOrder: 0,
            parentId: null,
            children: [],
          },
        ]);
      return route.fulfill({ status: 401, json: {} });
    });
    const picker = page.locator(".top-language select");
    for (const [path, controls] of Object.entries(screens)) {
      await t.test(path, async () => {
        await page.goto(path);
        await page.locator(".app-nav a").nth(4).waitFor();
        for (const selector of controls)
          await page.locator(selector).first().waitFor();
        const selectors = [...shell, ...controls];
        if (path !== "/") selectors.push(".trial-notice");
        const search =
          path === "/universe"
            ? await page.locator(".core-search input").elementHandle()
            : null;
        if (search) await search.fill("geo");
        for (const width of [320, 390, 820, 1024, 1440]) {
          await page.setViewportSize({
            width,
            height: width < 800 ? 844 : 900,
          });
          await page.evaluate(() => window.scrollTo(0, 0));
          let before;
          for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
            await picker.selectOption(locale);
            await page.waitForFunction(
              (lang) => document.documentElement.lang === lang,
              locale,
            );
            if (path === "/") {
              assert.equal(await page.locator(".trial-notice").count(), 0);
            }
            const after = await checkpoint(
              page,
              path === "/shop"
                ? [...selectors, ".filters button", ".item-tile"]
                : selectors,
            );
            before ??= after;
            stable(before, after, width + " " + locale);
            assert.ok(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
            );
          }
        }
        const before = await checkpoint(page, selectors);
        if (path.startsWith("/play")) {
          const guide = page.locator(".play-guide summary");
          await guide.press("Enter");
          await page.locator(".play-instructions").waitFor();
          stable(before, await checkpoint(page, selectors), "guide");
          await page.keyboard.press("Escape");
          assert.ok(
            await guide.evaluate((node) => node === document.activeElement),
          );
        } else if (search) {
          assert.equal(
            await search.evaluate((input) => input.isConnected && input.value),
            "geo",
          );
          await page.locator(".core-world-filter button").last().click();
        } else if (path === "/universe?offline") {
          await page.locator(".core-worlds [role=alert] + button").click();
          await page.locator(".core-worlds [role=alert]").waitFor();
        } else if (path === "/") {
          await page.locator(".daily-grid button").first().click();
          await page.locator(".daily-reason").waitFor();
          await page.locator(".tip-head button").last().click();
        } else if (path === "/login") {
          await page.locator(".auth-password button").click();
          assert.equal(
            await page.locator(".auth-password input").getAttribute("type"),
            "text",
          );
        } else if (path === "/shop") {
          await page.locator(".market-tabs button").last().click();
          await page.locator(".coin-store").waitFor();
        } else if (path === "/leaderboards") {
          await page
            .locator(".core-standings .ds-segments button")
            .last()
            .click();
        } else {
          await page.locator(".settings-nav a").nth(1).click();
        }
        stable(before, await checkpoint(page, selectors), "click");
      });
    }
  },
);

test("E01 logo stays visible, clickable and keyboard operable across grid breakpoints", async (t) => {
  const port = await freePort();
  const server = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await server.listen();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:" + port,
    reducedMotion: "reduce",
  });
  await page.route("**/api/**", (route) =>
    route.fulfill({ status: 401, json: {} }),
  );
  const logo = page.locator(".app-mark");
  await page.goto("/play");
  await logo.locator("img").evaluate((img) => img.decode());
  for (const width of [
    320, 360, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560, 3440,
  ]) {
    await page.setViewportSize({ width, height: 800 });
    const box = await logo.locator("img").boundingBox();
    assert.ok(box && box.width >= 44 && box.height > 0, String(width));
    await logo.click({ trial: true });
    await logo.focus();
    assert.ok(await logo.evaluate((el) => el === document.activeElement));
  }
  await logo.press("Enter");
  await page.waitForURL("http://127.0.0.1:" + port + "/");
});

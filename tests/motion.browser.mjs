import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { germanContext, launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);
const active = '[aria-current="page"], [aria-pressed="true"]';

/** Grösste Abweichung zwischen Markierung und aktivem Eintrag in px. */
function offset(page, host) {
  return page.evaluate(
    ([host, active]) => {
      const box = document.querySelector(host);
      const marker = box?.querySelector(":scope > .ds-indicator");
      const target = box?.querySelector(active);
      if (!marker || !target) return Infinity;
      const a = marker.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      return Math.max(
        Math.abs(a.x - b.x),
        Math.abs(a.y - b.y),
        Math.abs(a.width - b.width),
        Math.abs(a.height - b.height),
      );
    },
    [host, active],
  );
}

function settled(page, host) {
  return page.waitForFunction(
    ([host, active]) => {
      const box = document.querySelector(host);
      const marker = box?.querySelector(":scope > .ds-indicator");
      const target = box?.querySelector(active);
      if (!marker || !target || box.dataset.indicator !== "on") return false;
      const a = marker.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      return (
        Math.abs(a.x - b.x) < 1 &&
        Math.abs(a.y - b.y) < 1 &&
        Math.abs(a.width - b.width) < 1 &&
        Math.abs(a.height - b.height) < 1
      );
    },
    [host, active],
  );
}

/** Zeichnet die Markierungsposition je Frame auf, bis `stop()` aufgerufen wird. */
function record(page, host) {
  return page.evaluate((host) => {
    const marker = document.querySelector(host + " > .ds-indicator");
    window.indicatorTrace = [];
    window.indicatorRecording = true;
    const tick = () => {
      const box = marker.getBoundingClientRect();
      window.indicatorTrace.push([box.x, box.y]);
      if (window.indicatorRecording) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, host);
}

function stop(page) {
  return page.evaluate(() => {
    window.indicatorRecording = false;
    return window.indicatorTrace;
  });
}

/** Wählt einen Eintrag und wartet, bis er als aktiv gilt. */
async function choose(page, entry) {
  const handle = await entry.elementHandle();
  await entry.click();
  await page.waitForFunction(
    ([node, active]) => node.matches(active),
    [handle, active],
  );
}

function between(trace, axis, from, to) {
  const low = Math.min(from, to) + 2;
  const high = Math.max(from, to) - 2;
  return trace.some((point) => point[axis] > low && point[axis] < high);
}

async function assertFade(page, selector, kind, duration) {
  const sample = await page.locator(selector).evaluate(async (node, id) => {
    const animation = node.getAnimations().find((item) => item.id === id);
    if (!animation) return null;
    const frames = animation.effect.getKeyframes();
    const ms = animation.effect.getTiming().duration;
    const start = node.getBoundingClientRect().x;
    const opacity = [];
    while (animation.playState === "running") {
      opacity.push(Number(getComputedStyle(node).opacity));
      await new Promise(requestAnimationFrame);
    }
    return {
      ms,
      fadeOnly: frames.every((frame) => !frame.transform && !frame.translate),
      from: Number(frames[0].opacity),
      to: Number(getComputedStyle(node).opacity),
      intermediate: opacity.some(
        (value) => value > Number(frames[0].opacity) && value < 1,
      ),
      shift: node.getBoundingClientRect().x - start,
    };
  }, "mindclash-" + kind);
  assert.ok(sample, kind + " fade missing");
  assert.equal(sample.ms, duration);
  assert.ok(sample.fadeOnly && sample.intermediate);
  assert.ok(sample.from < 0.5);
  assert.equal(sample.to, 1);
  assert.ok(Math.abs(sample.shift) <= 1);
}

test(
  "navigation markers glide between entries and respect every motion level",
  { timeout: 120000 },
  async (t) => {
    const { preview } = await import(
      pathToFileURL(require.resolve("vite")).href
    );
    const port = await freePort();
    const server = await preview({
      root,
      preview: { host: "127.0.0.1", port, strictPort: true },
    });
    t.after(() => new Promise((done) => server.httpServer.close(done)));
    const origin = "http://127.0.0.1:" + port;
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const offline = (page) =>
      page.route("**/api/**", (route) =>
        route.fulfill({
          status: 503,
          headers: { "Access-Control-Allow-Origin": "*" },
          json: { success: false },
        }),
      );

    for (const width of [1440, 375]) {
      await t.test("navigation and settings at " + width, async () => {
        const context = await germanContext(browser, {
          viewport: { width, height: 900 },
          reducedMotion: "no-preference",
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        await offline(page);
        await page.goto(origin + "/");
        await settled(page, ".app-nav");
        const marker = page.locator(".app-nav > .ds-indicator");
        const start = await marker.boundingBox();
        await record(page, ".app-nav");
        await choose(page, page.locator('.app-nav a[href="/play"]'));
        await page.waitForFunction(
          () => document.querySelector("#page")?.dataset.entering === "true",
        );
        await settled(page, ".app-nav");
        const end = await marker.boundingBox();
        assert.ok(between(await stop(page), 0, start.x, end.x));
        await page.waitForFunction(
          () => document.querySelector("#page")?.dataset.entering === undefined,
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );

        await page.goto(origin + "/settings");
        await settled(page, ".settings-nav");
        assert.equal(await marker.getAttribute("data-state"), "hidden");
        const settings = page.locator(".settings-nav > .ds-indicator");
        const before = await settings.boundingBox();
        await record(page, ".settings-nav");
        await choose(
          page,
          page.locator(".settings-nav").getByRole("link", { name: "Gameplay" }),
        );
        await settled(page, ".settings-nav");
        const after = await settings.boundingBox();
        const trace = await stop(page);
        assert.ok(
          between(trace, 0, before.x, after.x) ||
            between(trace, 1, before.y, after.y),
        );
        await context.close();
      });
    }

    await t.test(
      "online navigation glides between worlds and friends",
      async () => {
        const context = await germanContext(browser, {
          viewport: { width: 1440, height: 900 },
          reducedMotion: "no-preference",
        });
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        await offline(page);
        await page.route("**/api/v1/play/features", (route) =>
          route.fulfill({
            headers: { "Access-Control-Allow-Origin": "*" },
            json: { data: { training: true, online: true } },
          }),
        );
        await page.goto(origin + "/universe");
        const friends = page.locator('.app-nav a[href="/friends"]');
        await friends.waitFor();
        await page.evaluate(() => document.fonts.ready);
        await settled(page, ".app-nav");
        const marker = page.locator(".app-nav > .ds-indicator");
        const start = await marker.boundingBox();
        await record(page, ".app-nav");
        await choose(page, friends);
        await settled(page, ".app-nav");
        const end = await marker.boundingBox();
        assert.ok(between(await stop(page), 0, start.x, end.x));
        await page.setViewportSize({ width: 375, height: 812 });
        await settled(page, ".app-nav");
        assert.ok((await offset(page, ".app-nav")) < 1);
        await context.close();
      },
    );

    await t.test(
      "LAY-04 page, tab and language fades leave controls in place",
      async () => {
        const page = await browser.newPage({
          viewport: { width: 390, height: 844 },
          reducedMotion: "no-preference",
        });
        page.setDefaultTimeout(8000);
        await offline(page);
        await page.goto(origin + "/");
        await page.locator(".shop-tab").click();
        await page.locator(".market-tabs").waitFor();
        await assertFade(page, "#page", "route", 300);
        const tabs = page.locator(".market-tabs");
        const before = await tabs.boundingBox();
        await tabs.locator("button").last().click();
        await assertFade(page, ".coin-store", "panel", 240);
        assert.deepEqual(await tabs.boundingBox(), before);
        const picker = page.locator(".top-language select");
        for (const locale of ["de", "fr", "it", "es", "pt", "en"]) {
          await picker.selectOption(locale);
          await page.waitForFunction(
            (lang) => document.documentElement.lang === lang,
            locale,
          );
          await assertFade(page, "#page", "locale", 240);
        }
        await page.emulateMedia({ reducedMotion: "reduce" });
        await tabs.locator("button").first().click();
        await page.locator(".shop-layout").waitFor();
        await picker.selectOption("de");
        await page.waitForFunction(
          () => document.documentElement.lang === "de",
        );
        assert.equal(
          await page.evaluate(() =>
            document.getAnimations().some((a) => a.id.startsWith("mindclash-")),
          ),
          false,
        );
        await page.close();
      },
    );

    await t.test("motion preferences and system reduction", async () => {
      for (const [motion, reducedMotion, duration] of [
        ["off", "no-preference", "0s"],
        ["full", "reduce", "0s"],
        ["reduced", "no-preference", "0.1s"],
      ]) {
        const context = await germanContext(browser, {
          viewport: { width: 1440, height: 900 },
          reducedMotion,
        });
        await context.addInitScript(
          (motion) =>
            localStorage.setItem(
              "mindclash.display",
              JSON.stringify({ motion }),
            ),
          motion,
        );
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        await offline(page);
        await page.goto(origin + "/");
        await settled(page, ".app-nav");
        assert.equal(
          await page
            .locator(".app-nav > .ds-indicator")
            .evaluate((node) => getComputedStyle(node).transitionDuration),
          duration,
        );
        await choose(page, page.locator('.app-nav a[href="/play"]'));
        if (motion === "reduced") await settled(page, ".app-nav");
        assert.ok((await offset(page, ".app-nav")) < 1);
        assert.equal(
          await page.locator("#page").getAttribute("data-entering"),
          null,
        );
        await context.close();
      }
    });
  },
);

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

// Ausdrücklich gekennzeichnete Testdaten für die Ansicht des Wissensuniversums.
const testTree = {
  success: true,
  data: ["Testwelt Alpha", "Testwelt Beta", "Testwelt Gamma"].map(
    (name, index) => ({
      id: "00000000-0000-4000-8000-00000000000" + (index + 1),
      slug: "testwelt-" + (index + 1),
      name,
      description: "Testdaten für die Bewegungsprüfung",
      iconRef: "globe",
      themeColor: "#006b61",
      parentId: null,
      sortOrder: index,
      children: [],
    }),
  ),
};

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

    await t.test("desktop sidebar, settings and page entrance", async () => {
      const context = await germanContext(browser, {
        viewport: { width: 1440, height: 900 },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await offline(page);
      await page.goto(origin + "/");
      await page.locator("#page h1").waitFor();
      await settled(page, ".rail nav");
      // Die eigene Hervorhebung des Eintrags blendet aus, die Markierung übernimmt.
      await page.waitForFunction(
        () =>
          getComputedStyle(
            document.querySelector(".rail nav [aria-current='page']"),
          ).backgroundColor === "rgba(0, 0, 0, 0)",
      );
      assert.equal(
        await page
          .locator(".bottom > .ds-indicator")
          .getAttribute("data-state"),
        "hidden",
        "the hidden mobile bar keeps no marker",
      );

      const start = await page
        .locator(".rail nav > .ds-indicator")
        .boundingBox();
      await record(page, ".rail nav");
      await choose(
        page,
        page
          .getByRole("navigation", { name: "Hauptnavigation" })
          .getByRole("link", { name: "Einstellungen" }),
      );
      await page.waitForFunction(
        () => document.querySelector("#page")?.dataset.entering === "true",
      );
      assert.equal(
        await page
          .locator("#page .app-page > header")
          .evaluate((node) => getComputedStyle(node).animationName),
        "motion-rise",
      );
      await settled(page, ".rail nav");
      const end = await page.locator(".rail nav > .ds-indicator").boundingBox();
      const trace = await stop(page);
      assert.ok(end.y - start.y > 100, "marker reached the settings entry");
      assert.ok(
        between(trace, 1, start.y, end.y),
        "marker passed through intermediate positions",
      );
      await page.waitForFunction(
        () => document.querySelector("#page")?.dataset.entering === undefined,
      );

      await settled(page, ".settings-nav");
      await record(page, ".settings-nav");
      const before = await page
        .locator(".settings-nav > .ds-indicator")
        .boundingBox();
      await choose(
        page,
        page
          .locator(".settings-nav")
          .getByRole("link", { name: "Barrierefreiheit" }),
      );
      await settled(page, ".settings-nav");
      const after = await page
        .locator(".settings-nav > .ds-indicator")
        .boundingBox();
      assert.ok(between(await stop(page), 1, before.y, after.y));

      await page.getByRole("button", { name: "Sidebar umschalten" }).click();
      await page.waitForFunction(
        () => document.querySelector(".app-frame")?.dataset.compact === "true",
      );
      await page.getByRole("button", { name: "Sidebar umschalten" }).click();
      assert.equal(
        await page.locator(".app-frame").getAttribute("data-rail-motion"),
        "expand",
      );
      assert.equal(
        await page
          .locator(".rail nav span")
          .first()
          .evaluate((node) => getComputedStyle(node).display),
        "none",
        "labels wait until the sidebar has its full width",
      );
      await page.waitForFunction(
        () => !document.querySelector(".app-frame")?.dataset.railMotion,
      );
      await page.locator(".rail nav span").first().waitFor();
      await settled(page, ".rail nav");
      await context.close();
    });

    await t.test("mobile bar and drawer", async () => {
      const context = await germanContext(browser, {
        viewport: { width: 390, height: 844 },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await offline(page);
      await page.goto(origin + "/");
      await page.locator("#page h1").waitFor();
      await settled(page, ".bottom");
      const start = await page.locator(".bottom > .ds-indicator").boundingBox();
      await record(page, ".bottom");
      await choose(
        page,
        page
          .getByRole("navigation", { name: "Mobile Navigation" })
          .getByRole("link", { name: "Spielen" }),
      );
      await settled(page, ".bottom");
      const end = await page.locator(".bottom > .ds-indicator").boundingBox();
      assert.ok(between(await stop(page), 0, start.x, end.x));
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.getByRole("button", { name: "Mehr" }).click();
      assert.equal(
        await page
          .getByRole("dialog")
          .evaluate((node) => getComputedStyle(node).animationName),
        "ds-slide-in",
      );
      await page.keyboard.press("Escape");
      assert.equal(await page.getByRole("dialog").count(), 0);
      await context.close();
    });

    await t.test("universe view switch", async () => {
      const context = await germanContext(browser, {
        viewport: { width: 1440, height: 900 },
        reducedMotion: "no-preference",
      });
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await offline(page);
      await page.route("**/api/v1/categories/tree**", (route) =>
        route.fulfill({
          headers: { "Access-Control-Allow-Origin": "*" },
          json: testTree,
        }),
      );
      await page.goto(origin + "/universe");
      const views = page.getByRole("group", { name: "Darstellung" });
      await views.getByRole("button", { name: "Karten" }).waitFor();
      await settled(page, ".ku-views");
      const start = await page
        .locator(".ku-views > .ds-indicator")
        .boundingBox();
      await record(page, ".ku-views");
      await choose(page, views.getByRole("button", { name: "Liste" }));
      await settled(page, ".ku-views");
      const end = await page.locator(".ku-views > .ds-indicator").boundingBox();
      assert.ok(between(await stop(page), 0, start.x, end.x));
      await context.close();
    });

    await t.test(
      "motion off and system reduction jump without gliding",
      async () => {
        for (const [name, options, display] of [
          [
            "setting off",
            { reducedMotion: "no-preference" },
            { motion: "off" },
          ],
          ["system reduce", { reducedMotion: "reduce" }, {}],
        ]) {
          const context = await germanContext(browser, {
            viewport: { width: 1440, height: 900 },
            ...options,
          });
          await context.addInitScript(
            (value) =>
              localStorage.setItem("mindclash.display", JSON.stringify(value)),
            display,
          );
          const page = await context.newPage();
          page.setDefaultTimeout(8000);
          await offline(page);
          await page.goto(origin + "/");
          await page.locator("#page h1").waitFor();
          await settled(page, ".rail nav");
          assert.equal(
            await page
              .locator(".rail nav > .ds-indicator")
              .evaluate((node) => getComputedStyle(node).transitionDuration),
            "0s",
            name,
          );
          await page
            .getByRole("navigation", { name: "Hauptnavigation" })
            .getByRole("link", { name: "Trainingszentrum" })
            .click();
          await page.waitForFunction(() =>
            document
              .querySelector(".rail nav a[href='/training']")
              ?.matches("[aria-current='page']"),
          );
          assert.ok((await offset(page, ".rail nav")) < 1, name);
          assert.equal(
            await page.locator("#page").getAttribute("data-entering"),
            null,
            name,
          );
          await context.close();
        }
      },
    );
  },
);

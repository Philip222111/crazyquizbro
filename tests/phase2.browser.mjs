import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser, germanContext, germanPage } from "./browser-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import { startBackend } from "./realtime-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer, preview } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const root = fileURLToPath(web);
const screens = [
  [320, 740],
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
  [844, 390],
  [1024, 430],
];
const screenshots = process.env.PHASE2_SCREENSHOT_DIR;
const reportWidths = [390, 768, 1440, 1920, 3440];

async function record(page, name, shot = true) {
  const width = page.viewportSize().width;
  const { scroll, viewport, overflow } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    viewport: innerWidth,
    overflow: [...document.querySelectorAll("#page *")]
      .filter((node) => node.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 6)
      .map((node) => node.getAttribute("class")),
  }));
  assert.ok(
    scroll <= viewport,
    `${name} at ${width} overflows by ${scroll - viewport}px (${overflow.join(", ")})`,
  );
  if (shot && screenshots) {
    await mkdir(screenshots, { recursive: true });
    await page.screenshot({
      path: join(
        screenshots,
        `${name}-${width}x${page.viewportSize().height}.png`,
      ),
    });
  }
}

async function audit(page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    result.violations.map(({ id, nodes }) => [
      id,
      nodes.map(({ target }) => target),
    ]),
    [],
  );
}

async function environment(t) {
  const db = scratchDatabase();
  t.after(() => db.cleanup());
  db.migrate();
  assert.equal(
    spawnSync(process.execPath, ["tests/browser-seed.mjs"], {
      env: { ...process.env, BROWSER_TEST_SCHEMA: db.schema },
      stdio: "inherit",
    }).status,
    0,
  );
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const api = await startBackend(t, undefined, undefined, {
    CORS_ORIGINS: origin,
    DATABASE_URL: db.databaseUrl,
    WEBSOCKET_TEST_MODE: "false",
  });
  const previous = process.env.VITE_API_URL;
  process.env.VITE_API_URL = api.base;
  t.after(() => {
    if (previous === undefined) delete process.env.VITE_API_URL;
    else process.env.VITE_API_URL = previous;
  });
  const vite = await createServer({
    root,
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  return { origin, api };
}

test(
  "phase 2 responsive matrix, live categories, preferences, gesture controls and accessibility",
  { timeout: 150000 },
  async (t) => {
    const { origin, api } = await environment(t);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    t.diagnostic(`${browser.browserType().name()} ${browser.version()}`);
    const context = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const routes = [
      ["/", "dashboard", "Dashboard"],
      ["/play", "spielmodi", "Spielen"],
      ["/universe", "galaxie", "Wissensuniversum"],
      ["/universe/geografie", "kategorie", "Geografie"],
      ["/settings?bereich=Darstellung", "darstellung", "Einstellungen"],
      ["/settings?bereich=Audio", "audio", "Einstellungen"],
      ["/offline", "offline", "Offline"],
      ["/nicht-vorhanden", "fehler", "Seite nicht gefunden"],
    ];
    for (const [path, name, heading] of routes) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(origin + path);
      await page.getByRole("heading", { level: 1, name: heading }).waitFor();
      if (name === "dashboard")
        await page.locator(".dash-worlds .ds-world").first().waitFor();
      if (name === "galaxie")
        await page.locator(".ku-planet").first().waitFor();
      for (const [width, height] of screens) {
        await page.setViewportSize({ width, height });
        if (name === "galaxie")
          await page.locator(".ku-atlas").scrollIntoViewIfNeeded();
        await record(
          page,
          name,
          reportWidths.includes(width) &&
            (name === "dashboard" || width === 1440 || width === 390),
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin);
    const more = page.getByRole("button", { name: "Mehr", exact: true });
    await page.getByRole("heading", { name: "Dashboard", exact: true }).waitFor();
    await more.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog", { name: "Mehr" }).waitFor();
    await record(page, "mobile-navigation");
    await page.keyboard.press("Escape");
    await page
      .getByRole("dialog", { name: "Mehr" })
      .waitFor({ state: "hidden" });
    await page.waitForFunction(
      () => document.activeElement?.textContent?.trim() === "Mehr",
    );
    await page.setViewportSize({ width: 844, height: 390 });
    await more.waitFor();
    assert.ok(
      await more.evaluate((node) => node.getBoundingClientRect().height >= 44),
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(origin + "/universe");
    await page.locator(".ku-atlas").scrollIntoViewIfNeeded();
    const map = page.locator(".ku-viewport");
    const point = await map.boundingBox();
    assert.ok(point);
    await page.mouse.move(
      point.x + point.width / 2,
      point.y + point.height / 2,
    );
    await page.keyboard.down("Alt");
    await page.mouse.wheel(0, -120);
    await page.keyboard.up("Alt");
    await page.waitForFunction(
      () => document.querySelector(".ku-zoom")?.textContent === "112 %",
    );
    await page.mouse.wheel(0, 100);
    assert.equal(await page.getByLabel("Zoom").textContent(), "112 %");
    await page.getByRole("button", { name: "Karte zurücksetzen" }).click();
    assert.equal(await page.getByLabel("Zoom").textContent(), "100 %");

    if (browser.browserType().name() === "chromium") {
      const touch = await germanContext(browser, {
        viewport: { width: 430, height: 932 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: "reduce",
      });
      const phone = await touch.newPage();
      await phone.goto(origin + "/universe");
      await phone.getByRole("button", { name: "Galaxie", exact: true }).tap();
      const touchMap = phone.locator(".ku-viewport");
      await touchMap.scrollIntoViewIfNeeded();
      const points = await touchMap.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const x = Math.round(rect.left + rect.width / 2);
        for (let y = Math.round(rect.top + 80); y < rect.bottom - 50; y += 7) {
          const targets = [x - 35, x + 35].map((left) =>
            document.elementFromPoint(left, y),
          );
          if (
            targets.every(
              (target) =>
                target && node.contains(target) && !target.closest("button"),
            )
          )
            return [
              { x: x - 35, y, id: 1 },
              { x: x + 35, y, id: 2 },
            ];
        }
        return [];
      });
      assert.equal(points.length, 2);
      const session = await touch.newCDPSession(phone);
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: points,
      });
      await phone.locator('.ku-viewport[data-dragging="true"]').waitFor();
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: points.map((point, i) => ({
          ...point,
          x: point.x + (i ? 40 : -40),
        })),
      });
      await phone.waitForFunction(
        () =>
          parseInt(document.querySelector(".ku-zoom")?.textContent ?? "0", 10) >
          100,
      );
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 2,
      });
      await phone.waitForFunction(() => (visualViewport?.scale ?? 1) >= 1.9);
      await session.send("Emulation.setPageScaleFactor", {
        pageScaleFactor: 1,
      });
      await touch.close();
    }

    await page.getByRole("button", { name: "Karten", exact: true }).click();
    await page.locator(".ku-result-grid").scrollIntoViewIfNeeded();
    await record(page, "karten");
    await page.getByRole("button", { name: "Liste", exact: true }).click();
    await page.locator(".ku-result-list").scrollIntoViewIfNeeded();
    await record(page, "liste");
    const treeUrl = api.base + "/api/v1/categories/tree";
    let finish;
    const hold = new Promise((resolve) => {
      finish = resolve;
    });
    await page.route(treeUrl, async (route) => {
      await hold;
      await route.abort();
    });
    await page.reload();
    await page
      .getByRole("heading", { name: "Wissenswelten werden geladen" })
      .waitFor();
    await record(page, "ladezustand");
    finish();
    await page
      .getByRole("heading", { name: "Kategorien konnten nicht geladen werden" })
      .waitFor();
    await record(page, "api-fehler");
    await page.unroute(treeUrl);
    await page.getByRole("button", { name: "Kategorien erneut laden" }).click();
    await page.locator(".ku-result-list").waitFor();

    const entries = await page.evaluate(async () => {
      const catalog = await import("/src/app/catalog.ts");
      return catalog.entries;
    });
    const testedPaths = new Set(routes.map(([path]) => path.split("?")[0]));
    for (const { path, title } of entries) {
      if (testedPaths.has(path)) continue;
      await page.setViewportSize({ width: 320, height: 740 });
      await page.goto(origin + path.replace(":username", "gast"));
      await page.getByRole("heading", { level: 1, name: title }).waitFor();
      await page
        .locator(".network")
        .filter({ hasText: "Backend bereit" })
        .waitFor();
      await record(page, path, false);
      await page.setViewportSize({ width: 844, height: 390 });
      await record(page, path, false);
    }
    assert.deepEqual(errors, []);

    const scanContext = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    t.after(() => scanContext.close());
    const scan = await scanContext.newPage();
    await scan.goto(origin + "/universe");
    await scan.getByRole("button", { name: "Liste", exact: true }).click();
    await scan.locator(".ku-result-list").waitFor();
    await audit(scan);
  },
);

test(
  "real Web Audio lifecycle, local preferences, route motion and game feedback preview",
  { timeout: 65000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const vite = await createServer({
      root,
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "no-preference",
    });
    await context.addInitScript(() => {
      window.motionTrace = [];
      window.audioTrace = { contexts: 0, notes: 0, closes: 0, gain: [] };
      const original = Element.prototype.animate;
      Element.prototype.animate = function (frames, options) {
        const animation = original.call(this, frames, options);
        if (options?.id === "mindclash-route")
          window.motionTrace.push(animation);
        return animation;
      };
      const Current = window.AudioContext;
      if (Current)
        window.AudioContext = class extends Current {
          constructor() {
            super();
            window.audioTrace.contexts++;
          }
          createOscillator() {
            const oscillator = super.createOscillator();
            const start = oscillator.start.bind(oscillator);
            oscillator.start = (...args) => {
              window.audioTrace.notes++;
              return start(...args);
            };
            return oscillator;
          }
          createGain() {
            const node = super.createGain();
            const volume = node.gain.setTargetAtTime.bind(node.gain);
            node.gain.setTargetAtTime = (...args) => {
              window.audioTrace.gain.push(args[0]);
              return volume(...args);
            };
            return node;
          }
          close() {
            window.audioTrace.closes++;
            return super.close();
          }
        };
    });
    const page = await context.newPage();
    page.setDefaultTimeout(9000);
    await page.goto(origin + "/settings?bereich=Audio");
    await page.getByRole("heading", { name: "Audio", exact: true }).waitFor();
    assert.equal(await page.evaluate(() => window.audioTrace.contexts), 0);
    await page.getByRole("button", { name: "UI-Testton" }).click();
    await page
      .getByText("Aktiviere Audio und stelle die Lautstärke des Kanals ein.")
      .waitFor();
    await page.getByRole("switch", { name: "Audio aktivieren" }).check();
    await page.getByRole("button", { name: "UI-Testton" }).click();
    const hasAudio = await page.evaluate(
      () => typeof window.AudioContext === "function",
    );
    if (hasAudio) {
      await page.getByText("Testton abgespielt.", { exact: true }).waitFor();
      assert.deepEqual(
        await page.evaluate(() => [
          window.audioTrace.contexts,
          window.audioTrace.notes,
        ]),
        [1, 2],
      );
    } else {
      await page
        .getByText("Der Testton konnte gerade nicht abgespielt werden.")
        .waitFor();
      t.diagnostic("Native AudioContext unavailable; fallback exercised");
    }
    const volume = page.getByRole("slider", { name: "Gesamtlautstärke" });
    await volume.focus();
    await page.keyboard.press("End");
    assert.equal(await volume.inputValue(), "100");
    if (hasAudio)
      assert.ok(await page.evaluate(() => window.audioTrace.gain.includes(1)));
    await page.getByRole("switch", { name: "Stummschaltung" }).check();
    const count = await page.evaluate(() => window.audioTrace.notes);
    await page.getByRole("button", { name: "Spiel-Testton" }).click();
    assert.equal(await page.evaluate(() => window.audioTrace.notes), count);
    await page.reload();
    assert.equal(await volume.inputValue(), "100");
    assert.ok(
      await page.getByRole("switch", { name: "Stummschaltung" }).isChecked(),
    );
    await audit(page);
    await page.getByRole("switch", { name: "Stummschaltung" }).uncheck();
    await page.getByRole("button", { name: "Spiel-Testton" }).click();
    if (hasAudio) {
      await page.getByText("Testton abgespielt.", { exact: true }).waitFor();
      const played = await page.evaluate(async () => {
        const { audio } = await import("/src/audio/AudioService.ts");
        await new Promise((resolve) => setTimeout(resolve, 120));
        return Promise.all([audio.play("confirm"), audio.play("confirm")]);
      });
      assert.deepEqual(played, [true, false]);
    } else {
      await page
        .getByText("Der Testton konnte gerade nicht abgespielt werden.")
        .waitFor();
    }
    await page.evaluate(() => dispatchEvent(new Event("pagehide")));
    assert.equal(
      await page.evaluate(() => window.audioTrace.closes),
      Number(hasAudio),
    );

    await page.getByRole("link", { name: "Gameplay", exact: true }).click();
    await page.getByLabel("Grafikqualität").selectOption("low");
    await page.getByLabel("Animationen", { exact: true }).selectOption("off");
    await page.getByLabel("Hintergrundeffekte").selectOption("reduced");
    await page.reload();
    assert.equal(
      await page.locator(".app-frame").getAttribute("data-quality"),
      "low",
    );
    assert.equal(
      await page.locator(".app-frame").getAttribute("data-background"),
      "reduced",
    );
    assert.equal(
      await page.locator(".app-frame").getAttribute("data-motion-level"),
      "off",
    );
    await page
      .getByRole("navigation", { name: "Hauptnavigation" })
      .getByRole("link", { name: "Spielen", exact: true })
      .click();
    await page.getByRole("heading", { name: "Wähle deinen Spielmodus", level: 1 }).waitFor();
    assert.equal(await page.evaluate(() => window.motionTrace.length), 0);
    await page.evaluate(() =>
      localStorage.setItem(
        "mindclash.display",
        '{"quality":"INVALID","motion":"INVALID","background":"INVALID"}',
      ),
    );
    await page.reload();
    assert.equal(
      await page.locator(".app-frame").getAttribute("data-quality"),
      "medium",
    );
    await page
      .getByRole("navigation", { name: "Hauptnavigation" })
      .getByRole("link", { name: "Start", exact: true })
      .click();
    await page.getByRole("heading", { name: "Bereit zum Abheben?", exact: true }).waitFor();
    await page.waitForFunction(() => window.motionTrace.length > 0);
    const motions = await page.evaluate(() => window.motionTrace.length);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page
      .getByRole("navigation", { name: "Hauptnavigation" })
      .getByRole("link", { name: "Spielen", exact: true })
      .click();
    await page.getByRole("heading", { name: "Wähle deinen Spielmodus", level: 1 }).waitFor();
    assert.equal(await page.evaluate(() => window.motionTrace.length), motions);
    assert.ok(
      await page.evaluate(() =>
        window.motionTrace.every(
          (animation) => animation.playState !== "running",
        ),
      ),
    );
    await page.goto(origin + "/dev/motion-audio");
    await page.getByRole("heading", { name: "Animation und Audio" }).waitFor();
    await page.getByText("Entwicklungsvorschau", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Punktegewinn", exact: true })
      .click();
    await page.getByText("Beispiel · +120 Punkte").waitFor();
    assert.equal(
      await page
        .locator(".motion-feedback-event > svg")
        .evaluate((node) => getComputedStyle(node).animationName),
      "none",
    );
    await record(page, "animation-audio");
    await page.getByRole("button", { name: "Rückmeldung schliessen" }).click();
    await page.waitForFunction(
      () => document.activeElement?.textContent === "Punktegewinn",
    );

    const unsupported = await germanContext(browser);
    await unsupported.addInitScript(() => {
      Object.defineProperty(window, "AudioContext", { value: undefined });
    });
    const noAudio = await unsupported.newPage();
    await noAudio.goto(origin + "/settings?bereich=Audio");
    await noAudio.getByRole("switch", { name: "Audio aktivieren" }).check();
    await noAudio.getByRole("button", { name: "UI-Testton" }).click();
    await noAudio
      .getByText("Der Testton konnte gerade nicht abgespielt werden.")
      .waitFor();
    await unsupported.close();
  },
);

test("motion and audio development fixtures are excluded from production", async (t) => {
  const port = await freePort();
  const server = await preview({
    root,
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await germanPage(browser);
  await page.goto("http://127.0.0.1:" + port + "/dev/motion-audio");
  await page.getByRole("heading", { name: "404" }).waitFor();
  const assets = new URL("dist/assets/", web);
  for (const file of await readdir(assets)) {
    if (file.endsWith(".js"))
      assert.doesNotMatch(
        await readFile(new URL(file, assets), "utf8"),
        /\/dev\/motion-audio|Beispiel · \+120 Punkte/,
      );
  }
});

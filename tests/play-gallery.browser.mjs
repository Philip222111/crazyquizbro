import { checkAction } from "./action-style.mjs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test(
  "play gallery, responsive languages, guide, game links and feature flags",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const vite = await createServer({
      root: fileURLToPath(web),
      define: {
        "import.meta.env.VITE_API_URL": '"same-origin"',
        "import.meta.env.VITE_PUBLIC_TRIAL": '"true"',
      },
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    // Isolated feature flags. No login or real game data required.
    let flags = { online: true, training: true };
    await page.route("**/api/**", (route) =>
      route.request().url().endsWith("/play/features")
        ? route.fulfill({ json: { data: flags } })
        : route.fulfill({ status: 401, json: {} }),
    );
    const cards = page.locator(".mode-gallery > a");
    const guide = page.locator(".play-guide summary");
    const titles = new Set();
    const fits = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const capture = async (name) => {
      if (process.env.MODE_VISUAL_DIR)
        await page.screenshot({
          path: process.env.MODE_VISUAL_DIR + "/" + name + ".png",
          animations: "disabled",
          fullPage: false,
        });
    };
    await page.goto(origin + "/play");
    await page.locator(".mode-gallery").waitFor();
    for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
      await page.evaluate(
        (lang) => localStorage.setItem("mindclash.locale", lang),
        locale,
      );
      await page.goto(origin + "/play");
      await page.waitForFunction(
        (lang) => document.documentElement.lang === lang,
        locale,
      );
      await page.locator(".play-tip").waitFor();
      await page.locator(".env-plate[data-scene=home]").waitFor();
      await page.evaluate(async () => {
        const art = new Image();
        art.src = "/art/play-modes.webp";
        await art.decode();
        await document.fonts.ready;
      });
      assert.equal(await cards.count(), 4);
      titles.add(await page.locator(".play-title h1").innerText());
      assert.equal(await page.locator(".core-configuration").count(), 0);
      for (const [width, height] of [
        [1672, 941],
        [1280, 768],
        [768, 1024],
        [390, 844],
        [320, 740],
      ]) {
        await page.setViewportSize({ width, height });
        await fits();
        const layout = await cards.evaluateAll((links) =>
          links.map((link) => {
            const box = link.getBoundingClientRect();
            const action = link
              .querySelector(".choice-start")
              .getBoundingClientRect();
            const art = getComputedStyle(link.querySelector(".choice-art"));
            return {
              left: box.left,
              top: box.top,
              actionHeight: action.height,
              actionTop: action.top,
              art: art.backgroundPosition,
              width: link.scrollWidth - link.clientWidth,
            };
          }),
        );
        assert.equal(new Set(layout.map((m) => m.art)).size, 4);
        assert.equal(
          new Set(layout.map((m) => m.left)).size,
          width >= 1000 ? 4 : 2,
        );
        assert.ok(layout.every((m) => m.width <= 1 && m.actionHeight >= 44));
        assert.equal(layout[0].actionTop, layout[1].actionTop);
        if (width >= 1000)
          assert.ok(
            layout[3].actionTop + layout[3].actionHeight <= height,
            locale + " " + width,
          );
        if (width === 390 && ["en", "de"].includes(locale))
          assert.ok(
            layout[3].actionTop + layout[3].actionHeight <= height - 70,
            locale + " " + layout[3].actionTop,
          );
        if (["en", "de"].includes(locale)) await capture(locale + width);
      }
      await guide.focus();
      await guide.press("Enter");
      await page.locator(".play-instructions").waitFor();
      await fits();
      await guide.press("Escape");
      assert.equal(await page.locator(".play-guide[open]").count(), 0);
    }
    assert.equal(titles.size, 6);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const theme of ["dark", "light"]) {
      await page.evaluate((value) => {
        document.documentElement.dataset.colorScheme = value;
      }, theme);
      await checkAction(guide, "outline");
      if (theme === "light") {
        await capture("light");
        await guide.press("Enter");
      }
      const axe = await new AxeBuilder({ page })
        .include(".core-play")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
    }
    await guide.press("Escape");
    for (const mode of ["pyramid", "training", "unranked", "ranked"]) {
      const card = page.locator('.play-choice[data-choice="' + mode + '"]');
      await card.focus();
      await card.press("Enter");
      await page.waitForURL(origin + "/play?modus=" + mode);
      await page.locator(".core-configuration:focus").waitFor();
      assert.equal(await card.getAttribute("aria-current"), "true");
      assert.equal(
        await page.locator(".play-title h1").innerText(),
        await card.locator("h2").innerText(),
      );
      await page.locator(".play-title > a").click();
      await page.locator(".play-tip").waitFor();
    }
    flags = { online: false, training: true };
    await page.reload();
    await page.locator(".mode-entry button").waitFor();
    assert.equal(await cards.count(), 1);
    flags = { online: true, training: false };
    await page.reload();
    await page.locator(".play-tip").waitFor();
    assert.equal(await cards.count(), 3);
    await fits();
    flags = { online: false, training: false };
    await page.reload();
    await page.locator(".core-play-layout > [role=status]").waitFor();
    assert.equal(await cards.count(), 0);
    assert.deepEqual(errors, []);
  },
);

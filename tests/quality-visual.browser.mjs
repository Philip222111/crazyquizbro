import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { checkAction } from "./action-style.mjs";
const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const shots = process.env.VISUAL_CAPTURE;
const capture = async (page, name) => {
  if (shots)
    await page.screenshot({
      path: shots + "/" + name + ".png",
      animations: "disabled",
    });
};

async function fixture(t) {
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
    viewport: { width: 1366, height: 850 },
    baseURL: "http://127.0.0.1:" + port,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    username: "test",
    displayName: "Testpilot",
    role: "PLAYER",
  };
  const stats = { matches: 10, wins: 7, losses: 3, accuracy: 70 };
  const rank = { position: 1, value: 1240, matches: 10 };
  let loggedIn = false,
    language = "de";
  await page.addInitScript(() => {
    if (!localStorage.getItem("mindclash.locale"))
      localStorage.setItem("mindclash.locale", "de");
  });
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const ok = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/auth/me") && loggedIn) return ok(user);
    if (path.endsWith("/profiles/me") && loggedIn) {
      if (route.request().method() === "PATCH") {
        assert.equal(
          route.request().postDataJSON().privacy.publicProfile,
          true,
        );
        loggedIn = true;
      }
      return ok({
        ...user,
        avatar: "weltraum",
        banner: "weltraum",
        accent: "violett",
        knowledge: { interests: [], favorites: [], loadout: [] },
        privacy: { publicProfile: loggedIn !== "private" },
        settings: { language },
        edit: {},
        revision: 1,
        email: "test@example.test",
        emailVerified: true,
        interestTopics: [],
      });
    }
    if (path.endsWith("/categories/tree")) return ok([]);
    if (path.endsWith("/training/availability")) return ok({ available: 20 });
    if (path.endsWith("/play/features"))
      return ok({ training: true, online: true });
    if (path.endsWith("/play/queue")) return ok({ status: "idle" });
    if (path.endsWith("/play/daily"))
      return ok({ day: 1, kind: "share", a: 24, b: 6, options: [3, 4, 5, 6] });
    if (path.endsWith("/play/shop"))
      return ok({ balance: 105, owned: [], outfit: {} });
    if (path.endsWith("/play/progress/summary"))
      return ok({
        ...stats,
        rank,
        savedRating: 1240,
        byMode: { ranked: stats, unranked: stats },
      });
    if (path.endsWith("/play/leaderboard"))
      return ok([
        {
          ...rank,
          ...user,
          winRate: 0.7,
          outcomes: { wins: 7, losses: 3, draws: 0 },
        },
      ]);
    return route.fulfill({ status: 401, json: {} });
  });
  async function visit(path, ready, account = false, code = "de") {
    loggedIn = account;
    language = code;
    await page.goto(path);
    await page.locator(ready).first().waitFor();
    await page.waitForFunction(
      (lang) => document.documentElement.lang === lang,
      language,
    );
    await page.evaluate(() => document.fonts.ready);
  }
  return { page, visit };
}

test("E05 guest and verified private/public profiles retain the chosen mode", async (t) => {
  const { page, visit } = await fixture(t);
  for (const mode of ["training", "pyramid", "unranked", "ranked"]) {
    const path = "/play?modus=" + mode;
    await visit(path, ".mode-entry .mode-requirements");
    const login = await page
      .locator(".mode-entry .sign-in-actions a")
      .getAttribute("href");
    assert.equal(new URL(login, page.url()).searchParams.get("weiter"), path);
    assert.equal(
      await page.locator(".mode-entry .sign-in-actions button").count(),
      Number(mode === "training"),
    );
    const note = await page.locator(".mode-requirements").innerText();
    if (mode === "training") assert.match(note, /Gastrunde/);
    else assert.match(note, /E-Mail-Adresse/);
    assert.equal(note.includes("öffentliches Profil"), mode === "ranked");
    for (const profile of ["private", true]) {
      const gated = mode === "ranked" && profile === "private";
      await visit(
        path,
        gated ? ".entry-buttons button" : ".core-configuration .core-form",
        profile,
      );
      if (gated) {
        assert.equal(await page.locator(".entry-tile .core-form").count(), 0);
        await page
          .getByRole("button", { name: "Profil für Ranked freigeben" })
          .click();
        await page.getByRole("button", { name: "Öffentlich spielen" }).click();
        await page.locator(".entry-tile .core-form select").waitFor();
      }
      assert.equal(new URL(page.url()).search, "?modus=" + mode);
      assert.equal(await page.locator(".sign-in-actions").count(), 0);
    }
  }
});

// Use actual decoded scene pixels. Measure every pixel under each line box
// after removing the ink, including glows and gradients behind the text.
async function contrast(page, selector) {
  const boxes = await page.locator(selector).evaluateAll((nodes) =>
    nodes.flatMap((node) => {
      const range = new Range();
      range.selectNodeContents(node);
      const style = getComputedStyle(node);
      return Array.from(range.getClientRects(), (box) => ({
        x: Math.floor(box.left),
        y: Math.floor(box.top),
        w: Math.ceil(box.width),
        h: Math.ceil(box.height),
        ink: style.color,
        large:
          parseFloat(style.fontSize) >= 24 ||
          (parseFloat(style.fontSize) >= 18.67 &&
            Number(style.fontWeight) >= 700),
      }));
    }),
  );
  assert.ok(boxes.length > 0);
  const mask = await page.addStyleTag({
    content:
      selector + "{color:transparent!important;text-shadow:none!important}",
  });
  const data = await page.screenshot({ animations: "disabled" });
  await mask.evaluate((el) => el.remove());
  return page.evaluate(
    async ({ boxes, src }) => {
      const image = new Image();
      image.src = "data:image/png;base64," + src;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
      const linear = Array.from({ length: 256 }, (_, i) => {
        const x = i / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
      const luminance = (bytes, i) =>
        0.2126 * linear[bytes[i]] +
        0.7152 * linear[bytes[i + 1]] +
        0.0722 * linear[bytes[i + 2]];
      const ratios = { normal: Infinity, large: Infinity };
      for (const { x, y, w, h, ink, large } of boxes) {
        ctx.fillStyle = ink;
        ctx.fillRect(0, 0, 1, 1);
        const a = luminance(ctx.getImageData(0, 0, 1, 1).data, 0);
        for (
          let row = Math.max(0, y);
          row < Math.min(y + h, image.height);
          row++
        )
          for (
            let col = Math.max(0, x);
            col < Math.min(x + w, image.width);
            col++
          ) {
            const b = luminance(pixels, (row * image.width + col) * 4);
            const key = large ? "large" : "normal";
            ratios[key] = Math.min(
              ratios[key],
              (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
            );
          }
      }
      return ratios;
    },
    { boxes, src: data.toString("base64") },
  );
}

test(
  "MC-010/011/012/013/098 readable surfaces and controls",
  { timeout: 120000 },
  async (t) => {
    const { page, visit } = await fixture(t);
    await t.test("MC-010 minimum contrast with decoded scenery", async (t) => {
      for (const [route, ready, scene, selector] of [
        [
          "/play?modus=ranked",
          ".mode-entry",
          "ranked",
          ".play-title h1,.play-title > a,.mode-entry h2,.mode-entry > p,.mode-summary span,.sign-in-actions p",
        ],
        [
          "/leaderboards",
          ".ranking-table",
          "leaderboard",
          ".rank-heading h1,.rank-explanation",
        ],
      ]) {
        await visit(route, ready);
        await page.locator('.env-plate[data-scene="' + scene + '"]').waitFor();
        await capture(page, scene);
        const ratios = await contrast(page, selector);
        t.diagnostic(scene + " " + JSON.stringify(ratios));
        assert.ok(Number.isFinite(ratios.normal) && ratios.normal >= 4.5);
        assert.ok(Number.isFinite(ratios.large) && ratios.large >= 3);
      }
    });
    await t.test("MC-011/012 mode selection and nested borders", async (t) => {
      await visit("/play?modus=ranked", ".ranked-profile dl", true);
      await capture(page, "ranked-player");
      const chosen = page.locator(".play-choice[aria-current]");
      assert.equal(await chosen.count(), 1);
      assert.equal(
        await chosen.evaluate((n) => getComputedStyle(n).backgroundColor),
        "rgb(90, 67, 196)",
      );
      assert.equal(
        await chosen
          .locator("h2")
          .evaluate((n) => getComputedStyle(n).textDecorationLine),
        "underline",
      );
      assert.equal(
        await page.locator(".core-configuration .ds-button--primary").count(),
        1,
      );
      const grayscale = await page.addStyleTag({
        content: ".core-play{filter:grayscale(1)}",
      });
      await chosen.focus();
      await chosen.press("Shift+Tab");
      const focused = page.locator(".play-choice:focus-visible");
      assert.equal(await focused.count(), 1);
      assert.equal(
        await focused.evaluate((n) => getComputedStyle(n).outlineStyle),
        "solid",
      );
      await checkAction(
        page.locator(".entry-buttons .ds-button--primary"),
        "primary",
      );
      await capture(page, "ranked-grayscale");
      await grayscale.evaluate((style) => style.remove());
      await page.emulateMedia({ forcedColors: "active" });
      await capture(page, "ranked-system");
      assert.equal(
        await focused.evaluate((n) => getComputedStyle(n).outlineStyle),
        "dashed",
      );
      assert.equal(
        await chosen.evaluate((n) => getComputedStyle(n).outlineStyle),
        "solid",
      );
      await page.emulateMedia({ forcedColors: "none" });
      const frames = async (selector) =>
        page.locator(selector).evaluateAll(
          (nodes) =>
            nodes.filter((node) => {
              const css = getComputedStyle(node);
              return (
                parseFloat(css.borderTopWidth) > 0 &&
                css.borderTopColor !== "rgba(0, 0, 0, 0)"
              );
            }).length,
        );
      const rankedFrames = await frames(
        ".lobby-entry,.core-setup-head p,.entry-tile,.ranked-profile .mode-summary",
      );
      t.diagnostic("ranked frames " + rankedFrames);
      assert.ok(rankedFrames <= 1);
      await visit("/shop", ".item-tile", true);
      await capture(page, "shop");
      const shopFrames = await frames(".shop-rules,.filters button,.item-tile");
      t.diagnostic("shop frames " + shopFrames);
      assert.ok(shopFrames <= 2);
      assert.equal(
        await page
          .locator('.filters button[aria-pressed="true"]')
          .evaluate((node) => getComputedStyle(node).textDecorationLine),
        "underline",
      );
    });
    await t.test(
      "MC-098 system colors retain filter selection and keyboard focus",
      async () => {
        await page.emulateMedia({ forcedColors: "active" });
        const filter = page.locator('.filters button[aria-pressed="true"]');
        await filter.focus();
        await filter.press("Tab");
        const focused = page.locator(".filters button:focus-visible");
        await focused.waitFor();
        assert.equal(
          await filter.evaluate((n) => getComputedStyle(n).textDecorationLine),
          "underline",
        );
        assert.equal(
          await focused.evaluate((n) => getComputedStyle(n).outlineStyle),
          "solid",
        );
        assert.equal(
          await page
            .locator(".budget-filter input")
            .evaluate((n) => getComputedStyle(n).appearance),
          "auto",
        );
        await capture(page, "shop-system");
        await page.emulateMedia({ forcedColors: "none" });
      },
    );
    await t.test("MC-013 home text sizes", async (t) => {
      await visit("/", ".flight-account .core-progress", true);
      await capture(page, "home");
      for (const lang of ["de", "en", "fr", "it", "es", "pt"]) {
        if (lang !== "de")
          await visit("/", ".flight-account .core-progress", true, lang);
        for (const width of [1366, 390, 320])
          for (const zoom of [100, 200]) {
            await page.setViewportSize({ width, height: 850 });
            await page.evaluate(
              (z) => (document.documentElement.style.fontSize = z + "%"),
              zoom,
            );
            const sizes = await page
              .locator(
                "#quick-rules span,.flight-account .core-progress dd,.flight-account .core-progress dt,.quick-play .ds-button--primary",
              )
              .evaluateAll((nodes) =>
                nodes.map((n) => {
                  const box = n.getBoundingClientRect();
                  return {
                    font: parseFloat(getComputedStyle(n).fontSize),
                    overflow: n.scrollWidth - n.clientWidth,
                    fits:
                      box.left >= 0 &&
                      box.right <= innerWidth &&
                      n.scrollHeight <= n.clientHeight + 1,
                  };
                }),
              );
            assert.ok(sizes.length >= 6);
            const minimum = Math.min(...sizes.map((n) => n.font));
            if (lang === "de")
              t.diagnostic(JSON.stringify({ width, zoom, minimum }));
            assert.ok(minimum >= (14 * zoom) / 100);
            assert.ok(
              sizes.every((n) => n.fits && n.overflow <= 1),
              JSON.stringify({ lang, width, zoom, sizes }),
            );
          }
      }
    });
  },
);

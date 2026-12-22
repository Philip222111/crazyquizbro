import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { germanPage, launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("MC-R12 guest controls select one cue per click, tap or keyboard activation", async (t) => {
  const port = await freePort();
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await germanPage(browser, {
    baseURL: "http://127.0.0.1:" + port,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(15000);
  await page.route("**/api/**", (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const send = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/play/features"))
      return send({ online: true, training: true });
    if (path.endsWith("/categories/tree"))
      return send([
        {
          id: "92377b66-c72a-46dd-b5e8-f6c27589c604",
          slug: "geografie",
          name: "Geografie",
          description: "Testwelt",
          parentId: null,
          sortOrder: 0,
          children: [],
          iconRef: "",
          themeColor: "",
        },
      ]);
    if (path.endsWith("/play/daily"))
      return send(
        request.method() === "POST"
          ? { correct: 0, right: true, equation: "2 × 3 = 6" }
          : {
              day: Math.floor(Date.now() / 86400000),
              kind: "collect",
              a: 2,
              b: 3,
              options: [6, 7, 8, 9],
            },
      );
    return route.fulfill({ status: 401, json: {} });
  });
  await page.goto("/settings?bereich=Audio");
  const enable = page.getByRole("switch", { name: "Audio aktivieren" });
  await enable.waitFor();
  // Record requests before rate limiting can mask a duplicate. Keep the real
  // Web Audio implementation so mute and an actual preview are exercised.
  const supported = await page.evaluate(async () => {
    const { audio } = await import("/src/audio/AudioService.ts");
    const play = audio.play.bind(audio);
    window.calls = [];
    audio.play = (cue) => {
      const result = play(cue);
      window.calls.push(result.then((played) => ({ cue, played })));
      return result;
    };
    return typeof AudioContext === "function";
  });
  const calls = () => page.evaluate(() => Promise.all(window.calls.splice(0)));
  const expectCues = async (...expected) => {
    assert.deepEqual(
      (await calls()).map(({ cue }) => cue),
      expected,
    );
  };
  const account = page.locator(".guest summary");
  const mute = page.getByRole("switch", { name: "Stummschaltung" });
  async function expectSilentMenu() {
    await account.click();
    await account.click();
    assert.ok((await calls()).every(({ played }) => !played));
  }
  await expectSilentMenu();
  await enable.check();
  await page.getByRole("button", { name: "UI-Testton" }).click();
  assert.deepEqual(await calls(), [{ cue: "confirm", played: supported }]);
  await mute.check();
  await expectSilentMenu();
  await mute.uncheck();
  const volume = page.getByRole("slider", { name: "UI-Soundlautstärke" });
  await volume.press("Home");
  await expectSilentMenu();
  await volume.press("End");
  await account.click();
  assert.deepEqual(await calls(), [{ cue: "menuOpen", played: supported }]);
  await account.press("Enter");
  await expectCues("menuClose");
  await page.locator('.app-nav a[href="/play"]').press("Enter");
  await page.locator('.play-choice[data-choice="training"]').tap();
  await expectCues("navigate", "select");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.app-nav a[href="/universe"]').tap();
  const favorite = page.locator(".core-world button");
  await favorite.tap();
  await favorite.press("Enter");
  await page.locator(".core-world a").click();
  await expectCues("navigate", "favoriteAdd", "favoriteRemove", "planet");
  await page.locator('.app-nav a[href="/"]').click();
  const answer = page.locator(".daily-grid button").first();
  await answer.press("Enter");
  await page.locator(".daily-reason").waitFor();
  await calls();
  assert.equal(await answer.getAttribute("aria-disabled"), "true");
  await answer.press("Enter");
  await expectCues();
});

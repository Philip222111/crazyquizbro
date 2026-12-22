import { randomUUID } from "node:crypto";
import { defaultShowSettings } from "../packages/shared/dist/quizshow.js";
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
    viewport: { width: 320, height: 740 },
    reducedMotion: "reduce",
    baseURL: origin,
  });
  page.setDefaultTimeout(25000);
  await page.route("**/api/**", (route) => {
    const path = route.request().url();
    if (path.endsWith("/play/features"))
      return route.fulfill({
        json: { data: { online: true, training: true } },
      });
    return route.fulfill({ status: 401, json: {} });
  });
  return page;
}

test("Q3-016 mobile settings overview, language, mute, privacy and focus", async (t) => {
  const page = await isolated(t);
  await page.goto("/settings");
  const links = page.locator(".settings-nav a");
  const language = page.locator(".settings-options .language-picker");
  await language.waitFor();
  for (const locale of ["de", "fr", "it", "es", "pt", "en"]) {
    await language.selectOption(locale);
    await page.waitForFunction(
      (lang) => document.documentElement.lang === lang,
      locale,
    );
    assert.equal(await links.count(), 5);
    assert.ok(
      await links.evaluateAll((nodes) =>
        nodes.every(
          (node) =>
            node.clientWidth >= 200 &&
            node.scrollWidth <= node.clientWidth &&
            node.clientHeight >= 44,
        ),
      ),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await links.nth(2).click();
  const mute = page
    .locator(".settings-options")
    .getByRole("switch", { name: "Mute" });
  await mute.check();
  assert.equal(await links.nth(2).getAttribute("aria-description"), "Muted");
  await page.reload();
  await mute.waitFor();
  assert.ok(await mute.isChecked());
  await page.locator(".settings-return").click();
  assert.ok(
    await links.nth(2).evaluate((node) => node === document.activeElement),
  );
  await links.nth(4).press("Enter");
  await page.locator("#settings-detail").getByText("Privacy").waitFor();
  await page.waitForFunction(
    () => document.activeElement.id === "settings-detail",
  );
  await page.locator("#page a[href='/login']").waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  assert.ok(await page.locator(".settings-return").isHidden());
});

test("Q3-017 game cues across both audio services, mute and returning to a tab", async (t) => {
  const page = await isolated(t);
  await page.goto("/settings?bereich=Audio");
  await page.getByRole("switch", { name: "Activate audio" }).check();
  const supported = await page.evaluate(() => typeof AudioContext === "function");
  if (!supported) t.diagnostic("No native AudioContext. Checking silent fallback in both services.");
  const checks = await page.evaluate(async () => {
    const { audio } = await import("/src/audio/AudioService.ts");
    const { showAudio } = await import("/src/quizshow/show-audio.ts");
    const { audioDefaults } = await import("/src/audio/audio-settings.ts");
    const results = [];
    for (const service of [audio, showAudio]) {
      service.configure({ ...audioDefaults, enabled: true });
      // Opening a panel immediately before a game event must not swallow it.
      const control = await service.play("menuOpen");
      const input = await service.play("answerSelected");
      const confirmation = await service.play("answerLocked");
      const late = service.cueForCurrentView("correct");
      let deferred = 0;
      const play = service.play.bind(service);
      service.play = (cue) => {
        if (cue === "correct") deferred++;
        return play(cue);
      };
      service.setVisible(false);
      service.setVisible(true);
      late();
      await new Promise((resolve) => setTimeout(resolve, 150));
      const disconnected = await service.play("connectionLost");
      service.configure({ ...audioDefaults, enabled: true, muted: true });
      const muted = await service.play("incorrect");
      results.push({ control, input, confirmation, disconnected, deferred, muted });
      service.release();
    }
    return results;
  });
  for (const result of checks)
    assert.deepEqual(result, {
      control: supported,
      input: supported,
      confirmation: supported,
      disconnected: supported,
      deferred: 0,
      muted: false,
    });
});

test("Q3-099 invite and rule dialogs keep long headings, scrolling, Escape and focus at 320px", async (t) => {
  const page = await isolated(t);
  const own = randomUUID(),
    id = randomUUID();
  const frame = {
    schemaVersion: 1,
    id,
    code: "0123456789",
    host: true,
    own,
    version: 1,
    serverTime: 1000,
    phase: "LOBBY",
    round: 0,
    paused: false,
    settings: defaultShowSettings,
    players: [
      {
        id: own,
        name: "QA",
        avatar: "wissenschaft",
        connected: true,
        submitted: false,
        status: "ACTIVE",
        reached: 0,
        secured: 0,
        correct: 0,
        averageMs: null,
        used: [],
      },
    ],
    question: null,
    timer: null,
    submitted: null,
    hidden: [],
    audience: null,
    reveal: null,
    failure: null,
  };
  const account = {
    id: randomUUID(),
    username: "tester",
    displayName: "Test",
    role: "PLAYER",
  };
  const friends = Array.from({ length: 20 }, (_, i) => ({
    id: randomUUID(),
    username: "very_long_username_01234567_" + i,
    displayName: "WirklichLangerAnzeigenameMitVielText",
    invited: false,
  }));
  await page.addInitScript(() => {
    Object.defineProperty(window, "EventSource", { value: undefined });
  });
  await page.route("**/api/**", (route) => {
    const path = route.request().url();
    const ok = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/auth/me")) return ok(account);
    if (path.endsWith("/quizshow/" + id)) return ok(frame);
    if (path.endsWith("/friends?kind=show")) return ok(friends);
    if (path.endsWith("/categories/tree")) return ok([]);
    return route.fulfill({ status: 503, json: {} });
  });
  await page.goto("/quizshow/" + id);
  for (const [name, size] of [
    ["Invite friends", "standard"],
    ["Edit rules", "wide"],
  ]) {
    const opener = page.getByRole("button", { name, exact: true });
    await opener.focus();
    await opener.press("Enter");
    const dialog = page.locator('dialog[open][data-size="' + size + '"]');
    await dialog.waitFor();
    const body = dialog.locator(".ds-dialog-scroll");
    if (size === "standard") await body.getByRole("listitem").last().waitFor();
    else await body.locator("summary").last().click();
    await dialog
      .locator("h3")
      .evaluate(
        (node) =>
          (node.textContent =
            "AussergewöhnlichLangeDialogüberschriftFürEinenKleinenBildschirm"),
      );
    assert.ok(
      await dialog.evaluate((node) =>
        [
          node,
          node.querySelector(".ds-dialog-scroll"),
          node.querySelector(".ds-dialog-heading"),
        ].every((el) => el.scrollWidth <= el.clientWidth),
      ),
    );
    assert.ok(
      await body.evaluate((node) => node.scrollHeight > node.clientHeight),
    );
    await body.locator("button,input").last().focus();
    if (size === "wide")
      assert.ok(
        await dialog
          .locator("footer")
          .evaluate(
            (node) => node.getBoundingClientRect().bottom <= innerHeight,
          ),
      );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(await opener.evaluate((node) => document.activeElement === node));
  }
});

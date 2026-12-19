import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { before, after, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Worker } from "node:worker_threads";
import { once } from "node:events";
import { launchBrowser } from "./browser-fixture.mjs";
import {
  assertUncovered,
  auditReferences,
  verifyImage,
  walletReference,
  purchaseReference,
} from "./quality-reference.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer, normalizePath } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const fixture = normalizePath(
  fileURLToPath(new URL("src/quality-scenes.jsx", web)),
);
const date = new Date("2026-12-16T12:00:00Z");
let browser, vite, origin;

before(async () => {
  const port = await freePort();
  origin = "http://127.0.0.1:" + port;
  vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
    plugins: [
      {
        name: "isolated-quality-scenarios",
        enforce: "pre",
        resolveId(id) {
          if (id === "./quality-scenes.jsx") return fixture;
        },
        load(id) {
          if (id === fixture)
            return readFileSync(
              new URL("./quality-scenes.jsx", import.meta.url),
              "utf8",
            );
        },
        transform(source, id) {
          if (id.endsWith("/src/start.ts"))
            return source.replace(
              'import("./main")',
              '(location.pathname === "/isolated" ? import("./quality-scenes.jsx").catch(error => { window.sceneError = error.message; throw error; }) : import("./main"))',
            );
        },
      },
    ],
  });
  await vite.listen();
  browser = await launchBrowser();
});
after(async () => {
  await browser?.close();
  await vite?.close();
});

async function scenario(
  t,
  {
    app = false,
    fake = false,
    width = 390,
    height = 844,
    locale = "de",
    hasTouch = false,
  } = {},
) {
  const context = await browser.newContext({
    baseURL: origin,
    viewport: { width, height },
    hasTouch,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(25000);
  await page.addInitScript(
    (value) => localStorage.setItem("mindclash.locale", value),
    locale,
  );
  await page.route("**/api/**", (r) => r.fulfill({ status: 401, json: {} }));
  if (fake) {
    await page.clock.install({ time: date });
    await page.clock.pauseAt(new Date(+date + 60000));
  }
  if (app) return page;
  await page.goto("/isolated");
  await page.waitForFunction(() => !!window.scenes || !!window.sceneError, null, { polling: 50 });
  assert.equal(await page.evaluate(()=>window.sceneError),undefined);
  return page;
}

async function openQuestion(page, duration) {
  await page.evaluate((ms) => window.scenes.question(ms), duration);
  await page.locator(".match-question h1:focus").waitFor();
  await page.locator('.match-answer[aria-disabled="false"]').first().waitFor();
}

for (const loaded of [false, true]) {
  test(
    "Q3-104 ten controlled expiries " +
      (loaded ? "with background CPU load" : "at rest"),
    async (t) => {
      const page = await scenario(t, { fake: true });
      if (loaded) {
        const load = new Worker(
          `
        require("node:worker_threads").parentPort.postMessage("ready");
        setInterval(() => {
          const start = performance.now();
          while (performance.now() - start < 6) Math.sqrt(performance.now());
        }, 16);
      `,
          { eval: true },
        );
        t.after(() => load.terminate());
        await once(load, "message");
      }
      for (let run = 0; run < 10; run++) {
        await openQuestion(page, 1000);
        await page.clock.runFor(900);
        await page.keyboard.press("2");
        assert.deepEqual(await page.evaluate(() => window.probe), {
          answers: ["2"],
          expiry: [],
        });
        await page.clock.runFor(100);
        await page
          .locator('.match-answer[aria-disabled="true"]')
          .first()
          .waitFor();
        await page.keyboard.press("3");
        await page.clock.runFor(300);
        assert.deepEqual(await page.evaluate(() => window.probe), {
          answers: ["2"],
          expiry: [1000],
        });
      }
    },
  );
}

test("Q3-104 real wall-clock deadline closes answers exactly once", async (t) => {
  const page = await scenario(t);
  await openQuestion(page, 1000);
  await page.locator('.match-answer[aria-disabled="true"]').first().waitFor();
  await page.keyboard.press("1");
  const { expiry, answers } = await page.evaluate(() => window.probe);
  assert.deepEqual(answers, []);
  assert.equal(expiry.length, 1);
  assert.ok(
    expiry[0] >= 1000 && expiry[0] < 2000,
    "Expiry at " + expiry[0] + " ms",
  );
  t.diagnostic("Real expiry at " + expiry[0] + " ms");
});

const ok = (route, data) => route.fulfill({ json: { success: true, data } });

test("G01 emulated taps in portrait, landscape and a shortened viewport", async (t) => {
  const page = await scenario(t, { hasTouch: true });
  for (const [width, height] of [
    [390, 844],
    [844, 390],
    [390, 430],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await openQuestion(page, 60000);
    const button = page.locator(".match-answer").last();
    const box = await button.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44);
    await button.tap();
    assert.deepEqual(await page.evaluate(() => window.probe.answers), ["4"]);
    await page.evaluate(() => window.scenes.result());
    const review = page.locator(".answer-review summary");
    await review.tap();
    await page.locator(".answer-review li").waitFor();
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
});

test("G02 accessible tree and clock announcements only expose confirmed states", async (t) => {
  const page = await scenario(t, { fake: true });
  await openQuestion(page, 12000);
  const timer = page.getByRole("timer");
  assert.equal(await timer.getAttribute("aria-live"), "off");
  const status = page.locator(".match-clock [role=status]");
  for (const second of [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]) {
    await page.clock.runFor(1000);
    const message = await status.textContent();
    if (second === 0) assert.match(message, /abgelaufen/);
    else if (second === 5 || second === 10)
      assert.match(message, new RegExp("^" + second + " Sekunden"));
    else assert.equal(message, "");
  }
  const tree = () => page.locator(".match-question").ariaSnapshot();
  assert.doesNotMatch(await tree(), /Richtige Lösung|innerste Planet/);
  await page.evaluate(() => window.scenes.question(60000, "locked"));
  await page
    .locator(".match-submission [role=status]")
    .filter({ hasText: /gespeichert/ })
    .waitFor();
  assert.match(await tree(), /Merkur Gespeichert/);
  assert.doesNotMatch(await tree(), /Richtige Lösung|innerste Planet/);
  await page.evaluate(() => window.scenes.question(60000, "resolved"));
  await page
    .locator('.answer-reveal [role=status][aria-atomic="true"]')
    .waitFor();
  assert.match(await tree(), /Merkur Richtige Lösung/);
});

test("G03 a locale update from a second tab preserves the active search field, selection and scroll", async (t) => {
  const page = await scenario(t, { app: true, width: 390, height: 590 });
  const second = await page.context().newPage();
  await second.route("**/locale-test", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Locale test</title>",
    }),
  );
  await second.goto("/locale-test");
  await page.bringToFront();
  await page.route("**/play/features", (r) =>
    ok(r, { training: true, online: true }),
  );
  await page.route("**/categories/tree", (r) =>
    ok(
      r,
      Array.from({ length: 14 }, (_, i) => ({
        id: "92377b66-c72a-46dd-b5e8-f6c27589c6" + String(10 + i),
        name: "Inventory " + i,
        slug: "inventory-" + i,
        description: "",
        themeColor: "",
        iconRef: "",
        parentId: null,
        children: [],
        sortOrder: i,
      })),
    ),
  );
  await page.goto("/universe");
  await enlarge(page);
  const input = page.locator(".core-search input");
  await input.fill("inventory");
  await page.locator(".core-world").nth(13).waitFor();
  await input.evaluate((el) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.setSelectionRange(2, 7);
  });
  const selection = () =>
    input.evaluate((el) => [
      document.activeElement === el,
      el.value,
      el.selectionStart,
      el.selectionEnd,
      scrollY,
    ]);
  const initial = await selection();
  assert.deepEqual(initial.slice(0, 4), [true, "inventory", 2, 7]);
  for (const locale of ["en", "fr", "it", "es", "pt", "de"]) {
    await second.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      locale,
    );
    await page.waitForFunction(
      (lang) => document.documentElement.lang === lang,
      locale,
    );
    assert.deepEqual(await selection(), initial, locale);
    await focusVisible(input);
  }
});

test("Q3-105 start: keyboard activates the training configuration", async (t) => {
  const page = await scenario(t, { app: true });
  await page.route("**/play/features", (r) =>
    ok(r, { online: true, training: true }),
  );
  await page.goto("/play");
  const card = page.locator('.mode-gallery a[href="/play?modus=training"]');
  await card.press("Enter");
  await page.locator(".core-configuration:focus").waitFor();
  await page.getByRole("button", { name: "Als Gast spielen" }).waitFor();
});

test("Q3-105 teams: two pairs have separate totals and ordered rosters", async (t) => {
  const page = await scenario(t);
  await page.evaluate(() => window.scenes.teams());
  await page.locator(".match-team-totals").waitFor();
  assert.deepEqual(
    await page.locator(".match-team-totals dd").allTextContents(),
    ["120 Punkte", "85 Punkte"],
  );
  assert.deepEqual(
    await page.locator(".match-player strong").allTextContents(),
    ["Pilot 1", "Pilot 3", "Pilot 2", "Pilot 4"],
  );
});

async function openInvite(page) {
  await page.route("**/test-room/friends?kind=match", (r) =>
    ok(r, [
      {
        id: "peer",
        displayName: "Pilotin",
        username: "test_friend",
        invited: false,
      },
      {
        id: "other",
        displayName: "Captain",
        username: "captain",
        invited: true,
      },
    ]),
  );
  await page.evaluate(() => window.scenes.invitation());
  const trigger = page.locator(".room-invite-button");
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").waitFor();
  return { trigger, dialog };
}

test("Q3-105 invitation: search, wait for acknowledgement, close to opener", async (t) => {
  const page = await scenario(t, { width: 320, height: 740 });
  const { trigger, dialog } = await openInvite(page);
  const release = Promise.withResolvers();
  t.after(() => release.resolve());
  await page.route("**/test-room/invite", async (r) => {
    await release.promise;
    await ok(r, { matchId: "test-room" });
  });
  await dialog.getByRole("searchbox").fill("@test_friend");
  const invite = dialog.locator("li button");
  const issued = page.waitForRequest("**/test-room/invite");
  await invite.press("Enter");
  assert.deepEqual((await issued).postDataJSON(), {
    kind: "match",
    userId: "peer",
  });
  assert.equal(await invite.innerText(), "Einladen");
  release.resolve();
  await dialog
    .getByRole("status")
    .filter({ hasText: "Einladung gesendet" })
    .waitFor();
  assert.equal(await invite.innerText(), "Eingeladen");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.ok(await trigger.evaluate((node) => node === document.activeElement));
});

test("Q3-105 result: winner, confirmed rating, counts and reward", async (t) => {
  const page = await scenario(t);
  await page.evaluate(() => window.scenes.result());
  await page.locator(".match-outcome").waitFor();
  await page.locator(".answer-review summary").click();
  await page.getByText("Summe: 8 + 3 × 4 = 20.", { exact: true }).waitFor();
  assert.deepEqual(
    await page.locator(".review-calculation p").allTextContents(),
    ["3 × 4 = 12", "8 + 12 = 20"],
  );
  assert.match(
    await page.locator(".match-outcome h2").innerText(),
    /Dein Team hat gewonnen/,
  );
  assert.match(
    await page.locator(".match-rating strong").innerText(),
    /1\.000 → 1\.012 · \+12/,
  );
  assert.deepEqual(await page.locator(".match-rules dd").allTextContents(), [
    "4",
    "1",
    "0",
  ]);
  assert.match(
    await page.locator('.match-finish a[href="/shop"]').innerText(),
    /\+10/,
  );
});

async function enlarge(page) {
  await page.emulateMedia({ forcedColors: "active" });
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = "200%";
    await document.fonts.ready;
  });
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).fontSize,
    ),
    "32px",
  );
}

async function focusVisible(target) {
  const actual = await target.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      focused: document.activeElement === el,
      visible: el.contains(
        document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        ),
      ),
      clipped:
        el.scrollWidth > el.clientWidth + 1 ||
        el.scrollHeight > el.clientHeight + 1,
      pageOverflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
  assert.deepEqual(
    actual,
    { focused: true, visible: true, clipped: false, pageOverflow: false },
    String(target) + " " + JSON.stringify(actual),
  );
}

for (const locale of ["en", "de", "fr", "it", "es", "pt"])
  test(
    "Q3-108 200% text and forced colors: answers and keyboard focus in " +
      locale,
    async (t) => {
      const page = await scenario(t, { width: 390, fake: true, locale });
      await enlarge(page);
      await openQuestion(page, 30000);
      const buttons = page.locator(".match-answer");
      assert.equal(await page.locator("html").getAttribute("lang"), locale);
      for (let index = 0; index < 4; index++) {
        await page.keyboard.press("Tab");
        await focusVisible(buttons.nth(index));
      }
      await page.keyboard.press("Shift+Tab");
      await focusVisible(buttons.nth(2));
      await page.keyboard.press("Tab");
      await page.keyboard.press(locale === "en" ? "Space" : "Enter");
      assert.deepEqual(await page.evaluate(() => window.probe.answers), ["4"]);
    },
  );

test("Q3-108 200% text and forced colors: dialog, error and focus return", async (t) => {
  const page = await scenario(t, { width: 390 });
  await enlarge(page);
  const { trigger, dialog } = await openInvite(page);
  await page.route("**/test-room/invite", (r) =>
    r.fulfill({ status: 503, json: {} }),
  );
  const search = dialog.getByRole("searchbox");
  await search.focus();
  await focusVisible(search);
  await page.keyboard.press("Tab");
  await focusVisible(dialog.locator("li button").first());
  await page.keyboard.press("Enter");
  const message = dialog.getByRole("alert");
  await message.waitFor();
  assert.ok(
    await message.evaluate(
      (el) =>
        el.textContent.trim() &&
        el.scrollWidth <= el.clientWidth &&
        el.scrollHeight <= el.clientHeight,
    ),
  );
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await focusVisible(trigger);
});

async function appPage(t, path) {
  const page = await scenario(t, { app: true, width: 390 });
  await page.clock.setFixedTime(date);
  await page.route("**/play/features", (r) =>
    ok(r, { online: true, training: true }),
  );
  await page.route("**/auth/me", (r) =>
    ok(r, {
      id: "test-guest",
      username: "qa",
      displayName: "Test guest",
      role: "PLAYER",
      guest: true,
    }),
  );
  await page.route("**/play/shop", (r) =>
    ok(r, { balance: 50, owned: [], outfit: {} }),
  );
  await page.route("**/leaderboard", (r) =>
    ok(r, [
      {
        id: "00000000-0000-4000-8000-000000000001",
        username: "player_1",
        displayName: "Testspieler",
        position: 1,
        value: 1180,
        matches: 3,
        winRate: 2 / 3,
        outcomes: { wins: 2, draws: 1, losses: 0 },
      },
    ]),
  );
  await page.goto(path);
  return page;
}

test("Q3-108 200% text and forced colors: shop controls", async (t) => {
  const page = await appPage(t, "/shop");
  await page.locator(".wallet .credits").waitFor();
  await enlarge(page);
  const controls = page.locator(".filters button");
  await controls.first().focus();
  await focusVisible(controls.first());
  await page.keyboard.press("Tab");
  await focusVisible(controls.nth(1));
  await page.keyboard.press("Enter");
  assert.equal(await controls.nth(1).getAttribute("aria-pressed"), "true");
});

test("Q3-108 200% text and forced colors: ranking details", async (t) => {
  const page = await appPage(t, "/leaderboards");
  const summary = page.locator(".ranking-matches summary");
  await summary.waitFor();
  await enlarge(page);
  await summary.focus();
  await focusVisible(summary);
  await page.keyboard.press("Enter");
  await page.locator(".ranking-matches details[open]").waitFor();
  assert.equal(
    await page.locator(".ranking-matches details[open] div").count(),
    3,
  );
});

test("Q3-110 shop wallet and purchase action have stable images and exposed hit areas", async (t) => {
  const page = await appPage(t, "/shop");
  const wallet = page.locator(".wallet");
  const buy = page.locator("button.shop-buy");
  await wallet.locator(".credits").waitFor();
  assert.equal(await wallet.locator(".credits").innerText(), "50");
  await buy.waitFor();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await assertUncovered(wallet);
  await assertUncovered(buy);
  await buy.evaluate((button) => {
    const rect = button.getBoundingClientRect();
    const obstruction = document.createElement("div");
    obstruction.id = "probe-cover";
    Object.assign(obstruction.style, {
      position: "fixed",
      left: rect.left + "px",
      top: rect.top + "px",
      width: rect.width + "px",
      height: rect.height + "px",
      zIndex: "2147483647",
      backgroundColor: "black",
    });
    document.body.appendChild(obstruction);
  });
  await assert.rejects(assertUncovered(buy), /Covered or off-screen/);
  await assert.rejects(verifyImage(buy, purchaseReference), /Image difference/);
  await page.locator("#probe-cover").evaluate((el) => el.remove());
  await assertUncovered(buy);
  await verifyImage(wallet, walletReference);
  await verifyImage(buy, purchaseReference);
});

test("G04 stable visual references for eight guest and multiplayer states", async (t) => {
  const inspect = async (name, area, control) => {
    await area.waitFor();
    await area.page().evaluate(() => document.fonts.ready);
    await area.page().mouse.move(0, 0);
    await area.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await assertUncovered(control);
    await verifyImage(area, auditReferences[name]);
    if (await control.isEnabled()) {
      const { width, height } = await control.boundingBox();
      for (const [x, y] of [
        [12, 8],
        [width / 2, height / 2],
        [width - 12, height - 8],
      ]) {
        // Exercise Playwright's real hit testing without submitting the answer.
        await control.click({ position: { x, y }, trial: true, timeout: 2000 });
      }
    }
  };
  const page = await appPage(t, "/");
  await page.locator('[data-scene="home"]').waitFor();
  await inspect(
    "home",
    page.locator(".flight-info"),
    page.locator(".quick-play button").first(),
  );
  await page.route("**/categories/tree", (route) =>
    ok(route, [
      {
        id: "92377b66-c72a-46dd-b5e8-f6c27589c604",
        name: "Geografie",
        slug: "geografie",
        description: "Wissensgebiet: Geografie",
        themeColor: "",
        iconRef: "",
        parentId: null,
        children: [],
        sortOrder: 0,
        trainingCounts: { de: 20 },
      },
    ]),
  );
  await page.goto("/universe/geografie");
  await page.locator('[data-scene="worlds"]').waitFor();
  await inspect(
    "world",
    page.locator(".core-world-hero"),
    page.locator(".core-world-actions a"),
  );
  await page.route("**/training/availability", (route) =>
    ok(route, { available: 20 }),
  );
  await page.goto("/play?modus=training");
  await page.locator('[data-scene="training"]').waitFor();
  await page
    .locator(".core-setup > button.ds-button--primary:enabled")
    .waitFor();
  await inspect(
    "training",
    page.locator(".core-form"),
    page.locator(".core-form select").first(),
  );
  for (const select of await page.locator(".core-form select").all())
    await assertUncovered(select);
  await page.route("**/categories/tree", (route) =>
    route.fulfill({ status: 401, json: {} }),
  );
  await page.goto("/universe");
  await page.locator('[data-scene="worlds"]').waitFor();
  await inspect(
    "error",
    page.locator(".core-worlds [role=alert]"),
    page.locator(".core-worlds [role=alert] + button"),
  );
  const match = await scenario(t);
  await match.clock.setFixedTime(date);
  await match.evaluate(() => window.scenes.invitation());
  await inspect(
    "room",
    match.locator(".room-stage"),
    match.locator(".room-invite-button"),
  );
  await openQuestion(match, 60000);
  await inspect(
    "question",
    match.locator(".match-answers"),
    match.locator(".match-answer").first(),
  );
  await match.evaluate(() => window.scenes.question(60000, "resolved"));
  await inspect(
    "reveal",
    match.locator(".answer-reveal"),
    match.locator(".match-answer").first(),
  );
  await match.evaluate(() => window.scenes.result());
  await inspect(
    "result",
    match.locator(".match-outcome"),
    match.locator(".answer-review summary"),
  );
});

test("K16 static pilot reacts to acceptance and result without covering the answers", async (t) => {
  const page = await scenario(t, { width: 320 });
  const reaction = (mood) => page.locator('[data-reaction="' + mood + '"]');
  await page.evaluate(() => window.scenes.motifs());
  for (const mood of ["start", "record"]) await reaction(mood).waitFor();
  await openQuestion(page, 60000);
  assert.equal(await page.locator("[data-reaction]").count(), 0);
  await page.evaluate(() => window.scenes.question(60000, "locked"));
  await reaction("locked").waitFor();
  assert.equal(await page.locator("[data-resolution]").count(), 0);
  const astronaut = await reaction("locked").boundingBox();
  for (const button of await page.locator(".match-answer").all()) {
    assert.ok(astronaut.y + astronaut.height <= (await button.boundingBox()).y);
  }
  for (const mood of ["WON", "DRAW", "LOST"]) {
    await page.evaluate((value) => window.scenes.result(value), mood);
    await reaction(mood).waitFor();
    assert.equal(
      await reaction(mood).evaluate(
        (el) => el.getAnimations({ subtree: true }).length,
      ),
      0,
    );
    assert.equal(await page.locator("[data-reaction]").count(), 1);
  }
});

test("K17 all worlds have a distinct symbol and a mapped planet", async (t) => {
  const page = await scenario(t);
  const themes = await page.evaluate(() => window.scenes.themes());
  assert.equal(themes.length, 24);
  assert.equal(new Set(themes.map((theme) => theme.icon)).size, themes.length);
  assert.equal(
    new Set(themes.map((theme) => theme.accent)).size,
    themes.length,
  );
  for (const theme of themes) assert.equal(theme.planet?.length, 2, theme.slug);
});

test("K18 delayed acknowledgement, duplicate frame, mute, reconnect and final result", async (t) => {
  const page = await scenario(t);
  const cues = (state) =>
    page.evaluate((options) => window.scenes.signal(options), state);
  assert.deepEqual(await cues({ version: 1 }), []);
  assert.deepEqual(await cues({ version: 1 }), []);
  assert.deepEqual(await cues({ version: 1, ack: "1" }), ["answerLocked"]);
  assert.deepEqual(await cues({ version: 2, submitted: true }), [
    "answerLocked",
  ]);
  assert.deepEqual(await cues({ version: 3, resolved: true }), [
    "answerLocked",
    "correct",
  ]);
  const untilReturn = ["answerLocked", "correct", "connectionLost"];
  assert.deepEqual(
    await cues({ version: 3, resolved: true, connected: false }),
    untilReturn,
  );
  assert.deepEqual(
    await cues({ version: 4, id: "2", submitted: true }),
    untilReturn,
  );
  assert.deepEqual(
    await cues({ version: 5, id: "2", ack: "2", submitted: true }),
    untilReturn,
  );
  assert.deepEqual(
    await cues({ version: 6, id: "2", resolved: true, enabled: false }),
    untilReturn,
  );
  assert.deepEqual(await cues({ version: 7, id: "3" }), [
    ...untilReturn,
    "roundStart",
  ]);
  const live = [...untilReturn, "roundStart", "answerLocked"];
  assert.deepEqual(await cues({ version: 8, id: "3", submitted: true }), live);
  assert.deepEqual(
    await cues({ version: 8, id: "3", ack: "3", submitted: true }),
    live,
  );
  for (const version of [9, 10])
    assert.deepEqual(await cues({ version, id: "3", phase: "COMPLETED" }), [
      ...live,
      "matchEnd",
    ]);
});

test("K19 all four bot styles remain identified during thinking and after submission", async (t) => {
  const page = await scenario(t);
  for (const [style, label] of Object.entries({
    METHODICAL: "Methodisch",
    SPEED_FOCUSED: "Tempoorientiert",
    BALANCED: "Ausgeglichen",
    SPECIALIST: "Spezialisiert",
  })) {
    for (const answered of [false, true]) {
      await page.evaluate(
        (values) => window.scenes.teams(...values),
        [style, answered],
      );
      const player = page
        .locator(".match-player")
        .filter({ hasText: label })
        .filter({ hasText: answered ? "Antwort abgegeben" : "Überlegt" });
      await player.waitFor();
      assert.match(await player.innerText(), /Bot · Rookie/);
      assert.equal(await player.locator(".match-bot-style svg").count(), 1);
    }
  }
});

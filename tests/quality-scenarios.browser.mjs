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
              '(location.pathname === "/isolated" ? import("./quality-scenes.jsx") : import("./main"))',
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
  { app = false, fake = false, width = 390, height = 844 } = {},
) {
  const page = await browser.newPage({
    baseURL: origin,
    viewport: { width, height },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(25000);
  await page.addInitScript(() =>
    localStorage.setItem("mindclash.locale", "de"),
  );
  await page.route("**/api/**", (r) => r.fulfill({ status: 401, json: {} }));
  if (fake) {
    await page.clock.install({ time: date });
    await page.clock.pauseAt(new Date(+date + 60000));
  }
  if (app) return page;
  await page.goto("/isolated");
  await page.waitForFunction(() => !!window.scenes, null, { polling: 50 });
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

test("Q3-108 200% text and forced colors: answers and keyboard focus", async (t) => {
  const page = await scenario(t, { width: 390, fake: true });
  await enlarge(page);
  await openQuestion(page, 30000);
  const buttons = page.locator(".match-answer");
  for (let index = 0; index < 4; index++) {
    await page.keyboard.press("Tab");
    await focusVisible(buttons.nth(index));
  }
  await page.keyboard.press("Enter");
  assert.deepEqual(await page.evaluate(() => window.probe.answers), ["4"]);
});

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

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { defaultShowSettings } from "../packages/shared/dist/quizshow.js";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const players = Array.from({ length: 10 }, (_, index) => ({
  id: randomUUID(),
  name: "Test " + index,
  avatar: "wissenschaft",
  connected: true,
  submitted: false,
  status: "ACTIVE",
  reached: 0,
  secured: 0,
  correct: 0,
  averageMs: null,
  used: [],
}));
const frame = {
  schemaVersion: 1,
  id: randomUUID(),
  code: "0011223344",
  host: true,
  own: players[0].id,
  version: 1,
  serverTime: 1000,
  phase: "QUESTION",
  round: 1,
  paused: false,
  settings: defaultShowSettings,
  players,
  question: {
    type: "MULTIPLE_CHOICE",
    text: "Test?",
    categoryId: randomUUID(),
    difficulty: "EASY",
    options: Array.from({ length: 4 }, (_, i) => ({
      id: randomUUID(),
      text: "Option " + i,
    })),
  },
  timer: { deadline: 21000, total: 20000 },
  submitted: null,
  hidden: [],
  audience: null,
  reveal: null,
  failure: null,
};
const result = {
  ...frame,
  phase: "RESULTS",
  question: null,
  timer: null,
  version: 3,
  players: players.map((p, i) => ({
    ...p,
    status: "OUT",
    averageMs: i === 0 ? 1000 : 1001,
  })),
};

test(
  "MC-034–037, 039, 086, 090: ten-seat studio handles silent and broken streams, hidden tabs and close results",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const vite = await createServer({
      root: fileURLToPath(web),
      define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
      plugins: [
        {
          name: "count-show-player-renders",
          enforce: "pre",
          transform(source, id) {
            if (id.endsWith("/quizshow/ShowArena.tsx"))
              return source.replace(
                /(export function ShowPlayers\([\s\S]*?\) \{)/,
                "$1 globalThis.rosterRenders=(globalThis.rosterRenders??0)+1;",
              );
          },
        },
      ],
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 320, height: 740 },
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.EventSource = class extends EventTarget {
        constructor() {
          super();
          window.sendFrame = (next) =>
            this.onmessage({ data: JSON.stringify(next) });
        }
        close() {}
      };
      window.setHidden = (hidden) => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value: hidden,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      };
    });
    const session = {
      id: randomUUID(),
      role: "PLAYER",
      username: "test",
      displayName: "Test",
    };
    let current = frame,
      reads = 0,
      fail = false;
    await page.route("**/api/**", (route) => {
      const request = route.request();
      const successful = (data) =>
        route.fulfill({ json: { success: true, data } });
      if (request.url().endsWith("/auth/me")) return successful(session);
      if (request.url().endsWith("/quizshow/" + frame.id)) {
        if (request.method() === "POST")
          return route.fulfill({
            status: 409,
            json: { error: { code: "GAME_STATE_CONFLICT" } },
          });
        reads++;
        if (!fail) return successful(current);
      }
      return route.fulfill({
        status: 503,
        json: { error: { code: "SERVICE_UNAVAILABLE" } },
      });
    });
    const url = "http://127.0.0.1:" + port + "/quizshow/" + frame.id;
    await page.goto(url);
    await page.locator(".show-clock").waitFor();
    await page.evaluate((next) => window.sendFrame(next), frame);
    assert.equal(await page.locator(".show-players li").count(), 10);
    const arena = (selector) => page.locator(selector).boundingBox();
    const narrowStage = await arena(".show-stage");
    const narrowLadder = await arena(".show-ladder");
    assert.ok(narrowLadder.y >= narrowStage.y + narrowStage.height);
    assert.ok(narrowStage.x + narrowStage.width <= 320);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
    await page.setViewportSize({ width: 1440, height: 900 });
    const stage = await arena(".show-stage");
    const ladder = await arena(".show-ladder");
    assert.ok(stage.x + stage.width <= ladder.x);
    assert.ok(ladder.y < stage.y + stage.height);
    assert.ok(ladder.y + ladder.height <= 900);
    const answers = await page
      .locator(".show-answer")
      .evaluateAll((buttons) =>
        buttons.map((button) => button.getBoundingClientRect().toJSON()),
      );
    assert.equal(answers[0].y, answers[1].y);
    assert.ok(answers[0].bottom < answers[2].top);
    assert.ok(answers[0].right < answers[1].left);
    await page.setViewportSize({ width: 320, height: 740 });
    const roster = () => page.evaluate(() => window.rosterRenders);
    const count = await roster();
    assert.ok(count > 0);
    const timer = page.getByRole("timer");
    const initial = await timer.innerText();
    await page.waitForFunction(
      (before) => document.querySelector('[role="timer"]').innerText !== before,
      initial,
    );
    assert.equal(await roster(), count);
    await page.locator(".show-answer").first().press("Enter");
    const notice = page.locator(".show-notice");
    await notice.waitFor();
    const commandError = await notice.innerText();
    fail = true;
    const previousReads = reads;
    await page.evaluate((next) => window.sendFrame(next), frame);
    await page.waitForFunction(
      (text) => document.querySelector(".show-notice")?.innerText !== text,
      commandError,
      { timeout: 5000 },
    );
    assert.ok(reads > previousReads);
    await page.evaluate((next) => window.sendFrame(next), {
      ...frame,
      version: 2,
      serverTime: 4000,
    });
    await page.waitForFunction(
      (text) => document.querySelector(".show-notice")?.innerText === text,
      commandError,
    );
    await page.evaluate(() => window.setHidden(true));
    const frozen = await timer.innerText();
    await page.waitForTimeout(1150);
    assert.equal(await timer.innerText(), frozen);
    current = result;
    fail = false;
    await page.evaluate(() => window.setHidden(false));
    await page.locator(".show-results h1:focus").waitFor();
    const titles = new Set();
    for (const language of ["en", "de", "fr", "it", "es", "pt"]) {
      await page.evaluate(
        (lang) => localStorage.setItem("mindclash.locale", lang),
        language,
      );
      await page.reload();
      await page.locator(".show-place").waitFor();
      await page.waitForFunction(
        (lang) => document.documentElement.lang === lang,
        language,
      );
      titles.add(await page.locator(".show-place h2").innerText());
      assert.match(
        await page.locator(".show-place span").innerText(),
        /Test 0/,
      );
      assert.deepEqual(
        await page
          .locator(".show-results li")
          .evaluateAll((rows) => rows.map((row) => row.value)),
        [1, 2, 2, 2, 2, 2, 2, 2, 2, 2],
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.equal(titles.size, 6);
    current = { ...result, schemaVersion: 0 };
    await page.reload();
    await notice.waitFor();
    await page.locator('.show-header a[href="/play?modus=pyramid"]').waitFor();
    assert.deepEqual(errors, []);
  },
);

test("MC-R10 camera follows the local pilot on a climb or fall and releases the next question", async (t) => {
  const port = await freePort();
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
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.EventSource = class extends EventTarget {
      constructor() {
        super();
        window.sendFrame = (next) =>
          this.onmessage({ data: JSON.stringify(next) });
      }
      close() {}
    };
  });
  let current = frame;
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith("/auth/me")
      ? { id: frame.own, role: "PLAYER", username: "test", displayName: "Test" }
      : path.endsWith("/quizshow/" + frame.id)
        ? current
        : null;
    return data
      ? route.fulfill({ json: { success: true, data } })
      : route.fulfill({ status: 404, json: {} });
  });
  const send = async (next) => {
    current = {
      ...next,
      version: current.version + 1,
      serverTime: current.serverTime + 50,
    };
    await page.evaluate((value) => window.sendFrame(value), current);
  };
  function reveal(round, correct) {
    const reached = correct ? round : round - 1;
    return {
      ...frame,
      round,
      phase: "REVEAL",
      timer: null,
      players: [
        {
          ...players[0],
          status: correct ? (round === 15 ? "JACKPOT" : "ACTIVE") : "OUT",
          reached,
          correct: reached,
          submitted: true,
        },
        players[1],
      ],
      submitted: frame.question.options[correct ? 0 : 1].id,
      reveal: {
        ownCorrect: correct,
        correct: frame.question.options[0].id,
        explanation: "Test explanation.",
      },
    };
  }
  const active = page.locator(".ascent-scene[data-action]");
  const board = page.locator(".ascent");
  await page.goto("http://127.0.0.1:" + port + "/quizshow/" + frame.id);
  await page.locator(".show-clock").waitFor();
  for (const [width, height, round, correct] of [
    [390, 844, 1, false],
    [320, 568, 15, true],
    [844, 390, 15, false],
    [1440, 900, 8, true],
    [1440, 900, 8, false],
    [390, 844, 5, true],
  ]) {
    await page.setViewportSize({ width, height });
    await send(reveal(round, correct));
    await active.waitFor({ timeout: 4500 });
    const metrics = await active.evaluate((el) => {
      const animations = el.getAnimations({ subtree: true });
      const duration = parseFloat(
        el.style.getPropertyValue("--flight-duration"),
      );
      const delay = parseFloat(el.style.getPropertyValue("--flight-delay"));
      const read = (part) => {
        for (const anim of animations) {
          anim.pause();
          anim.currentTime = delay + part * duration;
        }
        return el.querySelector(".ascent-pilot").getBoundingClientRect();
      };
      const start = read(0);
      const mid = read(0.51);
      const end = read(1);
      const box = el.querySelector(".ascent").getBoundingClientRect();
      const title = el.querySelector(".ascent-caption").getBoundingClientRect();
      return {
        move: end.bottom - start.bottom,
        apex: mid.top,
        caption: title.bottom,
        center: box.x + box.width / 2,
        base: box.bottom,
        joints: el.querySelector(".pilot").getAnimations({ subtree: true })
          .length,
        action: el.dataset.action,
        fits: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    assert.equal(metrics.action, correct ? "climb" : "fall");
    assert.ok(metrics.joints > 0);
    assert.ok(
      metrics.fits &&
        Math.abs(metrics.center - width / 2) < 1 &&
        metrics.base < height,
    );
    assert.ok(metrics.apex > metrics.caption, JSON.stringify(metrics));
    if (correct) assert.ok(metrics.move < 0);
    else if (round > 1) assert.ok(metrics.move > 100);
    else assert.ok(Math.abs(metrics.move) < 5);
    await send({ ...frame, round: (round % 15) + 1 });
    await page.locator(".show-clock").waitFor();
    assert.equal(await active.count(), 0);
    assert.equal(
      await board.evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
  }
  await send(reveal(4, false));
  await active.waitFor();
  await active.tap();
  await active.waitFor({ state: "detached" });
  // A spectator of a later round must not replay an earlier loss.
  await send({ ...reveal(4, false), round: 5 });
  await page
    .locator('li[aria-current="step"] b')
    .getByText("5", { exact: true })
    .waitFor();
  assert.equal(await active.count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await send(reveal(6, true));
  await page.locator('.show-ladder[data-action="climb"]').waitFor();
  assert.equal(await active.count(), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await send(reveal(7, false));
  await active.waitFor();
  await active.waitFor({ state: "detached", timeout: 3900 });
  assert.deepEqual(errors, []);
});

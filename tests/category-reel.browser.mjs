import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  defaultShowSettings,
  showPreparationMs,
} from "../packages/shared/dist/quizshow.js";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const account = {
  id: randomUUID(),
  username: "fixture",
  displayName: "Test",
  role: "PLAYER",
};
const space = {
  id: randomUUID(),
  rootSlug: "weltraum",
  slug: "weltraum-planeten",
  name: "Planeten",
};
const music = {
  id: randomUUID(),
  rootSlug: "musik",
  slug: "musik",
  name: "Musik",
};
const question = {
  type: "MULTIPLE_CHOICE",
  text: "Hidden question?",
  categoryId: space.id,
  difficulty: "EASY",
  options: ["Mars", "Venus", "Saturn", "Neptune"].map((text) => ({
    id: randomUUID(),
    text,
  })),
};
const start = Date.UTC(2026, 11, 22);
const opening = start + showPreparationMs;
const iso = (n) => new Date(n).toISOString();

function match(id, mode) {
  const participants = ["Nova", "Luna"]
    .slice(0, mode === "TRAINING" ? 1 : 2)
    .map((name) => ({
      id: randomUUID(),
      name,
      avatar: "weltraum",
      banner: "weltraum",
      accent: "violett",
      phase: "READY",
      total: 0,
    }));
  return {
    matchId: id,
    ruleVersion: "fixture-v1",
    serverTime: iso(start),
    startedAt: null,
    endedAt: null,
    endReason: null,
    phase: "STARTING",
    ownPhase: "READY",
    version: 1,
    totalRounds: 5,
    participantCount: participants.length,
    scoring: null,
    presentation: {
      mode,
      trainingMode: mode === "TRAINING" ? "SOLO_STANDARD" : undefined,
      ownParticipantId: participants[0].id,
      canStart: false,
      canCancel: false,
      comboMultiplierBps: 10000,
      history: [],
      answerMs: 20000,
      categories: [],
      participants,
      difficulties: ["EASY"],
    },
    round: {
      id: randomUUID(),
      number: 1,
      phase: "PREPARING",
      opensAt: iso(opening),
      deadlineAt: null,
      revealUntil: null,
      category: space,
      submitted: false,
      myOptionId: null,
      question: null,
      resolution: null,
    },
  };
}

function show(id) {
  const { id: categoryId, ...topic } = space;
  return {
    id,
    schemaVersion: 1,
    code: "0011223344",
    host: true,
    own: account.id,
    version: 1,
    serverTime: start,
    phase: "QUESTION",
    round: 1,
    paused: false,
    settings: defaultShowSettings,
    players: [
      {
        id: account.id,
        name: "Nova",
        avatar: "weltraum",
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
    preparation: { categoryId, ...topic, opensAt: opening },
    question: null,
    timer: null,
    submitted: null,
    hidden: [],
    audience: null,
    reveal: null,
    failure: null,
  };
}

async function checkReel(page, name, moving) {
  const reel = page.locator(".category-reel");
  await reel.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(
    await page.locator(".match-answer, .show-answer, .show-clock").count(),
    0,
  );
  assert.equal(await page.getByText(question.text).count(), 0);
  assert.equal(
    await reel.locator('[data-slot="0"] strong').textContent(),
    name,
  );
  const metrics = await reel.evaluate((el) => {
    const track = el.querySelector(".reel-track");
    const spin = track.getAnimations()[0];
    const winner = el.querySelector('[data-slot="0"]');
    // Sample the actual CSS animation without waiting for the server clock.
    const sample = (progress) => {
      for (const a of el
        .querySelector(".reel-window")
        .getAnimations({ subtree: true })) {
        a.pause();
        a.currentTime = progress * a.effect.getTiming().duration;
      }
      const box = winner.getBoundingClientRect();
      return box.left + box.width / 2;
    };
    const points = [0, 0.25, 0.5, 0.75, 0.95].map(sample);
    const marker = el.querySelector(".reel-marker").getBoundingClientRect();
    const clock = el
      .querySelector(".match-countdown-figure")
      .getBoundingClientRect();
    return {
      points,
      animated: !!spin,
      marker: marker.left + marker.width / 2,
      center: innerWidth / 2,
      fits:
        document.documentElement.scrollWidth <= innerWidth &&
        clock.bottom <= innerHeight + 1,
    };
  });
  const [a, b, c, d, final] = metrics.points;
  assert.equal(metrics.animated, moving);
  if (moving)
    assert.ok(a - b > b - c && b - c > c - d && c > d, JSON.stringify(metrics));
  assert.ok(
    metrics.fits &&
      Math.abs(final - metrics.center) < 1 &&
      Math.abs(final - metrics.marker) < 1,
    JSON.stringify(metrics),
  );
}

test("MC-R11 categories stop on the server topic in matches and the pyramid", async (t) => {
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
    baseURL: "http://127.0.0.1:" + port,
    hasTouch: true,
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem("mindclash.locale", "en");
    window.EventSource = class extends EventTarget {
      constructor() {
        super();
        window.sendFrame = (frame) =>
          this.onmessage({ data: JSON.stringify(frame) });
      }
      close() {}
    };
  });
  const id = randomUUID();
  let snapshot;
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith("/categories/tree")
      ? [
          {
            id: space.id,
            slug: "weltraum",
            name: "Weltraum",
            children: [],
            description: "",
            themeColor: "#fff",
            iconRef: "planet",
            parentId: null,
            sortOrder: 1,
          },
        ]
      : path.endsWith("/auth/me")
        ? account
        : path.endsWith("/" + id)
          ? snapshot
          : null;
    return data
      ? route.fulfill({ json: { success: true, data } })
      : route.fulfill({ status: 404, json: {} });
  });
  const refresh = () =>
    page.evaluate(() => window.dispatchEvent(new Event("online")));
  for (const [mode, width, height] of [
    ["TRAINING", 320, 568],
    ["UNRANKED", 1280, 800],
    ["RANKED", 390, 844],
  ]) {
    await t.test(mode, async () => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width, height });
      snapshot = match(id, mode);
      await page.goto("/match/" + id);
      await checkReel(page, "Space", true);
      await page.setViewportSize(
        width < 700
          ? { width: 1440, height: 900 }
          : { width: 390, height: 844 },
      );
      await checkReel(page, "Space", true);
      const initial = snapshot.round;
      snapshot = {
        ...snapshot,
        version: 2,
        phase: "IN_PROGRESS",
        ownPhase: "ACTIVE",
        serverTime: iso(opening),
        startedAt: iso(opening),
        round: {
          ...initial,
          phase: "QUESTION_ACTIVE",
          question,
          deadlineAt: iso(opening + 20000),
        },
      };
      await refresh();
      await page
        .locator('.match-answer[aria-disabled="false"]')
        .first()
        .waitFor();
      assert.equal(await page.locator(".category-reel").count(), 0);
      assert.equal(await page.locator(".match-answer").count(), 4);
      // A missed resolution may jump directly to the next preparation.
      await page.emulateMedia({ reducedMotion: "reduce" });
      snapshot = {
        ...snapshot,
        version: 3,
        serverTime: iso(opening + 25000),
        round: {
          ...initial,
          id: randomUUID(),
          number: 2,
          category: music,
          opensAt: iso(opening + 25000 + showPreparationMs),
        },
      };
      await refresh();
      await checkReel(page, "Music", false);
    });
  }
  await t.test(
    "Old countdowns only name a category if the world is fixed",
    async () => {
      await page.setViewportSize({ width: 320, height: 568 });
      snapshot = match(id, "UNRANKED");
      snapshot.round.category = null;
      await page.goto("/match/" + id);
      await checkReel(page, "Choosing a category", false);
      const header = await page.locator(".match-header").boundingBox();
      assert.ok(header.height < 105, "Keep the controls and brand on one line");
      snapshot.presentation.categories = [space];
      snapshot.version++;
      snapshot.serverTime = iso(start + 1500);
      await refresh();
      await page
        .locator(".reel-card[data-slot='0'][data-topic='weltraum']")
        .waitFor();
      await checkReel(page, "Space", false);
    },
  );
  await t.test("Pyramid pause, resume and question release", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    snapshot = show(id);
    await page.goto("/quizshow/" + id);
    const send = async (changes) => {
      snapshot = { ...snapshot, ...changes, version: snapshot.version + 1 };
      await page.evaluate((frame) => window.sendFrame(frame), snapshot);
    };
    await page.locator(".category-reel").waitFor();
    await send({ paused: true, serverTime: start + 1200 });
    const paused = page.locator('.category-reel[data-paused="true"]');
    await paused.waitFor();
    assert.equal(
      await paused
        .locator(".reel-track")
        .evaluate((el) => el.getAnimations()[0].playState),
      "paused",
    );
    assert.equal(
      await paused.locator(".match-countdown-figure > span").textContent(),
      "2",
    );
    await send({ paused: false });
    const resumed = page.locator('.category-reel[data-paused="false"]');
    await resumed.waitFor();
    assert.equal(
      await resumed
        .locator(".reel-track")
        .evaluate((el) => el.getAnimations()[0].playState),
      "running",
    );
    await checkReel(page, "Space", true);
    await page.setViewportSize({ width: 844, height: 390 });
    await checkReel(page, "Space", true);
    await page.setViewportSize({ width: 1440, height: 900 });
    await checkReel(page, "Space", true);
    await send({
      serverTime: opening,
      preparation: undefined,
      question,
      timer: { deadline: opening + 20000, total: 20000 },
    });
    await page.locator(".show-clock").waitFor();
    assert.equal(await page.locator(".category-reel").count(), 0);
    assert.equal(await page.locator(".show-answer").count(), 4);
    assert.equal(await page.locator(".show-topic").count(), 0);
  });
  await t.test(
    "Mid-round connections show the topic without delaying answers",
    async () => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto("/quizshow/" + id);
      await page.locator(".show-topic").waitFor({ timeout: 5000 });
      assert.equal(await page.locator(".show-topic").innerText(), "Space");
      assert.equal(await page.locator(".show-answer").count(), 4);
      assert.equal(await page.locator(".category-reel").count(), 0);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    },
  );
  await t.test(
    "MC-R12 game controls respect the local audio service and never double an answer",
    async () => {
      await page.evaluate(() =>
        localStorage.setItem(
          "mindclash.audio",
          JSON.stringify({ enabled: true }),
        ),
      );
      const trace = () =>
        page.evaluate(async () => {
          const { audio } = await import("/src/audio/AudioService.ts");
          const { showAudio } = await import("/src/quizshow/show-audio.ts");
          window.controlCues = [];
          for (const [name, service] of Object.entries({ audio, showAudio })) {
            const play = service.play.bind(service);
            service.play = (cue) => {
              window.controlCues.push(name + "." + cue);
              return play(cue);
            };
          }
        });
      const take = () => page.evaluate(() => window.controlCues.splice(0));
      await page.reload();
      const sound = page.getByRole("button", { name: "Sound", exact: true });
      await page.locator(".show-answer").first().waitFor();
      await trace();
      await sound.tap();
      assert.equal(await sound.getAttribute("aria-pressed"), "false");
      const joker = page.locator(".show-jokers button").first();
      await joker.tap();
      await sound.tap();
      assert.deepEqual(await take(), []);
      await joker.tap();
      assert.deepEqual(await take(), ["showAudio.joker"]);
      await page.locator(".show-answer").first().tap();
      assert.deepEqual(await take(), ["showAudio.answerSelected"]);

      const game = match(id, "TRAINING");
      snapshot = {
        ...game,
        phase: "IN_PROGRESS",
        ownPhase: "ACTIVE",
        startedAt: iso(opening),
        serverTime: iso(opening),
        round: {
          ...game.round,
          phase: "QUESTION_ACTIVE",
          question,
          deadlineAt: iso(opening + 20000),
        },
      };
      await page.goto("/match/" + id);
      await page
        .locator('.match-answer[aria-disabled="false"]')
        .first()
        .waitFor();
      await trace();
      await page.getByRole("button", { name: "Match settings" }).tap();
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Close", exact: true })
        .press("Enter");
      assert.deepEqual(await take(), ["audio.menuOpen", "audio.menuClose"]);
      await page.locator(".match-answer").first().tap();
      assert.deepEqual(await take(), ["audio.answerSelected"]);
    },
  );
  assert.deepEqual(errors, []);
});

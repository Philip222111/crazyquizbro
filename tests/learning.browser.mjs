import { test } from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./personal-browser-fixture.mjs";
import { learningText } from "../apps/web/src/i18n/learning.ts";

test("K01–K15 private goals, records, mastery, training and scheduled review in six languages", async (t) => {
  const { page, visit } = await fixture(t);
  const id = "00000000-0000-4000-8000-000000000005";
  const asOf = "2026-12-20T12:00:00.000Z";
  const world = {
    id,
    slug: "geography",
    name: "Geo",
    topics: 3,
    sessions: 5,
    facts: 12,
    correct: 7,
    families: 12,
    mastered: false,
    last: asOf,
  };
  const row = {
    mode: "TRAINING",
    count: 5,
    score: 2117,
    seconds: 15,
    matchId: id,
    improved: true,
    teamSize: null,
  };
  const stats = {
    schemaVersion: 1,
    asOf,
    today: 1,
    weekDays: 3,
    weekWorlds: 2,
    perfect: 2,
    seasonWins: 2,
    pyramid: 8,
    worlds: [world],
    pace: [
      {
        mode: "SOLO_STANDARD",
        seconds: 15,
        answered: 7,
        incorrect: 3,
        timeouts: 1,
        median: 1500,
      },
    ],
    records: [row],
    trends: {
      week: { matches: 2, before: 1230, after: 1240, delta: 10 },
      month: null,
      season: null,
    },
  };
  const ok = (route, data) => route.fulfill({ json: { success: true, data } });
  const data = { matches: 10, wins: 8, losses: 2, accuracy: 80 };
  await page.route("**/play/progress", (r) =>
    ok(r, {
      ...data,
      byMode: { ranked: data, unranked: data },
      rank: null,
      savedRating: 1240,
      milestones: {
        correct: 22,
        bestCombo: 5,
        worlds: 4,
        pyramid: 8,
        xp: 220,
        level: 1,
        nextLevel: 250,
      },
      quizshow: { matches: 1, correct: 8, reached: 8, secured: 5 },
      history: [],
      categories: [],
    }),
  );
  await page.route("**/training/learning", (r) => ok(r, stats));
  await page.route("**/categories/tree*", (r) =>
    ok(r, [
      {
        ...world,
        children: [],
        description: "Test",
        sortOrder: 1,
        themeColor: "#4545ff",
        parentId: null,
        iconRef: "book",
        trainingCounts: { de: 12, fr: 12, en: 12, it: 12, es: 12, pt: 12 },
      },
    ]),
  );
  let available = 0;
  const starts = [];
  await page.route("**/training/availability", (r) => ok(r, { available }));
  await page.route("**/training/matches", (r) => {
    starts.push(r.request().postDataJSON());
    return ok(r, { matchId: id, version: 1 });
  });
  const fits = async (lang) =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      lang + " " + new URL(page.url()).pathname,
    );
  for (const [lang, width] of [
    ["en", 390],
    ["de", 320],
    ["fr", 390],
    ["it", 768],
    ["es", 1280],
    ["pt", 320],
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await visit("/", ".goal-panel", true, lang);
    const translation = learningText[lang];
    await page
      .locator(".goal-panel")
      .getByText(translation.daily, { exact: true })
      .waitFor();
    assert.match(
      await page.locator(".goal-panel header strong").innerText(),
      /2\/3/,
    );
    await fits(lang);
    await visit("/play", ".choice-copy small", true, lang);
    assert.equal(await page.locator(".choice-copy small").count(), 2);
    assert.match(
      await page
        .locator('[data-choice="training"] .choice-copy small')
        .innerText(),
      /2117/,
    );
    await fits(lang);
    await visit("/profile", ".study-panel .ds-button--primary", true, lang);
    const panel = page.locator(".study-panel");
    assert.match(await panel.innerText(), /7\/12/);
    assert.equal(
      await panel.locator(".ds-button--primary").getAttribute("href"),
      "/play?modus=training&welt=" + id,
    );
    await panel.locator("details").nth(1).locator("summary").click();
    assert.match(await panel.innerText(), /1230.*1240/);
    await panel.locator("select").selectOption("month");
    await panel.getByText(translation.noRank).waitFor();
    await panel.locator("details").last().locator("summary").click();
    await panel.getByText(translation.sample).first().waitFor();
    await page.locator(".study-title select").selectOption({ index: 0 });
    await fits(lang);
    await panel.locator(".study-review button").click();
    await panel.getByText(translation.none).waitFor();
  }
  await visit("/profile", ".study-title select", true);
  assert.equal(
    await page.locator(".study-title select").inputValue(),
    "Erster Flug",
  );
  await visit("/universe", ".core-world .study-world", true);
  const progress = await page.locator(".core-world .study-world").innerText();
  await page.locator(".core-world>a").click();
  await page.locator(".core-world-heading .study-world").waitFor();
  assert.equal(
    await page.locator(".core-world-heading .study-world").innerText(),
    progress,
  );
  await visit("/profile", ".study-review", true);
  available = 3;
  await page.locator(".study-review button").evaluate((button) => {
    button.click();
    button.click();
  });
  await page.waitForURL("**/match/" + id);
  assert.equal(starts.length, 1);
  assert.equal(starts[0].config.spacedReview, true);
  assert.equal(starts[0].config.questionCount, 3);
  assert.equal(starts[0].config.language, "de");
  stats.today = 0;
  stats.worlds = [];
  stats.weekDays = 0;
  stats.weekWorlds = 0;
  await visit("/", ".goal-panel", true);
  assert.match(
    await page.locator(".goal-panel header strong").innerText(),
    /0\/3/,
  );
  await visit("/", ".flight-account", false);
  assert.equal(await page.locator(".goal-panel").count(), 0);
});

test("K01–03 server midnight and weekly reset stay consistent across tabs, reload and a distant browser timezone", async (t) => {
  const { page, visit, serve } = await fixture(t, {
    timezoneId: "Pacific/Auckland",
  });
  const second = await page.context().newPage();
  await second.route("**/api/**", serve);
  const base = {
    schemaVersion: 1,
    perfect: 0,
    seasonWins: 0,
    pyramid: 0,
    trends: { week: null, month: null, season: null },
    records: [],
    worlds: [],
    pace: [],
  };
  const entries = [
    { asOf: "2026-12-20T23:59:59.200Z", today: 1, weekDays: 3, weekWorlds: 3 },
    { asOf: "2026-12-21T00:00:00.500Z", today: 0, weekDays: 0, weekWorlds: 0 },
  ];
  for (const tab of [page, second]) {
    let n = 0;
    await tab.route("**/training/learning", (r) =>
      r.fulfill({
        json: {
          success: true,
          data: { ...base, ...entries[Math.min(n++, 1)] },
        },
      }),
    );
  }
  await visit("/", ".goal-panel", true, "de");
  const stars = (tab) => tab.locator(".goal-panel header strong");
  await stars(page).filter({ hasText: /3\/3/ }).waitFor();
  await second.goto("/");
  await stars(second).filter({ hasText: /3\/3/ }).waitFor();
  for (const tab of [page, second]) {
    await tab.bringToFront();
    await stars(tab).filter({ hasText: /0\/3/ }).waitFor();
    await tab.reload();
    await stars(tab).filter({ hasText: /0\/3/ }).waitFor();
  }
  await second.close();
});

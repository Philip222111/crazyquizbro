import { checkAction, checkSelection } from "./action-style.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { authEnvironment } from "./auth-fixture.mjs";
import { germanContext, launchBrowser } from "./browser-fixture.mjs";
import { publishFixture, subcategory } from "./game-engine-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { GAME_PATH } from "../packages/shared/dist/game.js";
import { publishQuizshowQuestions } from "./quizshow-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test(
  "Core V1 navigation, worlds, settings, direct bot training and a friends lobby in Chromium",
  { timeout: 210_000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin, {
      CORE_MULTIPLAYER_ENABLED: "true",
      TRAINING_ENABLED: "true",
      RATE_LIMIT_MAX: "600",
    });
    const { player, editor, admin, category } = await editorialFixture(
      env,
      origin,
      "de",
    );
    const { db } = env.database;
    const child = await subcategory(db, category.id);
    for (let i = 0; i < 10; i++)
      await publishFixture(db, editor, admin, child.id);
    for (const difficulty of ["MEDIUM", "HARD", "EXPERT"])
      for (let i = 0; i < 2; i++)
        await publishFixture(db, editor, admin, child.id, { difficulty });

    const old = process.env.VITE_API_URL;
    process.env.VITE_API_URL = env.server.base;
    t.after(() => {
      if (old === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = old;
    });
    const vite = await createServer({
      root: fileURLToPath(web),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const guestContext = await germanContext(browser, {
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const guestPage = await guestContext.newPage();
    guestPage.setDefaultTimeout(15_000);
    await guestPage.goto(origin + "/play");
    await guestPage
      .locator('.mode-gallery a[href="/play?modus=training"]')
      .click();
    const guestEntry = guestPage.getByRole("button", {
      name: "Als Gast spielen",
    });
    await guestEntry.waitFor();
    await checkAction(
      guestPage.locator(".core-configuration a[href^='/login']"),
      "outline",
    );
    await checkAction(guestEntry, "primary");
    assert.equal(
      await guestPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    await guestPage.goto(origin + "/universe");
    const playableFilter = guestPage.getByRole("button", {
      name: "Nur spielbar",
    });
    await playableFilter.click();
    assert.equal(await playableFilter.getAttribute("aria-pressed"), "true");
    assert.equal(
      await guestPage
        .locator(".core-world")
        .filter({ hasText: "In Vorbereitung" })
        .count(),
      0,
    );
    await playableFilter.click();
    const guestWorld = guestPage.getByRole("link", { name: /Redaktionstest/ });
    assert.match(await guestWorld.innerText(), /Deutsch/);
    await guestWorld.click();
    await guestPage.locator(".world-language").waitFor();
    assert.match(
      await guestPage.locator(".world-language").innerText(),
      /Deutsch/,
    );
    await checkAction(
      guestPage.getByRole("link", { name: "Thema spielen" }),
      "primary",
    );
    await checkAction(
      guestPage.locator(".core-world-actions button"),
      "outline",
    );
    await guestPage.getByRole("link", { name: "Thema spielen" }).click();
    await guestPage.locator(".core-configuration:focus").waitFor();
    await guestEntry.focus();
    await guestEntry.press("Enter");
    await guestPage.getByLabel("Fragenanzahl").waitFor();
    assert.equal(
      await guestPage.locator(".core-setup .language-picker").count(),
      0,
    );
    assert.ok(!guestPage.url().includes("sprache="));
    assert.equal(await guestPage.getByLabel("Fragenanzahl").inputValue(), "5");
    await guestPage.getByRole("button", { name: "Spiel starten" }).click();
    await guestPage.waitForURL("**/match/*");
    const guestMatchUrl = guestPage.url();
    const guestMatchId = new URL(guestMatchUrl).pathname.split("/").at(-1);
    assert.equal(
      (
        await editorialRequest(env.server, GAME_PATH + "/" + guestMatchId, {
          origin,
          cookie: player.cookie,
        })
      ).status,
      404,
    );
    await guestPage
      .locator('.match-answer[aria-disabled="false"]')
      .first()
      .waitFor();
    await guestPage.reload();
    await guestPage
      .locator('.match-answer[aria-disabled="false"]')
      .first()
      .waitFor();
    const guestAnswer = guestPage.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().endsWith("/answer"),
    );
    await guestPage.locator(".match-clock .time-dial").waitFor();
    await guestPage.locator(".match-progress li[aria-current=step]").waitFor();
    await guestPage
      .locator('.match-answer[aria-disabled="false"]')
      .first()
      .click();
    assert.ok((await guestAnswer).ok());
    await guestPage
      .getByRole("region", { name: "Rundenauflösung" })
      .waitFor({ timeout: 4500 });
    assert.equal(await guestPage.getByRole("timer").count(), 0);
    assert.equal(
      await guestPage
        .locator(".match-progress li[data-outcome=current]")
        .count(),
      0,
    );
    await guestPage.goto(origin + "/play?modus=ranked");
    await guestPage
      .locator(".core-configuration")
      .getByRole("link", { name: "Anmelden" })
      .waitFor();
    const outsider = await browser.newPage();
    await outsider.goto(guestMatchUrl);
    await outsider.getByRole("link", { name: "Sign in" }).waitFor();
    await outsider.close();
    await guestContext.close();

    async function visit(who, viewport) {
      const context = await germanContext(browser, {
        viewport,
        reducedMotion: "reduce",
      });
      const index = who.cookie.indexOf("=");
      await context.addCookies([
        {
          name: who.cookie.slice(0, index),
          value: who.cookie.slice(index + 1),
          url: env.server.base,
          httpOnly: true,
        },
      ]);
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      return page;
    }
    const playerPage = await visit(player, { width: 1366, height: 900 });
    const editorPage = await visit(editor, { width: 390, height: 844 });
    const captureLobby = async (page, name) => {
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name,
      );
      if (process.env.LOBBY_SHOTS)
        await page.screenshot({
          path: process.env.LOBBY_SHOTS + "/" + name + ".png",
          fullPage: true,
          animations: "disabled",
        });
    };
    const errors = [];
    for (const page of [playerPage, editorPage])
      page.on("pageerror", (error) => errors.push(error.message));

    await playerPage.goto(origin);
    const intro = playerPage.getByRole("dialog", {
      name: "Dein Profil in der Rangliste",
    });
    await intro
      .getByText("Für Ranked brauchst du ein öffentliches Profil.")
      .waitFor();
    await intro.getByText(/Pyramide, Training und Unranked/).waitFor();
    await intro.getByRole("button", { name: "Privat spielen" }).click();
    await intro.waitFor({ state: "hidden" });
    await playerPage
      .getByRole("heading", { name: "Bereit zum Abheben?" })
      .waitFor();
    await playerPage.locator(".flight .core-progress").waitFor();
    const nav = playerPage.getByRole("navigation", { name: "Hauptnavigation" });
    await nav.getByRole("link", { name: "Rangliste" }).waitFor();
    assert.deepEqual(
      await nav.evaluate((node) =>
        Array.from(node.querySelectorAll("a"), (a) => a.textContent),
      ),
      ["Start", "Wissenswelten", "Spielen", "Rangliste", "Freunde"],
    );
    await playerPage.locator(".flight .pilot").waitFor();
    await playerPage.locator(".flight .bay-frame").waitFor();
    const floor = playerPage.locator(".flight .bay-floor div");
    assert.match(
      await floor.evaluate((node) => getComputedStyle(node).transform),
      /^matrix3d/,
    );
    const platform = await playerPage.locator(".flight .dais").boundingBox();
    const pilot = await playerPage.locator(".flight .pilot").boundingBox();
    assert.ok(platform && pilot);
    assert.ok(
      Math.abs(platform.x + platform.width / 2 - pilot.x - pilot.width / 2) < 2,
    );
    assert.ok(
      pilot.y + pilot.height > platform.y &&
        pilot.y + pilot.height < platform.y + platform.height,
    );
    await playerPage.locator('.flight[data-suit="0"] .locker').waitFor();
    await playerPage.locator(".shop-tab").press("Enter");
    await playerPage.locator('[data-item="suit.ion"]').waitFor();
    await playerPage.locator(".shop-top a").click();
    await playerPage.locator('.flight[data-suit="0"]').waitFor();
    assert.equal(await playerPage.getByText("Backend bereit").count(), 0);
    assert.equal(
      await playerPage.locator(".core-modes, .dash-worlds").count(),
      0,
    );
    await playerPage.locator(".flight .quick-play button").waitFor();
    await checkAction(playerPage.locator(".quick-play button"), "primary");
    await captureLobby(playerPage, "home");
    await playerPage.locator(".daily-grid button").first().press("Enter");
    await playerPage.locator(".daily-reason").waitFor();
    const tip = playerPage.locator(".tip-card p");
    const firstTip = await tip.innerText();
    await playerPage
      .getByRole("button", { name: "Nächster Tipp" })
      .press("Enter");
    assert.notEqual(await tip.innerText(), firstTip);
    assert.equal(
      (
        await new AxeBuilder({ page: playerPage })
          .withTags(["wcag2a", "wcag2aa"])
          .analyze()
      ).violations.length,
      0,
    );

    await editorPage.setViewportSize({ width: 320, height: 740 });
    await editorPage.goto(origin);
    await editorPage.getByRole("button", { name: "Privat spielen" }).click();
    await editorPage.locator("dialog[open]").waitFor({ state: "hidden" });
    await editorPage.locator(".flight .quick-play button").waitFor();
    assert.equal(
      await editorPage.locator(".core-modes, .dash-worlds").count(),
      0,
    );
    assert.ok(
      await editorPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await editorPage.setViewportSize({ width: 390, height: 844 });

    await nav.getByRole("link", { name: "Wissenswelten" }).click();
    const world = playerPage.getByRole("link", { name: /Redaktionstest/ });
    await world.waitFor();
    const searchWorld = playerPage.getByRole("searchbox", {
      name: "Thema suchen",
    });
    await searchWorld.fill("unbekanntesthema");
    await playerPage.getByText("Keine passenden Themen gefunden.").waitFor();
    await searchWorld.fill("");
    await playerPage
      .getByRole("button", { name: "Favorit: Redaktionstest" })
      .click();
    await playerPage
      .getByRole("button", { name: "Favoriten", exact: true })
      .click();
    await world.click();
    await playerPage.locator(".ku-hero h1").waitFor();
    // Reproduce a choice made before the server reports the 16-question pool.
    // Once that response arrives, selecting 20 is intentionally disabled.
    const availabilityGate = Promise.withResolvers();
    await playerPage.route(
      "**/training/availability",
      async (route) => {
        await availabilityGate.promise;
        await route.continue();
      },
      { times: 1 },
    );
    await playerPage.getByRole("link", { name: "Thema spielen" }).click();
    const configuration = playerPage.locator(".core-configuration");
    await configuration.getByLabel("Fragenanzahl").waitFor();
    assert.equal(
      await configuration.getByLabel("Fragenanzahl").inputValue(),
      "5",
    );
    assert.equal(
      await configuration.getByLabel("Frageschwierigkeit").inputValue(),
      "all",
    );
    const configBox = await configuration.boundingBox();
    const selectorBox = await playerPage.locator(".core-modes").boundingBox();
    assert.ok(
      configBox &&
        selectorBox &&
        configBox.x >= selectorBox.x + selectorBox.width,
    );
    await playerPage.getByLabel("Fragenanzahl").selectOption("20");
    availabilityGate.resolve();
    await playerPage
      .getByText("16 Fragen für diese Auswahl verfügbar.")
      .waitFor();
    assert.ok(
      await configuration
        .getByRole("option", { name: "20", exact: true })
        .isDisabled(),
    );
    const format = playerPage.getByLabel("Trainingsvariante");
    await format.selectOption("sprint");
    assert.equal(await playerPage.getByLabel("Fragenanzahl").inputValue(), "5");
    assert.ok(await playerPage.getByLabel("Fragenanzahl").isDisabled());
    assert.equal(
      await playerPage.getByLabel("Anzahl Computergegner").count(),
      0,
    );
    await format.selectOption("relaxed");
    assert.equal(
      await playerPage.getByLabel("Fragenanzahl").inputValue(),
      "20",
    );
    await playerPage.getByText(/Entspannt · 2 Minuten/).waitFor();
    await format.selectOption("bots");
    await playerPage
      .getByText("16 Fragen für diese Auswahl verfügbar.")
      .waitFor();
    assert.ok(
      await playerPage
        .getByRole("button", { name: "Spiel starten" })
        .isDisabled(),
    );
    await playerPage.getByLabel("Fragenanzahl").selectOption("5");
    await playerPage.getByRole("button", { name: "Spiel starten" }).click();
    await playerPage.waitForURL("**/match/*");
    const training = await db.match.findFirstOrThrow({
      where: { creatorId: player.id, mode: "TRAINING" },
      orderBy: { createdAt: "desc" },
    });
    assert.equal(training.gameConfig.trainingMode, "BOT_DUEL");
    assert.deepEqual(training.gameConfig.rootIds, [category.id]);
    assert.equal(training.gameConfig.questionCount, 5);
    assert.ok(["STARTING", "IN_PROGRESS"].includes(training.gamePhase));

    await playerPage.goto(origin + "/play?modus=training");
    assert.equal(await playerPage.getByLabel("Fragenanzahl").inputValue(), "5");
    await playerPage.locator(".guest summary").click();
    await playerPage
      .locator(".guest")
      .getByRole("link", { name: "Einstellungen", exact: true })
      .click();
    const sections = playerPage.locator(".settings-nav");
    await sections.getByRole("link", { name: "Gameplay" }).click();
    assert.deepEqual(await sections.getByRole("link").allTextContents(), [
      "Allgemein",
      "Gameplay",
      "Audio",
      "Konto",
      "Datenschutz",
    ]);
    await playerPage
      .getByRole("switch", { name: "Tastaturhinweise und Zifferntasten" })
      .click();
    await playerPage.reload();
    assert.equal(
      await playerPage
        .getByRole("switch", { name: "Tastaturhinweise und Zifferntasten" })
        .isChecked(),
      false,
    );
    await db.userSettings.update({
      where: { userId: player.id },
      data: { language: "en" },
    });
    await playerPage.goto(
      origin + "/play?modus=training&welt=" + child.id + "&sprache=de",
    );
    await playerPage.getByLabel("Computer opponents").waitFor();
    assert.equal(await playerPage.getByLabel("Question language").count(), 0);
    await playerPage
      .locator(".core-setup [role=status]")
      .filter({ hasText: /\b0\b/ })
      .waitFor();
    assert.ok(
      await playerPage.getByRole("button", { name: "Start game" }).isDisabled(),
    );
    await playerPage.getByLabel("Computer opponents").selectOption("3");
    await playerPage.getByLabel("Bot difficulty").selectOption("EXPERT");
    await playerPage.locator(".top-language select").first().selectOption("de");
    await playerPage.getByRole("button", { name: "Spiel starten" }).click();
    await playerPage.waitForURL("**/match/*");
    const match = await db.match.findFirstOrThrow({
      where: { creatorId: player.id, mode: "TRAINING" },
      orderBy: { createdAt: "desc" },
      include: { participants: true },
    });
    assert.equal(match.gameConfig.trainingMode, "BOT_ARENA");
    assert.equal(match.gameConfig.language, "de");
    assert.equal(
      match.participants.filter(({ kind }) => kind === "BOT").length,
      3,
    );
    assert.equal(match.gameConfig.bots[0].difficulty, "EXPERT");
    await db.userSettings.update({
      where: { userId: player.id },
      data: { language: "de" },
    });

    await playerPage.goto(origin + "/friends");
    await playerPage
      .getByRole("searchbox", { name: "Spieler suchen" })
      .fill(editor.username);
    await playerPage
      .getByRole("button", { name: "Suchen", exact: true })
      .click();
    await playerPage
      .getByRole("button", { name: "Freundschaft anfragen" })
      .click();
    await playerPage
      .getByText("Gesendete Anfragen")
      .locator("..")
      .getByText("@" + editor.username, { exact: false })
      .waitFor();
    await editorPage.goto(origin + "/friends");
    await editorPage.getByRole("tab", { name: /Anfragen/ }).click();
    await editorPage.getByRole("button", { name: "Annehmen" }).click();
    await editorPage
      .getByText("Eingehende Anfragen")
      .locator("..")
      .getByText("Keine Einträge.")
      .waitFor();
    assert.ok(
      await editorPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.equal(
      await editorPage
        .getByRole("navigation", { name: "Hauptnavigation" })
        .getByRole("link")
        .count(),
      5,
    );

    // Separate test account with one purchased suit. Other profiles keep their own equipment.
    await db.playerProfile.update({
      where: { userId: editor.id },
      data: { displayName: "Test Nova", avatarRef: "wissenschaft" },
    });
    const checkProfiles = async () => {
      const host = playerPage.locator(".room-seat[data-self=true]");
      const guest = playerPage.locator(
        '.room-seat[data-self=false][data-suit="1"]',
      );
      await guest.waitFor();
      assert.equal(await guest.locator("strong").innerText(), "Test Nova");
      assert.equal(await host.locator(".room-crown").count(), 1);
      assert.equal(await guest.locator(".room-crown").count(), 0);
      const color = (seat) =>
        seat.locator(".profile-avatar stop").first().getAttribute("stop-color");
      assert.notEqual(await color(host), await color(guest));
    };
    await db.coinEntry.create({
      data: { userId: editor.id, reference: "item:suit.ion", amount: -20 },
    });
    await db.equipment.create({
      data: { userId: editor.id, slot: "suit", item: "suit.ion" },
    });
    // Isolated standings fixtures. Two wins this quarter and a draw in the previous one.
    const today = new Date();
    const quarter = Date.UTC(
      today.getUTCFullYear(),
      Math.floor(today.getUTCMonth() / 3) * 3,
      1,
    );
    for (const offset of [-1, 0, 1]) {
      const endedAt = new Date(quarter + offset);
      const match = await db.match.create({
        data: {
          creatorId: player.id,
          mode: "RANKED",
          ranked: true,
          ruleVersion: "test",
          status: "COMPLETED",
          gamePhase: "COMPLETED",
          createdAt: endedAt,
          endedAt,
          gameConfig: { mode: "RANKED", questionCount: 10 },
          participants: {
            create: [player, editor].map(({ id }) => ({ playerId: id })),
          },
        },
        include: { participants: true },
      });
      await db.matchResult.createMany({
        data: match.participants.map(({ id, playerId }) => ({
          matchId: match.id,
          participantId: id,
          outcome:
            offset < 0 ? "DRAW" : playerId === player.id ? "WON" : "LOST",
          placement: offset < 0 || playerId === player.id ? 1 : 2,
          ratingDelta: offset < 0 ? 0 : playerId === player.id ? 21 : -21,
        })),
      });
    }
    await db.coreRating.createMany({
      data: [
        { userId: player.id, value: 1042, matches: 3 },
        { userId: editor.id, value: 958, matches: 3 },
      ],
    });
    await playerPage.goto(origin + "/leaderboards");
    const prompt = playerPage.getByRole("dialog", {
      name: "Dein Profil in der Rangliste",
    });
    await playerPage.getByRole("button", { name: "Privates Profil" }).click();
    await prompt.waitFor();
    await captureLobby(playerPage, "choice");
    await prompt.getByRole("button", { name: "Öffentlich spielen" }).click();
    const playerLink = playerPage
      .locator(".ranking-player")
      .filter({ hasText: "@" + player.username });
    await playerLink.waitFor();
    assert.equal(
      await playerPage.locator(".ranking-table tbody tr").count(),
      1,
    );
    assert.equal(
      await playerPage.locator(".ranking-table").getByText("Test Nova").count(),
      0,
    );
    const rate = playerPage.locator(".ranking-rate");
    const formattedRate = (language, value) =>
      new Intl.NumberFormat(language, {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(value);
    assert.equal(await rate.textContent(), formattedRate("de", 2 / 3));
    await playerPage.locator(".core-progress").getByText("Siegquote").waitFor();
    await captureLobby(playerPage, "world");
    await playerPage.getByRole("button", { name: "Quartalssaison" }).click();
    await playerPage.locator(".season-dates").waitFor();
    assert.equal(await rate.textContent(), formattedRate("de", 1));
    await playerPage.reload();
    await playerPage
      .getByRole("button", { name: "Öffentliches Profil" })
      .waitFor();
    assert.equal(await prompt.count(), 0);
    await editorPage.goto(origin + "/leaderboards");
    await editorPage.getByRole("button", { name: "Privates Profil" }).click();
    const anonymous = editorPage.getByRole("button", {
      name: "Privat spielen",
    });
    await anonymous.waitFor();
    const decisions = editorPage.locator(".ranking-options button");
    assert.equal(await decisions.count(), 2);
    assert.ok(
      await decisions.evaluateAll((buttons) =>
        buttons.every((button) => {
          const rect = button.getBoundingClientRect();
          const modal = button.closest("dialog").getBoundingClientRect();
          return (
            rect.top >= modal.top &&
            rect.bottom <= modal.bottom &&
            rect.height >= 44
          );
        }),
      ),
    );
    await captureLobby(editorPage, "choice-mobile");
    await anonymous.click();
    await anonymous.waitFor({ state: "hidden" });
    await editorPage.reload();
    await editorPage.getByRole("button", { name: "Privates Profil" }).waitFor();
    await editorPage.locator(".ranking-player").waitFor();
    assert.equal(
      await editorPage.locator(".ranking-table tbody tr").count(),
      1,
    );
    assert.equal(await editorPage.locator("dialog[open]").count(), 0);
    await captureLobby(editorPage, "world-mobile");
    for (const language of ["en", "es", "fr", "it", "pt", "de"]) {
      await db.userSettings.update({
        where: { userId: editor.id },
        data: { language },
      });
      await editorPage.reload();
      await editorPage.waitForFunction(
        (code) => document.documentElement.lang === code,
        language,
      );
      const cell = editorPage.locator(".ranking-rate");
      // A reload briefly renders the guest locale until the account has loaded.
      await editorPage.waitForFunction(
        ([code, expected]) =>
          document.documentElement.lang === code &&
          document.querySelector(".ranking-rate")?.textContent === expected,
        [language, formattedRate(language, 2 / 3)],
      );
      assert.equal(await cell.textContent(), formattedRate(language, 2 / 3));
      for (const width of [320, 430, 860]) {
        await editorPage.setViewportSize({ width, height: 844 });
        await editorPage.evaluate(() => document.fonts.ready);
        assert.ok(
          await cell.evaluate((el) => {
            const panel = el.closest(".core-table");
            const matches = el.previousElementSibling;
            const aligned =
              innerWidth > 848 ||
              (getComputedStyle(matches).textAlign === "start" &&
                getComputedStyle(el).textAlign === "end");
            return (
              aligned &&
              panel.scrollWidth <= panel.clientWidth &&
              el.scrollWidth <= el.clientWidth
            );
          }),
          language + " " + width,
        );
      }
    }
    await editorPage.setViewportSize({ width: 320, height: 740 });
    await editorPage.locator(".ranking-player").click();
    await editorPage.waitForURL(origin + "/profile/" + player.username);
    await editorPage
      .locator(".profile-hero")
      .filter({ hasText: player.username })
      .waitFor();
    await db.coreQueue.create({
      data: {
        userId: player.id,
        mode: "RANKED",
        capacity: 2,
        language: "de",
        rating: 1042,
        queuedAt: new Date(),
        expiresAt: new Date(Date.now() + 60000),
      },
    });
    await playerPage
      .getByRole("button", { name: "Öffentliches Profil" })
      .click();
    await prompt.getByRole("link", { name: "Datenschutz" }).click();
    const publicSetting = playerPage.getByRole("checkbox", {
      name: "Öffentliches Spielerprofil",
    });
    await publicSetting.waitFor();
    assert.ok(await publicSetting.isChecked());
    assert.equal(
      await playerPage.locator(".profile-checkbox input").count(),
      5,
    );
    await publicSetting.uncheck();
    await playerPage
      .getByRole("button", { name: "Einstellungen speichern" })
      .click();
    await playerPage
      .getByText("Deine Einstellungen wurden gespeichert.")
      .waitFor();
    await editorPage.reload();
    await editorPage
      .getByText("Dieses Spielerprofil ist öffentlich nicht verfügbar.")
      .waitFor();
    await playerPage.goto(origin + "/leaderboards");
    await playerPage.getByRole("button", { name: "Privates Profil" }).waitFor();
    await playerPage.locator(".standings-empty").waitFor();
    assert.equal(await db.coreQueue.count({ where: { userId: player.id } }), 0);
    assert.equal(await playerLink.count(), 0);
    assert.equal(await prompt.count(), 0);
    await editorPage.goto(origin + "/friends");
    await db.coreRating.deleteMany({
      where: { userId: { in: [player.id, editor.id] } },
    });
    const standings = playerPage.locator(".core-standings .ds-segments");
    await checkSelection(standings);
    await standings
      .getByRole("button", { name: "Quartalssaison" })
      .press("Enter");
    await checkSelection(standings);
    await playerPage.getByRole("heading", { name: "Quartalssaison" }).waitFor();
    await captureLobby(playerPage, "standings");
    await playerPage.goto(origin + "/play?modus=unranked");
    for (const mode of ["ranked", "unranked"]) {
      await playerPage.goto(origin + "/play?modus=" + mode);
      if (mode === "ranked") {
        const unlock = playerPage.getByRole("button", {
          name: "Profil für Ranked freigeben",
        });
        await unlock.waitFor();
        assert.equal(
          await playerPage
            .getByRole("button", { name: "Match suchen" })
            .count(),
          0,
        );
        await captureLobby(playerPage, "ranked-locked");
        await unlock.click();
        await prompt
          .getByRole("button", { name: "Öffentlich spielen" })
          .click();
        await playerPage
          .getByRole("button", { name: "Match suchen" })
          .waitFor();
      }
      await playerPage
        .locator('.mode-summary[data-mode="' + mode + '"] dl')
        .waitFor();
      assert.equal(await playerPage.locator(".mode-summary dd").count(), 3);
      assert.equal(await playerPage.locator(".orbit-art").count(), 0);
      const format = playerPage.getByLabel("Teamformat");
      await format.waitFor();
      assert.deepEqual(await format.locator("option").allTextContents(), [
        "1v1",
        "2v2",
        "3v3",
        "4v4",
      ]);
      await captureLobby(playerPage, mode);
      if (mode === "ranked") {
        assert.equal(await playerPage.locator(".join-lobby").count(), 0);
        assert.equal(
          await playerPage.locator(".ranked-profile a").getAttribute("href"),
          "/play?modus=unranked",
        );
      }
      await format.focus();
      await format.press("End");
      assert.equal(await format.inputValue(), "8");
      await format.selectOption("2");
    }
    await db.userSettings.update({
      where: { userId: player.id },
      data: { language: "en" },
    });
    await playerPage.goto(origin + "/play?modus=unranked");
    await playerPage
      .getByRole("button", { name: "Create private lobby" })
      .waitFor();
    assert.equal(await playerPage.getByLabel("Question language").count(), 0);
    await playerPage.locator(".top-language select").first().selectOption("de");
    await playerPage
      .getByRole("button", { name: "Private Lobby erstellen" })
      .click();
    await playerPage.waitForURL("**/match/*");
    await db.userSettings.update({
      where: { userId: player.id },
      data: { language: "de" },
    });
    await playerPage.reload();
    await playerPage.getByRole("heading", { name: "Private Lobby" }).waitFor();
    const lobbyUrl = playerPage.url();
    const lobbyId = new URL(lobbyUrl).pathname.split("/").at(-1);
    await playerPage.goto(origin + "/friends");
    await playerPage.addInitScript(() =>
      Object.defineProperty(navigator, "share", {
        value: async ({ url }) => {
          document.body.dataset.shared = url;
        },
        configurable: true,
      }),
    );
    await playerPage
      .getByRole("link", { name: "Zur laufenden Partie" })
      .click();
    await playerPage.waitForURL(lobbyUrl);
    await playerPage.reload();
    const lobby = await db.coreLobby.findUniqueOrThrow({
      where: { matchId: lobbyId },
      include: { match: true },
    });
    assert.equal(lobby.match.gameConfig.language, "de");
    await playerPage.getByText(lobby.code, { exact: true }).waitFor();
    await playerPage.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: undefined,
        configurable: true,
      }),
    );
    await playerPage.getByRole("button", { name: "Link kopieren" }).click();

    await captureLobby(playerPage, "room-private");
    const manual = await playerPage
      .locator(".manual-invite input")
      .inputValue();
    assert.equal(manual, origin + "/play?modus=unranked&code=" + lobby.code);
    await playerPage
      .getByRole("button", { name: "Einladungslink teilen" })
      .click();
    assert.equal(
      await playerPage.locator("body").getAttribute("data-shared"),
      manual,
    );
    const picker = playerPage.getByRole("dialog", { name: "Freunde einladen" });
    const sendToFriend = async (name) => {
      const row = picker
        .getByRole("listitem")
        .filter({ hasText: "@" + editor.username });
      await row.waitFor();
      const search = picker.getByRole("searchbox");
      await search.fill("no-match-test");
      assert.equal(await row.count(), 0);
      await search.fill("@" + editor.username);
      await row.waitFor();
      await captureLobby(playerPage, name);
      await row.getByRole("button", { name: "Einladen", exact: true }).click();
      await picker.getByText("Einladung gesendet.").waitFor();
      assert.ok(
        await row.getByRole("button", { name: "Eingeladen" }).isDisabled(),
      );
      await playerPage.keyboard.press("Escape");
      await picker.waitFor({ state: "hidden" });
    };
    await playerPage.locator(".room-open-seat").click();
    await sendToFriend("invite-team");
    await playerPage.getByRole("button", { name: "Freunde einladen" }).click();
    await picker.getByRole("button", { name: "Eingeladen" }).waitFor();
    await playerPage.keyboard.press("Escape");
    await picker.waitFor({ state: "hidden" });
    await editorPage.getByRole("tab", { name: /Einladungen/ }).click();
    await editorPage.getByRole("button", { name: "Lobby beitreten" }).waitFor();
    await editorPage.goto(origin + "/play?modus=unranked");
    const input = editorPage.locator(".join-lobby input");
    await editorPage.locator(".jump-code").click();
    await editorPage.locator(".join-lobby input:focus").waitFor();
    let joins = 0;
    editorPage.on("request", (r) => {
      if (r.url().endsWith("/lobbies/join") && r.method() === "POST") joins++;
    });
    await input.fill(
      "https://example.org/play?modus=unranked&code=" + lobby.code,
    );
    await input.press("Enter");
    await editorPage.locator("#invite-error").waitFor();
    assert.equal(joins, 0);
    await input.fill(lobby.code.toLowerCase());
    assert.equal(await input.inputValue(), lobby.code);
    await input.fill(manual);
    assert.equal(await input.inputValue(), lobby.code);
    await editorPage.getByRole("button", { name: "Lobby beitreten" }).click();
    await editorPage.waitForURL(playerPage.url());
    assert.equal(joins, 1);
    await editorPage
      .locator('.room-seat[data-self=true][data-suit="1"]')
      .waitFor();
    await checkProfiles();
    await captureLobby(playerPage, "two-team");
    assert.equal(
      await editorPage.locator(".room-share .match-compare").count(),
      0,
    );
    await captureLobby(editorPage, "two-team-mobile");
    await editorPage.getByRole("button", { name: "Bereit melden" }).click();
    await playerPage.getByRole("button", { name: "Bereit melden" }).click();
    await playerPage.emulateMedia({ reducedMotion: "no-preference" });
    await playerPage.getByRole("button", { name: "Match starten" }).click();
    await editorPage.getByText(/^Isolierte Frage/).waitFor();
    await editorPage.getByText("Team A", { exact: true }).first().waitFor();
    await playerPage
      .locator('.match-answer[aria-disabled="false"]')
      .first()
      .click();
    await playerPage
      .getByText("Antwort gespeichert. Warte auf die Auflösung.")
      .waitFor();
    await playerPage.locator(".match-wait").waitFor();
    assert.equal(
      await playerPage
        .locator(".answer-reveal, .match-answer[data-state=correct]")
        .count(),
      0,
    );
    assert.equal(await editorPage.locator(".answer-reveal").count(), 0);
    assert.equal(await playerPage.getByRole("timer").count(), 0);
    assert.equal(
      await editorPage.getByRole("region", { name: "Rundenauflösung" }).count(),
      0,
    );
    await editorPage.getByRole("timer").waitFor();
    await editorPage
      .locator('.match-answer[aria-disabled="false"]')
      .first()
      .click();
    await editorPage.locator(".answer-reveal").waitFor();
    assert.ok(
      await editorPage
        .locator(".answer-reveal")
        .evaluate((node) => node.getBoundingClientRect().bottom < innerHeight),
    );
    await playerPage
      .getByRole("region", { name: "Rundenauflösung" })
      .waitFor({ timeout: 4500 });
    assert.equal(
      (
        await editorialRequest(env.server, `${GAME_PATH}/${lobbyId}/cancel`, {
          origin,
          cookie: admin.cookie,
          body: { requestId: randomUUID() },
        })
      ).status,
      201,
    );

    // A challenge creates a real private room and its invitation together.
    await playerPage.goto(origin + "/friends");
    await playerPage.getByRole("button", { name: "Herausfordern" }).click();
    await playerPage.getByRole("button", { name: "Einladung senden" }).click();
    await playerPage.waitForURL("**/match/*");
    const directId = new URL(playerPage.url()).pathname.split("/").at(-1);
    await editorPage.goto(origin + "/friends");
    await editorPage.getByRole("tab", { name: /Einladungen/ }).click();
    await editorPage.getByRole("button", { name: "Lobby beitreten" }).click();
    await editorPage.waitForURL(playerPage.url());
    await editorPage.getByRole("button", { name: "Bereit melden" }).waitFor();
    assert.equal(
      (
        await editorialRequest(
          env.server,
          GAME_PATH + "/" + directId + "/cancel",
          {
            origin,
            cookie: admin.cookie,
            body: { requestId: randomUUID() },
          },
        )
      ).status,
      201,
    );

    await publishQuizshowQuestions(db, editor, admin, child.id);
    const formats = {
      en: ["Pyramid", "Create lobby", "Question language"],
      de: ["Pyramide", "Lobby erstellen", "Fragensprache"],
      fr: ["Pyramide", "Créer un salon", "Langue des questions"],
      it: ["Piramide", "Crea lobby", "Lingua delle domande"],
      es: ["Pirámide", "Crear sala", "Idioma de las preguntas"],
      pt: ["Pirâmide", "Criar sala", "Idioma das perguntas"],
    };
    await editorPage.setViewportSize({ width: 320, height: 740 });
    for (const [locale, [name, create, questionLanguage]] of Object.entries(
      formats,
    )) {
      await db.userSettings.update({
        where: { userId: editor.id },
        data: { language: locale },
      });
      await editorPage.goto(origin + "/play?modus=pyramid");
      await editorPage.waitForFunction(
        (language) => document.documentElement.lang === language,
        locale,
      );
      await editorPage
        .locator(".play-title")
        .getByRole("heading", { name, exact: true, level: 1 })
        .waitFor();
      await editorPage
        .getByRole("button", { name: create, exact: true })
        .waitFor();
      assert.equal(await editorPage.getByLabel(questionLanguage).count(), 0);
      assert.equal(
        await editorPage.locator(".core-setup .language-picker").count(),
        0,
      );
      const createRoom = editorPage.waitForRequest(
        (r) => r.method() === "POST" && r.url().endsWith("/quizshow/rooms"),
      );
      await editorPage.route("**/quizshow/rooms", (route) => route.abort(), {
        times: 1,
      });
      await editorPage
        .getByRole("button", { name: create, exact: true })
        .click();
      assert.equal((await createRoom).postDataJSON().language, locale);
      assert.ok(
        await editorPage.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { language: "de" },
    });
    await editorPage.setViewportSize({ width: 390, height: 844 });

    await playerPage.goto(origin + "/play?modus=pyramid");
    await playerPage.getByText("15 Stufen · 1 bis 10 Spieler").waitFor();
    await playerPage.locator(".entry-directory").waitFor();
    await checkSelection(playerPage.locator(".entry-visibility"));
    await checkAction(
      playerPage.getByRole("button", { name: "Lobby erstellen" }),
      "primary",
    );
    await captureLobby(playerPage, "pyramid");
    await playerPage.locator(".focus-code").click();
    assert.equal(
      await playerPage.locator(".join-lobby input:focus").count(),
      1,
    );
    await playerPage
      .locator(".join-lobby input")
      .fill(origin + "/play?modus=unranked&code=AABBCCDDEE");
    await checkAction(
      playerPage.getByRole("button", { name: "Lobby erstellen" }),
      "outline",
    );
    await checkAction(
      playerPage.locator(".join-lobby button[type=submit]"),
      "primary",
    );
    await playerPage.locator(".join-lobby input").press("Enter");
    await playerPage.locator("#invite-error").waitFor();
    await playerPage.locator(".join-lobby input").fill("");
    await playerPage
      .getByRole("button", { name: "Öffentlich", exact: true })
      .click();
    await playerPage
      .getByRole("button", { name: "Lobby erstellen", exact: true })
      .waitFor();
    assert.deepEqual(
      (
        await new AxeBuilder({ page: playerPage })
          .include(".core-configuration")
          .withTags(["wcag2a", "wcag2aa"])
          .analyze()
      ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
    await playerPage
      .getByRole("button", { name: "Lobby erstellen", exact: true })
      .click();
    await playerPage.waitForURL("**/quizshow/*");
    await playerPage
      .getByRole("heading", { name: "Pyramiden-Lobby" })
      .waitFor();
    assert.equal(await playerPage.locator(".show-ladder li").count(), 15);
    const lobbyViolations = (
      await new AxeBuilder({ page: playerPage })
        .include(".show-layout")
        .withTags(["wcag2a", "wcag2aa"])
        .analyze()
    ).violations;
    assert.deepEqual(
      lobbyViolations.map(({ id }) => id),
      [],
    );
    const pyramidId = new URL(playerPage.url()).pathname.split("/").at(-1);
    const pyramid = await db.quizshowRoom.findUniqueOrThrow({
      where: { id: pyramidId },
    });
    assert.equal(pyramid.public, true);
    await playerPage.getByRole("button", { name: "Regeln bearbeiten" }).click();
    assert.equal(pyramid.language, "de");
    const rules = playerPage.getByRole("dialog");
    await rules.getByRole("button", { name: "Privat", exact: true }).click();
    await rules.getByRole("button", { name: "Spielerlimit senken" }).click();
    assert.equal(
      await rules.getByLabel("Maximale Spieleranzahl").inputValue(),
      "9",
    );
    const music = rules.getByRole("switch", { name: "Musik" });
    await music.click();
    assert.equal(await music.isChecked(), false);
    await captureLobby(playerPage, "rules");
    await rules.locator("summary").first().click();
    const worldOptions = rules.locator(".rule-worlds button");
    await worldOptions.nth(1).click();
    assert.equal(
      await worldOptions.nth(1).getAttribute("aria-pressed"),
      "true",
    );
    await worldOptions.first().click();
    await rules.locator("summary").last().click();
    await rules.getByRole("button", { name: "Alle Timer ausschalten" }).click();
    const firstTimer = rules.locator(".rule-timers input").first();
    assert.equal(await firstTimer.inputValue(), "0");
    await rules.getByRole("button", { name: "Standard", exact: true }).click();
    assert.equal(await firstTimer.inputValue(), "20");
    const issues = await new AxeBuilder({ page: playerPage })
      .include("dialog[open]")
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    assert.deepEqual(
      issues.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
    await captureLobby(playerPage, "rules-expanded");
    const viewport = playerPage.viewportSize();
    await playerPage.setViewportSize({ width: 320, height: 660 });
    await firstTimer.focus();
    assert.ok(
      await rules.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth &&
          el.querySelector(".editor-scroll").scrollWidth <=
            el.querySelector(".editor-scroll").clientWidth &&
          el.querySelector("footer").getBoundingClientRect().bottom <=
            innerHeight,
      ),
    );
    await captureLobby(playerPage, "rules-mobile");
    await playerPage.setViewportSize(viewport);
    await playerPage
      .getByRole("dialog")
      .getByRole("button", { name: "Speichern" })
      .click();
    await playerPage
      .locator(".room-access")
      .filter({ hasText: "Private Lobby" })
      .waitFor();
    await editorPage.goto(origin + "/play?modus=pyramid&code=" + pyramid.code);
    await editorPage.locator(".join-lobby input").waitFor();
    await editorPage
      .locator(".join-lobby input")
      .fill(origin + "/play?modus=pyramid&code=" + pyramid.code.toLowerCase());
    assert.equal(
      await editorPage.locator(".join-lobby input").inputValue(),
      pyramid.code,
    );
    await captureLobby(editorPage, "join-mobile");
    await editorPage.goto(origin + "/friends");
    await playerPage.setViewportSize({ width: 320, height: 740 });
    for (const language of ["en", "fr", "it", "es", "pt", "de"]) {
      await db.userSettings.update({
        where: { userId: player.id },
        data: { language },
      });
      await playerPage.reload();
      await playerPage.waitForFunction(
        (code) => document.documentElement.lang === code,
        language,
      );
      const trigger = playerPage.locator(".room-invite-button");
      await trigger.click();
      const list = playerPage.locator(".invite-friends");
      await list.getByRole("listitem").first().waitFor();
      assert.ok(
        await list.evaluate((el) =>
          [el.closest("dialog"), el, el.querySelector("ul")].every(
            (node) => node.scrollWidth <= node.clientWidth,
          ),
        ),
        language,
      );
      await playerPage.keyboard.press("Escape");
      await list.waitFor({ state: "hidden" });
      assert.ok(
        await trigger.evaluate((el) => el === document.activeElement),
        language,
      );
    }
    await playerPage.setViewportSize({ width: 360, height: 740 });
    await playerPage.getByRole("button", { name: "Freunde einladen" }).click();
    await sendToFriend("invite-pyramid-mobile");
    await playerPage.setViewportSize(viewport);
    await editorPage.getByRole("tab", { name: /Einladungen/ }).click();
    await editorPage
      .locator(".friend-line")
      .filter({ hasText: "Pyramide" })
      .waitFor();
    const stream = editorPage.waitForResponse(
      (response) =>
        response.url().endsWith(`/quizshow/${pyramidId}/live`) && response.ok(),
    );
    await editorPage.getByRole("button", { name: "Lobby beitreten" }).click();
    await editorPage.waitForURL(playerPage.url());
    await stream;
    await checkProfiles();
    assert.equal(
      await editorPage
        .getByRole("button", { name: "Freunde einladen" })
        .count(),
      0,
    );
    await playerPage.getByRole("button", { name: "Freunde einladen" }).click();
    await picker
      .getByText("Aktuell kannst du keine weiteren Freunde einladen.")
      .waitFor();
    await playerPage.keyboard.press("Escape");
    await picker.waitFor({ state: "hidden" });
    await editorPage
      .locator('.room-seat[data-self=true][data-suit="1"]')
      .waitFor();
    assert.equal(
      await editorPage.getByRole("button", { name: "Match starten" }).count(),
      0,
    );
    assert.ok(
      await playerPage
        .locator(".room-share .show-ladder")
        .evaluate(
          (el) =>
            el.querySelector("li:last-child").getBoundingClientRect().bottom <=
            el.getBoundingClientRect().bottom + 1,
        ),
    );
    await editorPage.getByRole("button", { name: "Regeln anzeigen" }).click();
    const view = editorPage.getByRole("dialog");
    assert.ok(await view.getByLabel("Maximale Spieleranzahl").isDisabled());
    assert.equal(
      await view.getByLabel("Maximale Spieleranzahl").inputValue(),
      "9",
    );
    assert.ok(!(await view.getByRole("switch", { name: "Musik" }).isChecked()));
    assert.equal(
      await view.getByRole("button", { name: "Speichern" }).count(),
      0,
    );
    await editorPage.keyboard.press("Escape");
    // Check the read-only rules and keyboard dismissal in each menu language.
    await editorPage.setViewportSize({ width: 320, height: 660 });
    for (const language of ["en", "fr", "it", "es", "pt", "de"]) {
      await db.userSettings.update({
        where: { userId: editor.id },
        data: { language },
      });
      await editorPage.reload();
      await editorPage.waitForFunction(
        (code) => document.documentElement.lang === code,
        language,
      );
      const inspect = editorPage.locator(".room-rules > button");
      await inspect.click();
      await view.locator("summary").first().click();
      await view.locator(".rule-worlds button").first().waitFor();
      assert.ok(
        await view.evaluate((el) =>
          [el, el.querySelector(".editor-scroll")].every(
            (node) => node.scrollWidth <= node.clientWidth,
          ),
        ),
        language,
      );
      assert.equal(await view.locator("button[type=submit]").count(), 0);
      await editorPage.keyboard.press("Escape");
      await view.waitFor({ state: "hidden" });
      assert.ok(await inspect.evaluate((el) => el === document.activeElement));
    }
    await editorPage.setViewportSize({ width: 390, height: 844 });
    await captureLobby(playerPage, "two-pyramid");
    await captureLobby(editorPage, "two-pyramid-mobile");
    await playerPage.getByRole("button", { name: "Match starten" }).click();
    await editorPage.getByText(/^Isolierte Frage/).waitFor();
    const active = await db.quizshowRoom.findUniqueOrThrow({
      where: { id: pyramidId },
    });
    const first = active.state.questions[0].primary;
    await playerPage
      .getByRole("button", {
        name: new RegExp(first.options.find(({ isCorrect }) => isCorrect).text),
      })
      .press("Enter");
    await editorPage
      .getByText("Antwort abgegeben", { exact: true })
      .waitFor({ timeout: 3500 });
    assert.equal(await playerPage.getByRole("timer").count(), 0);
    await editorPage.getByRole("timer").waitFor();
    assert.equal(
      await editorPage.locator('.show-answer[data-result="correct"]').count(),
      0,
    );
    await editorPage.reload();
    await editorPage.getByText("Antwort abgegeben", { exact: true }).waitFor();
    await editorPage
      .getByRole("button", {
        name: new RegExp(
          first.options.find(({ isCorrect }) => !isCorrect).text,
        ),
      })
      .click();
    await editorPage.getByText("Du schaust zu.").waitFor();
    await playerPage
      .locator('.show-ladder[data-action="climb"] .ascent-pilot')
      .waitFor();
    await editorPage
      .locator('.show-ladder[data-action="fall"] .ascent-pilot')
      .waitFor();
    assert.equal(
      await playerPage.locator(".ascent li[data-reached=true]").count(),
      1,
    );
    assert.equal(
      await editorPage.locator(".ascent li[data-reached=true]").count(),
      0,
    );
    const motionCount = (page) =>
      page
        .locator(".ascent-track")
        .evaluate((node) => node.getAnimations({ subtree: true }).length);
    assert.equal(await motionCount(editorPage), 0);
    assert.ok((await motionCount(playerPage)) > 0);
    if (process.env.ASCENT_SCREENSHOTS) {
      await playerPage
        .locator(".show-ladder")
        .screenshot({ path: process.env.ASCENT_SCREENSHOTS + "/climb.png" });
      await editorPage.screenshot({
        path: process.env.ASCENT_SCREENSHOTS + "/fall.png",
      });
    }
    playerPage.once("dialog", (dialog) => void dialog.accept());
    await playerPage
      .getByRole("button", { name: "Stufe sichern und aussteigen" })
      .click();
    await editorPage.getByRole("heading", { name: "Siegerehrung" }).waitFor();
    await checkAction(
      playerPage.getByRole("button", { name: "Revanche" }),
      "primary",
    );
    await checkAction(
      playerPage.locator('.show-results a[href="/play"]'),
      "outline",
    );
    await captureLobby(playerPage, "results");
    assert.ok(
      await editorPage.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
  },
);

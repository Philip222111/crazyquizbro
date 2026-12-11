import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { authEnvironment } from "./auth-fixture.mjs";
import { germanContext, launchBrowser } from "./browser-fixture.mjs";
import { publishFixture, subcategory } from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test(
  "Core V1 navigation, worlds, settings, direct bot training and a friends lobby in Chromium",
  { timeout: 100_000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin, {
      CORE_MULTIPLAYER_ENABLED: "true",
      TRAINING_ENABLED: "true",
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
    const errors = [];
    for (const page of [playerPage, editorPage])
      page.on("pageerror", (error) => errors.push(error.message));

    await playerPage.goto(origin);
    await playerPage
      .getByRole("heading", { name: "Wie viel weisst du wirklich?" })
      .waitFor();
    const nav = playerPage.getByRole("navigation", { name: "Hauptnavigation" });
    await nav.getByRole("link", { name: "Rangliste" }).waitFor();
    assert.deepEqual(await nav.getByRole("link").allTextContents(), [
      "Start",
      "Spielen",
      "Wissenswelten",
      "Rangliste",
      "Freunde",
    ]);
    assert.match(
      await playerPage
        .locator(".dash-hero")
        .evaluate((node) => getComputedStyle(node, "::before").backgroundImage),
      /orbital-arena\.jpg/,
    );
    assert.equal(await playerPage.getByText("Backend bereit").count(), 0);
    assert.equal(await playerPage.locator(".core-modes a").count(), 4);
    const arena = await playerPage.locator(".dash-hero").boundingBox();
    const launchers = await playerPage
      .locator(".core-home-modes")
      .boundingBox();
    assert.ok(arena && launchers && launchers.x >= arena.x + arena.width);
    const discovery = playerPage.locator(".dash-worlds a").first();
    await discovery.waitFor();
    const featuredWorld = await discovery.boundingBox();
    assert.ok(featuredWorld && featuredWorld.y + featuredWorld.height <= 900);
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
    const mobileModes = editorPage.locator(".core-modes a");
    await mobileModes.last().waitFor();
    const firstMode = await mobileModes.first().boundingBox();
    const lastMode = await mobileModes.last().boundingBox();
    assert.ok(firstMode && lastMode && lastMode.y > firstMode.y);
    assert.ok(lastMode.y + lastMode.height < 680);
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
    assert.match(
      await playerPage
        .locator(".ku-hero")
        .evaluate((node) => getComputedStyle(node).backgroundImage),
      /orbital-atlas\.jpg/,
    );
    await playerPage.getByRole("link", { name: "Thema spielen" }).click();
    const configuration = playerPage.locator(".core-configuration");
    await configuration.getByLabel("Fragenanzahl").waitFor();
    const configBox = await configuration.boundingBox();
    const selectorBox = await playerPage.locator(".core-modes").boundingBox();
    assert.ok(
      configBox &&
        selectorBox &&
        configBox.x >= selectorBox.x + selectorBox.width,
    );
    await playerPage.getByLabel("Fragenanzahl").selectOption("20");
    await playerPage
      .getByText("10 Fragen für diese Auswahl verfügbar.")
      .waitFor();
    assert.ok(
      await playerPage
        .getByRole("button", { name: "Spiel starten" })
        .isDisabled(),
    );
    await playerPage.getByLabel("Fragenanzahl").selectOption("5");
    await playerPage.getByRole("button", { name: "Spiel starten" }).click();
    await playerPage.waitForURL("**/match/*");
    const solo = await db.match.findFirstOrThrow({
      where: { creatorId: player.id, mode: "TRAINING" },
      orderBy: { createdAt: "desc" },
    });
    assert.equal(solo.gameConfig.trainingMode, "SOLO_STANDARD");
    assert.deepEqual(solo.gameConfig.rootIds, [category.id]);
    assert.equal(solo.gameConfig.questionCount, 5);
    assert.ok(["STARTING", "IN_PROGRESS"].includes(solo.gamePhase));

    await playerPage.goto(origin + "/play?modus=solo");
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
    await playerPage.goto(origin + "/play?modus=training");
    await playerPage.getByLabel("Anzahl Computergegner").selectOption("3");
    await playerPage.getByLabel("Stärke der Bots").selectOption("EXPERT");
    await playerPage.getByRole("button", { name: "Spiel starten" }).click();
    await playerPage.waitForURL("**/match/*");
    const match = await db.match.findFirstOrThrow({
      where: { creatorId: player.id, mode: "TRAINING" },
      orderBy: { createdAt: "desc" },
      include: { participants: true },
    });
    assert.equal(match.gameConfig.trainingMode, "BOT_ARENA");
    assert.equal(
      match.participants.filter(({ kind }) => kind === "BOT").length,
      3,
    );
    assert.equal(match.gameConfig.bots[0].difficulty, "EXPERT");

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
        .getByRole("navigation", { name: "Mobile Navigation" })
        .getByRole("link")
        .count(),
      5,
    );

    await playerPage.goto(origin + "/play?modus=unranked");
    await playerPage
      .getByRole("button", { name: "Private Lobby erstellen" })
      .click();
    await playerPage.waitForURL("**/match/*");
    await playerPage.getByRole("heading", { name: "Private Lobby" }).waitFor();
    const lobbyId = new URL(playerPage.url()).pathname.split("/").at(-1);
    const lobby = await db.coreLobby.findUniqueOrThrow({
      where: { matchId: lobbyId },
    });
    await playerPage.getByText(lobby.code, { exact: true }).waitFor();
    await playerPage.getByLabel("Freund einladen").selectOption(editor.id);
    await playerPage
      .getByRole("button", { name: "Einladen", exact: true })
      .click();
    await playerPage.getByText("Einladung gesendet.").waitFor();
    await editorPage.getByRole("button", { name: "Lobby beitreten" }).click();
    await editorPage.waitForURL(playerPage.url());
    await editorPage.getByRole("button", { name: "Bereit melden" }).click();
    await playerPage.getByRole("button", { name: "Bereit melden" }).click();
    await playerPage.getByRole("button", { name: "Match starten" }).click();
    await editorPage.getByText(/^Isolierte Frage/).waitFor();
    assert.deepEqual(errors, []);
  },
);

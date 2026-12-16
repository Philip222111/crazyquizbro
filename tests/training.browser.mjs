import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { authEnvironment, credentials, mailLink } from "./auth-fixture.mjs";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import {
  getPinned,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { until } from "./realtime-fixture.mjs";

const root = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const screenshots = process.env.TRAINING_SCREENSHOT_DIR;
const team = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };
const take = async (page, name, section) => {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " overflow",
  );
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  const path = join(screenshots, name + ".png");
  if (section)
    await page.locator(section).screenshot({ path, animations: "disabled" });
  else await page.screenshot({ path, fullPage: true, animations: "disabled" });
};
test(
  "training hub starts a real bot duel, shows stats and repeats it",
  { timeout: 240000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const user = await editorialFixture(env, origin, "de");
    await env.database.db.category.update({
      where: { id: user.category.id },
      data: { slug: "wissenschaft", name: "Wissenschaft" },
    });
    const child = await subcategory(env.database.db, user.category.id);
    await env.database.db.category.update({
      where: { id: child.id },
      data: { name: "Physik" },
    });
    const server = await env.node({ TRAINING_ENABLED: "true" });
    const previous = process.env.VITE_API_URL;
    process.env.VITE_API_URL = server.base;
    t.after(() => {
      if (previous === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = previous;
    });
    const vite = await createServer({
      root: fileURLToPath(root),
      server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser({
      bundledChromium: Boolean(screenshots),
    });
    t.after(() => browser.close());
    const context = await germanContext(browser, {
      viewport: team,
      reducedMotion: "reduce",
    });
    const player = credentials();
    const page = await context.newPage();
    page.setDefaultTimeout(13000);
    await page.goto(origin + "/register");
    await page
      .getByLabel("Benutzername", { exact: true })
      .fill(player.username);
    await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(player.email);
    await page
      .getByLabel("Neues Passwort", { exact: true })
      .fill(player.password);
    await page.getByLabel("Passwort bestätigen").fill(player.password);
    await page.getByRole("button", { name: "Konto erstellen" }).click();
    await page.waitForURL("**/verify-email?bestaetigung=1");
    await page.goto(await mailLink(player.email, "/verify-email"));
    await page
      .getByRole("button", { name: "E-Mail-Adresse bestätigen", exact: true })
      .click();
    await page.getByText("Deine E-Mail-Adresse wurde bestätigt.").waitFor();
    await page.goto(origin + "/login");
    await page
      .getByLabel("Benutzername oder E-Mail-Adresse")
      .fill(player.username);
    await page.getByLabel("Passwort", { exact: true }).fill(player.password);
    await page.getByRole("button", { name: "Anmelden", exact: true }).click();
    await page
      .getByRole("heading", { name: new RegExp(player.username), level: 1 })
      .waitFor();

    await page.goto(origin + "/profile");
    await page
      .getByRole("button", { name: "Profil bearbeiten", exact: true })
      .click();
    await page
      .getByLabel("Anzeigename", { exact: true })
      .fill("Training Abnahme");
    await page.getByRole("button", { name: "Profil speichern" }).click();
    await page.getByText("Dein Profil wurde gespeichert.").waitFor();
    await page.route(server.base + "/api/v1/training/catalog", (route) =>
      route.abort(),
    );
    await page.goto(origin + "/training");
    await page
      .getByText(/Das Trainingsangebot ist derzeit nicht verfügbar/)
      .waitFor();
    await page.unroute(server.base + "/api/v1/training/catalog");
    await page.getByRole("button", { name: "Erneut laden" }).click();
    await page
      .getByRole("heading", { name: "Dein nächstes Training" })
      .waitFor();
    await page.getByRole("button", { name: "Schnelltraining starten" }).click();
    await page
      .getByText("Zu wenige freigegebene Fragen.", { exact: false })
      .waitFor();
    await take(page, "01-desktop-trainingszentrum");
    await page
      .getByRole("button", { name: "Schnelltraining konfigurieren" })
      .click();
    await page
      .getByRole("button", { name: "Fragenbestand prüfen" })
      .isEnabled();
    await take(
      page,
      "02-schnelltraining",
      ".training-panel:has(#training-config)",
    );
    const entries = [
      ["Welche Einheit misst Spannung?", "Volt"],
      ["Was misst ein Thermometer?", "Temperatur"],
      ["Welche Energiequelle nutzt Photovoltaik?", "Sonnenlicht"],
      ["Welches Teilchen ist negativ geladen?", "Elektron"],
      ["In welcher Einheit wird Kraft angegeben?", "Newton"],
      ["Welche Einheit misst Frequenz?", "Hertz"],
      [
        "Welcher Zustand besitzt ein festes Volumen ohne feste Form?",
        "Flüssig",
      ],
      ["Was misst das Barometer?", "Luftdruck"],
      ["Welches Element hat das Symbol O?", "Sauerstoff"],
      ["Was beschreibt die Lichtgeschwindigkeit?", "Ausbreitung von Licht"],
    ];
    for (const [text, solution] of entries)
      await publishFixture(env.database.db, user.editor, user.admin, child.id, {
        text,
        explanation: "Isoliertes Physik-Prüfbeispiel.",
        solution: {
          format: "MULTIPLE_CHOICE",
          options: [
            { text: solution, correct: true },
            { text: "Keine der Möglichkeiten", correct: false },
          ],
        },
      });
    await page.getByRole("button", { name: "Schnelltraining starten" }).click();
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    assert.equal(
      await page.locator(".match-progress strong").textContent(),
      "0 / 10",
    );
    await page.getByRole("button", { name: "Match verlassen" }).click();
    await page
      .getByRole("button", { name: "Match abbrechen", exact: true })
      .click();
    await page.getByRole("heading", { name: "Match abgebrochen" }).waitFor();
    await page.getByRole("link", { name: "Zum Trainingszentrum" }).click();

    await page.goto(origin + "/universe/wissenschaft");
    await page.locator('a[href^="/training?welt="]').click();
    await page.getByRole("checkbox", { name: "Physik", exact: true }).waitFor();
    await page.getByRole("checkbox", { name: "Physik", exact: true }).check();
    await until(
      () =>
        page.getByRole("checkbox", { name: "Physik", exact: true }).isChecked(),
      6000,
    );
    await take(page, "04-wissenswelten", ".training-topics");
    await page.getByRole("button", { name: /Bot-Duell Tritt/ }).click();
    await page.getByLabel("Fragenanzahl").selectOption("5");
    await page
      .getByRole("combobox", { name: /Antwortzeit/ })
      .selectOption("10000");
    await page.getByRole("checkbox", { name: "Mittel", exact: true }).uncheck();
    await take(
      page,
      "03-individuelle-konfiguration",
      ".training-panel:has(#training-config)",
    );
    await page.getByRole("button", { name: /Atlas Spezialisiert/ }).click();
    await page.getByLabel("Bot-Schwierigkeit").selectOption("ROOKIE");
    await page.getByText("Meine Trainingsvorlagen", { exact: true }).click();
    await page.getByLabel("Vorlagenname").fill("Fünf Runden gegen Atlas");
    await page.getByRole("button", { name: "Konfiguration speichern" }).click();
    await page.getByText("Vorlage gespeichert.", { exact: true }).waitFor();
    const secondDevice = await germanContext(browser);
    try {
      const secondPage = await secondDevice.newPage();
      await secondPage.goto(origin + "/login");
      await secondPage
        .getByLabel("Benutzername oder E-Mail-Adresse")
        .fill(player.username);
      await secondPage
        .getByLabel("Passwort", { exact: true })
        .fill(player.password);
      await secondPage
        .getByRole("button", { name: "Anmelden", exact: true })
        .click();
      await secondPage
        .getByRole("heading", { name: /Training Abnahme/, level: 1 })
        .waitFor();
      await secondPage.goto(origin + "/training");
      await secondPage
        .getByText("Meine Trainingsvorlagen", { exact: true })
        .click();
      await secondPage
        .getByLabel("Gespeicherte Vorlage")
        .selectOption({ label: "Fünf Runden gegen Atlas" });
      await secondPage
        .getByRole("button", { name: "Laden", exact: true })
        .click();
      assert.equal(
        await secondPage.getByLabel("Fragenanzahl").inputValue(),
        "5",
      );
    } finally {
      await secondDevice.close();
    }
    await page.reload();
    await page.getByText("Meine Trainingsvorlagen", { exact: true }).click();
    await page
      .getByLabel("Gespeicherte Vorlage")
      .selectOption({ label: "Fünf Runden gegen Atlas" });
    await page.getByRole("button", { name: "Laden", exact: true }).click();
    assert.equal(await page.getByLabel("Fragenanzahl").inputValue(), "5");
    assert.equal(
      await page.getByLabel("Bot-Schwierigkeit").inputValue(),
      "ROOKIE",
    );
    await take(
      page,
      "17-eigene-trainingsvorlage",
      "details:has(.training-saved-presets)",
    );
    if (browser.browserType().name() === "chromium") {
      const result = await new AxeBuilder({ page })
        .include("details:has(.training-saved-presets)")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        result.violations.map(({ id }) => id),
        [],
      );
    }
    await page.getByRole("button", { name: "Entfernen", exact: true }).click();
    await page.getByText("Vorlage entfernt.", { exact: true }).waitFor();
    assert.equal(await page.getByLabel("Gespeicherte Vorlage").count(), 0);
    await page.getByText("Meine Trainingsvorlagen", { exact: true }).click();
    await take(page, "05-bot-auswahl", ".bot-picker");
    await take(page, "06-bot-schwierigkeit", ".bot-picker .training-field");
    await page.getByRole("button", { name: "Bots vergleichen" }).click();
    await page.getByRole("dialog").waitFor();
    await take(page, "07-bot-vergleich", "dialog[open]");
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.setViewportSize(phone);
    await take(page, "14-smartphone-trainingszentrum", ".training-hero");
    await take(page, "15-smartphone-bot-auswahl", ".bot-picker");
    await page.setViewportSize(team);
    await page
      .getByRole("button", { name: "Training starten", exact: true })
      .click();
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    const matchId = page.url().split("/").at(-1);
    assert.ok(
      await page.getByText("Bot · Rookie", { exact: true }).isVisible(),
    );
    await take(page, "08-bot-duell-intro");
    const foreign = await germanContext(browser);
    const other = await foreign.newPage();
    await other.goto(page.url());
    await other.getByRole("link", { name: "Anmelden", exact: true }).waitFor();
    const outsider = user.player.cookie;
    const separator = outsider.indexOf("=");
    await foreign.addCookies([
      {
        name: outsider.slice(0, separator),
        value: outsider.slice(separator + 1),
        url: server.base,
      },
    ]);
    await other.reload();
    await other
      .getByRole("heading", { name: "Match nicht verfügbar" })
      .waitFor();
    assert.equal(await other.locator(".match-answer").count(), 0);
    await foreign.close();
    await page.getByRole("button", { name: "Bereit melden" }).click();
    await page.getByRole("button", { name: "Match starten" }).click();
    const questions = await getPinned(env.database.db, matchId);
    for (const [index, question] of questions.entries()) {
      await page
        .locator(".match-progress strong")
        .filter({ hasText: new RegExp("^" + (index + 1) + " / 5$") })
        .waitFor();
      const options = page.locator(".match-answer");
      await options.first().waitFor();
      await until(
        async () =>
          (await options.first().getAttribute("aria-disabled")) === "false",
        5000,
      );
      if (index === 0) {
        assert.ok(
          (await page.getByText("Überlegt", { exact: true }).isVisible()) ||
            (await page
              .getByText("Antwort abgegeben", { exact: true })
              .isVisible()),
        );
        await take(page, "09-aktives-duell");
        await page.setViewportSize(phone);
        await take(page, "16-smartphone-match");
        await page.setViewportSize(team);
      }
      const answer = question.snapshot.options.find(
        (option) => option.isCorrect === (index !== 3),
      );
      await options
        .filter({ has: page.getByText(answer.text, { exact: true }) })
        .click();
      await page
        .getByText("Antwort gespeichert. Warte auf die Auflösung.", {
          exact: true,
        })
        .waitFor();
      assert.equal(await page.locator(".match-resolution").count(), 0);
      await page
        .getByRole("region", { name: "Punkteaufschlüsselung" })
        .waitFor();
      if (index === 0) {
        await take(page, "11-punktevergleich");
        await page.reload();
      }
    }
    await page.getByRole("heading", { name: "Match abgeschlossen" }).waitFor();
    await page.getByText(/Genauigkeit 80/).waitFor();
    await take(page, "12-trainingsabschluss");
    assert.equal(
      await env.database.db.matchResult.count({ where: { matchId } }),
      2,
    );
    await page.getByRole("button", { name: "Noch einmal spielen" }).click();
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    assert.notEqual(page.url().split("/").at(-1), matchId);
    await page.getByRole("button", { name: "Match verlassen" }).click();
    await page
      .getByRole("button", { name: "Match abbrechen", exact: true })
      .click();
    await page.getByRole("heading", { name: "Match abgebrochen" }).waitFor();
    await page.getByRole("link", { name: "Zum Trainingszentrum" }).click();
    await page.getByRole("link", { name: /Letztes Ergebnis/ }).waitFor();
    await take(
      page,
      "13-trainingsstatistiken",
      "section:has(#training-statistics)",
    );
    await page.getByRole("button", { name: /Bot-Arena Spiele/ }).click();
    await page.getByLabel("Fragenanzahl").selectOption("5");
    await page.setViewportSize({ width: 768, height: 1024 });
    await page
      .getByRole("button", { name: "Training starten", exact: true })
      .click();
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    assert.equal(await page.locator(".match-player").count(), 3);
    await take(page, "10-bot-arena");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.goto(origin + "/");
    await page.getByText("Training Abnahme", { exact: true }).first().waitFor();
    await page.locator("details.guest > summary").click();
    await page.getByRole("button", { name: "Abmelden", exact: true }).click();
    await page.goto(origin + "/training");
    await page.getByRole("link", { name: "Anmelden", exact: true }).waitFor();

    console.log(
      JSON.stringify({
        browser: process.env.TEST_BROWSER ?? "chromium",
        completedDuels: 1,
        totalRounds: 5,
        participants: 2,
        viewports: [320, 390, 768, 1440],
      }),
    );
  },
);

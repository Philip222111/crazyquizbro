import {completeBrowser} from "./login-browser-fixture.mjs";
import {renameFixture} from "./factor-fixture.mjs";
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import {
  authEnvironment,
  credentials,
  mailLink,
  registerVerified,
} from "./auth-fixture.mjs";
import { seedProfileTopics } from "./profile-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

async function shot(page, name) {
  const folder = process.env.PROFILE_SCREENSHOT_DIR;
  const { width, height } = page.viewportSize();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " overflows",
  );
  if (!folder) return;
  await mkdir(folder, { recursive: true });
  await page.screenshot({
    path: join(folder, name + "-" + width + "x" + height + ".png"),
  });
}

async function signIn(page, origin, user, displayName = user.username) {
  await page.goto(origin + "/login");
  await page.getByLabel("Benutzername oder E-Mail-Adresse").fill(user.username);
  await page.getByLabel("Passwort", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Anmelden", exact: true }).click();
  await completeBrowser(page,user,{preserve:true});
  await page
    .locator("details.guest summary")
    .getByText(displayName, { exact: true })
    .waitFor();
}

test(
  "profile editor, public privacy, two browsers, local import, export and account deletion",
  { timeout: 150000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const { server, database } = await authEnvironment(t, origin, {RATE_LIMIT_MAX:"500"});
    const { roots } = await seedProfileTopics(database);
    const user = credentials();
    await registerVerified(server, { ...user, language: "de" }, origin);
    const peer = credentials();
    await registerVerified(server, { ...peer, language: "de" }, origin);
    const people = await database.db.user.findMany({
      where: { username: { in: [user.username, peer.username] } },
      select: { id: true },
    });
    const fixture = await database.db.match.create({
      data: {
        mode: "profile-test",
        ruleVersion: "test",
        participants: {
          create: people.map(({ id }, i) => ({ playerId: id, score: i + 1 })),
        },
      },
      include: { participants: true },
    });
    const results = await Promise.all(
      fixture.participants.map((row, index) =>
        database.db.matchResult.create({
          data: {
            matchId: fixture.id,
            participantId: row.id,
            outcome: index === 0 ? "WON" : "LOST",
            placement: index + 1,
          },
        }),
      ),
    );
    const previous = process.env.VITE_API_URL;
    process.env.VITE_API_URL = server.base;
    t.after(() => {
      if (previous === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = previous;
    });
    const vite = await createServer({
      root: fileURLToPath(web),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    t.diagnostic(browser.browserType().name() + " " + browser.version());
    const first = await germanContext(browser, {
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const second = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await first.newPage();
    const secondPage = await second.newPage();
    page.setDefaultTimeout(12000);
    secondPage.setDefaultTimeout(12000);
    await page.goto(origin + "/profile");
    await page
      .getByText("Melde dich an, um dein Spielerprofil zu öffnen.")
      .waitFor();
    await page.evaluate(
      (ids) => {
        localStorage.setItem(
          "mindclash.universe.favorites",
          JSON.stringify([ids[0]]),
        );
        localStorage.setItem(
          "mindclash.universe.loadout",
          JSON.stringify([ids[1], ids[0]]),
        );
      },
      roots.slice(0, 2).map((root) => root.id),
    );
    await signIn(page, origin, user);
    await page.goto(origin + "/profile");
    await page
      .getByRole("progressbar", { name: "Profil-Vollständigkeit" })
      .waitFor();
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await shot(page, "eigenes-profil");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page
      .getByRole("button", { name: "Profil bearbeiten", exact: true })
      .click();
    await page
      .getByLabel("Anzeigename", { exact: true })
      .fill("Helvetia Testspiel");
    await page
      .getByLabel("Kurzbeschreibung")
      .fill("Sucht Verbindungen zwischen Sternen und Geschichten.");
    await page.getByRole("link", { name: "Datenschutz", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Ungespeicherte Profiländerungen" })
      .waitFor();
    await page.getByRole("button", { name: "Weiter bearbeiten" }).click();
    await page.getByRole("button", { name: "Geometerin", exact: true }).click();
    await shot(page, "avatar-editor");
    await page.getByRole("button", { name: "Banner", exact: true }).click();
    await page
      .getByRole("button", { name: "Frequenzfeld", exact: true })
      .click();
    await shot(page, "banner-editor");
    await page.getByLabel("Profil-Akzentfarbe").selectOption("tuerkis");
    await page.getByLabel("Kategorie auswählen").selectOption(roots[0].id);
    await page.getByRole("button", { name: "Hinzufügen", exact: true }).click();
    await page.getByLabel("Kategorie auswählen").selectOption(roots[1].id);
    await page.getByRole("button", { name: "Hinzufügen", exact: true }).click();
    await page.getByRole("button", { name: "Geschichte nach oben" }).click();
    await page.getByRole("button", { name: "Profil speichern" }).click();
    await page.getByText("Dein Profil wurde gespeichert.").waitFor();
    await page.getByRole("button", { name: "Bearbeitung schliessen" }).click();
    const completeness = page.getByRole("progressbar", { name: "Profil-Vollständigkeit" });
    await completeness.waitFor();
    assert.equal(await completeness.getAttribute("value"), "6");
    assert.equal(await completeness.getAttribute("max"), "6");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole("heading", { name: "Wissenspass" }).waitFor();
    await shot(page, "wissenspass-und-signatur");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Öffentliche Vorschau" }).click();
    await page.getByText("Dein Profil ist privat.", { exact: false }).waitFor();
    await shot(page, "privates-profil");
    assert.equal(
      await page.getByText("Sucht Verbindungen", { exact: false }).count(),
      0,
    );
    await page.goto(origin + "/settings?bereich=Datenschutz");
    await page
      .getByRole("checkbox", { name: "Öffentliches Spielerprofil" })
      .check();
    await page
      .getByRole("checkbox", { name: "Wissensinteressen öffentlich anzeigen" })
      .check();
    await page
      .getByRole("checkbox", {
        name: "Zu den öffentlichen Interessen die Wissenssignatur anzeigen",
      })
      .check();
    await page.getByRole("button", { name: "Einstellungen speichern" }).click();
    await page.getByText("Deine Einstellungen wurden gespeichert.").waitFor();
    await shot(page, "privatsphaere");
    const viewer = await germanContext(browser);
    const viewerPage = await viewer.newPage();
    await signIn(viewerPage, origin, peer);
    await viewerPage.goto(origin + "/profile/" + user.username);
    await viewerPage
      .getByText("Helvetia Testspiel", { exact: true })
      .first()
      .waitFor();
    assert.equal(
      await viewerPage.getByText(user.email, { exact: false }).count(),
      0,
    );
    await viewer.close();
    await secondPage.goto(origin + "/profile/" + user.username);
    await secondPage.getByText("Helvetia Testspiel", { exact: true }).waitFor();
    assert.equal(
      await secondPage
        .getByText("Sucht Verbindungen", { exact: false })
        .count(),
      0,
    );
    assert.equal(
      await secondPage.getByText(user.email, { exact: false }).count(),
      0,
    );
    await shot(secondPage, "oeffentliches-profil");
    await signIn(secondPage, origin, user, "Helvetia Testspiel");
    await page.goto(origin + "/universe");
    await page.getByRole("heading", { name: "Lokale Gastauswahl" }).waitFor();
    await shot(page, "gastdaten");
    await page
      .getByRole("button", { name: "Auswahlen zusammenführen" })
      .click();
    await page
      .getByText("Die Auswahl wurde für dein Konto gespeichert.")
      .waitFor();
    await secondPage.goto(origin + "/settings?bereich=Gameplay");
    const selection = secondPage.getByRole("group", {
      name: "Persönliche Themenauswahl",
    });
    await selection
      .getByRole("button", { name: "Geografie nach oben" })
      .waitFor();
    await selection
      .getByRole("button", { name: "Geografie nach oben" })
      .click();
    await secondPage
      .getByRole("button", { name: "Einstellungen speichern" })
      .click();
    await secondPage
      .getByText("Deine Einstellungen wurden gespeichert.")
      .waitFor();
    await page.goto(origin + "/settings?bereich=Gameplay");
    const localOrder = page
      .getByRole("group", { name: "Persönliche Themenauswahl" })
      .getByRole("listitem");
    await localOrder.first().getByText("Geografie", { exact: true }).waitFor();
    await shot(page, "synchronisiertes-loadout");
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((violation) => violation.id),
        [],
      );
    }
    await page.goto(origin + "/settings?bereich=Datenschutz");
    await page.goto(origin);
    await page
      .getByText("Helvetia Testspiel", { exact: true })
      .first()
      .waitFor();
    const interests = page.getByRole("list", { name: "Persönliche Wissensinteressen" });
    await interests.waitFor();
    await shot(page, "dashboard-mit-profil");
    await page.goto(origin + "/settings?bereich=Allgemein");
    const showInterests = page.getByRole("checkbox", {
      name: "Wissensinteressen auf meinem Dashboard anzeigen",
    });
    await showInterests.waitFor();
    await shot(page, "profileinstellungen");
    await showInterests.uncheck();
    await page.getByRole("button", { name: "Einstellungen speichern" }).click();
    await page.getByText("Deine Einstellungen wurden gespeichert.").waitFor();
    await page.goto(origin);
    await page.locator(".pilot-name").getByText("Helvetia Testspiel").waitFor();
    assert.equal(await interests.count(), 0);
    await page.goto(origin + "/settings?bereich=Konto");
    await page.getByRole("heading", { name: "Aktive Sitzungen" }).waitFor();
    await shot(page, "sicherheitsuebersicht");
    const newName = credentials().username;
    const newEmail = credentials().email;
    const previousName = user.username;
    const password = page.getByLabel("Mit aktuellem Passwort bestätigen");
    const submit = page.getByRole("button", {
      name: "Kontoänderung bestätigen",
    });
    await page.getByRole("button", { name: "Kontodaten ändern" }).click();
    await page.getByLabel("Neuer Benutzername").fill(newName);
    await password.fill(user.password);
    await submit.click();
    await page.getByText("Benutzername geändert.", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Diese Sitzung beenden" }).click();
    renameFixture(user.username,newName);
    user.username = newName;
    await signIn(page, origin, user, "Helvetia Testspiel");
    await page.goto(origin + "/profile/" + previousName);
    await page
      .getByText("Helvetia Testspiel", { exact: true })
      .first()
      .waitFor();
    await page.goto(origin + "/settings?bereich=Konto");
    await page.getByRole("button", { name: "Kontodaten ändern" }).click();
    await page
      .getByLabel("Kontoänderung", { exact: true })
      .selectOption("email");
    await page.getByLabel("Neue E-Mail-Adresse").fill(newEmail);
    await password.fill(user.password);
    await submit.click();
    await page.goto(await mailLink(newEmail, "/verify-email"));
    await page
      .getByRole("button", { name: "E-Mail-Adresse bestätigen" })
      .click();
    await page.getByText("Deine E-Mail-Adresse wurde bestätigt.").waitFor();
    user.email = newEmail;
    await signIn(page, origin, user, "Helvetia Testspiel");
    await page.goto(origin + "/settings?bereich=Datenschutz");
    const exportButton = page.getByRole("button", { name: "Kontodaten als JSON exportieren" });
    await exportButton.waitFor();
    const [downloaded] = await Promise.all([page.waitForEvent("download"),exportButton.click()]);
    const exported = JSON.parse(
      await readFile(await downloaded.path(), "utf8"),
    );
    assert.equal(exported.account.email, user.email);
    assert.equal(exported.matches.length, 1);
    assert.equal(exported.matches[0].results.length, 1);
    assert.equal(exported.matches[0].match.id, fixture.id);
    assert.deepEqual(
      exported.usernames.map((x) => x.name),
      [previousName, newName],
    );
    assert.ok(!JSON.stringify(exported).includes(peer.email));
    assert.doesNotMatch(JSON.stringify(exported), /passwordHash|tokenHash/);
    await signIn(secondPage, origin, user, "Helvetia Testspiel");
    await secondPage.goto(origin + "/profile");
    const privateBio = secondPage.getByText(
      "Sucht Verbindungen zwischen Sternen und Geschichten.",
      { exact: true },
    );
    await privateBio.waitFor();
    await page
      .getByRole("button", { name: "Konto löschen", exact: true })
      .click();
    const dialog = page.getByRole("dialog", {
      name: "Konto endgültig löschen",
    });
    await dialog.waitFor();
    await shot(page, "kontoloeschung");
    await dialog.getByLabel("Aktuelles Passwort").fill(user.password);
    await dialog
      .getByLabel("Tippe KONTO LÖSCHEN zur Bestätigung")
      .fill("KONTO LÖSCHEN");
    await dialog
      .getByRole("button", { name: "Konto endgültig löschen" })
      .click();
    await page
      .getByText(
        "Dein Konto wurde anonymisiert und deine Sitzungen wurden beendet.",
      )
      .waitFor();
    assert.deepEqual(
      await database.db.matchParticipant.findMany({
        where: { matchId: fixture.id },
        orderBy: { id: "asc" },
      }),
      fixture.participants.sort((a, b) => a.id.localeCompare(b.id)),
    );
    assert.deepEqual(
      await database.db.matchResult.findMany({
        where: { matchId: fixture.id },
        orderBy: { id: "asc" },
      }),
      results.sort((a, b) => a.id.localeCompare(b.id)),
    );
    // Hold the parallel session check so the profile response itself must clear the screen.
    const authGate = Promise.withResolvers();
    await secondPage.route("**/auth/me", async (route) => {
      await authGate.promise;
      await route.continue();
    });
    try {
      const denied = secondPage.waitForResponse(
        (response) =>
          new URL(response.url()).pathname.endsWith("/profiles/me") &&
          response.status() === 401,
      );
      await secondPage.evaluate(() => window.dispatchEvent(new Event("focus")));
      await denied;
      await secondPage
        .getByText("Melde dich an, um dein Spielerprofil zu öffnen.")
        .waitFor();
      assert.equal(await privateBio.count(), 0);
    } finally {
      authGate.resolve();
      await secondPage.unrouteAll({ behavior: "wait" });
    }
  },
);

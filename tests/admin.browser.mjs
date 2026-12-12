import {token} from "./factor-fixture.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import { launchBrowser, germanContext, germanPage } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
test(
  "administration, responsive navigation, category editor, announcements and maintenance",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const { server, database } = await authEnvironment(t, origin);
    const operator = credentials();
    const player = credentials();
    await registerVerified(server, { ...operator, language: "de" }, origin);
    await registerVerified(server, { ...player, language: "de" }, origin);
    await database.db.user.update({
      where: { username: operator.username },
      data: { role: "ADMIN" },
    });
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
    const administratorContext = await germanContext(browser, {
      viewport: { width: 1440, height: 980 },
      reducedMotion: "reduce",
    });
    const admin = await administratorContext.newPage();
    const publicPage = await germanPage(browser, {
      viewport: { width: 390, height: 844 },
    });
    const folder = process.env.ADMIN_SCREENSHOT_DIR;
    async function capture(page, name) {
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " overflows",
      );
      if (folder) {
        await mkdir(folder, { recursive: true });
        await page.screenshot({
          path: join(folder, name + ".png"),
          fullPage: true,
        });
      }
    }
    await publicPage.goto(origin + "/admin/users");
    await publicPage
      .getByRole("heading", { name: "Kein Administrationszugriff" })
      .waitFor();
    async function signIn(page, user) {
      await page.goto(origin + "/login?weiter=%2Fadmin");
      await page
        .getByLabel("Benutzername oder E-Mail-Adresse")
        .fill(user.username);
      await page.getByLabel("Passwort", { exact: true }).fill(user.password);
      await page.getByRole("button", { name: "Anmelden", exact: true }).click();
    }
    await signIn(publicPage, player);
    await publicPage
      .getByRole("heading", { name: "Kein Administrationszugriff" })
      .waitFor();
    await signIn(admin, operator);
    await admin.getByLabel("Aktuelles Passwort").fill(operator.password);
    await admin.getByRole("button",{name:"Einrichtung starten"}).click();
    const secret=await admin.locator("[data-factor-secret]").innerText();
    await admin.getByLabel("Erster Authenticator-Code").fill(token(secret));
    await admin.getByRole("button",{name:"Bestätigen",exact:true}).click();
    const firstCode=await admin.locator(".factor-panel li code").first().innerText();
    await admin.getByRole("button",{name:"Codes gesichert"}).click();
    await admin.getByRole("button",{name:"Zwei-Faktor-Sicherheit verwalten"}).click();
    await admin.getByLabel("Aktuelles Passwort").fill(operator.password);
    await admin.getByLabel("Authenticator- oder Wiederherstellungscode").fill(firstCode);
    await admin.getByRole("button",{name:"Bestätigen",exact:true}).click();
    const replacement=await admin.locator(".factor-panel li code").first().innerText();
    assert.ok(replacement!==firstCode);
    await admin.getByRole("button",{name:"Codes gesichert"}).click();
    const recovered=await germanPage(browser, {viewport:{width:390,height:844}});
    try{
      await signIn(recovered,operator);
      await recovered.getByLabel("Authenticator- oder Wiederherstellungscode").fill(replacement);
      await recovered.getByRole("button",{name:"Bestätigen",exact:true}).press("Enter");
      await recovered.getByRole("button", { name: "Verwaltung", exact: true }).click();
      await recovered.getByRole("navigation",{name:"Verwaltung"}).waitFor();
    }finally{await recovered.close();}
    await admin
      .getByRole("heading", { name: "Registrierungen pro Tag (UTC)" })
      .waitFor();
    await capture(admin, "control-center-desktop");
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page: admin })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => v.id),
        [],
      );
    }
    const nav = admin.getByRole("navigation", { name: "Verwaltung" });
    await nav.getByRole("link", { name: "Benutzer", exact: true }).click();
    await admin.getByLabel("Suche").fill(player.username);
    await admin.getByRole("button", { name: "Filtern" }).click();
    await admin.getByRole("cell", { name: player.username }).waitFor();
    await capture(admin, "benutzer");
    await admin.getByRole("link", { name: "Details" }).click();
    await admin.getByRole("heading", { name: player.username }).waitFor();
    await capture(admin, "benutzer-detail");
    await admin.getByRole("button", { name: "Konto sperren" }).click();
    let dialog = admin.getByRole("dialog");
    await dialog.getByLabel("Begründung").fill("Isolierte Abnahme");
    await dialog.getByLabel("Dein Passwort").fill(operator.password);
    await dialog.getByRole("button", { name: "Bestätigen" }).click();
    await admin.getByRole("button", { name: "Sperre aufheben" }).click();
    dialog = admin.getByRole("dialog");
    await dialog.getByLabel("Begründung").fill("Isolierte Abnahme beendet");
    await dialog.getByLabel("Dein Passwort").fill(operator.password);
    await dialog.getByRole("button", { name: "Bestätigen" }).click();
    await admin.getByRole("button", { name: "Konto sperren" }).waitFor();
    await nav.getByRole("link", { name: "Kategorien", exact: true }).click();
    await admin.getByRole("button", { name: "Kategorie erstellen" }).click();
    dialog = admin.getByRole("dialog");
    await dialog.getByLabel("Name", { exact: true }).fill("CI-Wissenswelt");
    await dialog.getByLabel("Slug").fill("ci-wissenswelt");
    await dialog.getByLabel("Beschreibung").fill("Zugänglicher Designtest");
    await dialog.getByLabel("Begründung").fill("Isolierte Abnahme");
    await capture(admin, "kategorie-editor");
    await dialog.getByRole("button", { name: "Bestätigen" }).click();
    await admin.getByRole("link", { name: /CI-Wissenswelt/ }).waitFor();
    await capture(admin, "kategoriebaum");
    for (const [label, file] of [
      ["Content Health Center", "content-health"],
      ["Moderation", "moderation"],
      ["Security Center", "security"],
      ["Audit-Protokoll", "audit"],
      ["Features", "features"],
      ["Plattformkonfiguration", "plattform"],
      ["Systemstatus", "system"],
    ]) {
      await nav.getByRole("link", { name: label, exact: true }).click();
      await admin.getByRole("heading", { name: label, exact: true }).waitFor();
      await admin
        .getByText("Daten werden geladen …", { exact: true })
        .waitFor({ state: "hidden" });
      await capture(admin, file);
    }
    await nav.getByRole("link", { name: "Ankündigungen", exact: true }).click();
    await admin.getByRole("button", { name: "Ankündigung erstellen" }).click();
    dialog = admin.getByRole("dialog");
    await dialog.getByLabel("Titel").fill("CI-Plattformhinweis");
    await dialog.getByLabel("Nachricht").fill("Aktuelle Testmeldung");
    await dialog.getByLabel("Status").selectOption("PUBLISHED");
    await dialog.getByLabel("Begründung").fill("Isolierte Abnahme");
    await dialog.getByRole("button", { name: "Bestätigen" }).click();
    await admin.getByRole("cell", { name: "CI-Plattformhinweis" }).waitFor();
    await capture(admin, "ankuendigungen");
    await publicPage.goto(origin);
    await publicPage
      .getByRole("heading", { name: "CI-Plattformhinweis" })
      .waitFor();
    await nav.getByRole("link", { name: "Wartungsmodus", exact: true }).click();
    async function maintenance(enabled) {
      await admin.getByRole("button", { name: "Wartung ändern" }).click();
      const form = admin.getByRole("dialog");
      await form
        .getByLabel("Aktiv", { exact: true })
        .selectOption(String(enabled));
      await form.getByLabel("Dein Passwort").fill(operator.password);
      await form.getByLabel("Begründung").fill("Isolierte Abnahme");
      await form.getByRole("button", { name: "Bestätigen" }).click();
      await form.waitFor({ state: "hidden" });
    }
    await maintenance(true);
    await publicPage.reload();
    await publicPage
      .getByRole("heading", { name: "Wartungsarbeiten" })
      .waitFor();
    await admin.setViewportSize({ width: 768, height: 1024 });
    await capture(admin, "wartung-tablet");
    await admin.setViewportSize({ width: 390, height: 844 });
    await capture(admin, "wartung-mobil");
    const mobileMenu = admin.getByRole("button", { name: "Verwaltung", exact: true });
    assert.equal(await mobileMenu.getAttribute("aria-expanded"), "false");
    await mobileMenu.focus();
    await admin.keyboard.press("Enter");
    await nav.getByRole("link", { name: "Wartungsmodus", exact: true }).click();
    await nav.waitFor({ state: "hidden" });
    await admin.locator("main:focus").waitFor();
    await maintenance(false);
    await publicPage.reload();
    await publicPage
      .getByRole("heading", { name: "CI-Plattformhinweis" })
      .waitFor();
    await admin.goto(origin + "/settings?bereich=Konto");
    await admin.getByRole("button", { name: "Kontodaten ändern" }).click();
    await admin.getByLabel("Neuer Benutzername").fill(credentials().username);
    await admin
      .getByLabel("Mit aktuellem Passwort bestätigen")
      .fill(operator.password);
    await admin
      .getByRole("button", { name: "Kontoänderung bestätigen" })
      .click();
    await admin.getByText("Benutzername geändert.", { exact: true }).waitFor();
  },
);

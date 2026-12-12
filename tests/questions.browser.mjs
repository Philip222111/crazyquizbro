import assert from "node:assert/strict";
import { mkdir, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { authEnvironment } from "./auth-fixture.mjs";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import {
  draftFor,
  editorialFixture,
  editorialReason,
} from "./question-fixture.mjs";

const rootURL = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", rootURL));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
test(
  "author edits and submits, independent review publishes, revisions and import stay isolated",
  { timeout: 170000 },
  async (t) => {
    const port = await freePort(),
      origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const { editor, admin, player, category } = await editorialFixture(env, origin, "de");
    const previous = process.env.VITE_API_URL;
    process.env.VITE_API_URL = env.server.base;
    t.after(() => {
      if (previous === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = previous;
    });
    const vite = await createServer({
      root: fileURLToPath(rootURL),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await germanContext(browser, {
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
    });
    const reviewerContext = await germanContext(browser, {
      viewport: { width: 1440, height: 1000 },
      reducedMotion: "reduce",
    });
    const playerContext = await germanContext(browser);
    const author = await context.newPage();
    const reviewer = await reviewerContext.newPage();
    const outsider = await playerContext.newPage();
    for (const page of [author, reviewer, outsider])
      page.setDefaultTimeout(12000);
    const screenshots = process.env.QUESTION_SCREENSHOT_DIR;
    async function capture(page, name) {
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " overflows",
      );
      if (screenshots) {
        await mkdir(screenshots, { recursive: true });
        await page.screenshot({
          path: join(screenshots, name + ".png"),
          fullPage: true,
        });
      }
    }
    const workspace = origin + "/admin/questions";
    async function signIn(page, user) {
      await page.goto(origin + "/login?weiter=%2Fadmin");
      await page
        .getByLabel("Benutzername oder E-Mail-Adresse")
        .fill(user.username);
      await page.getByLabel("Passwort", { exact: true }).fill(user.password);
      await page.getByRole("button", { name: "Anmelden", exact: true }).click();
      await page.waitForURL(origin + "/admin");
      if(user.recoveryCodes){await page.getByLabel("Authenticator- oder Wiederherstellungscode").fill(user.recoveryCodes[0]); await page.getByRole("button",{name:"Bestätigen",exact:true}).click(); await page.getByRole("navigation",{name:"Verwaltung"}).waitFor();}
    }
    await signIn(outsider, player);
    await outsider.goto(workspace + "/new");
    await outsider
      .getByRole("heading", { name: "Kein Administrationszugriff" })
      .waitFor();
    await signIn(author, editor);
    await signIn(reviewer, admin);
    await author.goto(workspace);
    await author
      .getByRole("heading", { name: "Question Management Center" })
      .waitFor();
    await capture(author, "01-uebersicht");
    await author.getByRole("link", { name: "Neue Frage", exact: true }).click();
    await author.getByRole("heading", { name: "Neue Frage" }).waitFor();
    await author.setViewportSize({ width: 320, height: 568 });
    const language = author.locator(".locale-select select:visible");
    await language.selectOption("it");
    await author.waitForFunction(() => document.documentElement.lang === "it");
    await author.locator(".question-form select").first().waitFor();
    await capture(author, "14-editor-italiano-320");
    await language.selectOption("de");
    await author.waitForFunction(() => document.documentElement.lang === "de");
    await author.setViewportSize({ width: 1440, height: 1000 });
    const questionType = author.getByLabel("Fragetyp");
    for (const [format, name] of [
      ["FREE_TEXT", "03-freitext"],
      ["NUMBER", "04-zahl"],
      ["ORDER", "05-sortierung"],
      ["MATCHING", "06-zuordnung"],
    ]) {
      await questionType.selectOption(format);
      await capture(author, name);
    }
    await questionType.selectOption("MULTIPLE_CHOICE");
    await author
      .getByLabel("Fragetext", { exact: true })
      .fill("Welche Redaktionsantwort ist richtig?");
    await author
      .getByLabel("Kategorie", { exact: false })
      .selectOption(category.id);
    await author.getByLabel("Schwierigkeit").selectOption("EASY");
    await author.getByLabel("Antworttext 1").fill("Erste isolierte Antwort");
    await author.getByLabel("Antworttext 2").fill("Zweite isolierte Antwort");
    await author
      .getByLabel("Erklärung", { exact: true })
      .fill(
        "Die erste Antwort wurde für die redaktionelle Abnahme als korrekt definiert.",
      );
    await author.getByRole("button", { name: "Quelle hinzufügen" }).click();
    await author.getByLabel("Quellentitel").fill("Isolierter Quellenbeleg");
    await author
      .getByLabel("Quellen-URL")
      .fill("https://example.org/editorial-fixture");
    await author.getByLabel("Quelle redaktionell geprüft").check();
    await author.getByRole("button", { name: "Qualität prüfen" }).click();
    await author
      .getByRole("status")
      .filter({ hasText: /Tags|Prüfungen bestanden/ })
      .waitFor();
    await capture(author, "02-editor-multiple-choice");
    const preview = author.getByRole("heading", {
      name: "Redaktionelle Vorschau",
    });
    await preview.waitFor();
    await author
      .getByRole("radio", { name: "Erste isolierte Antwort" })
      .check();
    await author.getByRole("button", { name: "Testantwort prüfen" }).click();
    await author.getByText("Strukturell richtige Antwort").waitFor();
    await capture(author, "07-vorschau-dna");
    await author.getByLabel("Änderungsgrund").fill(editorialReason);
    await author.getByRole("button", { name: "Entwurf speichern" }).click();
    await author
      .getByRole("heading", { name: "Redaktionelle Prüfung" })
      .waitFor();
    await author.waitForURL(/\/admin\/questions\/[0-9a-f-]{36}$/);
    const detail = author.url();
    async function act(page, title) {
      await page.getByRole("button", { name: title, exact: true }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel("Begründung").fill(editorialReason);
      await dialog.getByRole("button", { name: "Bestätigen" }).click();
      await dialog.waitFor({ state: "hidden" });
    }
    await act(author, "Zur Prüfung einreichen");
    await author.getByRole("link", { name: "Zur Review Queue" }).waitFor();
    await reviewer.goto(workspace + "/review");
    await reviewer
      .getByRole("link", { name: "Welche Redaktionsantwort ist richtig?" })
      .waitFor();
    await capture(reviewer, "08-review-queue");
    await reviewer
      .getByRole("link", { name: "Welche Redaktionsantwort ist richtig?" })
      .click();
    await act(reviewer, "Änderungen anfordern");
    await reviewer
      .getByText(/Änderungen angefordert/)
      .first()
      .waitFor();
    async function revise(text) {
      await author.goto(detail + "/edit");
      await author.getByRole("heading", { name: "Frage bearbeiten" }).waitFor();
      await author.getByLabel("Fragetext", { exact: true }).fill(text);
      await author.getByLabel("Änderungsgrund").fill(editorialReason);
      await author.getByRole("button", { name: "Entwurf speichern" }).click();
      await author
        .getByRole("heading", { name: "Redaktionelle Prüfung" })
        .waitFor();
    }
    await revise("Welche überarbeitete Redaktionsantwort ist richtig?");
    await author.getByText(/Version 2 von 2 · Entwurf/).waitFor();
    await act(author, "Zur Prüfung einreichen");
    await author.getByRole("link", { name: "Zur Review Queue" }).waitFor();
    await reviewer.goto(detail);
    await reviewer.getByRole("heading", { name: "Redaktionelle Prüfung" }).waitFor();
    await capture(reviewer, "09-redaktionelle-pruefung");
    await act(reviewer, "Frage freigeben");
    await act(reviewer, "Version veröffentlichen");
    await reviewer.getByText(/Veröffentlicht: 2/).waitFor();
    await revise("Welche neue Arbeitsfassung ist gespeichert?");
    await author.getByText(/Veröffentlicht: 2/).waitFor();
    await author.getByRole("link", { name: "Versionshistorie" }).click();
    await author.getByText("Version 2 und Version 3").waitFor();
    await capture(author, "10-versionsvergleich");
    await author.goto(workspace + "/import");
    const file = {
      schemaVersion: 1,
      questions: [draftFor(category.id, "Abnahmefrage aus Import")],
    };
    await author.getByLabel("Fragen-Datei", { exact: false }).setInputFiles({
      name: "isolierte-fragen.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(file)),
    });
    await author
      .getByRole("button", { name: "Importvorschau erstellen" })
      .click();
    await author.getByRole("heading", { name: "Importvorschau" }).waitFor();
    await capture(author, "11-importvorschau");
    await author
      .getByRole("button", { name: "Import bestätigen", exact: true })
      .click();
    const importDialog = author.getByRole("dialog");
    await importDialog.getByLabel("Importgrund").fill(editorialReason);
    await importDialog.getByRole("button", { name: "Bestätigen" }).click();
    await author.getByText("1 Entwurf gespeichert.").waitFor();
    await author.goto(workspace + "/coverage");
    await author.getByRole("table").waitFor();
    for (const name of [
      "Veröffentlicht",
      "Ohne geprüfte Quelle",
      "Wiedervorlage fällig",
    ])
      await author.getByRole("columnheader", { name, exact: true }).waitFor();
    await capture(author, "12-coverage-desktop");
    await author.setViewportSize({ width: 390, height: 844 });
    await capture(author, "13-coverage-mobil");
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page: author })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((i) => i.id),
        [],
      );
    }
    await reviewer.goto(detail);
    await act(reviewer, "Frage archivieren");
    await reviewer
      .getByRole("button", {
        name: "Als Entwurf wiederherstellen",
        exact: true,
      })
      .waitFor();
    const files = (
      await readdir(new URL("../apps/web/dist/assets/", import.meta.url))
    ).filter((name) => name.endsWith(".js"));
    for (const name of files) {
      const source = await readFile(
        new URL("../apps/web/dist/assets/" + name, import.meta.url),
        "utf8",
      );
      assert.doesNotMatch(
        source,
        /Erste isolierte Antwort|Isolierter Quellenbeleg/,
      );
    }
  },
);

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import {
  germanContext,
  germanPage,
  launchBrowser,
} from "./browser-fixture.mjs";
import { token } from "./factor-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test(
  "retired administration routes and account security on desktop and mobile",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const { server, database } = await authEnvironment(t, origin);
    const operator = credentials();
    await registerVerified(server, { ...operator, language: "de" }, origin);
    await database.db.user.update({
      where: { username: operator.username },
      data: { role: "ADMIN" },
    });
    const vite = await createServer({
      root: fileURLToPath(web),
      define: { "import.meta.env.VITE_API_URL": JSON.stringify(server.base) },
      server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const desktop = await germanPage(browser, {
      viewport: { width: 1440, height: 980 },
      reducedMotion: "reduce",
    });
    const mobileContext = await germanContext(browser, {
      viewport: { width: 390, height: 844 },
    });
    const mobile = await mobileContext.newPage();
    const accountPath = "/settings?bereich=Konto";

    async function verifyRetiredRoutes(page) {
      for (const path of ["/admin", "/admin/users", "/admin/questions/local"]) {
        await page.goto(origin + path);
        await page
          .getByRole("heading", { name: "Seite nicht gefunden", exact: true })
          .waitFor();
        assert.equal(new URL(page.url()).pathname, path);
      }
    }
    async function signIn(page) {
      await page.goto(
        origin + "/login?weiter=" + encodeURIComponent(accountPath),
      );
      await page
        .getByLabel("Benutzername oder E-Mail-Adresse")
        .fill(operator.username);
      await page
        .getByLabel("Passwort", { exact: true })
        .fill(operator.password);
      await page.getByRole("button", { name: "Anmelden", exact: true }).click();
      await page.waitForURL(origin + accountPath);
    }

    await verifyRetiredRoutes(mobile);
    await signIn(desktop);
    const manage = desktop.getByRole("button", {
      name: "Zwei-Faktor-Sicherheit verwalten",
    });
    await manage.click();
    const dialog = desktop.getByRole("dialog", {
      name: "Zwei-Faktor-Sicherheit",
    });
    await dialog.getByLabel("Aktuelles Passwort").fill(operator.password);
    await dialog.getByRole("button", { name: "Einrichtung starten" }).click();
    const secret = await dialog.locator("[data-factor-secret]").innerText();
    await dialog.getByLabel("Erster Authenticator-Code").fill(token(secret));
    await dialog
      .getByRole("button", { name: "Bestätigen", exact: true })
      .click();
    const code = dialog.locator(".factor-panel li code").first();
    const firstCode = await code.innerText();
    assert.equal(await dialog.locator(".factor-panel li code").count(), 10);
    await dialog.getByRole("button", { name: "Codes gesichert" }).click();
    await dialog
      .getByRole("button", { name: "Wiederherstellungscodes erneuern" })
      .click();
    await dialog.getByLabel("Aktuelles Passwort").fill(operator.password);
    await dialog
      .getByLabel("Authenticator- oder Wiederherstellungscode")
      .fill(firstCode);
    await dialog
      .getByRole("button", { name: "Bestätigen", exact: true })
      .click();
    const replacement = await code.innerText();
    assert.notEqual(replacement, firstCode);
    await dialog.getByRole("button", { name: "Codes gesichert" }).click();
    await desktop.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(
      await manage.evaluate((button) => document.activeElement === button),
    );

    await signIn(mobile);
    await mobile
      .getByRole("button", { name: "Zwei-Faktor-Sicherheit verwalten" })
      .click();
    const mobileDialog = mobile.getByRole("dialog", {
      name: "Zwei-Faktor-Sicherheit",
    });
    await mobileDialog
      .getByLabel("Authenticator- oder Wiederherstellungscode")
      .fill(replacement);
    await mobileDialog
      .getByRole("button", { name: "Bestätigen", exact: true })
      .click();
    await mobileDialog
      .getByRole("button", { name: "Wiederherstellungscodes erneuern" })
      .waitFor();
    assert.ok(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page: mobile })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => v.id),
        [],
      );
    }
    await verifyRetiredRoutes(mobile);
    await mobile.locator(".guest summary").click();
    assert.equal(
      await mobile.getByRole("link", { name: "Administration" }).count(),
      0,
    );
  },
);

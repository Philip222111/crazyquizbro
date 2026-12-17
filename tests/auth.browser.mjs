import { completeBrowser } from "./login-browser-fixture.mjs";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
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
  mailCode,
  registerVerified,
} from "./auth-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const loginButton = (page) =>
  page.getByRole("button", { name: "Anmelden", exact: true });

async function checkAccessibility(page) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    result.violations.map((violation) => violation.id),
    [],
  );
}

async function fillCredentials(page, user, password = user.password) {
  await page.getByLabel("Benutzername oder E-Mail-Adresse").fill(user.username);
  await page.getByLabel("Passwort", { exact: true }).fill(password);
}

async function screenshot(page, name) {
  const artifacts = process.env.AUTH_SCREENSHOT_DIR;
  if (!artifacts) return;
  await mkdir(artifacts, { recursive: true });
  await page.screenshot({ path: join(artifacts, name + ".png") });
}

test(
  "browser registration, local email, remembered cookie, account isolation and password recovery",
  { timeout: 100000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const { server } = await authEnvironment(t, origin);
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
    const a = await germanContext(browser, {
      viewport: { width: 390, height: 844 },
    });
    const b = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
    });
    const page = await a.newPage();
    const otherPage = await b.newPage();
    page.setDefaultTimeout(10000);
    otherPage.setDefaultTimeout(10000);
    const user = credentials();
    const other = credentials();
    const accountName = (view, who) =>
      view
        .locator("details.guest summary")
        .getByText(who.username, { exact: true });
    await page.goto(origin);
    await page
      .getByRole("heading", { name: "Bereit zum Abheben?", exact: true })
      .waitFor();
    // Test the disconnected state before continuing through real Mailpit.
    const statusRoute = "**/api/v1/auth/mail-status";
    await page.route(statusRoute, (route) =>
      route.fulfill({
        json: { success: true, data: { available: false } },
      }),
    );
    await page.goto(origin + "/register");
    await page.locator(".auth-mail-notice").waitFor();
    assert.equal(await page.locator("input[type=password]").count(), 0);
    assert.equal(await page.locator("input[type=email]").count(), 0);
    if (browser.browserType().name() === "chromium")
      await checkAccessibility(page);
    await page.unroute(statusRoute);
    await page.getByRole("button", { name: "Erneut prüfen" }).press("Enter");
    await page.locator("#registration-username").waitFor();
    await page
      .getByRole("heading", { name: "Registrieren", exact: true })
      .waitFor();
    if (browser.browserType().name() === "chromium")
      await checkAccessibility(page);
    assert.equal(
      await page.locator('input[type="password"][minlength="8"]').count(),
      2,
    );
    await screenshot(page, "registrierung-390x844");
    await page.getByLabel("Benutzername", { exact: true }).fill(user.username);
    await page.getByLabel("E-Mail-Adresse", { exact: true }).fill(user.email);
    await page.getByLabel("Neues Passwort", { exact: true }).fill("kurz");
    await page.getByText("Passwortstärke · zu kurz").waitFor();
    await page
      .getByLabel("Neues Passwort", { exact: true })
      .fill(user.password);
    await page.getByText("Passwortstärke · lange Passphrase").waitFor();
    await screenshot(page, "passwortstaerke-390x844");
    await page.getByLabel("Passwort bestätigen").fill(other.password);
    await page.getByRole("button", { name: "Konto erstellen" }).click();
    await page
      .getByRole("alert")
      .filter({ hasText: "stimmen nicht überein" })
      .waitFor();
    await screenshot(page, "formularfehler-390x844");
    await page.getByLabel("Passwort bestätigen").fill(user.password);
    await page.getByRole("button", { name: "Konto erstellen" }).click();
    await page.waitForURL("**/verify-email?bestaetigung=1");
    assert.equal(
      await page.locator('input[name="email"]').inputValue(),
      user.email,
    );
    await page.locator('input[name="code"]').fill(await mailCode(user.email));
    await page
      .getByRole("button", { name: "E-Mail-Adresse bestätigen", exact: true })
      .waitFor();
    await page.waitForFunction(() => location.hash === "");
    await screenshot(page, "verifizierung-390x844");
    await page
      .getByRole("button", { name: "E-Mail-Adresse bestätigen", exact: true })
      .click();
    await page.getByText("Deine E-Mail-Adresse wurde bestätigt.").waitFor();

    assert.equal(
      await page.locator('input[name="identity"]').inputValue(),
      user.email,
    );
    await page.goto(origin + "/login?weiter=https://other.test");
    await loginButton(page).waitFor();
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await screenshot(page, "anmeldung-" + width + "x" + height);
    }
    await fillCredentials(page, user, "Ein falsches Passwort");
    await loginButton(page).click();
    await page.getByRole("alert").filter({ hasText: "ungültig" }).waitFor();
    await fillCredentials(page, user);
    await page.getByRole("checkbox", { name: "Angemeldet bleiben" }).check();
    await loginButton(page).focus();
    await page.keyboard.press("Enter");
    await completeBrowser(page, user);
    await page.waitForURL(origin + "/");
    await accountName(page, user).waitFor();
    assert.equal(new URL(page.url()).pathname, "/");
    assert.ok(
      (await a.cookies()).some(
        (cookie) =>
          cookie.name === "mindclash_session" &&
          cookie.httpOnly &&
          cookie.expires > 0,
      ),
    );
    await screenshot(page, "dashboard-auth-1920x1080");
    await page.locator("details.guest > summary").click();
    await page
      .locator("details.guest")
      .getByRole("link", { name: "Kontoeinstellungen" })
      .waitFor();
    await screenshot(page, "profilmenue-1920x1080");
    await page.reload();
    await accountName(page, user).waitFor();
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await screenshot(page, "dashboard-auth-390x844");
    await page.setViewportSize({ width: 1920, height: 1080 });

    await registerVerified(server, { ...other, language: "de" }, origin);
    await otherPage.goto(origin + "/login");
    await fillCredentials(otherPage, other);
    await loginButton(otherPage).click();
    await completeBrowser(otherPage, other);
    await accountName(otherPage, other).waitFor();
    assert.equal(await accountName(otherPage, user).count(), 0);
    const accountRequests = [];
    page.on("request", (request) => {
      if (/\/auth\/(sessions|logout)$/.test(new URL(request.url()).pathname))
        accountRequests.push(request.headers()["x-mindclash-account"]);
    });
    await page.goto(origin + "/settings?bereich=Konto");
    await page.getByText("Diese Sitzung", { exact: true }).waitFor();
    await screenshot(page, "sitzungsuebersicht-1920x1080");
    await page.locator("details.guest > summary").click();
    await page
      .locator("details.guest")
      .getByRole("button", { name: "Abmelden" })
      .click();
    await page
      .getByText(
        "Für die Kontoeinstellungen ist eine gültige Anmeldung erforderlich.",
      )
      .waitFor();

    assert.ok(accountRequests.length >= 2);
    assert.ok(accountRequests[0]);
    assert.ok(accountRequests.every((id) => id === accountRequests[0]));
    await page.goto(origin + "/forgot-password");
    await page.getByRole("heading", { name: "Passwort vergessen" }).waitFor();
    await screenshot(page, "passwort-vergessen-1920x1080");
    await page.getByLabel("E-Mail-Adresse").fill(user.email);
    await page.getByRole("button", { name: "Link anfordern" }).click();
    await page
      .getByText("Falls für diese E-Mail-Adresse eine Anfrage möglich ist", {
        exact: false,
      })
      .waitFor();
    await page.goto(await mailLink(user.email, "/reset-password"));
    await page.getByRole("button", { name: "Passwort speichern" }).waitFor();
    await screenshot(page, "passwort-reset-1920x1080");
    const newer = credentials().password;
    await page.getByLabel("Neues Passwort", { exact: true }).fill(newer);
    await page.getByLabel("Passwort bestätigen").fill(newer);
    await page.getByRole("button", { name: "Passwort speichern" }).click();
    await page
      .getByText("Dein Passwort wurde geändert.", { exact: false })
      .waitFor();
    await page.goto(origin + "/login");
    await fillCredentials(page, user);
    await loginButton(page).click();
    await page.getByRole("alert").filter({ hasText: "ungültig" }).waitFor();
    await fillCredentials(page, user, newer);
    await loginButton(page).click();
    await completeBrowser(page, user);
    await accountName(page, user).waitFor();
    await otherPage.reload();
    await accountName(otherPage, other).waitFor();

    // A second tab changes the shared login while the first tab's menu is open.
    const openLogout = async (view) => {
      const menu = view.locator("details.guest");
      await menu.locator("summary").click();
      return menu.getByRole("button", { name: "Abmelden" });
    };
    const oldLogout = await openLogout(page);
    const secondTab = await a.newPage();
    secondTab.setDefaultTimeout(10000);
    await secondTab.goto(origin);
    await accountName(secondTab, user).waitFor();
    await (await openLogout(secondTab)).click();
    await accountName(secondTab, user).waitFor({ state: "detached" });
    await secondTab.goto(origin + "/login");
    await fillCredentials(secondTab, other);
    await loginButton(secondTab).click();
    await completeBrowser(secondTab, other);
    await accountName(secondTab, other).waitFor();
    await accountName(page, user).waitFor();
    const logoutResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith("/auth/logout") &&
        response.request().method() === "POST",
    );
    // Trigger the pending action before a window focus refresh can run.
    await oldLogout.evaluate((button) => button.click());
    assert.equal((await logoutResponse).status(), 409);
    await accountName(page, other).waitFor();
    await secondTab.reload();
    await accountName(secondTab, other).waitFor();
  },
);

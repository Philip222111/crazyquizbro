import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import {
  authEnvironment,
  credentials,
  mailCode,
  request,
} from "./auth-fixture.mjs";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { completeBrowser } from "./login-browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

async function environment(t) {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const {
    server,
    database: { db },
  } = await authEnvironment(t, origin);
  const web = new URL("../apps/web/", import.meta.url);
  const require = createRequire(new URL("package.json", web));
  const { createServer } = await import(
    pathToFileURL(require.resolve("vite")).href
  );
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": JSON.stringify(server.base) },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  return { origin, browser, server, db };
}
test(
  "mobile verification, correction, interrupted proof and restart on the sign-in page",
  { timeout: 100000 },
  async (t) => {
    const { origin, browser, server, db } = await environment(t);
    const context = await germanContext(browser, {
      baseURL: origin,
      viewport: { width: 320, height: 760 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.name));
    const player = credentials();
    const register = await request(server, "register", {
      body: player,
      origin,
    });
    assert.equal(register.status, 202);
    await page.goto("/");
    await page.locator(".flight-account a[href='/register']").waitFor();
    await page.locator(".flight-account a[href='/login']").click();
    await page.waitForURL("**/login");
    const continuation = "/play?modus=unranked&code=TEST42&format=2";
    const query = "?weiter=" + encodeURIComponent(continuation);
    await page.goto("/login" + query);
    const field = (name) => page.locator('main [name="' + name + '"]');
    const primary = page.locator(".auth-card form button.ds-button--primary");
    await field("identity").fill(player.email);
    await field("password").fill(player.password);
    await field("password").press("Enter");
    await page.waitForURL((url) => url.pathname === "/verify-email");
    assert.equal(new URL(page.url()).searchParams.get("weiter"), continuation);
    assert.equal(await field("email").inputValue(), player.email);
    await page.getByRole("button", { name: "E-Mail korrigieren" }).click();
    const email = credentials().email;
    await field("newEmail").fill(email);
    await field("password").fill(player.password);
    await primary.click();
    await field("code").waitFor();
    assert.ok(await page.locator("button[value=resend]").isDisabled());
    const code = await mailCode(email);
    await field("code").evaluate((el, value) => {
      const clipboardData = new DataTransfer();
      clipboardData.setData("text/plain", value);
      el.dispatchEvent(
        new ClipboardEvent("paste", {
          clipboardData,
          bubbles: true,
          cancelable: true,
        }),
      );
    }, code);
    assert.ok(await field("code").evaluate((el) => el.value.length === 6));
    await field("code").press("Enter");
    await page.waitForURL(origin + "/login" + query);
    assert.equal(await field("identity").inputValue(), email);
    await field("password").fill(player.password);
    await primary.click();
    await page.locator(".setup-key").waitFor();
    await page.getByRole("button", { name: "Zur Anmeldung" }).click();
    assert.equal(await db.secondFactor.count(), 0);
    await field("identity").fill(email);
    await field("password").fill(player.password);
    await primary.click();
    await page.locator(".setup-key").waitFor();
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => v.id),
        [],
      );
    }
    await page.route(
      "**/auth/login/complete",
      (route) => route.abort("internetdisconnected"),
      { times: 1 },
    );
    await field("code").fill("000000");
    await primary.click();
    await page.locator(".auth-card [role=alert]").waitFor();
    assert.equal(await db.authenticationSession.count(), 0);
    await completeBrowser(page, player);
    await page.waitForURL(origin + continuation);
    await page.goto("/login");
    await page.waitForURL(origin + "/");
    assert.equal(await page.locator(".auth-backups").count(), 0);
    assert.deepEqual(errors, []);
  },
);

test(
  "all six locales complete registration, verification and authenticator setup on mobile",
  { timeout: 120000 },
  async (t) => {
    const { browser, origin } = await environment(t);
    const titles = new Set();
    for (const language of ["en", "de", "fr", "it", "es", "pt"]) {
      const page = await browser.newPage({
        baseURL: origin,
        viewport: { width: 360, height: 800 },
      });
      page.setDefaultTimeout(12000);
      const player = credentials();
      await page.addInitScript(
        (lang) => localStorage.setItem("mindclash.locale", lang),
        language,
      );
      await page.goto("/register");
      await page.waitForFunction(
        (lang) => document.documentElement.lang === lang,
        language,
      );
      const field = (name) => page.locator('main [name="' + name + '"]');
      const noOverflow = async () =>
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          true,
          language,
        );
      await field("username").fill(player.username);
      await field("email").fill(player.email);
      await field("password").fill(player.password);
      await field("confirmPassword").fill(player.password);
      await field("confirmPassword").press("Enter");
      await field("code").waitFor();
      await noOverflow();
      await field("code").fill(await mailCode(player.email));
      await field("code").press("Enter");
      assert.equal(await field("identity").inputValue(), player.email);
      await field("password").fill(player.password);
      await field("password").press("Enter");
      await page.locator(".setup-key svg").waitFor();
      titles.add(await page.locator(".setup-key p").first().textContent());
      await completeBrowser(page, player);
      await page.waitForURL(origin + "/");
      await page.locator(".pilot-name").waitFor();
      await noOverflow();
      assert.equal(await page.locator("html").getAttribute("lang"), language);
      await page.close();
    }
    assert.equal(titles.size, 6);
  },
);

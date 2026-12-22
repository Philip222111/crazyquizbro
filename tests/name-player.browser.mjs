import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

// Synthetic sessions and HTTP responses exercise the real web routes. The
// corresponding server integration tests cover eligibility, claims and locks.
test(
  "player name moderation, reporting and reselection in all interface languages",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const vite = await createServer({
      define: { "import.meta.env.VITE_API_URL": JSON.stringify(origin) },
      root: fileURLToPath(web),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(10000);
    await page.addInitScript(() =>
      localStorage.setItem("mindclash.locale", "de"),
    );
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let user = {
      id: "fixture-account",
      role: "PLAYER",
      username: "spieler734",
      displayName: "Spieler734",
      nameChange: "BOTH",
    };
    const art = { avatar: "weltraum", banner: "weltraum", accent: "violett" };
    const peer = {
      id: "other",
      username: "other",
      displayName: "Moonbeam",
      ...art,
    };
    let language = "de",
      signedIn = true,
      version = 7,
      reported = false,
      stale = false;
    let report, registration;
    await page.route("**/api/**", (route) => {
      const req = route.request();
      const path = new URL(req.url()).pathname.split("/").at(-1);
      const ok = (data) => route.fulfill({ json: { success: true, data } });
      const fail = (status, code) =>
        route.fulfill({ status, json: { success: false, error: { code } } });
      if (path === "me" && !signedIn) return fail(401, "UNAUTHENTICATED");
      if (path === "reports") {
        report = req.postDataJSON();
        if (stale) {
          stale = false;
          version++;
          return fail(409, "CONFLICT");
        }
        reported = true;
        return ok({ received: true });
      }
      if (path === "register") {
        registration = req.postDataJSON();
        return fail(400, "NAME_FORBIDDEN");
      }
      if (path === "change-identity") {
        const { username } = req.postDataJSON();
        if (username !== "Novastar") return fail(400, "NAME_FORBIDDEN");
        user = {
          ...user,
          displayName: username,
          username: username.toLowerCase(),
          nameChange: undefined,
        };
        return ok({});
      }
      if (path === "me" && req.method() === "PATCH") {
        const { edit } = req.postDataJSON();
        if (edit.displayName !== "Blue Moon")
          return fail(400, "NAME_FORBIDDEN");
        version++;
        user = {
          ...user,
          displayName: edit.displayName,
          nameChange: undefined,
        };
      }
      const result = {
        features: { training: true, online: true },
        me: req.url().includes("/profiles/")
          ? {
              ...user,
              ...art,
              email: "test@example.invalid",
              emailVerified: true,
              interestTopics: [],               trainingPresets: [], visibilityChosen:true, updatedAt:"2026-01-01T00:00:00Z", complete:1,joinedAt:"2026-01-01T00:00:00Z",
              revision: version,
              privacy: {publicProfile:false,bio:false,signature:false,interests:false,joinedAt:false},
              edit: { ...art, displayName: user.displayName, bio: "" },
              knowledge: { favorites: [], loadout: [], interests: [] },
              settings: { language, showInterestsOnDashboard: true },
            }
          : user,
        "mail-status": { available: true },
        sessions: [],
        options: {
          available: true,
          pending: false,
          canAppeal: false,
          nameVersion: version,
          namePending: reported,
          displayName: peer.displayName,
          username: peer.username,
        },
        other: peer,
        friends: {
          friends: [peer],
          incoming: [],
          outgoing: [],
          invitations: [],
          blocked: [],
        },
        queue: { status: "idle" },
        "question-languages": { online: ["en", "de"] },
        players: [],
      }[path];
      return result ? ok(result) : fail(404, "RESOURCE_NOT_FOUND");
    });
    const form = page.locator("dialog[open] .profile-form");
    const notice = page.locator(".name-change-notice");
    for (language of ["en", "fr", "it", "es", "pt", "de"]) {
      reported = false;
      await page.setViewportSize({
        width: language === "en" ? 1280 : 320,
        height: 800,
      });
      await page.goto(origin + "/profile/other");
      await notice.waitFor();
      await page.waitForFunction(
        (l) => document.documentElement.lang === l,
        language,
      );
      const open = page.locator(".profile-hero + button");
      await open.click();
      const select = form.locator("select");
      await select.selectOption("NAME");
      assert.equal(await form.locator("textarea").count(), 0);
      await form.getByText(peer.displayName, { exact: true }).waitFor();
      assert.ok(
        await form.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        language,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        language,
      );
      if (language === "de") {
        stale = true;
        await form.locator("button[type=submit]").click();
        await page.getByText(/Der Name wurde geändert/).waitFor();
        await page.getByRole("button", { name: "Erneut laden" }).click();
        await form.getByText(peer.displayName, { exact: true }).waitFor();
      }
      const detail = await select.locator("option:checked").textContent();
      await form.locator("button[type=submit]").click();
      await form.waitFor({ state: "detached" });
      assert.deepEqual(report, {
        reason: "NAME",
        detail,
        nameVersion: version,
      });
      await open.click();
      await select.waitFor();
      assert.equal(await select.locator("option[value=NAME]").count(), 0);
      await page.keyboard.press("Escape");
    }
    const denied =
      "Dieser Name ist nicht erlaubt. Bitte wähle einen anderen Namen.";
    await notice
      .getByText(
        "Dein Spielername wurde automatisch geändert, da er gegen unsere Namensrichtlinien verstossen hat. Du kannst kostenlos einen neuen, zulässigen Namen auswählen.",
        { exact: true },
      )
      .waitFor();
    await notice.getByRole("link", { name: "Benutzername ändern" }).click();
    const identity = page.locator("dialog[open] form.auth-fields");
    await identity.locator("[name=value]").fill("Admin");
    await identity.locator("[name=password]").fill("test-password");
    await identity.locator("button[type=submit]").click();
    await identity.getByText(denied, { exact: true }).waitFor();
    await identity.locator("[name=value]").fill("Novastar");
    await identity.locator("button[type=submit]").click();
    await notice.waitFor({ state: "detached" });
    await page
      .locator(".account-name")
      .filter({ hasText: "Novastar" })
      .waitFor();
    reported = false;
    await page.goto(origin + "/friends");
    await page.locator(".friend-more").first().click();
    await page.getByRole("button", { name: "Spieler melden" }).click();
    await form.locator("select").selectOption("NAME");
    await form.locator("button[type=submit]").click();
    await form.waitFor({ state: "detached" });
    assert.deepEqual(report, {
      reason: "NAME",
      detail: "Unangemessener Spielername",
      nameVersion: version,
    });
    await page.keyboard.press("Escape");
    user = { ...user, displayName: "Spieler198", nameChange: "DISPLAY" };
    version++;
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await notice.getByRole("link", { name: "Anzeigename ändern" }).click();
    const edit = page.locator(".profile-editor .profile-form");
    const display = edit.locator("input").first();
    assert.equal(await display.inputValue(), "Spieler198");
    await display.fill("H1tler");
    await edit.locator("button[type=submit]").click();
    await edit.getByText(denied, { exact: true }).waitFor();
    await display.fill("Blue Moon");
    await edit.locator("button[type=submit]").click();
    await notice.waitFor({ state: "detached" });
    await page
      .locator(".account-name")
      .filter({ hasText: "Blue Moon" })
      .waitFor();
    signedIn = false;
    await page.goto(origin + "/register");
    await page.locator("#registration-username").fill("H!tl3r");
    await page.locator('input[type="email"]').fill("test@example.invalid");
    for (const field of await page.locator('input[type="password"]').all())
      await field.fill("Long enough fixture passphrase!");
    await page.getByRole("button", { name: "Konto erstellen" }).click();
    await page.getByText(denied, { exact: true }).waitFor();
    assert.equal(registration.username, "H!tl3r");
    assert.deepEqual(errors, []);
  },
);

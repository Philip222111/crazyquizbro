import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);
const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const languages = ["en", "de", "fr", "it", "es", "pt"];

test("six languages switch without navigation, persist for guests, and follow the account across browser contexts", async (t) => {
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const port = await freePort();
  const server = await preview({
    root,
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const origin = "http://127.0.0.1:" + port;
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const user = {
    id: "i18n-fixture",
    username: "test_locale",
    displayName: "Locale Test",
    role: "PLAYER",
  };
  const profile = {
    ...user,
    email: "locale@example.invalid",
    emailVerified: true,
    interestTopics: [],
    trainingPresets: [],
    visibilityChosen: true,
    updatedAt: "2026-01-01T00:00:00Z",
    complete: 1,
    joinedAt: "2026-01-01T00:00:00Z",
    avatar: "weltraum",
    banner: "weltraum",
    accent: "violett",
    revision: 1,
    privacy: {
      publicProfile: false,
      bio: false,
      signature: false,
      interests: false,
      joinedAt: false,
    },
    edit: {
      displayName: user.displayName,
      bio: "",
      avatar: null,
      banner: null,
      accent: "violett",
    },
    knowledge: { favorites: [], loadout: [], interests: [] },
    settings: { language: "fr", showInterestsOnDashboard: true },
  };
  let writes = 0;
  let rejectWrite = false;
  async function device(signedIn = false) {
    const context = await browser.newContext({
      locale: "de-CH",
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.route("**/api/**", async (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      const reply = (status, body) => route.fulfill({ status, json: body });
      if (path.endsWith("/play/features"))
        return reply(200, { data: { training: true, online: false } });
      if (path.endsWith("/auth/me"))
        return signedIn
          ? reply(200, { success: true, data: user })
          : reply(401, {});
      if (path.endsWith("/auth/login"))
        return reply(401, {
          success: false,
          error: { code: "INVALID_CREDENTIALS" },
        });
      if (signedIn && path.endsWith("/profiles/me")) {
        if (request.method() === "PATCH") {
          assert.equal(request.headers()["x-mindclash-account"], user.id);
          if (rejectWrite)
            return reply(409, {
              success: false,
              error: { code: "PROFILE_CHANGED" },
            });
          const payload = request.postDataJSON();
          assert.equal(payload.revision, profile.revision);
          assert.equal(payload.settings.showInterestsOnDashboard, true);
          assert(languages.includes(payload.settings.language));
          profile.settings = payload.settings;
          profile.revision++;
          writes++;
        }
        return reply(200, { success: true, data: profile });
      }
      return reply(404, {});
    });
    return page;
  }
  const guest = await device();
  await guest.goto(origin + "/login");
  const language = (page) => page.locator(".locale-select select");
  const header = guest.locator(".top-language select");
  await header.waitFor();
  assert.deepEqual(
    await header
      .locator("option")
      .evaluateAll((options) => options.map((o) => o.value)),
    languages,
  );
  assert.equal(await header.inputValue(), "en");
  assert.equal(await guest.locator(".auth-card select").count(), 0);
  if (await guest.evaluate(() => CSS.supports("appearance", "base-select"))) {
    await header.click();
    await header.locator("option").first().waitFor();
    const flags = await header
      .locator("option")
      .evaluateAll((options) =>
        options.map(
          (option) =>
            getComputedStyle(option, "::before").backgroundImage.includes(
              "/flags/" + option.value + ".svg",
            ) && option.getBoundingClientRect().height >= 44,
        ),
      );
    assert.deepEqual(
      flags,
      languages.map(() => true),
    );
    await guest.keyboard.press("Escape");
    assert.equal(
      await header.evaluate((select) => select.matches(":open")),
      false,
    );
  }
  await guest.evaluate(() => {
    window.localeTestDocument = true;
  });
  const headings = [
    "Sign in",
    "Anmelden",
    "Se connecter",
    "Accedi",
    "Iniciar sesión",
    "Iniciar sessão",
  ];
  for (const [i, locale] of languages.entries()) {
    await header.selectOption(locale);
    await guest.waitForFunction(
      (l) => document.documentElement.lang === l,
      locale,
    );
    assert.equal(await guest.locator("h1").textContent(), headings[i]);
    assert.equal(await header.inputValue(), locale);
    assert.equal(
      await guest
        .locator(".top-language .language-flag")
        .getAttribute("data-flag"),
      locale,
    );
    assert.equal(await guest.evaluate(() => window.localeTestDocument), true);
    assert.ok(
      await guest.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "mobile layout overflow: " + locale,
    );
  }
  await guest.locator('input[name="identity"]').fill("nonexistent_fixture");
  await guest
    .locator('input[name="password"]')
    .fill("invalid-fixture-passphrase");
  await guest.locator("form button.ds-button--primary").click();
  await guest
    .getByRole("alert")
    .filter({ hasText: "As credenciais são inválidas" })
    .waitFor();
  await header.selectOption("de");
  await guest
    .getByRole("alert")
    .filter({ hasText: "Die Zugangsdaten sind ungültig" })
    .waitFor();
  await header.selectOption("pt");
  await guest.reload();
  assert.equal(await header.inputValue(), "pt");
  await header.focus();
  await header.press("Home");
  await guest.waitForFunction(() => document.documentElement.lang === "en");
  await guest.goto(origin + "/settings?bereich=Allgemein");
  assert.equal(await language(guest).inputValue(), "en");
  await language(guest).selectOption("it");
  await guest.waitForFunction(() => document.documentElement.lang === "it");
  await guest.reload();
  assert.equal(await language(guest).inputValue(), "it");
  const first = await device(true);
  await first.goto(origin + "/settings?bereich=Allgemein");
  await first.waitForFunction(() => document.documentElement.lang === "fr");
  await language(first).selectOption("es");
  await first.waitForFunction(
    () =>
      !document.querySelector(".locale-select select")?.disabled &&
      document.documentElement.lang === "es",
  );
  assert.equal(writes, 1);
  assert.equal(
    await first.evaluate(() => localStorage.getItem("mindclash.locale")),
    null,
  );
  const second = await device(true);
  await second.goto(origin + "/settings?bereich=Allgemein");
  await second.waitForFunction(() => document.documentElement.lang === "es");
  assert.equal(await language(second).inputValue(), "es");
  rejectWrite = true;
  await language(second).selectOption("it");
  await second.locator("#page [role=alert]").waitFor();
  assert.equal(await language(second).inputValue(), "es");
  assert.equal(writes, 1);

  // Hold a real pending UI request across the persisted language change.
  rejectWrite = false;
  const retained = Promise.withResolvers();
  const requested = Promise.withResolvers();
  const requests = [];
  await second.route("**/training/availability", async (route) => {
    const locale = route.request().postDataJSON().language;
    if (locale === "en") return route.abort();
    requests.push(locale);
    requested.resolve();
    if (requests.length === 1) await retained.promise;
    try {
      await route.fulfill({
        json: {
          success: true,
          data: { canStart: false, available: 0, maximum: 0 },
        },
      });
    } catch (error) {
      if (locale !== "es") throw error;
    }
  });
  await second.goto(origin + "/play?modus=training");
  await requested.promise;
  try {
    await language(first).selectOption("fr");
    await first.waitForFunction(
      () =>
        document.documentElement.lang === "fr" &&
        !document.querySelector(".locale-select select")?.disabled,
    );
    await second.evaluate(() => window.dispatchEvent(new Event("focus")));
    await second.waitForFunction(() => document.documentElement.lang === "fr");
  } finally {
    retained.resolve();
  }
  await second
    .getByText("Questions disponibles pour cette sélection : 0.")
    .waitFor();
  assert.deepEqual(requests, ["es", "fr"]);
});

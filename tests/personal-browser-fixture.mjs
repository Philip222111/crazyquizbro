import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
export async function fixture(t, { timezoneId } = {}) {
  const port = await freePort();
  const server = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await server.listen();
  t.after(() => server.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const context = await browser.newContext({
    timezoneId,
    screen: { width: 1366, height: 850 },
    viewport: { width: 1366, height: 850 },
    baseURL: "http://127.0.0.1:" + port,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  const user = {
    id: "00000000-0000-4000-8000-000000000001",
    username: "test",
    displayName: "Testpilot",
    role: "PLAYER",
  };
  const stats = { matches: 10, wins: 7, losses: 3, accuracy: 70 };
  const rank = { position: 1, value: 1240, matches: 10 };
  let loggedIn = false,
    language = "de";
  await page.addInitScript(() => {
    if (!localStorage.getItem("mindclash.locale"))
      localStorage.setItem("mindclash.locale", "de");
  });
  const serve = (route) => {
    const path = new URL(route.request().url()).pathname;
    const ok = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/auth/me") && loggedIn) return ok(user);
    if (path.endsWith("/profiles/me") && loggedIn) {
      if (route.request().method() === "PATCH") {
        assert.equal(
          route.request().postDataJSON().privacy.publicProfile,
          true,
        );
        loggedIn = true;
      }
      return ok({
        ...user,
        avatar: "weltraum",
        banner: "weltraum",
        accent: "violett",
        knowledge: { interests: [], favorites: [], loadout: [] },
        privacy: {
          publicProfile: loggedIn !== "private",
          bio: false,
          signature: false,
          interests: false,
          joinedAt: false,
        },
        settings: { language, showInterestsOnDashboard: true },
        edit: {
          bio: "",
          avatar: null,
          banner: null,
          displayName: user.displayName,
          accent: "violett",
        },
        complete: 4,
        joinedAt: "2026-01-01T00:00:00.000Z",
        revision: 1,
        email: "test@example.test",
        emailVerified: true,
        interestTopics: [],
        trainingPresets: [],
        visibilityChosen: true,
        updatedAt: "2026-01-01T00:00:00Z",
      });
    }
    if (path.endsWith("/categories/tree")) return ok([]);
    if (path.endsWith("/training/availability")) return ok({ available: 20 });
    if (path.endsWith("/play/features"))
      return ok({ training: true, online: true });
    if (path.endsWith("/play/queue")) return ok({ status: "idle" });
    if (path.endsWith("/play/daily"))
      return ok({ day: 1, kind: "share", a: 24, b: 6, options: [3, 4, 5, 6] });
    if (path.endsWith("/play/shop"))
      return ok({ balance: 105, owned: [], outfit: {} });
    if (path.endsWith("/play/progress/summary"))
      return ok({
        ...stats,
        rank,
        savedRating: 1240,
        byMode: { ranked: stats, unranked: stats },
      });
    if (path.endsWith("/play/leaderboard"))
      return ok([
        {
          ...rank,
          ...user,
          winRate: 0.7,
          outcomes: { wins: 7, losses: 3, draws: 0 },
        },
      ]);
    return route.fulfill({ status: 401, json: {} });
  };
  await page.route("**/api/**", serve);
  async function visit(path, ready, account = false, code = "de") {
    loggedIn = account;
    language = code;
    await page.goto(path);
    await page.locator(ready).first().waitFor();
    await page.waitForFunction(
      (lang) => document.documentElement.lang === lang,
      language,
    );
    await page.evaluate(() => document.fonts.ready);
  }
  return { page, visit, serve };
}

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

test("Search recovers from polling faults, expires without requeue, honors a match during cancellation", async (t) => {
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
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 320, height: 660 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(10000);
  const language = "en";
  let unavailable = true;
  let queue = {
    status: "waiting",
    language: "en",
    mode: "UNRANKED",
    capacity: 2,
    expiresAt: new Date(Date.now() + 90000).toISOString(),
  };
  let requests = 0;
  let count = 1;
  const id = "12345678-1234-4000-8000-123456789000";
  let cancel = { status: "idle" };
  let cancellations = 0;
  let trainingStarts = 0;
  const user = {
    id: "fixture-account",
    username: "fixture",
    displayName: "Alex",
    role: "PLAYER",
  };
  const contacts = Promise.withResolvers();
  await page.route("**/api/**", async (route) => {
    const req = route.request();
    const path = new URL(req.url()).pathname.split("/").at(-1);
    if (path === "cancel" && req.method() === "POST") {
      queue = cancel;
      cancellations++;
    }
    if (path === "matches" && req.method() === "POST") trainingStarts++;
    if (path === "queue" && req.method() === "POST") {
      requests++;
      return route.fulfill({
        status: 409,
        json: { error: { code: "STATE_CONFLICT" } },
      });
    }
    if (path === "queue" && unavailable)
      return route.fulfill({ status: 503, json: {} });
    if (path === "friends") await contacts.promise;
    const data = {
      features: { training: true, online: true },
      me: req.url().includes("/profiles/")
        ? {
            ...user,
            email: "test@example.invalid",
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
            settings: { language, showInterestsOnDashboard: true },
          }
        : user,
      friends: {
        friends: [],
        incoming: [],
        outgoing: [],
        blocked: [],
        invitations: [{ matchId: id, host: "Luna" }],
      },
      "invitation-count": { count },
      cancel,
      tree: [
        {
          id,
          slug: "fixture",
          name: "Fixture",
          parentId: null,
          description: "",
          iconRef: "",
          themeColor: "",
          sortOrder: 0,
          children: [],
        },
      ],
      availability: { available: 20 },
      queue,
      "question-languages": { online: ["en", "de"] },
      players: [],
    }[path];

    return route.fulfill({
      status: data ? 200 : 404,
      headers: { "Access-Control-Allow-Origin": "*" },
      json: data
        ? { success: true, data }
        : { success: false, error: { code: "GAME_NOT_FOUND" } },
    });
  });
  const wake = async () =>
    page.evaluate(() => window.dispatchEvent(new Event("online")));
  await page.goto(origin + "/friends");
  const field = page.getByRole("searchbox");
  await field.fill("@Luna");
  const submitted = page.waitForRequest((r) => r.url().includes("/players?"));
  await field.press("Enter");
  contacts.resolve();
  assert.equal(new URL((await submitted).url()).searchParams.get("q"), "@Luna");
  await page.getByRole("dialog").getByText(/@Name/).waitFor();
  await page.goto(origin + "/play?modus=unranked");
  await page.locator("[data-queue-error]").waitFor();
  unavailable = false;
  await wake();
  await page.getByRole("timer").waitFor();
  assert.equal(await page.locator("[data-queue-error]").count(), 0);
  const waiting = queue;
  queue = { status: "idle" };
  await wake();
  await page.getByText("Search ended.", { exact: false }).waitFor();
  const botsLink = page.locator(
    '.lobby-entry [role="status"] a[href*="training"]',
  );
  assert.ok((await botsLink.getAttribute("href")).includes("goal=bots"));
  assert.equal(requests, 0);
  await page.locator(".entry-buttons button").first().click();
  await page.locator(".lobby-entry > p[role=alert]").waitFor();
  const next = page.waitForResponse(
    (r) => r.url().endsWith("/queue") && r.ok(),
  );
  await wake();
  await next;
  assert.equal(await page.locator(".lobby-entry > p[role=alert]").count(), 1);
  assert.equal(requests, 1);
  await page.evaluate((id) => {
    localStorage.setItem(
      "mindclash.core." + id + ".training",
      JSON.stringify({
        format: "relaxed",
        count: 20,
        bots: 3,
        opponent: "EXPERT",
        level: "hard",
      }),
    );
  }, user.id);
  queue = waiting;
  await wake();
  await page.locator(".queue-search button").last().click();
  await page.waitForURL("**/play?modus=training&goal=bots");
  const controls = page.locator('.core-form:has(option[value="bots"]) select');
  assert.equal(await controls.first().inputValue(), "bots");
  assert.equal(await controls.nth(1).inputValue(), "20");
  assert.equal(await controls.nth(-2).inputValue(), "3");
  assert.equal(await controls.last().inputValue(), "EXPERT");
  assert.equal(cancellations, 1);
  assert.equal(trainingStarts, 0);
  await page.goto(origin + "/play?modus=training&welt=" + id + "&fragen=5");
  assert.equal(await controls.nth(1).inputValue(), "5");
  assert.equal(await controls.nth(-2).inputValue(), "3");
  assert.equal(await controls.last().inputValue(), "EXPERT");
  cancel = { status: "matched", matchId: id };
  queue = waiting;
  await page.goto(origin + "/settings");
  await page.locator(".play-status time").waitFor();
  await page.getByRole("link", { name: "Invitations · 1" }).click();
  await page
    .getByRole("tab", { selected: true, name: /Invitations/ })
    .waitFor();
  await page.getByText(/Luna/).waitFor();
  count = 0;
  await page.locator(".play-status a").click();
  await page.getByRole("button", { name: /stop searching/i }).click();
  await page.waitForURL("**/match/" + id);
  assert.equal(cancellations, 2);
  assert.equal(trainingStarts, 0);
  assert.deepEqual(errors, []);
});

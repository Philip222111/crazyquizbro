import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

// Read-only, synthetic admin data for reproducible visual comparison of two builds.
// Server authorization and mutations are exercised by the admin and editorial integration suites.
const root =
  process.env.ADMIN_VISUAL_WEB_ROOT ??
  fileURLToPath(new URL("../apps/web/", import.meta.url));
const require = createRequire(resolve(root, "package.json"));
const operator = {
  id: "design-fixture",
  username: "test_editor",
  displayName: "Design test fixture",
  role: "ADMIN",
};
const languages = ["en", "de", "fr", "it", "es", "pt"];
const date = "2026-12-10T08:00:00.000Z";
const category = {
  id: "fixture-science",
  name: "Science fixture",
  slug: "science",
  parentId: null,
  active: true,
};
const question = {
  id: "fixture-question",
  text: "Test question · Which instrument measures distance?",
  category,
  type: "MULTIPLE_CHOICE",
  difficulty: "EASY",
  status: "DRAFT",
  version: 1,
  language: "en",
  createdAt: date,
  updatedAt: date,
};
const fixture = {
  "auth/me": operator,
  "auth/factor": { enrolled: true, verified: true },
  "profiles/me": {
    ...operator,
    revision: 1,
    interestTopics: [],
    knowledge: { favorites: [], loadout: [], interests: [] },
    settings: { language: "en" },
    privacy: {},
    edit: {},
  },
  "admin/dashboard": {
    accounts: [{ status: "ACTIVE", emailVerified: true, _count: { _all: 3 } }],
    categories: [{ active: true, _count: { _all: 1 } }],
    questions: [{ status: "DRAFT", _count: { _all: 1 } }],
    openReports: 0,
    roots: 1,
    emptyPublishedCategories: 1,
    publishedQuestions: 0,
    audit: 0,
    security: [],
    control: { maintenance: false, registrations: true, publicProfiles: true },
    recent: [{ day: "2026-12-10", registrations: 3 }],
  },
  "admin/users": {
    items: [
      {
        ...operator,
        status: "ACTIVE",
        emailVerified: true,
        createdAt: date,
        updatedAt: date,
      },
    ],
    hasNext: false,
  },
  "admin/questions": { items: [question], hasNext: false },
  "admin/categories": { items: [category] },
  "admin/categories/fixture-science": {
    ...category,
    _count: { children: 0, questions: 1, rounds: 0, playerPreferences: 0 },
  },
  "admin/moderation/reports/demo": {
    id: "demo",
    status: "OPEN",
    target: "Test profile",
    reason: "BIO",
    detail: "Design fixture",
    priority: 0,
    createdAt: date,
    history: [],
  },
  "admin/questions/statistics": {
    published: 0,
    withoutSources: 1,
    duplicates: 0,
    due: 0,
    mix: [{ ...question, _count: { _all: 1 } }],
  },
  "admin/content-health": {
    categories: [
      { ...category, children: 0, questions: 1, approved: 0, published: 0 },
    ],
    playableQuestions: 0,
    playableByLanguage: languages.map((language) => ({ language, count: 0 })),
    statuses: [{ status: "DRAFT", _count: { _all: 1 } }],
  },
  "admin/local-editorial": {
    enabled: true,
    pin: "design-fixture",
    commit: "fixture-local",
    base: [],
    revisions: [],
    rows: [
      {
        key: "fixture",
        id: question.id,
        version: 1,
        revision: 1,
        text: question.text,
        reason: "Test fixture",
        action: "approve",
        proof: "Isolated test revision",
        sources: [],
        options: [],
      },
    ],
  },
};

test(
  "admin work surfaces fit mobile and desktop with isolated design fixtures",
  { timeout: 120000 },
  async (t) => {
    const { createServer } = await import(
      pathToFileURL(require.resolve("vite")).href
    );
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const server = await createServer({
      root,
      server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
    });
    await server.listen();
    t.after(() => server.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    let enrolled = false;
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/api/**", async (route) => {
      const key = new URL(route.request().url()).pathname.replace(
        /^\/api\/v1\//,
        "",
      );
      const data =
        key === "auth/factor" && !enrolled
          ? { enrolled: false, verified: false }
          : fixture[key];
      return route.fulfill({
        status: data && route.request().method() === "GET" ? 200 : 404,
        json: { success: Boolean(data), data },
      });
    });
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto(origin + "/admin");
    await page.locator(".factor-panel input[type=password]").waitFor();
    if (process.env.ADMIN_VISUAL_DIR) {
      await mkdir(process.env.ADMIN_VISUAL_DIR, { recursive: true });
      await page.screenshot({
        path: join(process.env.ADMIN_VISUAL_DIR, "admin-factor-setup-1440.png"),
      });
    }
    enrolled = true;
    for (const [width, height] of [
      [1440, 960],
      [390, 844],
      [320, 640],
    ]) {
      await page.setViewportSize({ width, height });
      for (const [path, name, ready] of [
        ["", "overview", ".admin-chart meter"],
        ["/users", "users", ".admin-table tbody tr"],
        ["/questions", "questions", ".admin-table tbody tr"],
        ["/questions/new", "editor", ".question-form textarea"],
        ["/questions/local", "solo", ".local-review-list li"],
        ["/content-health", "health", ".admin-table tbody tr"],
      ]) {
        await page.goto(origin + "/admin" + path);
        await page
          .locator(ready)
          .first()
          .waitFor({ state: "attached", timeout: 12000 });
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path + " overflows at " + width,
        );
        if (
          process.env.ADMIN_VISUAL_DIR &&
          (width === 1440 || (width === 390 && name === "questions"))
        ) {
          await mkdir(process.env.ADMIN_VISUAL_DIR, { recursive: true });
          await page.screenshot({
            path: join(
              process.env.ADMIN_VISUAL_DIR,
              "admin-" + name + "-" + width + ".png",
            ),
          });
        }
      }
    }
    const menu = page.getByRole("button", {
      name: "Administration",
      exact: true,
    });
    await menu.focus();
    await menu.press("Enter");
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    await page
      .getByRole("navigation", { name: "Administration", exact: true })
      .getByRole("link", { name: "Questions", exact: true })
      .click();
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    const more = page.getByText("More filters", { exact: true });
    await more.focus();
    await more.press("Space");
    await page.locator('input[name="tag"]').fill("design");
    await page.getByRole("button", { name: "Filter", exact: true }).click();
    await page.waitForURL((url) => url.searchParams.get("tag") === "design");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const [path, ready] of [
      ["/roles", ".admin-table td"],
      ["/categories/fixture-science", ".admin-fields dd"],
      ["/moderation/demo", ".admin-fields dd"],
      ["/questions/archive", ".admin-table td"],
      ["/questions/quality", ".admin-stats strong"],
      ["/questions/export", ".admin-panel button"],
      ["/questions", ".admin-table td"],
    ]) {
      await page.goto(origin + "/admin" + path);
      try {
        await page
          .locator(ready)
          .first()
          .waitFor({ state: "attached", timeout: 12000 });
      } catch (error) {
        throw new Error(
          path +
            " " +
            (await page.locator("body").innerText()).slice(0, 700) +
            " " +
            errors.join(", "),
          { cause: error },
        );
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflows in dark mode",
      );
    }
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => ({
          id: v.id,
          elements: v.nodes.map((n) => n.target),
        })),
        [],
      );
      if (process.env.ADMIN_VISUAL_DIR)
        await page.screenshot({
          path: join(
            process.env.ADMIN_VISUAL_DIR,
            "admin-questions-dark-1280.png",
          ),
        });
    }
    assert.deepEqual(errors, []);
  },
);

import {completeBrowser} from "./login-browser-fixture.mjs";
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
  registerVerified,
} from "./auth-fixture.mjs";
import { seedProfileTopics } from "./profile-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

async function shot(page, name) {
  const folder = process.env.PROFILE_SCREENSHOT_DIR;
  const { width, height } = page.viewportSize();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " overflows",
  );
  if (!folder) return;
  await mkdir(folder, { recursive: true });
  await page.screenshot({
    path: join(folder, name + "-" + width + "x" + height + ".png"),
  });
}

test(
  "The personal showcase uses saved progress, remembers customization and protects the private view",
  { timeout: 90000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const { server, database } = await authEnvironment(t, origin, {
      TRAINING_ENABLED: "true",
      CORE_MULTIPLAYER_ENABLED: "true",
    });
    const { roots } = await seedProfileTopics(database);
    const user = credentials();
    await registerVerified(server, { ...user, language: "de" }, origin);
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
    const first = await germanContext(browser, {
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const second = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await first.newPage();
    const secondPage = await second.newPage();
    page.setDefaultTimeout(12000);
    secondPage.setDefaultTimeout(12000);

    await page.goto(origin + "/login?weiter=%2Fprofile");
    await page.locator('input[name="identity"]').fill(user.username);
    await page.locator('input[name="password"]').fill(user.password);
    await page.locator("form button.ds-button--primary").click();
    await completeBrowser(page,user);
    await page.locator(".showcase .empty-worlds").waitFor();
    assert.equal(await page.locator(".gem").count(), 5);
    assert.equal(await page.locator("[data-earned=true]").count(), 0);
    await shot(page, "empty");
    // UI fixture for populated results. The integration suite verifies the aggregation separately.
    const game = { id: crypto.randomUUID() };
    await page.route("**/play/progress", async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      Object.assign(body.data, {
        rank: { value: 1735, position: 1, matches: 4 },
        matches: 4,
        accuracy: 80,
        wins: 3,
        history: [
          {
            matchId: game.id,
            mode: "RANKED",
            endedAt: new Date().toISOString(),
            outcome: "WON",
            total: 840,
            ratingDelta: 16,
          },
        ],
        categories: roots
          .slice(0, 3)
          .map(({ id, slug, name }, i) => ({
            id,
            slug,
            name,
            total: 10,
            correct: 9 - i,
          })),
        milestones: {
          level: 2,
          xp: 330,
          nextLevel: 500,
          correct: 33,
          bestCombo: 6,
          pyramid: 7,
          worlds: 3,
        },
      });
      await route.fulfill({ response, json: body });
    });
    await page.reload();
    await page.locator(".showcase .ds-emblem").waitFor();
    assert.equal(await page.locator(".showcase [data-earned=true]").count(), 3);
    assert.match(await page.locator(".xp-wrap").textContent(), /330 \/ 500 XP/);
    assert.equal(await page.locator(".record-line dd").nth(2).innerText(), "6");
    await page.locator(".showcase-label button").click();
    await page.locator(".showcase-awards small").first().waitFor();
    await page.locator(".showcase-label button").click();
    await page.locator(".showcase-buttons button").last().press("Enter");
    await page.locator(".more-stats").waitFor();
    await page.locator(".showcase-buttons button").first().click();
    await page.locator('.showcase a[href="/match/' + game.id + '"]').waitFor();
    await page.locator(".showcase-buttons button").first().click();
    await page.evaluate(() => window.scrollTo(0, 0));
    for (const [width, height] of [
      [320, 740],
      [390, 844],
      [768, 1024],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await shot(page, "showcase");
      if (width === 1440) {
        const issues = (
          await new AxeBuilder({ page })
            .include(".showcase")
            .withTags(["wcag2a", "wcag2aa"])
            .analyze()
        ).violations;
        assert.deepEqual(
          issues.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page
      .getByRole("button", { name: "Profil bearbeiten", exact: true })
      .click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page
      .locator(".profile-editor .profile-order")
      .waitFor({ state: "attached" });
    await page
      .getByLabel("Kategorie auswählen")
      .locator("option")
      .nth(1)
      .waitFor({ state: "attached" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    for (const target of [
      page.locator(".profile-editor-preview"),
      page.getByLabel("Anzeigename", { exact: true }),
      page.getByLabel("Kurzbeschreibung"),
      page.locator(".cosmetic-grid"),
      page.getByRole("button", { name: "Profil speichern" }),
    ]) {
      const box = await target.boundingBox();
      assert.ok(
        box &&
          box.y >= 0 &&
          box.y + box.height <= 900 &&
          box.x >= 0 &&
          box.x + box.width <= 1440,
        "Editor control outside 1440 × 900 viewport: " +
          target.toString() +
          JSON.stringify(box),
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page
      .getByLabel("Anzeigename", { exact: true })
      .fill("Helvetia Testspiel");
    await page
      .getByLabel("Kurzbeschreibung")
      .fill("Sucht Verbindungen zwischen Sternen und Geschichten.");
    await page.getByRole("link", { name: "Datenschutz", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Ungespeicherte Profiländerungen" })
      .waitFor();
    await page.getByRole("button", { name: "Weiter bearbeiten" }).click();
    await page.getByRole("button", { name: "Geometerin", exact: true }).click();
    await shot(page, "avatar-editor");
    await page.getByRole("button", { name: "Banner", exact: true }).click();
    await page
      .getByRole("button", { name: "Frequenzfeld", exact: true })
      .click();
    await shot(page, "banner-editor");
    await page.getByLabel("Profil-Akzentfarbe").selectOption("tuerkis");
    await page.getByLabel("Kategorie auswählen").selectOption(roots[0].id);
    await page.getByRole("button", { name: "Hinzufügen", exact: true }).click();
    await page.getByLabel("Kategorie auswählen").selectOption(roots[1].id);
    await page.getByRole("button", { name: "Hinzufügen", exact: true }).click();
    await page.getByRole("button", { name: "Geschichte nach oben" }).click();
    await page.getByRole("button", { name: "Profil speichern" }).click();
    await page.getByText("Dein Profil wurde gespeichert.").waitFor();

    await page.getByRole("button", { name: "Bearbeitung schliessen" }).click();
    await page.getByRole("heading", { name: "Wissenspass" }).waitFor();
    assert.equal(
      await page
        .getByRole("progressbar", { name: "Profil-Vollständigkeit" })
        .getAttribute("value"),
      "6",
    );
    await page.getByRole("button", { name: "Öffentliche Vorschau" }).click();
    await page.getByText("Dein Profil ist privat.", { exact: false }).waitFor();
    await secondPage.goto(origin + "/profile/" + user.username);
    await secondPage
      .getByText("Dieses Spielerprofil ist öffentlich nicht verfügbar.")
      .waitFor();
    assert.equal(await secondPage.locator(".showcase").count(), 0);
  },
);

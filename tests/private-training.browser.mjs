import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { testCatalogDirectory } from "./test-catalog-directory.mjs";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { bootstrapFirstAdmin } from "../scripts/first-admin.mjs";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import { launchBrowser, germanPage } from "./browser-fixture.mjs";
import { enroll } from "./factor-fixture.mjs";
import { loginCookie } from "./profile-fixture.mjs";
import { editorialRequest } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { playTraining } from "./private-training-match.mjs";

const root = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const report = (data) => console.log(JSON.stringify(data));
async function web(port, api) {
  const vite = await createServer({
    root: fileURLToPath(root),
    define: { "import.meta.env.VITE_API_URL": JSON.stringify(api) },
    server: { host: "127.0.0.1", port, strictPort: true, hmr:false },
  });
  await vite.listen();
  return vite;
}

async function publish(t, env, browser, port) {
  const db = env.database.db;
  await seedDevelopmentData(db);
  const admin = credentials();
  await registerVerified(env.server, { ...admin, language: "de" }, env.origin);
  const { id } = await db.user.findUniqueOrThrow({
    where: { username: admin.username },
    select: { id: true },
  });
  await bootstrapFirstAdmin(
    db,
    admin.username,
    id,
    "Autorisierte isolierte technische Spielabnahme",
  );
  const cookie = await loginCookie(env.server, admin, env.origin);
  const verified = await enroll(env.server, admin, cookie, env.origin);
  const dir = await testCatalogDirectory(t);
  const { stdout } = await promisify(execFile)(process.execPath, [
    "scripts/prepare-solo-editorial.mjs",
    process.env.CONTENT_TEST_ROOT,
    env.server.base,
  ], { env: { ...process.env, MINDCLASH_PRIVATE_CATALOG_DIR: dir } });
  const { digest, questions, candidates } = JSON.parse(stdout);
  assert.deepEqual([questions, candidates], [352, 105]);
  assert.notEqual(digest, process.env.LOCAL_SOLO_CATALOG);

  const api = await env.node({
    NODE_ENV: "development",
    MINDCLASH_PRIVATE_CATALOG_DIR: dir,
    LOCAL_SOLO_EDITORIAL: "true",
    LOCAL_SOLO_CATALOG: digest,
    TRAINING_ENABLED: "false",
  });
  const vite = await web(port, api.base);
  const page = await germanPage(browser);
  page.on("response", async (response) => {
    const path = new URL(response.url()).pathname;
    if (path !== "/api/v1/admin/local-editorial/decision") return;
    const envelope = await response.json().catch(() => ({}));
    const items = envelope.data?.results ?? [];
    report({
      soloDecisionStatus: response.status(),
      processed: items.length,
      excluded: items.filter((item) => item.status === "excluded").length,
    });
  });
  try {
    const [name, value] = verified.cookie.split("=");
    await page
      .context()
      .addCookies([{ name, value, url: api.base, httpOnly: true }]);
    await page.goto(env.origin + "/admin/questions/local");
    await page.getByRole("button", { name: "Importvorschau öffnen" }).click();
    await page
      .getByRole("button", { name: "Basis und Folgerevisionen importieren" })
      .click();
    await page
      .getByText(/Beide Wiederholungen ohne weitere Schreibvorgänge/)
      .waitFor({ timeout: 120000 });
    for (const action of ["approve", "publish"]) {
      await page
        .getByRole("button", {
          name: "Alle 105 geeigneten Revisionen auswählen",
        })
        .click();
      await page
        .getByLabel("Begründung", { exact: true })
        .fill(
          "Simulierte Entscheidung für die isolierte technische Spielabnahme",
        );
      await page
        .getByLabel(
          action === "approve"
            ? /Ich habe die angegebenen/
            : /Ich bestätige die lokale Veröffentlichung/,
        )
        .check();
      await page
        .getByRole("button", {
          name:
            action === "approve"
              ? "Ausgewählte Revisionen lokal freigeben"
              : "Ausgewählte Revisionen veröffentlichen",
        })
        .click();
      await page
        .getByText(
          action === "approve"
            ? /105 zur Veröffentlichung/
            : /105 lokal veröffentlicht/,
        )
        .first()
        .waitFor({ timeout: 90000 });
      assert.equal(
        await db.adminAuditEvent.count({
          where: { actorId: id, action: "local-solo-" + action },
        }),
        105,
      );
    }
    assert.equal(
      await db.question.count({ where: { contentKey: { not: null } } }),
      352,
    );
    assert.equal(
      await db.question.count({
        where: { contentKey: { not: null }, status: "PUBLISHED" },
      }),
      105,
    );
    assert.equal(
      await db.question.count({
        where: { developmentKey: { not: null }, status: "DRAFT" },
      }),
      120,
    );
    report({
      isolated: true,
      imported: 352,
      published: 105,
      technicalDrafts: 120,
    });
  } finally {
    await page.close();
    await vite.close();
  }
}

test(
  "original private releases complete all training modes through the player UI",
  {
    skip: !process.env.CONTENT_TEST_ROOT,
    timeout: 1500000,
  },
  async (t) => {
    const port = await freePort(),
      origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const browser = await launchBrowser();
    t.after(() => browser.close());
    await publish(t, env, browser, port);
    const server = await env.node({ TRAINING_ENABLED: "true" });
    const vite = await web(port, server.base);
    t.after(() => vite.close());
    const player = credentials();
    await registerVerified(server, { ...player, language: "de" }, origin);
    const page = await germanPage(browser, { reducedMotion: "reduce" });
    page.setDefaultTimeout(25000);
    await page.goto(origin + "/login");
    await page.locator("main .locale-select select").selectOption("de");
    await page.waitForFunction(() => document.documentElement.lang === "de");
    await page
      .getByLabel("Benutzername oder E-Mail-Adresse")
      .fill(player.username);
    await page.getByLabel("Passwort", { exact: true }).fill(player.password);
    await page.getByRole("button", { name: "Anmelden", exact: true }).click();
    await page
      .getByRole("heading", { name: new RegExp(player.username), level: 1 })
      .waitFor();
    await page.goto(origin + "/training");
    await page.getByText("Noch keine abgeschlossenen Trainings.").waitFor();
    const db = env.database.db;
    let matches = 0;
    for (const [label, mode] of [
      ["Individuelles Training", "DIFFICULTY_TRAINING"],
      ["Themenbezogenes Training", "CATEGORY_TRAINING"],
      ["Bot-Duell", "BOT_DUEL"],
      ["Bot-Arena", "BOT_ARENA"],
      ["Entspanntes Training", "SOLO_RELAXED"],
      ["Schnelltraining", "SOLO_STANDARD"],
    ]) {
      await t.test(label, async () => {
        await page.goto(origin + "/training");
        const quick = mode === "SOLO_STANDARD";
        if (quick) {
          await page
            .getByRole("button", { name: "Schnelltraining starten" })
            .click();
        } else {
          const modeTitles = {
            DIFFICULTY_TRAINING: "Schwierigkeits-Challenge",
            SOLO_RELAXED: "Entspanntes Training",
            CATEGORY_TRAINING: "Themenmeisterschaft",
            BOT_DUEL: "Bot-Duell",
            BOT_ARENA: "Bot-Arena",
          };
          await page
            .locator(".training-mode")
            .filter({ has: page.getByText(modeTitles[mode], { exact: true }) })
            .click();
          await page.getByLabel("Fragenanzahl").selectOption("5");
          if (mode !== "SOLO_RELAXED")
            await page
              .getByRole("combobox", { name: /Antwortzeit/ })
              .selectOption("5000");
          if (mode === "DIFFICULTY_TRAINING") {
            await page.getByLabel("Einfach", { exact: true }).uncheck();
            await page.getByLabel("Mittel", { exact: true }).uncheck();
            await page.getByLabel("Experte", { exact: true }).check();
            await page
              .getByRole("button", { name: "Fragenbestand prüfen" })
              .click();
            await page
              .getByText(/Zu wenige freigegebene Fragen. Maximal 3/)
              .waitFor();
            await page.getByLabel("Experte", { exact: true }).uncheck();
            await page.getByLabel("Schwierig", { exact: true }).check();
          }
          if (mode === "CATEGORY_TRAINING") {
            await page.getByRole("button", { name: /^Wissenswelten/, expanded: false }).click();
            await page.getByLabel("Mathematik", { exact: true }).check();
          }
          await page
            .getByRole("button", { name: "Training starten", exact: true })
            .click();
        }
        const result = await playTraining(page, db, mode, quick ? 10 : 5);
        matches++;
        report({ label, ...result });
        if (mode === "BOT_DUEL" || mode === "DIFFICULTY_TRAINING") {
          await page
            .getByRole("button", { name: "Noch einmal spielen" })
            .click();
          await page
            .getByRole("heading", { name: "Matchvorbereitung" })
            .waitFor();
          const repeat = page.url().split("/").at(-1);
          assert.notEqual(repeat, result.matchId);
          if (mode === "DIFFICULTY_TRAINING") {
            const replay = await playTraining(page, db, mode, 5);
            matches++;
            report({ label: "Wiederholung", ...replay });
          } else {
            await page.getByRole("button", { name: "Bereit melden" }).click();
            await page.getByRole("button", { name: "Match starten" }).click();
            await page
              .locator('.match-answer[aria-disabled="false"]')
              .first()
              .waitFor();
            await page.getByRole("button", { name: "Match verlassen" }).click();
            await page
              .getByRole("button", { name: "Match abbrechen", exact: true })
              .click();
            await page
              .getByRole("heading", { name: "Match abgebrochen" })
              .waitFor();
            assert.equal(
              await db.matchResult.count({ where: { matchId: repeat } }),
              0,
            );
          }
        }
        await page.getByRole("link", { name: "Zum Trainingszentrum" }).click();
        await page.getByRole("link", { name: /Letztes Ergebnis/ }).waitFor();
        assert.equal(
          await page
            .locator(".training-stats div")
            .filter({ has: page.getByText("Matches", { exact: true }) })
            .locator("dd")
            .textContent(),
          String(matches),
        );
      });
    }
    assert.equal(matches, 7);
    const statsCookie = await loginCookie(server, player, origin);
    const stats = await editorialRequest(
      server,
      "/api/v1/training/statistics",
      { origin, cookie: statsCookie },
    );
    assert.equal(stats.status, 200);
    const { correct, incorrect, timeout, longestCombo } = stats.data;
    assert.deepEqual(
      [stats.data.matches, correct, incorrect, timeout, longestCombo],
      [7, 32, 7, 1, 6],
    );
    report({ matches, correct, incorrect, timeout, longestCombo });
  },
);

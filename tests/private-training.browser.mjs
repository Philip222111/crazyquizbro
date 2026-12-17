import {completeBrowser} from "./login-browser-fixture.mjs";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { runImport } from "../scripts/content.mjs";
import { inspectContent } from "../scripts/question-content.mjs";
import { soloDecisionLimit } from "../packages/shared/dist/question-exchange.js";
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
import { enrolled } from "./factor-fixture.mjs";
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
    server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
  });
  await vite.listen();
  return vite;
}

async function publish(t, env) {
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
  const verified = await enrolled(admin,cookie);
  const dir = await testCatalogDirectory(t);
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--experimental-strip-types",
      "scripts/prepare-solo-editorial.mjs",
      process.env.CONTENT_TEST_ROOT,
      env.server.base,
    ],
    { env: { ...process.env, MINDCLASH_PRIVATE_CATALOG_DIR: dir } },
  );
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
  const importConfig = {
    api: api.base,
    cookie: verified.cookie,
    origin: env.origin,
    confirm: true,
  };
  for (const dir of [
    process.env.CONTENT_TEST_ROOT,
    join(process.env.CONTENT_TEST_ROOT, "revisions", "19.2-c"),
  ]) {
    const { rows } = await inspectContent(dir);
    assert.equal((await runImport(rows, importConfig)).itemCount, rows.length);
    assert.equal((await runImport(rows, importConfig)).itemCount, 0);
  }
  const endpoint = "/api/v1/admin/local-editorial";
  for (const action of ["approve", "publish"]) {
    const workspace = await editorialRequest(api, endpoint, {
      cookie: verified.cookie,
      origin: env.origin,
    });
    assert.equal(workspace.status, 200, workspace.code);
    const ready = workspace.data.rows.filter((r) => r.action === action);
    assert.equal(ready.length, candidates);
    for (let start = 0; start < ready.length; start += soloDecisionLimit) {
      const entries = ready
        .slice(start, start + soloDecisionLimit)
        .map(({ id, version }) => ({ id, version }));
      const reply = await editorialRequest(api, endpoint + "/decision", {
        cookie: verified.cookie,
        origin: env.origin,
        body: {
          entries,
          action,
          batchId: randomUUID(),
          confirmed: true,
          catalog: digest,
          reason:
            "Simulierte Entscheidung für die isolierte technische Spielabnahme",
        },
      });
      assert.equal(reply.status, 201, reply.code);
      assert.equal(reply.data.results.length, entries.length);
      const expectedStatus = action === "approve" ? "APPROVED" : "PUBLISHED";
      assert.ok(
        reply.data.results.every((item) => item.status === expectedStatus),
      );
    }
    assert.equal(
      await db.adminAuditEvent.count({
        where: { actorId: id, action: "local-solo-" + action },
      }),
      candidates,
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
    await publish(t, env);
    const server = await env.node({ TRAINING_ENABLED: "true" });
    const vite = await web(port, server.base);
    t.after(() => vite.close());
    const player = credentials();
    await registerVerified(server, { ...player, language: "de" }, origin);
    const page = await germanPage(browser, { reducedMotion: "reduce" });
    page.setDefaultTimeout(25000);
    await page.goto(origin + "/login?weiter=%2Fprofile");
    await page.locator("main .locale-select select").selectOption("de");
    await page.waitForFunction(() => document.documentElement.lang === "de");
    await page
      .getByLabel("Benutzername oder E-Mail-Adresse")
      .fill(player.username);
    await page.getByLabel("Passwort", { exact: true }).fill(player.password);
    await page.getByRole("button", { name: "Anmelden", exact: true }).click();
    await completeBrowser(page,player);
    await page.waitForURL(origin + "/profile");
    const training = origin + "/dev/training";
    await page.goto(training);
    await page.getByText("Noch keine abgeschlossenen Trainings.").waitFor();
    const db = env.database.db;
    let matches = 0;
    for (const [label, mode] of [
      ["Schnelltraining", "SOLO_STANDARD"],
      ["Individuelles Training", "DIFFICULTY_TRAINING"],
      ["Themenbezogenes Training", "CATEGORY_TRAINING"],
      ["Bot-Duell", "BOT_DUEL"],
      ["Bot-Arena", "BOT_ARENA"],
      ["Entspanntes Training", "SOLO_RELAXED"],
    ]) {
      await t.test(label, async () => {
        await page.goto(training);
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
            await page.getByLabel("Extrem", { exact: true }).check();
            await page
              .getByRole("button", { name: "Fragenbestand prüfen" })
              .click();
            await page
              .getByText(/Zu wenige freigegebene Fragen. Maximal 3/)
              .waitFor();
            await page.getByLabel("Extrem", { exact: true }).uncheck();
            await page.getByLabel("Schwer", { exact: true }).check();
          }
          if (mode === "CATEGORY_TRAINING") {
            await page
              .getByRole("button", { name: /^Wissenswelten/, expanded: false })
              .click();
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
        const returnToPlay = page.locator(".match-return");
        assert.equal(await returnToPlay.getAttribute("href"), "/play");
        await page.goto(training);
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

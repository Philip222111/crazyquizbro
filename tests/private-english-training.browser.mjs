import {completeBrowser} from "./login-browser-fixture.mjs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { join } from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { inspectContent } from "../scripts/question-content.mjs";
import { runImport } from "../scripts/content.mjs";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import {
  trainingModes,
  trainingModeCatalog,
} from "../packages/shared/dist/training.js";
import { supportedLocales } from "../packages/shared/dist/index.js";
import { launchBrowser } from "./browser-fixture.mjs";
import { editorialFixture, publishPackageSample } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

async function verifyAccountPreference(page, browser, origin, player) {
  const second = await browser.newPage({ reducedMotion: "reduce" });
  try {
    await second.goto(origin + "/login");
    await second.getByLabel("Username or email address").fill(player.username);
    await second.getByLabel("Password", { exact: true }).fill(player.password);
    await second.getByRole("button", { name: "Sign in", exact: true }).click();
    await completeBrowser(second,player);
    await second.locator("details.guest summary").getByText(player.username)
      .waitFor();
    await second.waitForFunction(() => document.documentElement.lang === "fr");
    const persisted = second.waitForResponse(
      (response) =>
        response.request().method() === "PATCH" &&
        new URL(response.url()).pathname.endsWith("/me") &&
        response.ok(),
    );
    await second
      .locator("header .locale-select select:visible")
      .first()
      .selectOption("pt");
    await persisted;
    await page.reload();
    await page.waitForFunction(() => document.documentElement.lang === "pt");
    const restored = page.waitForResponse(
      (response) =>
        response.request().method() === "PATCH" &&
        new URL(response.url()).pathname.endsWith("/me") &&
        response.ok(),
    );
    await page
      .locator("header .locale-select select:visible")
      .first()
      .selectOption("fr");
    await restored;
    await second.reload();
    await second.waitForFunction(() => document.documentElement.lang === "fr");
  } finally {
    await second.close();
  }
}

// All decisions below belong to a generated test database and two MFA-enrolled test accounts.
const locales =
  process.env.CONTENT_GAME_LOCALES?.split(",") ?? supportedLocales;
for (const language of locales) {
  assert.ok(supportedLocales.includes(language));
  test(
    language + " Open Quiz Bank releases complete all six training modes",
    {
      skip: !process.env.CONTENT_TEST_ROOT,
      timeout: 900000,
    },
    async (t) => {
      const { rows, issues } = await inspectContent(
        join(process.env.CONTENT_TEST_ROOT, "international/open-quiz-bank"),
      );
      assert.equal(issues.filter((i) => i.level === "error").length, 0);
      const originals = rows
        .filter(
          (row) =>
            row.draft.language === language &&
            row.draft.difficulty === "EASY" &&
            row.identity.category === "geografie-staedte",
        )
        .slice(0, 5);
      assert.equal(originals.length, 5);
      const correctionRoot = join(
        process.env.CONTENT_TEST_ROOT,
        "revisions/final-green-training-capital",
      );
      const current = new Map();
      if (existsSync(correctionRoot)) {
        const revisions = await inspectContent(correctionRoot);
        assert.equal(
          revisions.issues.filter((issue) => issue.level === "error").length,
          0,
        );
        for (const row of revisions.rows) current.set(row.identity.key, row);
      }
      const predecessors = originals.filter((row) =>
        current.has(row.identity.key),
      );
      const sample = originals.map(
        (row) => current.get(row.identity.key) ?? row,
      );
      if (current.size) assert.equal(predecessors.length, 1);
      const port = await freePort(),
        origin = "http://127.0.0.1:" + port;
      const env = await authEnvironment(t, origin);
      const { db } = env.database;
      await seedDevelopmentData(db);
      const { editor, admin } = await editorialFixture(env, origin);
      if (predecessors.length) {
        const imported = await runImport(predecessors, {
          cookie: editor.cookie,
          api: env.server.base,
          origin,
          confirm: true,
        });
        assert.equal(imported.itemCount, predecessors.length);
      }
      await publishPackageSample(env, { editor, admin }, origin, sample);
      const api = await env.node({ TRAINING_ENABLED: "true" });
      const root = new URL("../apps/web/", import.meta.url);
      const require = createRequire(new URL("package.json", root));
      const { createServer } = await import(
        pathToFileURL(require.resolve("vite")).href
      );
      const cacheDir = await mkdtemp(join(tmpdir(), "mindclash-match-vite-"));
      const vite = await createServer({
        cacheDir,
        optimizeDeps: {
          include: [
            "react-dom/client",
            "react-router-dom",
            "lucide-react",
            "socket.io-client",
          ],
        },
        root: fileURLToPath(root),
        define: { "import.meta.env.VITE_API_URL": JSON.stringify(api.base) },
        server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
      });
      await vite.listen();
      t.after(async () => {
        await vite.close();
        await rm(cacheDir, { recursive: true, force: true });
      });
      const browser = await launchBrowser();
      t.after(() => browser.close());
      const player = { ...credentials(), language };
      const { default: labels } = await vite.ssrLoadModule(
        "/src/i18n/locales/" + language + ".ts",
      );
      await registerVerified(api, player, origin);
      const page = await browser.newPage({ reducedMotion: "reduce" });
      const failedRequests = [];
      const pageErrors = [];
      page.on("pageerror", (error) => pageErrors.push(error.name));
      page.on("requestfailed", (request) => {
        const path = new URL(request.url()).pathname;
        if (path.startsWith("/api/"))
          failedRequests.push(path + " " + request.failure()?.errorText);
      });
      page.on("response", (r) => {
        const path = new URL(r.url()).pathname;
        if (path.startsWith("/api/") && r.status() >= 400)
          failedRequests.push(path + " " + r.status());
      });
      await page.goto(origin + "/login");
      await page.locator("main .locale-select select").selectOption(language);
      await page.waitForFunction(
        (lang) => document.documentElement.lang === lang,
        language,
      );
      await page
        .getByLabel(labels["Benutzername oder E-Mail-Adresse"])
        .fill(player.username);
      await page
        .getByLabel(labels.Passwort, { exact: true })
        .fill(player.password);
      await page
        .getByRole("button", { name: labels.Anmelden, exact: true })
        .click();
      await completeBrowser(page,player);
    await page.locator("details.guest summary").getByText(player.username)
        .waitFor();
      if (language === "fr")
        await verifyAccountPreference(page, browser, origin, player);
      const { categoryName } = await vite.ssrLoadModule(
        "/src/i18n/categories/index.ts",
      );
      let completed = 0;
      for (const mode of trainingModes) {
        const title = labels[trainingModeCatalog[mode].name];
        await page.goto(origin + "/training");
        await page
          .locator(".training-mode")
          .filter({ has: page.getByText(title, { exact: true }) })
          .click();
        await page.getByLabel(labels.Fragenanzahl).selectOption("5");
        if (mode !== "SOLO_RELAXED")
          await page
            .getByRole("combobox", { name: new RegExp(labels.Antwortzeit) })
            .selectOption("5000");
        if (mode === "DIFFICULTY_TRAINING")
          await page.getByLabel(labels.Mittel, { exact: true }).uncheck();
        if (mode === "CATEGORY_TRAINING") {
          await page
            .getByRole("button", {
              name: new RegExp(labels.Wissenswelten),
              expanded: false,
            })
            .click();
          await page
            .getByLabel(categoryName("geografie-staedte", language), {
              exact: true,
            })
            .check();
        }
        await page
          .getByRole("button", {
            name: labels["Training starten"],
            exact: true,
          })
          .click();
        await page
          .getByRole("heading", { name: labels.Matchvorbereitung })
          .waitFor()
          .catch(async (error) => {
            throw Error(
              "Match preparation failed for " +
                language +
                "/" +
                mode +
                " on " +
                new URL(page.url()).pathname +
                "; API " +
                JSON.stringify(failedRequests.slice(-5)) +
                "; locale " +
                (await page.locator("html").getAttribute("lang")) +
                "; heading " +
                JSON.stringify(await page.locator("h1").allTextContents()) +
                "; browser errors " +
                JSON.stringify(pageErrors),
              { cause: error },
            );
          });
        if (mode === "CATEGORY_TRAINING")
          await page
            .locator(".match-worlds")
            .getByText(categoryName("geografie-staedte", language), {
              exact: true,
            })
            .waitFor();
        const matchId = page.url().split("/").at(-1);
        const match = await db.match.findUniqueOrThrow({
          where: { id: matchId },
        });
        assert.deepEqual(
          [match.gameConfig.language, match.gameConfig.trainingMode],
          [language, mode],
        );
        const questions = await db.matchQuestion.findMany({
          where: { matchId },
          orderBy: { round: { number: "asc" } },
        });
        assert.equal(questions.length, 5);
        const expectedTexts = new Set(sample.map((row) => row.draft.text));
        assert.ok(
          questions.every((row) => expectedTexts.has(row.snapshot.text)),
          "A pinned question did not use the selected private revision",
        );
        if (mode === "CATEGORY_TRAINING")
          assert.equal(match.gameConfig.categoryIds.length, 1);
        if (mode === "DIFFICULTY_TRAINING")
          assert.deepEqual(match.gameConfig.difficulties, ["EASY"]);
        const bots = trainingModeCatalog[mode].minBots;
        assert.equal(
          await db.matchParticipant.count({ where: { matchId, kind: "BOT" } }),
          bots,
        );
        await page
          .getByRole("button", { name: labels["Bereit melden"] })
          .click();
        await page
          .getByRole("button", { name: labels["Match starten"], exact: true })
          .click();
        for (const [index, q] of questions.entries()) {
          assert.equal(q.snapshot.language, language);
          assert.ok(
            sample.some(
              (s) =>
                s.draft.international.canonicalId === q.snapshot.canonicalId,
            ),
          );
          const open = page.locator('.match-answer[aria-disabled="false"]');
          await page
            .getByText(q.snapshot.text, { exact: true })
            .first()
            .waitFor();
          await open.first().waitFor();
          const choice = q.snapshot.options.find(
            (o) => o.isCorrect === (index !== 3),
          );
          await open
            .filter({ has: page.getByText(choice.text, { exact: true }) })
            .click();
          await page
            .locator(
              '.match-question[data-resolution="' +
                (index === 3 ? "INCORRECT" : "CORRECT") +
                '"]',
            )
            .waitFor();
        }
        await page
          .getByRole("heading", { name: labels["Match abgeschlossen"] })
          .waitFor();
        const human = await db.matchParticipant.findFirstOrThrow({
          where: { matchId, kind: "HUMAN" },
        });
        assert.deepEqual(
          [human.correctCount, human.wrongCount, human.longestCombo],
          [4, 1, 3],
        );
        assert.ok(human.score > 0);
        assert.equal(
          await db.matchResult.count({ where: { matchId } }),
          bots + 1,
        );
        completed++;
        await page
          .getByRole("link", { name: labels["Zum Trainingszentrum"] })
          .click();
        const matches = page
          .locator(".training-stats div")
          .filter({
            has: page.getByText(labels.Matches, { exact: true }),
          })
          .locator("dd");
        await matches.waitFor();
        assert.equal(await matches.innerText(), String(completed));
        console.log(
          JSON.stringify({
            language,
            mode,
            rounds: 5,
            correct: 4,
            incorrect: 1,
            points: human.score,
          }),
        );
      }
    },
  );
}

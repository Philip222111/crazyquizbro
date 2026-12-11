import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { launchBrowser } from "./browser-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const locales = ["en", "de", "fr", "it", "es", "pt"];
async function catalog(locale, folder = "locales") {
  const source = await readFile(
    new URL("src/i18n/" + folder + "/" + locale + ".ts", web),
    "utf8",
  );
  const result = {};
  const tree = ts.createSourceFile(
    "messages.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  function read(node) {
    if (ts.isPropertyAssignment(node) && ts.isStringLiteral(node.initializer))
      result[node.name.text] = node.initializer.text;
    ts.forEachChild(node, read);
  }
  read(tree);
  return result;
}
async function signIn(page, origin, account, admin) {
  await page.goto(
    origin + "/login?weiter=" + (admin ? "%2Fadmin" : "%2Fprofile"),
  );
  await page.locator('input[name="identity"]').fill(account.username);
  await page.locator('input[name="password"]').fill(account.password);
  await page.locator("form button.ds-button--primary").click();
  await page.waitForURL(origin + (admin ? "/admin" : "/profile"));
  if (admin) {
    const factor = page.locator('input[autocomplete="one-time-code"]');
    await factor.fill(account.recoveryCodes[0]);
    await factor.locator("xpath=ancestor::form").locator("button").click();
    await page.locator(".admin-sidebar").waitFor();
  }
}

for (const locale of locales)
  test(
    "two-factor administration and localized deep routes in " + locale,
    { timeout: 120000 },
    async (t) => {
      const port = await freePort();
      const origin = "http://127.0.0.1:" + port;
      const env = await authEnvironment(t, origin, { TRAINING_ENABLED: "true", CORE_MULTIPLAYER_ENABLED: "true", RATE_LIMIT_MAX: "350" });
      await seedDevelopmentData(env.database.db);
      const { admin } = await editorialFixture(env, origin, "en");
      const previous = process.env.VITE_API_URL;
      process.env.VITE_API_URL = env.server.base;
      t.after(() => {
        if (previous === undefined) delete process.env.VITE_API_URL;
        else process.env.VITE_API_URL = previous;
      });
      const { createServer } = await import(
        pathToFileURL(require.resolve("vite")).href
      );
      const vite = await createServer({
        root: fileURLToPath(web),
        server: { host: "127.0.0.1", port, strictPort: true },
      });
      await vite.listen();
      t.after(() => vite.close());
      const browser = await launchBrowser();
      t.after(() => browser.close());
      const device = await browser.newContext({
        viewport: { width: 1280, height: 850 },
      });
      const page = await device.newPage();
      page.setDefaultTimeout(10000);
      await signIn(page, origin, admin, true);
      const routes = [
        ["/", "h1", "Wie viel weisst du wirklich?"],
        ["/universe", ".ku-hero h1", "Wissenswelten"],
        ["/profile", "#page", "Spieleridentität"],
        ["/settings?bereich=Gameplay", "#page", "Grafikqualität"],
        ["/settings?bereich=Konto", "#page", "Aktive Sitzungen"],
        ["/play?modus=training", ".core-configuration", "Stärke der Bots"],
        ["/leaderboards", "#page", "Globale Rangliste"],
        ["/friends", "#page", "Spieler suchen"],
        ["/offline", "#page", "Keine Internetverbindung"],
        ["/error", "#page", "Ansicht fehlgeschlagen"],
        ["/system", "#connection", "Backend-Verbindung"],
        ["/admin", ".admin-stats", "Aktive Kategorien"],
        ["/admin/categories", ".admin-content", "Kategoriehierarchie"],
        ["/admin/questions", ".admin-content", "Question Management Center"],
        ["/admin/questions/new", ".question-editor", "Fragetext"],
        [
          "/admin/questions/import",
          ".admin-content",
          "Importvorschau erstellen",
        ],
        ["/admin/questions/coverage", ".admin-table", "Wissenswelt"],
        ["/admin/questions/quality", ".admin-stats", "Veröffentlicht"],
        ["/admin/content-health", ".admin-content", "Inhaltsqualität"],
        ["/admin/announcements", ".admin-content", "Ankündigung erstellen"],
        ["/admin/users", ".admin-content", "Ergebnistabelle"],
        ["/admin/system", ".admin-content", "Status prüfen"],
      ];
      const german = {
        ...(await catalog("de")),
        ...(await catalog("de", "categories")),
      };
      const findings = new Set();
      {
        const labels = await catalog(locale);
        await page.goto(origin + "/settings?bereich=Allgemein");
        const selector = page.locator("#page .locale-select select");
        await selector.selectOption(locale);
        await page.waitForFunction(
          (l) =>
            document.documentElement.lang === l &&
            !document.querySelector("#page .locale-select select")?.disabled,
          locale,
        );

        assert.equal(
          (
            await env.database.db.userSettings.findUniqueOrThrow({
              where: { userId: admin.id },
              select: { language: true },
            })
          ).language,
          locale,
        );
        const allowed = new Set(
          [
            ...Object.values(labels),
            ...Object.values(await catalog(locale, "categories")),
          ].map((s) => s.trim()),
        );
        const foreign = Object.values(german)
          .map((s) => s.trim())
          .filter((s) => s.length > 2 && !allowed.has(s));
        for (const [path, target, key] of routes) {
          await page.goto(origin + path);
          await page.waitForFunction(
            (l) => document.documentElement.lang === l,
            locale,
          );
          const surface = page.locator(target).first();
          await surface.waitFor();
          await page
            .waitForFunction(
              ([selector, value]) =>
                document
                  .querySelector(selector)
                  ?.textContent?.includes(value) ||
                [
                  ...(document
                    .querySelector(selector)
                    ?.querySelectorAll("[aria-label]") ?? []),
                ].some((node) => node.getAttribute("aria-label") === value),
              [target, labels[key]],
              { timeout: 8000 },
            )
            .catch(async () => {
              throw Error(
                locale +
                  " " +
                  path +
                  " missing " +
                  key +
                  ": " +
                  (await surface.innerText()).slice(0, 300),
              );
            });
          if (path === "/admin/announcements") {
            await page
              .getByRole("button", {
                name: labels["Ankündigung erstellen"],
                exact: true,
              })
              .click();
            assert.equal(
              await page
                .locator('select[name="status"] option:checked')
                .textContent(),
              labels["Entwurf"],
            );
          }
          if (path === "/admin/users") {
            assert.equal(
              await page
                .locator('select[name="role"] option[value="PLAYER"]')
                .textContent(),
              labels["Spieler"],
            );
          }
          if (path === "/system")
            await page.locator(".category-panel li").first().waitFor();
          if (path === "/admin/questions")
            await page.locator(".admin-table tbody tr").first().waitFor();
          if (path === "/admin/questions/new") {
            assert.equal(
              await page
                .locator(".question-editor select:has(> option[value=pt])")
                .inputValue(),
              locale,
            );
            await page
              .getByLabel(labels["Antworttext {n}"].replace("{n}", "1"), {
                exact: true,
              })
              .waitFor();
            const formats = page.locator(
              "select:has(> option[value=MULTIPLE_CHOICE])",
            );
            assert.equal(
              await formats.locator("option:checked").textContent(),
              labels["Eine richtige Antwort"],
            );
            await formats.selectOption("ORDER");
            await page
              .getByLabel(labels["Element {n}"].replace("{n}", "1"), {
                exact: true,
              })
              .waitFor();
            await formats.selectOption("MULTIPLE_CHOICE");
          }
          if (locale !== "de") {
            const leaks = await page.evaluate((keys) => {
              const unlocalized = new Set(keys),
                hits = new Set();
              const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
              );
              while (walker.nextNode()) {
                const el = walker.currentNode.parentElement;
                if (
                  !el ||
                  el.closest(
                    "script,style,textarea,code,[hidden],dialog:not([open])",
                  ) ||
                  !el.getClientRects().length
                )
                  continue;
                const value = walker.currentNode.textContent.trim();
                if (unlocalized.has(value)) hits.add(value);
              }
              for (const element of document.querySelectorAll(
                "[aria-label],[placeholder],[alt],select option",
              )) {
                const box = element.closest("select") ?? element;
                if (
                  !box.getClientRects().length ||
                  box.closest("[hidden],dialog:not([open])")
                )
                  continue;
                const values = ["aria-label", "placeholder", "alt"].map((a) =>
                  element.getAttribute(a),
                );
                if (element.tagName === "OPTION")
                  values.push(element.textContent.trim());
                for (const value of values)
                  if (unlocalized.has(value)) hits.add(value);
              }
              return [...hits];
            }, foreign);
            for (const leak of leaks)
              findings.add(locale + " " + path + ": " + leak);
          }
        }
        t.diagnostic(locale + " · " + routes.length + " deep routes");
      }
      const second = await browser.newContext();
      const secondPage = await second.newPage();
      await signIn(secondPage, origin, admin, false);
      await secondPage.waitForFunction(
        (l) => document.documentElement.lang === l,
        locale,
      );
      assert.deepEqual([...findings].sort(), []);
    },
  );

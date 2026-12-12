import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);

test("the editor translates format, difficulty, validation feedback and status while retaining draft values", async (t) => {
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const port = await freePort();
  const server = await preview({
    root,
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => new Promise((resolve) => server.httpServer.close(resolve)));
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const user = {
    id: "fixture-editor-locale",
    username: "test_editor_locale",
    displayName: "Test Editor",
    role: "ADMIN",
  };
  const profile = {
    ...user,
    email: "fixture@example.invalid",
    emailVerified: true,
    avatar: "weltraum",
    banner: "weltraum",
    accent: "violett",
    knowledge: { favorites: [], loadout: [], interests: [] },
    settings: { language: "en" },
    privacy: {},
    edit: {},
    interestTopics: [],
    revision: 1,
  };
  const categoryId = "b2a21ca1-158b-40fd-906e-78ef682e6bc6";
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const reply = (data) => route.fulfill({ json: { success: true, data } });
    if (path.endsWith("/auth/me")) return reply(user);
    if (path.endsWith("/auth/factor"))
      return reply({ enrolled: true, verified: true });
    if (path.endsWith("/profiles/me")) {
      if (request.method() === "PATCH") {
        profile.settings = request.postDataJSON().settings;
        profile.revision++;
      }
      return reply(profile);
    }
    if (path.endsWith("/admin/categories"))
      return reply({
        items: [
          {
            id: categoryId,
            slug: "fixture",
            name: "Locale fixture",
            active: true,
            parentId: null,
          },
        ],
      });
    if (path.endsWith("/questions/validate"))
      return reply({
        quality: [
          {
            level: "BLOCK",
            message: "Eine Erklärung ist für die Freigabe erforderlich.",
          },
        ],
        candidates: [],
      });
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto("http://127.0.0.1:" + port + "/admin/questions/new");
  await page.getByRole("heading", { name: "New question" }).waitFor();
  const format = page
    .locator("select")
    .filter({ has: page.locator('option[value="MULTIPLE_CHOICE"]') });
  const difficulty = page
    .locator("select")
    .filter({ has: page.locator('option[value="MEDIUM"]') });
  const language = page.locator(".admin-header select");
  const draft = page.locator("textarea").first();
  await draft.fill("Test-only editorial draft");
  await page
    .locator("select")
    .filter({ has: page.locator('option[value="' + categoryId + '"]') })
    .selectOption(categoryId);
  await page.getByLabel("Answer text 1").fill("Fixture A");
  await page.getByLabel("Answer text 2").fill("Fixture B");
  await page.getByRole("button", { name: "Check quality" }).click();
  for (const [locale, choice, medium, status, issue] of [
    [
      "en",
      "Single choice",
      "Medium",
      "Draft",
      "An explanation is required for approval.",
    ],
    [
      "de",
      "Eine richtige Antwort",
      "Mittel",
      "Entwurf",
      "Eine Erklärung ist für die Freigabe erforderlich.",
    ],
    [
      "fr",
      "Choix unique",
      "Moyenne",
      "Brouillon",
      "Une explication est nécessaire pour approuver la question.",
    ],
    [
      "it",
      "Scelta singola",
      "Media",
      "Bozza",
      "Per approvare la domanda serve una spiegazione.",
    ],
    [
      "es",
      "Opción única",
      "Media",
      "Borrador",
      "Se necesita una explicación para aprobar la pregunta.",
    ],
    [
      "pt",
      "Escolha única",
      "Média",
      "Rascunho",
      "É necessária uma explicação para aprovar a pergunta.",
    ],
  ]) {
    await language.selectOption(locale);
    await page.waitForFunction(
      (lang) =>
        document.documentElement.lang === lang &&
        !document.querySelector(".admin-header select").disabled,
      locale,
    );
    assert.equal(await format.locator("option:checked").textContent(), choice);
    assert.equal(
      await difficulty.locator("option:checked").textContent(),
      medium,
    );
    assert.ok(
      (await page.locator("aside dl dd").allTextContents()).includes(status),
    );
    assert.equal(await format.inputValue(), "MULTIPLE_CHOICE");
    assert.equal(await difficulty.inputValue(), "MEDIUM");
    assert.equal(await draft.inputValue(), "Test-only editorial draft");
    await page
      .locator("form [role=status]")
      .getByText(issue, { exact: false })
      .waitFor();
  }
});

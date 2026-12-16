import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import { launchBrowser } from "./browser-fixture.mjs";
import { publishFixture, subcategory } from "./game-engine-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

test(
  "two browser sessions play a ranked question in English and Portuguese",
  { timeout: 90000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin, {
      CORE_MULTIPLAYER_ENABLED: "true",
      RATE_LIMIT_MAX: "600",
    });
    const { player, editor, admin, category } = await editorialFixture(
      env,
      origin,
      "en",
    );
    const { db } = env.database;
    const topic = await subcategory(db, category.id);
    await db.userSettings.update({
      where: { userId: editor.id },
      data: { language: "pt" },
    });
    for (let i = 0; i < 10; i++) {
      const canonicalId = randomUUID();
      const answerIds = [randomUUID(), randomUUID()];
      for (const language of ["en", "pt"]) {
        const en = language === "en";
        await publishFixture(db, editor, admin, topic.id, {
          language,
          text: (en ? "Which is greater? " : "Qual é maior? ") + i,
          explanation: en
            ? "Two is greater than one."
            : "Dois é maior do que um.",
          solution: {
            format: "MULTIPLE_CHOICE",
            options: [
              { text: en ? "One" : "Um", correct: false },
              { text: en ? "Two" : "Dois", correct: true },
            ],
          },
          international: {
            canonicalId,
            answerIds,
            languageSpecific: false,
            provenance: {
              source: "mindclash",
              reference: "test/duel-" + i,
              version: "1",
              license: "MINDCLASH",
            },
          },
        });
      }
    }
    const web = new URL("../apps/web/", import.meta.url);
    const require = createRequire(new URL("package.json", web));
    const { createServer } = await import(
      pathToFileURL(require.resolve("vite")).href
    );
    const prior = process.env.VITE_API_URL;
    process.env.VITE_API_URL = env.server.base;
    t.after(() => {
      if (prior === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = prior;
    });
    const vite = await createServer({
      root: fileURLToPath(web),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const pages = [];
    for (const [who, language, label] of [
      [player, "en", "Find a match"],
      [editor, "pt", "Procurar partida"],
    ]) {
      const context = await browser.newContext({
        viewport: { width: language === "pt" ? 375 : 1280, height: 815 },
        reducedMotion: "reduce",
      });
      const [name, value] = who.cookie.split("=");
      await context.addCookies([
        { name, value, url: env.server.base, httpOnly: true },
      ]);
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      await page.goto(origin + "/play?modus=ranked");
      const search = page.getByRole("button", { name: label });
      const visibility = page.getByRole("dialog");
      await visibility.waitFor();
      assert.equal(await search.count(), 0);
      await visibility
        .getByRole("button", {
          name:
            language === "en" ? "Play publicly" : "Jogar com perfil público",
          exact: true,
        })
        .click();
      await visibility.waitFor({ state: "hidden" });
      await search.waitFor();
      assert.equal(
        await page.locator(".core-form .language-picker").count(),
        0,
      );
      assert.equal(await page.locator("html").getAttribute("lang"), language);
      await search.click();
      pages.push(page);
    }
    const [en, pt] = pages;
    await Promise.all([
      en.getByText(/^Which is greater/).waitFor(),
      pt.getByText(/^Qual é maior/).waitFor(),
    ]);
    assert.equal(en.url(), pt.url());
    await pt.locator(".match-answer").filter({ hasText: "Dois" }).click();
    await pt.locator(".match-wait").waitFor();
    assert.equal(await en.locator(".answer-reveal").count(), 0);
    await en.locator(".match-answer").filter({ hasText: "Two" }).click();
    await Promise.all([
      en.getByText("Two is greater than one.").waitFor(),
      pt.getByText("Dois é maior do que um.").waitFor(),
    ]);
    for (const page of pages)
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
  },
);

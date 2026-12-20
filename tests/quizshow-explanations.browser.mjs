import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GameEngine } from "../apps/server/dist/game/engine.js";
import { trainingConfigSchema } from "../packages/shared/dist/training.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { launchBrowser } from "./browser-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import {
  actorFor,
  publishFixture,
  subcategory,
} from "./game-engine-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const root = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const prompts = {
  en: "Test. Which title was written by Mira?",
  de: "Test. Welcher Titel stammt von Mira?",
  fr: "Test. Quel titre est de Mira ?",
  it: "Test. Quale titolo è di Mira?",
  es: "Prueba. ¿Qué título escribió Mira?",
  pt: "Teste. Que título escreveu Mira?",
};

test(
  "SHOW85 keeps the author after a punctuated title in every training language",
  { timeout: 180000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const { db } = env.database;
    const { category, editor, admin, player } = await editorialFixture(
      env,
      origin,
      "en",
    );
    const child = await subcategory(db, category.id);
    const actor = await actorFor(db, player.id);
    const server = await env.node({
      TRAINING_ENABLED: "true",
      RATE_LIMIT_MAX: "350",
    });
    const prior = process.env.VITE_API_URL;
    process.env.VITE_API_URL = server.base;
    t.after(() => {
      if (prior === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = prior;
    });
    const vite = await createServer({
      root: fileURLToPath(root),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const engine = new GameEngine(
      env.database,
      async () => new Date(),
      randomUUID,
      () => 0,
      ["TRAINING"],
    );
    for (const [language, prompt] of Object.entries(prompts)) {
      for (let n = 1; n <= 5; n++) {
        const titles = ["Bravo!", "Luna", "Sol", "Tango"];
        await publishFixture(db, editor, admin, child.id, {
          text: language.toUpperCase() + " " + n + " · " + prompt,
          language,
          explanation: "«Bravo!» → Mira. «Tango» → Leo.",
          solution: {
            format: "MULTIPLE_CHOICE",
            options: titles.map((text, i) => ({ text, correct: i === 0 })),
          },
        });
      }
      const config = trainingConfigSchema.parse({
        categoryIds: [child.id],
        language,
        difficulties: ["EASY"],
        trainingMode: "SOLO_STANDARD",
        questionCount: 5,
        autoStart: true,
      });
      const { matchId } = await engine.createTraining(actor, {
        config,
        requestId: randomUUID(),
      });
      const width = ["en", "de", "it"].includes(language) ? 1280 : 320;
      const context = await browser.newContext({
        viewport: { width, height: 860 },
        reducedMotion: "reduce",
      });
      try {
        const index = player.cookie.indexOf("=");
        await context.addCookies([
          {
            name: player.cookie.slice(0, index),
            value: player.cookie.slice(index + 1),
            url: server.base,
          },
        ]);
        const page = await context.newPage();
        page.setDefaultTimeout(15000);
        await page.addInitScript(
          (lang) => localStorage.setItem("mindclash.locale", lang),
          language,
        );
        await page.goto(origin + "/match/" + matchId);
        const option = page
          .locator('.match-answer[aria-disabled="false"]')
          .first();
        await option.waitFor();
        assert.ok(
          (await page.locator(".match-question h1").textContent()).includes(
            prompt,
          ),
        );
        assert.equal(await page.locator(".match-explanation").count(), 0);
        await option.focus();
        assert.ok(await option.evaluate((el) => el === document.activeElement));
        await option.press("Enter");
        const text = page.locator(".match-explanation p:not([role])");
        await text.waitFor();
        assert.ok((await text.textContent()).includes("→ Mira"), language);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        t.diagnostic(language + " " + width + "px");
      } finally {
        await context.close();
        await engine.change(actor, matchId, "cancel", randomUUID());
      }
    }
  },
);

import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("MC-033 | admitted sprint text at 320px and 200% font size, touch targets in six locales", async (t) => {
  const port = await freePort();
  const base = "http://127.0.0.1:" + port;
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  for (const language of ["de", "en", "fr", "it", "es", "pt"]) {
    const page = await browser.newPage({
      viewport: { width: 320, height: 740 },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(10000);
    await page.addInitScript((lang) => {
      localStorage.setItem("mindclash.locale", lang);
      document.addEventListener("DOMContentLoaded", () =>
        document.documentElement.style.setProperty(
          "font-size",
          "200%",
          "important",
        ),
      );
    }, language);
    const matchId = randomUUID();
    const participantId = randomUUID();
    const options = ["A".repeat(18), "B".repeat(10), "C".repeat(8), "4080"].map(
      (text) => ({ text, id: randomUUID() }),
    );
    const account = {
      id: randomUUID(),
      username: "fixture",
      displayName: "Test",
      role: "PLAYER",
      guest: true,
    };
    let start;
    const roundId = randomUUID();
    let submitted;
    await page.route("**/api/**", (route) => {
      const url = route.request().url();
      const ok = (data) => route.fulfill({ json: { success: true, data } });
      if (url.endsWith("/auth/me")) return ok(account);
      if (url.endsWith("/answer")) {
        submitted = route.request().postDataJSON().optionId;
        return ok({ matchId, version: 2 });
      }
      if (url.endsWith("/" + matchId)) {
        start ??= Date.now();
        return ok({
          matchId,
          ruleVersion: "fixture-v1",
          serverTime: new Date().toISOString(),
          startedAt: new Date(start).toISOString(),
          endedAt: null,
          endReason: null,
          phase: "IN_PROGRESS",
          ownPhase: "ACTIVE",
          version: submitted ? 2 : 1,
          totalRounds: 5,
          participantCount: 1,
          scoring: null,
          presentation: {
            mode: "TRAINING",
            trainingMode: "SOLO_STANDARD",
            ownParticipantId: participantId,
            canStart: false,
            canCancel: false,
            comboMultiplierBps: 10000,
            history: [],
            answerMs: 5000,
            categories: [],
            participants: [],
            difficulties: ["EASY"],
          },
          round: {
            id: roundId,
            number: 1,
            phase: submitted ? "RESOLVED" : "QUESTION_ACTIVE",
            opensAt: new Date(start).toISOString(),
            revealUntil: submitted
              ? new Date(start + 30000).toISOString()
              : null,
            category: null,
            deadlineAt: new Date(start + 5000).toISOString(),
            submitted: !!submitted,
            myOptionId: submitted ?? null,
            question: {
              type: "MULTIPLE_CHOICE",
              categoryId: "test",
              text: "W".repeat(39) + "?",
              difficulty: "EASY",
              options,
            },
            resolution: submitted
              ? {
                  outcome: "CORRECT",
                  responseTimeMs: 250,
                  selectedOptionId: submitted,
                  correctOptionId: options.at(-1).id,
                  explanation: "120 × 34 = 120 × (30 + 4) = 3600 + 480 = 4080.",
                  language,
                }
              : null,
          },
        });
      }
      return route.fulfill({ status: 404, json: {} });
    });
    await page.goto(base + "/match/" + matchId);
    const choices = page.locator('.match-answer[aria-disabled="false"]');
    await choices.first().waitFor();
    assert.equal(await choices.count(), 4);
    assert.equal(await page.locator("html").getAttribute("lang"), language);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
      language,
    );
    for (const choice of await choices.all()) {
      await choice.scrollIntoViewIfNeeded();
      assert.ok(
        await choice.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return (
            box.height >= 44 &&
            box.left >= 0 &&
            box.right <= innerWidth &&
            el.contains(
              document.elementFromPoint(
                box.x + box.width / 2,
                box.y + box.height / 2,
              ),
            )
          );
        }),
        language,
      );
    }
    const explanation = page.locator(".match-explanation p");
    assert.equal(await explanation.count(), 0);
    const sent = page.waitForResponse((r) => r.url().endsWith("/answer"));
    await choices.last().tap();
    await sent;
    assert.ok(Date.now() - start < 5000);
    assert.equal(submitted, options.at(-1).id);
    const inputTime = Date.now() - start;
    await explanation.waitFor();
    assert.equal(await explanation.getAttribute("lang"), language);
    assert.match(
      await explanation.innerText(),
      /120 × 30 = 3600, 120 × 4 = 480, 3600 \+ 480 = 4080\./,
    );
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
      language,
    );
    assert.deepEqual(errors, []);
    t.diagnostic(language + " automated touch and scroll " + inputTime + "ms");
    await page.close();
  }
});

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
  "MC-085 | same-origin API proxy completes a ranked match through a sustained WebSocket outage",
  { timeout: 240000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin, {
      CORE_MULTIPLAYER_ENABLED: "true",
      RATE_LIMIT_MAX: "120",
      RATE_LIMIT_SHARED: "true",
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
    process.env.VITE_API_URL = "same-origin";
    t.after(() => {
      if (prior === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = prior;
    });
    const vite = await createServer({
      root: fileURLToPath(web),
      server: {
        host: "127.0.0.1",
        port,
        strictPort: true,
        proxy: {
          "/api": { target: env.server.base, changeOrigin: true },
          "/realtime/socket.io": { target: env.server.base, ws: true },
        },
      },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const pages = [];
    const reads = [[], []];
    let blocked = 0,
      rateLimited = 0,
      lost = false;
    const errors = [];
    for (const [who, language, label] of [
      [player, "en", "Find a match"],
      [editor, "pt", "Procurar partida"],
    ]) {
      const context = await browser.newContext({
        viewport: { width: language === "pt" ? 375 : 1280, height: 815 },
        reducedMotion: "reduce",
      });
      const [name, value] = who.cookie.split("=");
      await context.addCookies([{ name, value, url: origin, httpOnly: true }]);
      const page = await context.newPage();
      page.setDefaultTimeout(25000);
      const log = reads[pages.length];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() === 429) rateLimited++;
        if (
          r.request().method() === "GET" &&
          /\/api\/v1\/matches\/[a-f0-9-]+$/.test(r.url())
        )
          log.push(Date.now());
      });
      await page.routeWebSocket(/\/realtime\/socket\.io\//, (ws) => {
        blocked++;
        void ws.close();
      });
      if (language === "pt") {
        await page.route("**/rounds/*/answer", async (route) => {
          if (lost) return route.continue();
          const receipt = await route.fetch({
            headers: { ...route.request().headers(), origin },
          });
          console.log("simulated answer acknowledgment loss", receipt.status());
          if (!receipt.ok()) return route.fulfill({ response: receipt });
          lost = true;
          return route.abort("internetdisconnected");
        });
      }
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
    const answer = (page, text) =>
      page
        .locator('.match-answer[aria-disabled="false"]')
        .filter({ hasText: text });
    for (let i = 1; i <= 10; i++) {
      await Promise.all([
        answer(pt, "Dois").waitFor(),
        answer(en, "Two").waitFor(),
      ]);
      if (i === 7) {
        await en.reload();
        await answer(en, "Two").waitFor();
        assert.equal(await en.locator(".answer-review").count(), 0);
      }
      for (const page of pages)
        assert.equal(
          await page.locator(".match-connection").getAttribute("data-link"),
          "http",
        );
      await answer(pt, "Dois").click();
      await pt
        .locator(".match-wait")
        .waitFor({ timeout: 8000 })
        .catch(async (error) => {
          console.log(
            "wait",
            i,
            blocked,
            lost,
            rateLimited,
            errors,
            await pt.locator(".match-submission").allTextContents(),
          );
          throw error;
        });
      assert.equal(await en.locator(".answer-reveal").count(), 0);
      await answer(en, "Two").click();
      await Promise.all([
        en.getByText("Two is greater than one.").waitFor(),
        pt.getByText("Dois é maior do que um.").waitFor(),
      ]);
      console.log("round " + i + " resolved through HTTP");
    }
    const matchId = new URL(en.url()).pathname.split("/").at(-1);
    for (const page of pages) {
      await page.locator(".answer-review > summary").click();
      assert.equal(await page.locator(".answer-review li").count(), 10);
    }
    assert.ok(lost && blocked > 1);
    const grades = await db.playerAnswer.findMany({
      where: { matchId },
      select: { participantId: true, matchQuestionId: true, gameOutcome: true },
    });
    assert.equal(grades.length, 20);
    assert.equal(
      new Set(grades.map((r) => r.participantId + r.matchQuestionId)).size,
      20,
    );
    assert.ok(grades.every((r) => r.gameOutcome === "CORRECT"));
    assert.equal(await db.matchResult.count({ where: { matchId } }), 2);
    const peak = reads.map((times) =>
      Math.max(
        ...times.map(
          (t) =>
            times.filter((value) => value >= t && value < t + 60000).length,
        ),
      ),
    );
    t.diagnostic(
      JSON.stringify({
        roundsOnHttp: 10,
        blocked,
        rateLimited,
        peak,
        reads: reads.map((rows) => rows.length),
        grades: grades.length,
      }),
    );
    assert.equal(rateLimited, 0);
    assert.ok(peak.every((n) => n > 10 && n < 120));
    assert.deepEqual(errors, []);
    const first = en.locator(".answer-review li").first();
    await first.getByRole("button", { name: "Report question" }).click();
    await first.getByRole("button", { name: "Send report" }).click();
    await first.getByText(/Report received/).waitFor();
    await en.reload();
    await en.locator(".answer-review > summary").click();
    await first.getByText(/Report received/).waitFor();
  },
);

test("MC-085 | a 429 Retry-After applies to manual and visibility-triggered reads too", async (t) => {
  const port = await freePort();
  const base = "http://127.0.0.1:" + port;
  const web = new URL("../apps/web/", import.meta.url);
  const require = createRequire(new URL("package.json", web));
  const { createServer } = await import(
    pathToFileURL(require.resolve("vite")).href
  );
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const matchId = randomUUID();
  const participantId = randomUUID();
  const times = [];
  await page.route("**/api/**", (route) => {
    const url = route.request().url();
    const ok = (data) => route.fulfill({ json: { success: true, data } });
    if (url.endsWith("/auth/me"))
      return ok({
        id: randomUUID(),
        username: "fixture",
        displayName: "Test",
        role: "PLAYER",
        guest: true,
      });
    if (url.endsWith("/" + matchId)) {
      times.push(Date.now());
      if (times.length === 1)
        return route.fulfill({
          status: 429,
          headers: { "Retry-After": "2" },
          json: { success: false, error: { code: "RATE_LIMITED" } },
        });
      return ok({
        matchId,
        ruleVersion: "fixture-v1",
        serverTime: new Date().toISOString(),
        startedAt: null,
        endedAt: new Date().toISOString(),
        endReason: "HOST_CANCELLED",
        phase: "CANCELLED",
        ownPhase: "ABANDONED",
        version: 1,
        totalRounds: 5,
        participantCount: 1,
        scoring: null,
        round: null,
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
      });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  await page.goto(base + "/match/" + matchId);
  await page.locator(".match-standalone [role=alert] button").click();
  await page.evaluate(() => {
    window.dispatchEvent(new Event("online"));
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.locator(".match-finish").waitFor();
  assert.equal(times.length, 2);
  assert.ok(times[1] - times[0] >= 2000);
  t.diagnostic("429 cooldown " + (times[1] - times[0]) + "ms");
});

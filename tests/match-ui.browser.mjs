import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import {
  AUTH_SOCKET_NAMESPACE,
  REALTIME_PATH,
} from "../packages/shared/dist/index.js";
import { GAME_PATH, MATCH_STREAM } from "../packages/shared/dist/game.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { config, publishFixture, subcategory } from "./game-engine-fixture.mjs";
import {
  draftFor,
  editorialFixture,
  editorialRequest,
} from "./question-fixture.mjs";
import { until } from "./realtime-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const root = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const { io } = require("socket.io-client");
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };
const reduced = { width: 360, height: 780 };
const screenshots = process.env.MATCH_SCREENSHOT_DIR;
const options = (page) =>
  page.getByRole("group", { name: "Antwortmöglichkeiten" }).getByRole("button");

async function layout(page, name) {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    name + " overflows",
  );
}
async function capture(page, name) {
  await layout(page, name);
  if (!screenshots) return;
  await mkdir(screenshots, { recursive: true });
  await page.screenshot({
    path: join(screenshots, name + ".png"),
    animations: "disabled",
    fullPage: true,
  });
}
async function cookieContext(browser, base, value, preferences) {
  const context = await germanContext(browser, preferences);
  const index = value.indexOf("=");
  await context.addCookies([
    { name: value.slice(0, index), value: value.slice(index + 1), url: base },
  ]);
  return context;
}

test(
  "match UI plays a real scored match, restores it, and protects released answers",
  { timeout: 240000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const users = await editorialFixture(env, origin, "de");
    const db = env.database.db;
    await db.category.update({
      where: { id: users.category.id },
      data: { slug: "wissenschaft", name: "Wissenschaft" },
    });
    const child = await subcategory(db, users.category.id, "physik-fixture");
    await db.category.update({
      where: { id: child.id },
      data: { name: "Physik" },
    });
    await db.playerProfile.update({
      where: { userId: users.editor.id },
      data: {
        displayName: "Nova Atlas",
        avatarRef: "wissenschaft",
        bannerRef: "weltraum",
        accent: "tuerkis",
      },
    });
    const questionText = [
      "Welche Einheit misst die elektrische Spannung?",
      "Welche Grösse beschreibt die Änderung einer Geschwindigkeit pro Zeit?",
      "Welches Teilchen besitzt eine negative elektrische Ladung?",
      "Welche Grösse wird in Newton gemessen?",
    ];
    const choices = [
      ["Volt", "Ampere", "Ohm", "Joule"],
      ["Beschleunigung", "Druck", "Elektrischer Widerstand", "Leistung"],
      ["Elektron", "Proton", "Neutron", "Photon"],
      ["Kraft", "Energie", "Zeit", "Frequenz"],
    ];
    const explanations = [
      "Die elektrische Spannung wird in Volt (V) gemessen.",
      "Die Beschleunigung gibt die Änderung der Geschwindigkeit pro Zeit an.",
      "Elektronen tragen eine negative Elementarladung.",
      "Newton (N) ist die Einheit der Kraft.",
    ];
    const right = new Set(choices.map(([first]) => first));
    for (const [index, text] of questionText.entries()) {
      const draft = draftFor(child.id, text);
      await publishFixture(db, users.editor, users.admin, child.id, {
        ...draft,
        explanation: explanations[index],
        solution: {
          ...draft.solution,
          options: choices[index].map((option, position) => ({
            text:
              option +
              (index === 3 && position === 3
                ? " – Frequenz zählt Schwingungen pro Sekunde und wird in Hertz angegeben."
                : ""),
            correct: position === 0,
          })),
        },
      });
    }
    const records = [];
    const server = await env.node({ GAME_ENGINE_ENABLED: "true" });
    const other = await env.node({ GAME_ENGINE_ENABLED: "true" });
    const call = (backend, user, path, body) =>
      editorialRequest(backend, GAME_PATH + path, {
        body,
        cookie: user.cookie,
        origin,
      });
    const create = async (requirements, invitees = []) => {
      const response = await call(server, users.editor, "", {
        config: config({ categoryIds: [child.id], ...requirements }),
        requestId: randomUUID(),
        invitees,
      });
      assert.equal(response.status, 201, response.code);
      return response.data.matchId;
    };
    const previous = process.env.VITE_API_URL;
    process.env.VITE_API_URL = server.base;
    t.after(() => {
      if (previous === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = previous;
    });
    const vite = await createServer({
      root: fileURLToPath(root),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser({
      bundledChromium: Boolean(screenshots),
    });
    t.after(() => browser.close());
    const context = await cookieContext(
      browser,
      server.base,
      users.editor.cookie,
      { viewport: desktop, hasTouch: true },
    );
    const foreign = await cookieContext(
      browser,
      server.base,
      users.player.cookie,
    );
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    let initialLoad = 0;
    const snapshots = [];

    page.on("response", async (response) => {
      if (
        response.request().method() !== "GET" ||
        !/\/matches\/[\da-f-]+$/.test(response.url()) ||
        !response.ok()
      )
        return;
      const result = await response.json().catch(() => null);
      if (result?.data) snapshots.push(result.data);
    });
    await page.goto(origin + "/dev/match-ui");
    await page.getByRole("heading", { name: "Match-Testlabor" }).waitFor();
    await page.getByLabel("Fragen").fill("5");
    await page.getByRole("button", { name: "Referenzmatch erstellen" }).click();
    await page
      .getByRole("alert")
      .filter({ hasText: "zu wenige freigegebene Fragen" })
      .waitFor();

    const id = await create({
      questionCount: 4,
      preparationMs: 3100,
      revealMs: 5500,
      answerMs: 13000,
    }, [users.admin.id]);
    const matchURL = origin + "/match/" + id;
    const host = "/" + id;
    // A single participant resolves immediately. Use a real second fixture
    // participant to test the locked state and the deadline separately.
    for (const command of ["join", "ready"]) {
      const receipt = await call(server, users.admin, host + "/" + command, { requestId: randomUUID() });
      assert.equal(receipt.status, 201, receipt.code);
    }
    const developerSocket = io(other.base + AUTH_SOCKET_NAMESPACE, {
      path: REALTIME_PATH,
      transports: ["websocket"],
      extraHeaders: { Origin: origin, Cookie: users.player.cookie },
      timeout: 5000,
      reconnection: false,
    });
    t.after(() => developerSocket.disconnect());
    await new Promise((resolve, reject) => {
      developerSocket.once("connect", resolve);
      developerSocket.once("connect_error", reject);
    });
    const rejected = await developerSocket
      .timeout(4000)
      .emitWithAck(MATCH_STREAM.subscribe, { matchId: id, after: 0 });
    assert.deepEqual(rejected, { ok: false });
    developerSocket.disconnect();

    const start = performance.now();
    await page.goto(matchURL);
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    initialLoad = performance.now() - start;
    await page.getByText("Live", { exact: true }).waitFor();
    assert.equal(await page.getByText("Nova Atlas").count(), 1);
    assert.equal(await page.getByText(users.player.username).count(), 0);
    await capture(page, "01-desktop-vorbereitung");

    const visitor = await foreign.newPage();
    await visitor.goto(matchURL);
    await visitor
      .getByRole("heading", { name: "Match nicht verfügbar" })
      .waitFor();
    assert.equal(await visitor.locator(".match-answer").count(), 0);
    await visitor.close();

    await page.getByRole("button", { name: "Bereit melden" }).click();
    await page.getByRole("button", { name: "Match starten" }).click();
    await page.getByRole("heading", { name: "Match startet" }).waitFor();
    assert.equal(await options(page).count(), 0);
    await capture(page, "02-desktop-countdown");

    async function active(number) {
      await page
        .locator(".match-progress strong")
        .filter({ hasText: new RegExp("^" + number + " / 4$") })
        .waitFor();
      await options(page).first().waitFor();
      await until(
        async () =>
          (await options(page).first().getAttribute("aria-disabled")) ===
          "false",
        8000,
      );
      assert.equal(
        await page
          .getByRole("heading", { name: "Richtig", exact: true })
          .count(),
        0,
      );
      assert.equal(await page.locator(".match-resolution, .answer-review").count(), 0);
    }
    function pick(page, correct) {
      return page.locator(".match-answer").filter({
        has: page.locator(".match-option-text").filter({
          hasText: correct
            ? /^(Volt|Beschleunigung|Elektron|Kraft)$/
            : /^(Ampere|Druck|Proton|Energie)$/,
        }),
      });
    }
    async function result(outcome) {
      if (outcome !== "Zeit abgelaufen") {
        const {round} = (await call(other, users.admin, host)).data;
        assert.equal(round.resolution, null);
        const receipt = await call(other, users.admin, host + "/rounds/" + round.id + "/answer", {
          requestId: randomUUID(), optionId: round.question.options[0].id
        });
        assert.equal(receipt.status, 201, receipt.code);
      }
      await page
        .locator(".match-explanation h2")
        .filter({ hasText: new RegExp("^\\s*" + outcome + "\\s*$") })
        .waitFor({ timeout: 22000 })
        .catch(async (error) => {
          t.diagnostic(
            "Observed phases: " +
              JSON.stringify(
                snapshots.map(({ phase, version, round }) => [
                  version,
                  phase,
                  round?.number,
                  round?.phase,
                  round?.resolution?.outcome,
                ]),
              ),
          );
          t.diagnostic(
            "Rendered headings: " +
              JSON.stringify(await page.locator("h1, h2").allTextContents()),
          );
          throw error;
        });
      const question = await page.locator(".match-question h1").textContent();
      assert.equal(
        await page.locator(".match-explanation p:not([role])").textContent(),
        explanations[questionText.indexOf(question)],
      );
      assert.equal(
        await page.locator('.match-answer[data-state="correct"]').count(),
        1,
      );
    }

    await active(1);
    assert.equal(await page.locator(".match-option-text").count(), 4);
    await capture(page, "03-desktop-frage");
    await page.reload();
    await active(1);
    await page.getByText("Live", { exact: true }).waitFor();
    await page.locator(".match-question h1").focus();
    const placement = await pick(page, true).getAttribute("aria-keyshortcuts");
    assert.match(placement, /^[1-4]$/);
    page.on("request", (request) => {
      if (request.method() === "POST" && /\/answer$/.test(request.url()))
        records.push(request.postDataJSON());
    });
    const snapshotBefore = snapshots.at(-1);
    assert.equal(snapshotBefore.scoring.total, 0);
    const sent = performance.now();
    await page.keyboard.down(placement);
    await page.keyboard.down(placement);
    await page.keyboard.up(placement);
    await page
      .getByText("Antwort gespeichert. Warte auf die Auflösung.", {
        exact: true,
      })
      .waitFor();
    const clickMs = performance.now() - sent;
    assert.equal(records.length, 1);
    assert.equal(await page.getByTestId("visual-score").textContent(), "0");
    const response = await call(other, users.editor, host);
    assert.ok(response.data.round.submitted);
    assert.equal(response.data.round.resolution, null);
    assert.equal(response.data.scoring.round, null);
    assert.ok(
      !JSON.stringify(response.data.round.question).match(
        /isCorrect|correctOptionId|explanation/,
      ),
    );
    await capture(page, "04-desktop-antwort-gespeichert");
    await page.reload();
    await page
      .getByText("Antwort gespeichert. Warte auf die Auflösung.", {
        exact: true,
      })
      .waitFor();
    assert.equal(
      await page.locator('.match-answer[data-state="locked"]').count(),
      1,
    );
    await options(page)
      .first()
      .evaluate((button) => button.click());
    assert.equal(records.length, 1);
    await result("Richtig");
    await capture(page, "05-desktop-richtig");
    assert.ok(
      await page
        .getByRole("region", { name: "Punkteaufschlüsselung" })
        .isVisible(),
    );

    await active(2);
    await page.setViewportSize(mobile);
    await capture(page, "11-smartphone-frage");
    // The first delivery fails before commit. Only the identical retry can be sent.
    let failed = false;
    const dehydrate = async (route) => {
      if (!failed) {
        failed = true;
        await route.abort("internetdisconnected");
      } else await route.continue();
    };
    await page.route("**/rounds/*/answer", dehydrate);
    await pick(page, true).tap();
    await page
      .getByRole("alert")
      .filter({ hasText: "Antwortstatus unklar" })
      .waitFor();
    assert.equal(records.length, 2);
    assert.equal(
      await options(page).first().getAttribute("aria-disabled"),
      "true",
    );
    await page
      .getByRole("button", { name: "Dieselbe Antwort erneut senden" })
      .tap();
    await page
      .getByText("Antwort gespeichert. Warte auf die Auflösung.", {
        exact: true,
      })
      .waitFor();
    assert.equal(records.length, 3);
    assert.deepEqual(records[1], records[2]);
    await page.unroute("**/rounds/*/answer", dehydrate);
    await result("Richtig");
    await page.locator(".match-milestone").filter({ hasText: /Combo ×2/ }).waitFor();
    const totalAfterCombo = new Intl.NumberFormat("de-CH").format(
      snapshots.at(-1).scoring.total,
    );
    await until(
      async () =>
        (await page.getByTestId("visual-score").textContent()) ===
        totalAfterCombo,
      3000,
    );
    await capture(page, "12-smartphone-aufloesung");
    await page.setViewportSize(desktop);
    await capture(page, "07-desktop-combo");
    if (screenshots)
      await page.locator(".match-breakdown").screenshot({
        path: join(screenshots, "08-desktop-punkte.png"),
        animations: "disabled",
      });
    await page.setViewportSize({ width: 768, height: 1024 });
    await capture(page, "14-tablet");

    await active(3);
    await page.setViewportSize(desktop);
    await context.setOffline(true);
    await page.getByText("Offline", { exact: true }).waitFor();
    assert.equal(
      await options(page).first().getAttribute("aria-disabled"),
      "true",
    );
    await capture(page, "15-verbindungsunterbrechung");
    await context.setOffline(false);
    await active(3);
    const wrong = await options(page).evaluateAll(
      (buttons, correct) =>
        buttons.findIndex(
          (button) =>
            !correct.includes(
              button.querySelector(".match-option-text").textContent,
            ),
        ),
      [...right],
    );
    assert.ok(wrong >= 0);
    await options(page).nth(wrong).dblclick();
    await page
      .getByText("Antwort gespeichert. Warte auf die Auflösung.", {
        exact: true,
      })
      .waitFor();
    assert.equal(records.length, 4);
    await result("Falsch");
    assert.equal(
      await page.locator('.match-answer[data-state="incorrect"]').count(),
      1,
    );
    await page.getByText("Combo beendet", { exact: true }).waitFor();
    await capture(page, "06-desktop-falsch");

    await active(4);
    for (const width of [
      320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1366, 1440, 1920, 2560,
    ]) {
      await page.setViewportSize({
        width,
        height: width === 1024 ? 600 : width < 768 ? 650 : 900,
      });
      await layout(page, "width " + width);
      assert.ok(
        await options(page)
          .first()
          .evaluate((button) => button.getBoundingClientRect().height >= 44),
      );
    }
    await page.setViewportSize(mobile);
    await page.getByRole("button", { name: "Match-Einstellungen" }).click();
    await page.getByRole("dialog").waitFor();
    await capture(page, "13-smartphone-einstellungen");
    await page.getByLabel("Grafikqualität").selectOption("low");
    await page.getByLabel("Stummschaltung").check();
    await page.getByLabel("Tastaturhinweise und Zifferntasten").uncheck();
    assert.equal(
      await page.locator(".match-shell").getAttribute("data-quality"),
      "low",
    );
    assert.equal(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem("mindclash.audio")).muted,
      ),
      true,
    );
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(
      await page
        .getByRole("button", { name: "Match-Einstellungen" })
        .evaluate((button) => button === document.activeElement),
      true,
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(reduced);
    assert.equal(
      await page
        .locator(".match-question")
        .evaluate((node) => getComputedStyle(node).animationName),
      "none",
    );
    await capture(page, "16-reduced-motion");
    await page.setViewportSize(desktop);
    await result("Zeit abgelaufen");
    await capture(page, "09-desktop-timeout");
    assert.equal(records.length, 4);
    await page.getByRole("heading", { name: "Match abgeschlossen" }).waitFor();
    await page.locator(".match-final-total").waitFor();
    await capture(page, "10-desktop-abschluss");
    const final = (await call(server, users.editor, host + "/result")).data;
    assert.deepEqual(final.own, { correct: 2, incorrect: 1, timeout: 1 });
    assert.ok(final.scoring.own.total > 200);
    assert.match(
      await page.locator(".match-final-total").textContent(),
      new RegExp(String(final.scoring.own.total)),
    );
    assert.ok(
      snapshots.every(
        (value) =>
          value.round?.phase !== "QUESTION_ACTIVE" ||
          (value.round.resolution === null && value.scoring.round === null),
      ),
    );

    const review = page.locator(".answer-review");
    await review.locator("summary").press("Enter");
    assert.equal(await review.locator("li").count(),4);
    await review.getByRole("checkbox").check();
    assert.equal(await review.locator("li").count(),2);
    assert.equal(await review.locator('[data-result="TIMEOUT"] dd').first().innerText(),"Keine Antwort");
    for (const row of await review.locator("li").all()){
      const index = questionText.indexOf(await row.locator("h2").textContent());
      assert.equal(await row.locator("dd").last().innerText(),choices[index][0]);
      assert.equal(await row.locator("p").textContent(),explanations[index]);
    }
    await review.getByRole("checkbox").uncheck();
    await page.setViewportSize(reduced);
    await layout(page, "answer review");
    const a11y = await new AxeBuilder({ page })
      .include(".match-shell")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      a11y.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target }) => target),
      })),
      [],
    );

    const pure = await create({
      scoringStrategy: "PURE_ACCURACY",
      preparationMs: 300,
      answerMs: 3300,
      revealMs: 3300,
    });
    await page.goto(origin + "/match/" + pure);
    await page.getByRole("button", { name: "Bereit melden" }).click();
    await page.getByRole("button", { name: "Match starten" }).click();
    await pick(page, true).click();
    await page.getByRole("region", { name: "Punkteaufschlüsselung" }).waitFor();
    const breakdown = page.getByRole("region", {
      name: "Punkteaufschlüsselung",
    });
    assert.match(await breakdown.textContent(), /\+100/);
    assert.doesNotMatch(await breakdown.textContent(), /Speed|Combo/);
    await page.getByRole("heading", { name: "Match abgeschlossen" }).waitFor();

    const cancelled = await create({});
    await page.goto(origin + "/match/" + cancelled);
    await page.getByRole("heading", { name: "Matchvorbereitung" }).waitFor();
    await page.getByRole("button", { name: "Match verlassen" }).click();
    await page
      .getByRole("button", { name: "Match abbrechen", exact: true })
      .click();
    await page.getByRole("heading", { name: "Match abgebrochen" }).waitFor();
    assert.equal(await options(page).count(), 0);
    assert.equal(
      (await call(server, users.editor, "/" + cancelled)).data.phase,
      "CANCELLED",
    );

    const multiplayer = await create({}, [users.player.id]);
    const member = await foreign.newPage();
    await member.goto(origin + "/match/" + multiplayer);
    await member.getByRole("button", { name: "Einladung annehmen" }).waitFor();
    assert.equal(await member.getByText("Nova Atlas").count(), 0);
    const invitation = (await call(server, users.player, "/" + multiplayer))
      .data;
    assert.equal(invitation.participantCount, 2);
    assert.equal(invitation.presentation.participants.length, 1);
    await member.getByRole("button", { name: "Einladung annehmen" }).click();
    await member.getByText("Nova Atlas", { exact: true }).waitFor();
    await member.getByText("Punktgleichstand", { exact: true }).waitFor();
    await member.getByRole("button", { name: "Match verlassen" }).click();
    await member.getByRole("dialog").waitFor();
    assert.equal(
      await member
        .getByRole("button", { name: "Match abbrechen", exact: true })
        .count(),
      0,
    );
    assert.equal(
      (
        await call(server, users.player, "/" + multiplayer + "/cancel", {
          requestId: randomUUID(),
        })
      ).status,
      403,
    );
    await call(server, users.editor, "/" + multiplayer + "/cancel", {
      requestId: randomUUID(),
    });
    await member.keyboard.press("Escape");
    await member.getByRole("heading", { name: "Match abgebrochen" }).waitFor();
    await member.close();

    console.log(
      JSON.stringify({
        browser: process.env.TEST_BROWSER ?? "chromium",
        preparationNavigationMs: Math.round(initialLoad),
        keyboardToAcknowledgementMs: Math.round(clickMs),
        snapshots: snapshots.length,
        checkedWidths: 13,
        axeViolations: 0,
      }),
    );
  },
);

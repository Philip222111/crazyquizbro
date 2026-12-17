import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { loginCookie } from "./profile-fixture.mjs";
import {
  authEnvironment,
  credentials,
  registerVerified,
} from "./auth-fixture.mjs";
import { launchBrowser } from "./browser-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test(
  "name moderation with authenticated fixtures, localized dialogs and reversible decisions",
  { timeout: 120000 },
  async (t) => {
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const path = origin + "/settings?bereich=Konto";
    const env = await authEnvironment(t, origin, { RATE_LIMIT_MAX: "500" });
    const { db } = env.database;
    const { player, admin, editor } = await editorialFixture(env, origin, "de");
    async function openReport(targetId) {
      await db.userSettings.update({
        where: { userId: targetId },
        data: { profileVisibility: "PUBLIC" },
      });
      const reports = "/api/v1/profiles/" + targetId + "/reports";
      const reportOptions = { cookie: editor.cookie, origin };
      const {
        data: { nameVersion },
      } = await editorialRequest(
        env.server,
        reports + "/options",
        reportOptions,
      );
      const report = await editorialRequest(env.server, reports, {
        ...reportOptions,
        body: { reason: "NAME", detail: "Isolierte Testmeldung", nameVersion },
      });
      assert.equal(report.status, 201);
      return db.nameCase.findUniqueOrThrow({
        where: {
          targetId_version: { targetId: targetId, version: nameVersion },
        },
      });
    }
    const entry = await openReport(player.id);
    const vite = await createServer({
      root: fileURLToPath(web),
      define: {
        "import.meta.env.VITE_API_URL": JSON.stringify(env.server.base),
      },
      server: { host: "127.0.0.1", port, strictPort: true, hmr: false },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    async function pageFor(who) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      });
      const [name, value] = who.cookie.split("=");
      await context.addCookies([{ name, value, url: origin, httpOnly: true }]);
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      return page;
    }
    const plain = await pageFor(player);
    await plain.goto(path);
    await plain.getByRole("heading", { name: "Aktive Sitzungen" }).waitFor();
    assert.equal(
      await plain
        .getByRole("button", { name: "Spielernamen moderieren" })
        .count(),
      0,
    );
    await plain.close();
    const page = await pageFor(admin);
    const button = (name) => page.getByRole("button", { name, exact: true });
    const tab = (name) => page.getByRole("tab", { name, exact: true });
    const panel = page.locator(".names-panel");
    const dialog = page.locator(".names-panel dialog[open]");
    async function fit() {
      assert.equal(
        await panel.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
    }
    const reason = "Isolierte Testentscheidung";
    async function submit() {
      await dialog.getByLabel("Begründung", { exact: true }).fill(reason);
      await dialog.locator('button[type="submit"]').click();
      await panel.getByText("Änderung gespeichert.", { exact: true }).waitFor();
    }
    for (const [language, title] of [
      ["en", "Moderate player names"],
      ["fr", "Modérer les noms des joueurs"],
      ["it", "Modera i nomi dei giocatori"],
      ["es", "Moderar nombres de jugadores"],
      ["pt", "Moderar nomes de jogadores"],
      ["de", "Spielernamen moderieren"],
    ]) {
      await db.userSettings.update({
        where: { userId: admin.id },
        data: { language },
      });
      await page.goto(path);
      const launch = button(title);
      await launch.click();
      await panel.locator("article").waitFor();
      await fit();
      assert.equal(await panel.getByRole("tab").count(), 3);
      if (language === "de") break;
      await page.keyboard.press("Escape");
      await panel.waitFor({ state: "hidden" });
      assert.ok(await launch.evaluate((el) => document.activeElement === el));
    }
    await panel.getByText("Meldende Konten · 1").waitFor();
    assert.ok(!(await panel.innerText()).includes(editor.id));
    if (browser.browserType().name() === "chromium") {
      const audit = await new AxeBuilder({ page })
        .include(".names-panel")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      assert.deepEqual(
        audit.violations.map((v) => v.id),
        [],
      );
    }
    await button("Umbenennen").click();
    await dialog.getByRole("combobox").selectOption("BOTH");
    await submit();
    await tab("Geschlossen").click();
    await button("Namenshistorie").click();
    await panel.getByText(reason, { exact: true }).waitFor();
    await button("Umbenennung rückgängig machen").click();
    await submit();
    await panel.getByText("Rückgängig gemacht", { exact: true }).waitFor();
    assert.equal(
      (await db.nameCase.findUniqueOrThrow({ where: { id: entry.id } })).status,
      "UNDONE",
    );
    assert.equal(
      (await db.user.findUniqueOrThrow({ where: { id: player.id } })).username,
      player.username,
    );
    await tab("Namensregeln").click();
    const term = "safeexample";
    await panel.getByLabel("Regeltyp", { exact: true }).selectOption("ALLOW");
    await panel.getByLabel("Begriff", { exact: true }).fill(term);
    await button("Begriff hinzufügen").click();
    await submit();
    await panel.getByRole("searchbox").fill(term);
    await fit();
    await page.setViewportSize({ width: 1366, height: 860 });
    await button(term + " entfernen").click();
    await submit();
    await panel.getByText("Keine Einträge.", { exact: true }).waitFor();
    await fit();
    assert.equal(await db.nameRuleOverride.count({ where: { term } }), 0);
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });

    // A separate moderator may dismiss a case but cannot change global policy.
    const mod = credentials();
    await registerVerified(env.server, mod, origin);
    await db.user.update({
      where: { username: mod.username },
      data: { role: "MODERATOR" },
    });
    const target = credentials();
    await registerVerified(env.server, target, origin);
    const { id } = await db.user.findUniqueOrThrow({
      where: { username: target.username },
    });
    const second = await openReport(id);
    const staff = await pageFor({
      cookie: await loginCookie(env.server, mod, origin),
    });
    await staff.goto(path);
    await staff
      .getByRole("button", { name: "Spielernamen moderieren" })
      .click();
    const view = staff.locator(".names-panel");
    const reject = view.getByRole("button", { name: "Ablehnen", exact: true });
    await reject.click();
    assert.equal(await view.locator('[role="tab"]').count(), 2);
    const form = view.locator("dialog[open] form");
    await form.getByLabel("Begründung", { exact: true }).fill(reason);
    // An intervening update blocks the stale decision and preserves the input.
    await db.nameCase.update({
      where: { id: second.id },
      data: { priority: 1 },
    });
    await form.locator('button[type="submit"]').click();
    await form.getByRole("alert").waitFor();
    assert.equal(
      await form.getByLabel("Begründung", { exact: true }).inputValue(),
      reason,
    );
    await staff.keyboard.press("Escape");
    await view.getByRole("button", { name: "Erneut laden" }).click();
    await view.getByText("Vertiefte Prüfung").waitFor();
    await reject.click();
    await form.getByLabel("Begründung", { exact: true }).fill(reason);
    await form.locator('button[type="submit"]').click();
    await view.getByText("Änderung gespeichert.", { exact: true }).waitFor();
    assert.equal(
      (await db.nameCase.findUniqueOrThrow({ where: { id: second.id } }))
        .status,
      "REJECTED",
    );
    assert.equal(
      (await db.user.findUniqueOrThrow({ where: { id } })).username,
      target.username,
    );
  },
);

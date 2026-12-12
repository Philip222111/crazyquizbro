import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";
import { testCatalogDirectory } from "./test-catalog-directory.mjs";
import { privateCatalogDirectory } from "../apps/server/dist/admin/questions/solo-catalog.js";
import { localEditorialCatalog } from "../apps/server/dist/config/local-editorial.js";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  editorialFixture,
  editorialRequest,
  draftFor,
} from "./question-fixture.mjs";
import { freePort } from "./system-fixture.mjs";
import { launchBrowser, germanPage } from "./browser-fixture.mjs";
import { loginCookie } from "./profile-fixture.mjs";
import { PrismaService } from "../apps/server/dist/database/prisma.service.js";
import { proxy, until } from "./realtime-fixture.mjs";

test("solo configuration defaults off and refuses production, nonlocal origins, binds and database targets", () => {
  assert.throws(() => privateCatalogDirectory("relative"));
  assert.throws(() =>
    privateCatalogDirectory(fileURLToPath(new URL("../", import.meta.url))),
  );
  const env = {
    NODE_ENV: "development",
    LOCAL_SOLO_EDITORIAL: "true",
    LOCAL_SOLO_CATALOG: "a".repeat(64),
    DATABASE_URL: "postgresql://test@localhost/mindclash_dev",
  };
  const local = (e) =>
    localEditorialCatalog(e, "127.0.0.1", ["http://localhost:5173"]);
  assert.equal(local({ ...env, LOCAL_SOLO_EDITORIAL: undefined }), undefined);
  assert.equal(local(env), env.LOCAL_SOLO_CATALOG);
  for (const value of ["production", "test", undefined])
    assert.throws(() => local({ ...env, NODE_ENV: value }));
  assert.throws(() =>
    local({ ...env, DATABASE_URL: "postgresql://test@localhost/production" }),
  );
  assert.throws(() =>
    local({
      ...env,
      DATABASE_URL: "postgresql://test@db.internal/mindclash_dev",
    }),
  );
  assert.throws(() =>
    localEditorialCatalog(env, "0.0.0.0", ["http://localhost:5173"]),
  );
  assert.throws(() =>
    localEditorialCatalog(env, "127.0.0.1", ["https://example.test"]),
  );
});

test(
  "administration journey spans MFA, user and category management, two editorial workflows, content health and audit",
  { timeout: 150000 },
  async (t) => {
    const port = await freePort(),
      origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const { admin, editor, player, category } = await editorialFixture(
      env,
      origin,
      "de",
    );
    // editorialFixture signs in three separate accounts and confirms TOTP for both privileged roles.
    const api = (target, who, path, body, method) =>
      editorialRequest(target, path, {
        origin,
        cookie: who?.cookie,
        body,
        method,
      });
    const apiRoot = "/api/v1/admin";
    const reason = "Zusammenhängende isolierte Administrationsabnahme";
    const userPath = apiRoot + "/users/" + player.id;
    const passwordOnly = {
      cookie: await loginCookie(env.server, admin, origin),
    };
    assert.equal((await api(env.server, passwordOnly, userPath)).status, 403);
    assert.equal((await api(env.server, editor, userPath)).status, 403);
    const note = await api(env.server, admin, userPath + "/actions", {
      action: "note",
      reason,
    });
    assert.equal(note.status, 201, note.code);
    const detail = await api(env.server, admin, userPath);
    assert.equal(detail.status, 200);
    assert.equal(detail.data.user.id, player.id);
    assert.ok(
      detail.data.history.some(
        (event) =>
          event.actorId === admin.id &&
          event.action === "note" &&
          event.reason === reason,
      ),
    );
    const db = env.database.db;
    const databaseUrl = new URL(env.database.databaseUrl);
    const connection = await proxy(
      t,
      Number(databaseUrl.port),
      databaseUrl.hostname,
    );
    databaseUrl.port = String(connection.port);
    const recovering = new PrismaService(
      { database: databaseUrl.href, environment: "production" },
      { event() {} },
    );
    t.after(() => recovering.onApplicationShutdown());
    connection.pause();
    await recovering.onModuleInit();
    assert.throws(() => recovering.db, /readiness check/);
    connection.resume();
    await until(async () => (await recovering.status()) === "available");
    assert.equal(await recovering.db.question.count(), 0);
    const createdCategory = await api(
      env.server,
      admin,
      apiRoot + "/categories",
      {
        name: "Unterwelt",
        slug: "editorial-test-child",
        description: "Isolierter Test",
        iconRef: "book",
        themeColor: "#aabbcc",
        parentId: category.id,
        sortOrder: 0,
        active: true,
        reason,
      },
    );
    assert.equal(createdCategory.status, 201, createdCategory.code);
    const child = createdCategory.data;
    const identity = (key, revision) => ({
      key: "de.editorial-test." + key,
      world: "editorial-test",
      category: child.slug,
      revision,
    });
    function draft(text) {
      const d = draftFor(child.id, text);
      return {
        ...d,
        language: "de-ch",
        sources: d.sources.map((s) => ({ ...s, status: "TO_CHECK" })),
        solution: {
          format: "MULTIPLE_CHOICE",
          options: [
            ...d.solution.options,
            { text: "Dritte Option", correct: false },
            { text: "Vierte Option", correct: false },
          ],
        },
      };
    }
    const certified = draft(
      "Welche Option wurde für diesen lokalen Test belegt?",
    );
    const pending = draft("Welche Testfrage hat keinen Einzelnachweis?");
    const version2 = {
      ...certified,
      explanation:
        "Die erste Option ist gemäss isoliertem Prüfnachweis korrekt.",
    };
    const base = {
      schemaVersion: 1,
      questions: [certified, pending],
      content: [identity("belegt", 1), identity("offen", 1)],
    };
    const revision = {
      schemaVersion: 1,
      questions: [version2],
      content: [identity("belegt", 2)],
    };
    const bytes = JSON.stringify({
      commit: "a".repeat(40),
      base: [base],
      revisions: [revision],
      evidence: {
        [identity("belegt", 2).key]: certified.sources[0].description,
      },
    });
    const pin = createHash("sha256").update(bytes).digest("hex"),
      dir = await testCatalogDirectory(t),
      file = join(dir, pin + ".json");
    await writeFile(file, bytes, { flag: "wx", mode: 0o600 });
    const server = await env.node({
      MINDCLASH_PRIVATE_CATALOG_DIR: dir,
      LOCAL_SOLO_EDITORIAL: "true",
      LOCAL_SOLO_CATALOG: pin,
      NODE_ENV: "development",
    });
    const url = "/api/v1/admin/local-editorial";
    const decision = (entries, action = "approve") => ({
      entries,
      action,
      catalog: pin,
      confirmed: true,
      batchId: randomUUID(),
      reason: "Ausdrückliche isolierte Testentscheidung",
    });
    const probe = decision([{ id: randomUUID(), version: 1 }]);
    assert.equal((await api(env.server, admin, url)).data.enabled, false);
    assert.equal(
      (await api(env.server, admin, url + "/decision", probe)).status,
      403,
    );
    for (const who of [passwordOnly, player, editor]) {
      assert.equal((await api(server, who, url)).status, 403);
      assert.equal(
        (await api(server, who, url + "/decision", probe)).status,
        403,
      );
    }
    assert.equal((await api(server, null, url)).status, 401);
    assert.equal(
      (
        await api(server, admin, url + "/decision", {
          ...probe,
          confirmed: false,
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await api(server, admin, url + "/decision", {
          ...probe,
          entries: Array.from({ length: 26 }, () => ({
            id: randomUUID(),
            version: 1,
          })),
        })
      ).status,
      400,
    );

    const root = new URL("../apps/web/", import.meta.url);
    const require = createRequire(new URL("package.json", root));
    const { createServer } = await import(
      pathToFileURL(require.resolve("vite")).href
    );
    const prev = process.env.VITE_API_URL;
    process.env.VITE_API_URL = server.base;
    t.after(() => {
      if (prev === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = prev;
    });
    const vite = await createServer({
      root: fileURLToPath(root),
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await vite.listen();
    t.after(() => vite.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await germanPage(browser);
    page.setDefaultTimeout(12000);
    // This session belongs exclusively to the test stack created above.
    const [name, value] = admin.cookie.split("=");
    await page
      .context()
      .addCookies([{ name, value, url: origin, httpOnly: true }]);
    // Let the real API commit the first batch. Substitute a gateway error only
    // on the reply to the browser, then inspect the server's actual retry result.
    async function interruptFirstReply(path) {
      const calls = [];
      await page.route("**/api/v1/admin/" + path, async (route) => {
        const req = route.request();
        if (req.method() !== "POST" || calls.length >= 2)
          return route.continue();
        const response = await route.fetch();
        const payload = await response.json();
        calls.push({
          body: req.postData(),
          owner: await req.headerValue("x-mindclash-account"),
          status: response.status(),
          data: payload.data,
        });
        if (calls.length === 1) {
          return route.fulfill({
            response,
            status: 503,
            json: { success: false, error: { code: "SERVICE_UNAVAILABLE" } },
          });
        }
        return route.fulfill({ response });
      });
      return calls;
    }
    async function verifyReplay(calls, auditAction) {
      assert.equal(calls.length, 2);
      const [saved, retry] = calls;
      assert.equal(retry.body, saved.body);
      assert.equal(saved.owner, admin.id);
      assert.equal(retry.owner, admin.id);
      assert.equal(saved.status, 201);
      assert.equal(retry.status, 201);
      assert.equal(saved.data.replayed, false);
      assert.deepEqual(retry.data, { ...saved.data, replayed: true });
      const body = JSON.parse(saved.body);
      assert.ok(body.batchId);
      assert.equal(
        await db.adminAuditEvent.count({
          where: {
            actorId: admin.id,
            resourceId: body.batchId,
            action: auditAction,
          },
        }),
        1,
      );
      return body;
    }
    const importAttempts = await interruptFirstReply(
      "questions/import/confirm",
    );
    const decisionAttempts = await interruptFirstReply(
      "local-editorial/decision",
    );
    await page.goto(origin + "/admin/questions/local");
    const confirmImport = page.getByRole("button", {
      name: "Basis und Folgerevisionen importieren",
    });
    const importPath = "**/api/v1/admin/questions/import/confirm";
    for (const [status, code] of [
      [403, "FORBIDDEN"],
      [409, "CONFLICT"],
      [429, "RATE_LIMITED"],
    ]) {
      let attempts = 0;
      const rejectImport = async (route) => {
        attempts++;
        await route.fulfill({
          status,
          headers: {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
          },
          json: { success: false, error: { code } },
        });
      };
      await page.route(importPath, rejectImport);
      await page.getByRole("button", { name: "Importvorschau öffnen" }).click();
      await confirmImport.click();
      await page.getByRole("alert").waitFor();
      assert.equal(
        attempts,
        1,
        "Unexpected automatic retry after HTTP " + status,
      );
      await page.unroute(importPath, rejectImport);
    }
    await page.getByRole("button", { name: "Importvorschau öffnen" }).click();
    await page
      .getByRole("button", { name: "Basis und Folgerevisionen importieren" })
      .click();
    const select = page.getByRole("button", {
      name: "Alle 1 geeigneten Revisionen auswählen",
    });
    await select.waitFor();
    await verifyReplay(importAttempts, "question-import");
    let ws = (await api(server, admin, url)).data;
    const one = ws.rows.find((r) => r.action === "approve"),
      other = ws.rows.find((r) => r.key === identity("offen", 1).key);
    assert.ok(one);
    assert.equal(other.action, "blocked");
    const invalid = decision([
      { id: other.id, version: other.version },
      { id: one.id, version: one.version - 1 },
    ]);
    assert.deepEqual(
      (await api(server, admin, url + "/decision", invalid)).data.results.map(
        (r) => r.status,
      ),
      ["excluded", "excluded"],
    );
    await select.click();
    await page
      .getByLabel("Begründung", { exact: true })
      .fill("Isolierten Einzelnachweis persönlich geprüft");
    await page.getByLabel(/Ich habe die angegebenen/).check();
    await page
      .getByRole("button", { name: "Ausgewählte Revisionen lokal freigeben" })
      .click();
    await page.getByText(/1 Versionen bearbeitet/).waitFor();
    const approved = await verifyReplay(decisionAttempts, "local-solo-batch");
    assert.equal(
      (
        await api(server, admin, url + "/decision", {
          ...approved,
          reason: "Eine andere Begründung",
        })
      ).status,
      409,
    );
    ws = (await api(server, admin, url)).data;
    const release = ws.rows.find((r) => r.action === "publish");
    assert.equal(release.version, one.version + 1);
    assert.equal(
      (
        await editorialRequest(server, one.id + "/decision", {
          origin,
          cookie: admin.cookie,
          body: {
            action: "publish",
            version: release.version,
            reason: "Isolierter regulärer Versuch",
          },
        })
      ).status,
      403,
    );
    await select.click();
    await page
      .getByLabel("Begründung", { exact: true })
      .fill("Ausgewählte Testrevision lokal veröffentlichen");
    await page.getByLabel(/Ich bestätige die lokale Veröffentlichung/).check();
    await page
      .getByRole("button", { name: "Ausgewählte Revisionen veröffentlichen" })
      .click();
    await page.getByText(/1 lokal veröffentlicht/).waitFor();
    assert.equal(await recovering.status(), "unavailable");
    assert.throws(() => recovering.db, /readiness check/);
    const productionCheck = new PrismaService(
      { database: env.database.databaseUrl, environment: "production" },
      { event() {} },
    );
    try {
      await assert.rejects(productionCheck.onModuleInit(), /Produktionsstart/);
    } finally {
      await productionCheck.onApplicationShutdown();
    }
    assert.equal(
      (
        await api(
          server,
          admin,
          url + "/decision",
          decision([{ id: one.id, version: release.version }], "publish"),
        )
      ).data.results[0].status,
      "excluded",
    );
    assert.equal(
      (await db.questionReview.findMany({ where: { questionId: one.id } }))
        .length,
      1,
    );
    for (const action of [
      "local-solo-approve",
      "local-solo-publish",
      "local-source-attestation",
      "question-submit",
    ])
      assert.equal(
        await db.adminAuditEvent.count({
          where: {
            action,
            resourceId: one.id + ":" + release.version,
            actorId: admin.id,
          },
        }),
        1,
      );
    assert.equal(await db.question.count(), 2);
    await page.getByRole("button", { name: "Importvorschau öffnen" }).click();
    await page
      .getByRole("button", { name: "Basis und Folgerevisionen importieren" })
      .click();
    await page
      .getByText(/Beide Wiederholungen ohne weitere Schreibvorgänge/)
      .waitFor();
    assert.equal(await db.questionImportBatch.count(), 2);
    // The second account authors the standard question. The admin who used the
    // local workflow above inspects the source, reviews and publishes this revision.
    const standard = draftFor(
      child.id,
      "Welches Ergebnis ergibt die Addition von zwei und drei?",
    );
    standard.solution.options = [
      { text: "Fünf", correct: true },
      { text: "Sechs", correct: false },
    ];
    standard.explanation = "Zwei und drei zusammen ergeben fünf.";
    const authored = await api(server, editor, "", {
      draft: standard,
      reason,
    });
    assert.equal(authored.status, 201, authored.code);
    const standardId = authored.data.id;
    const revisedSource = {
      ...standard.sources[0],
      description: "Eigener Nachweis durch Addition zweier Summanden.",
    };
    const edited = await api(
      server,
      editor,
      standardId,
      {
        version: authored.data.version,
        draft: { ...standard, sources: [revisedSource] },
        reason,
      },
      "PATCH",
    );
    assert.equal(edited.status, 200, edited.code);
    const version = edited.data.version;
    assert.equal(version, authored.data.version + 1);
    const inspected = await api(server, admin, standardId);
    assert.equal(inspected.status, 200, inspected.code);
    assert.deepEqual(inspected.data.editorial.sources, [revisedSource]);
    const decide = (who, action) =>
      api(server, who, standardId + "/decision", {
        action,
        version,
        reason,
      });
    assert.equal((await decide(editor, "submit")).data.status, "IN_REVIEW");
    assert.equal((await decide(editor, "approve")).status, 403);
    assert.equal((await decide(admin, "approve")).data.status, "APPROVED");
    assert.equal((await decide(admin, "publish")).data.status, "PUBLISHED");

    const health = await api(server, admin, apiRoot + "/content-health");
    assert.equal(health.status, 200, health.code);
    assert.equal(
      health.data.categories.find((row) => row.id === child.id)?.published,
      2,
    );
    const published = await api(server, admin, standardId);
    assert.equal(published.data.publishedVersion, version);
    for (const [action, resourceId] of [
      ["note", player.id],
      ["create", child.id],
      ["local-solo-publish", one.id + ":" + release.version],
      ["question-approve", standardId],
      ["question-publish", standardId],
    ]) {
      const audit = await api(
        server,
        admin,
        apiRoot + "/audit-log?actorId=" + admin.id + "&action=" + action,
      );
      assert.equal(audit.status, 200, audit.code);
      assert.ok(
        audit.data.items.some(
          (event) =>
            event.actorId === admin.id &&
            event.resourceId === resourceId &&
            event.action === action,
        ),
        action,
      );
    }
    assert.equal(
      (await api(server, player, apiRoot + "/audit-log")).status,
      403,
    );

    await editorialRequest(server, one.id + "/decision", {
      origin,
      cookie: admin.cookie,
      body: {
        action: "archive",
        version: release.version,
        reason: "Isolierte Archivprüfung",
      },
    });
    assert.equal(
      (
        await api(
          server,
          admin,
          url + "/decision",
          decision([{ id: one.id, version: release.version }], "publish"),
        )
      ).data.results[0].status,
      "excluded",
    );
    assert.equal(
      (await db.question.findUniqueOrThrow({ where: { id: one.id } }))
        .publishedVersion,
      null,
    );
  },
);

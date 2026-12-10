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
  assert.throws(() => privateCatalogDirectory(fileURLToPath(new URL("../", import.meta.url))));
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
  "browser imports and replays, confirms a pinned solo review, publishes independently selected versions and preserves audit",
  { timeout: 150000 },
  async (t) => {
    const port = await freePort(),
      origin = "http://127.0.0.1:" + port;
    const env = await authEnvironment(t, origin);
    const { admin, editor, player, category } = await editorialFixture(env, origin, "de");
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
    const child = await db.category.create({
      data: {
        name: "Unterwelt",
        slug: "editorial-test-child",
        description: "Isolierter Test",
        iconRef: "book",
        themeColor: "#aabbcc",
        parentId: category.id,
      },
    });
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
    const api = (target, who, path, body) =>
      editorialRequest(target, path, { origin, cookie: who?.cookie, body });
    const bare = { cookie: await loginCookie(server, admin, origin) };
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
    for (const who of [bare, player, editor]) {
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
    await page.goto(origin + "/admin/questions/local");
    await page.getByRole("button", { name: "Importvorschau öffnen" }).click();
    await page
      .getByRole("button", { name: "Basis und Folgerevisionen importieren" })
      .click();
    const select = page.getByRole("button", {
      name: "Alle 1 geeigneten Revisionen auswählen",
    });
    await select.waitFor();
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
    const approvePayload = page.waitForRequest(
      (r) =>
        r.url().endsWith("/local-editorial/decision") && r.method() === "POST",
    );
    await page
      .getByRole("button", { name: "Ausgewählte Revisionen lokal freigeben" })
      .click();
    const approveRequest = await approvePayload;
    const approved = approveRequest.postDataJSON();
    assert.equal((await approveRequest.response()).status(), 201);
    await page.getByText(/1 Versionen bearbeitet/).waitFor();
    assert.equal(
      (await api(server, admin, url + "/decision", approved)).data.replayed,
      true,
    );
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

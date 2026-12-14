import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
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

    async function verifyReplay(path, body, auditAction) {
      const saved = await api(server, admin, path, body);
      const retry = await api(server, admin, path, body);
      assert.equal(saved.status, 201, saved.code);
      assert.equal(retry.status, 201, retry.code);
      assert.equal(saved.data.replayed, false);
      assert.deepEqual(retry.data, { ...saved.data, replayed: true });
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
      return saved.data;
    }
    const importPath = apiRoot + "/questions/import";
    let ws = (await api(server, admin, url)).data;
    const expectedBatches = [...ws.base, ...ws.revisions];
    for (const batch of expectedBatches) {
      const preview = await api(server, admin, importPath + "/preview", batch);
      assert.equal(preview.status, 201, preview.code);
      assert.equal(preview.data.rows.length, batch.content.length);
      assert.ok(preview.data.rows.every((r) => r.valid));
      const applied = await verifyReplay(
        importPath + "/confirm",
        { ...batch, reason, batchId: randomUUID() },
        "question-import",
      );
      assert.equal(applied.items.length, batch.content.length);
      const repeat = await api(server, admin, importPath + "/preview", batch);
      assert.ok(repeat.data.rows.every((r) => r.action === "skip"));
    }

    ws = (await api(server, admin, url)).data;
    const one = ws.rows.find((r) => r.action === "approve"),
      other = ws.rows.find((r) => r.key === identity("offen", 1).key);
    assert.ok(one);
    assert.equal(other.action, "blocked");
    const invalid = decision([
      { id: other.id, version: other.version },
      { id: one.id, version: one.version - 1 },
    ]);
    const rejected = await api(server, admin, url + "/decision", invalid);
    assert.deepEqual(
      rejected.data.results.map((r) => r.status),
      ["excluded", "excluded"],
    );

    const approved = decision([{ id: one.id, version: one.version }]);
    await verifyReplay(url + "/decision", approved, "local-solo-batch");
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
    const publishedLocal = await api(
      server,
      admin,
      url + "/decision",
      decision([{ id: one.id, version: release.version }], "publish"),
    );
    assert.equal(publishedLocal.status, 201, publishedLocal.code);
    assert.equal(publishedLocal.data.results[0].status, "PUBLISHED");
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

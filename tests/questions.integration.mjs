import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createRequire } from "node:module";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  editorialFixture,
  editorialRequest,
  editorialReason as reason,
  draftFor,
} from "./question-fixture.mjs";
import { QuestionsService } from "../apps/server/dist/modules/questions/questions.module.js";
import { Public } from "./question-public-probe.mjs";

test(
  "roles, quality, review, independent publication, preserved release, import and audit",
  { timeout: 100000 },
  async (t) => {
    const env = await authEnvironment(t);
    const { server, database } = env;
    const { editor, admin, player, category } = await editorialFixture(env);
    const draftCategory = await database.db.category.create({
      data: {
        slug: "editorial-draft-category",
        name: "Kategorie der Arbeitsfassung",
        description: "Isolierte Testkategorie",
        iconRef: "book",
        themeColor: "#aabbee",
        parentId: category.id,
      },
    });
    const request = (who, path, body, method) =>
      editorialRequest(server, path, { cookie: who?.cookie, body, method });
    const getDashboard = () => request(admin, "/api/v1/admin/dashboard");
    const getContentHealth = () =>
      request(admin, "/api/v1/admin/content-health");
    const draft = draftFor(category.id);
    assert.equal((await request(null, "")).status, 401);
    assert.equal((await request(player, "")).status, 403);
    assert.equal(
      (await request(player, "export", { status: "DRAFT", reason })).status,
      403,
    );
    assert.equal(
      (
        await request(editor, "", {
          draft: { ...draft, difficulty: "IMPOSSIBLE" },
          reason,
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await request(editor, "", {
          draft: { ...draft, categoryId: randomUUID() },
          reason,
        })
      ).status,
      400,
    );
    assert.equal(
      (await request(editor, "", { draft, status: "PUBLISHED", reason }))
        .status,
      400,
    );
    assert.equal(
      (
        await editorialRequest(server, "", {
          cookie: editor.cookie,
          body: { draft, reason },
          csrf: false,
        })
      ).status,
      403,
    );
    const result = await request(editor, "", { draft, reason });
    assert.equal(result.status, 201);
    const id = result.data.id;
    const decision = (who, action, version, remaining = {}) =>
      request(who, id + "/decision", { action, version, reason, ...remaining });
    const edit = (version, data) =>
      request(editor, id, { version, draft: data, reason }, "PATCH");
    assert.equal(
      (await request(editor, "?q=Testantwort")).data.items[0].id,
      id,
    );
    assert.doesNotMatch(
      JSON.stringify((await request(editor, "")).data),
      /"isCorrect"\s*:|"editorial"\s*:|Erste Option/,
    );
    const quality = await request(editor, "validate", { draft, reason });
    assert.equal(quality.data.candidates[0].exact, true);
    assert.equal((await decision(editor, "publish", 1)).status, 403);
    assert.equal((await decision(editor, "submit", 1)).status, 201);
    assert.equal(
      (await decision(admin, "request-changes", 1)).data.status,
      "CHANGES_REQUESTED",
    );
    assert.equal(
      (await edit(1, { ...draft, text: "Welche Prüfantwort ist korrekt?" }))
        .data.version,
      2,
    );
    assert.equal((await edit(1, draft)).status, 409);
    assert.equal(
      (await decision(editor, "submit", 2)).data.status,
      "IN_REVIEW",
    );
    const concurrent = await Promise.all([
      decision(admin, "approve", 2),
      decision(admin, "approve", 2),
    ]);
    assert.deepEqual(
      concurrent.map((reply) => reply.status).sort(),
      [201, 409],
    );
    const beforeRelease = (await getDashboard()).data;
    assert.equal(beforeRelease.publishedQuestions, 0);
    assert.equal(
      (await decision(admin, "publish", 2)).data.status,
      "PUBLISHED",
    );
    assert.equal(
      (await request(admin, id)).headers.get("cache-control"),
      "no-store",
    );
    assert.equal(
      (
        await edit(2, {
          ...draft,
          text: "Neue Arbeitsfassung",
          categoryId: draftCategory.id,
        })
      ).data.version,
      3,
    );
    const historic = await request(admin, id + "/versions/2");
    assert.equal(historic.data.status, "PUBLISHED");
    assert.equal(historic.data.text, "Welche Prüfantwort ist korrekt?");
    const require = createRequire(
      new URL("../apps/server/package.json", import.meta.url),
    );
    assert.ok(require.resolve("@prisma/client"));
    const internal = new QuestionsService(
      { db: database.db },
      {
        requestTimeoutMs: 3000,
        pagination: { defaultLimit: 20, maxLimit: 50, maxPage: 1000 },
      },
    );
    assert.equal(
      (await internal.selectPublished({ categoryId: category.id }))[0].version,
      2,
    );
    assert.equal(
      internal.toPublic(
        (await internal.selectPublished({ categoryId: category.id }))[0],
      ).options[0].isCorrect,
      undefined,
    );
    const released = await request(
      editor,
      "?status=PUBLISHED&difficulty=EASY&rootId=" + category.id,
    );
    assert.equal(released.status, 200);
    assert.equal(released.data.items[0].version, 2);
    assert.equal(released.data.items[0].category.id, category.id);
    assert.equal(
      released.data.items[0].text,
      "Welche Prüfantwort ist korrekt?",
    );
    assert.doesNotMatch(
      JSON.stringify(released.data),
      /"isCorrect"\s*:|"editorial"\s*:|Erste Option/,
    );
    const drafts = await request(
      editor,
      "?status=DRAFT&categoryId=" + draftCategory.id + "&sort=oldest",
    );
    assert.equal(drafts.status, 200);
    assert.equal(drafts.data.items[0].version, 3);
    assert.deepEqual(drafts.data.items[0].category, {
      id: draftCategory.id,
      name: draftCategory.name,
      slug: draftCategory.slug,
      parent: { id: category.id, name: category.name, slug: category.slug },
    });
    const dashboard = await getDashboard();
    assert.equal(dashboard.data.publishedQuestions, 1);
    assert.equal(
      dashboard.data.emptyPublishedCategories,
      beforeRelease.emptyPublishedCategories - 1,
    );
    const contentHealth = (await getContentHealth()).data;
    // The pinned release belongs directly to a root, outside the training pool.
    assert.equal(contentHealth.playableQuestions, 0);
    const health = contentHealth.categories;
    assert.equal(health.find((row) => row.id === category.id).published, 1);
    assert.equal(
      health.find((row) => row.id === draftCategory.id).published,
      0,
    );
    assert.equal(
      health.find((row) => row.id === draftCategory.id).questions,
      1,
    );
    const releaseFile = await request(admin, "export", {
      ids: [id],
      status: "PUBLISHED",
      reason,
    });
    assert.equal(releaseFile.status, 201);
    assert.equal(releaseFile.data.versions[0].version, 2);
    assert.equal(releaseFile.data.questions[0].text, historic.data.text);
    await Public(server, category.id);
    assert.equal((await decision(admin, "archive", 3)).data.status, "ARCHIVED");
    assert.equal((await getDashboard()).data.publishedQuestions, 0);
    assert.deepEqual(
      await internal.selectPublished({ categoryId: category.id }),
      [],
    );
    assert.equal(
      (await decision(editor, "restore", 3, { sourceVersion: 2 })).data.version,
      4,
    );
    const incoming = draftFor(category.id, "Neuer Importdatensatz");
    const preview = await request(editor, "import/preview", {
      schemaVersion: 1,
      questions: [incoming, incoming, { arbitrary: "data" }],
    });
    assert.deepEqual(
      preview.data.rows.map((row) => row.valid),
      [true, false, false],
    );
    assert.equal(await database.db.question.count(), 1);
    const body = {
      schemaVersion: 1,
      questions: [incoming],
      batchId: randomUUID(),
      reason,
    };
    const imported = await request(editor, "import/confirm", body);
    assert.equal(imported.status, 201);
    assert.equal(
      (await request(editor, "import/confirm", body)).data.replayed,
      true,
    );
    assert.equal(await database.db.question.count(), 2);
    assert.equal(
      (await request(editor, "export", { status: "DRAFT", reason })).status,
      403,
    );
    const exported = await request(admin, "export", {
      status: "DRAFT",
      reason,
    });
    assert.equal(exported.data.questions.length, 2);
    assert.equal(
      (await request(editor, "coverage?status=DRAFT")).data[0].count,
      2,
    );
    const target = {
      categoryId: category.id,
      difficulty: "EASY",
      target: 30,
      reason,
    };
    assert.equal(
      (await request(editor, "targets", target, "PATCH")).status,
      403,
    );
    assert.equal(
      (await request(admin, "targets", target, "PATCH")).status,
      200,
    );
    assert.equal(
      (await request(editor, "targets?categoryId=" + category.id)).data[0]
        .target,
      30,
    );
    assert.equal((await request(editor, "?tag=TEST")).data.items.length, 2);
    assert.ok(
      await database.db.adminAuditEvent.count({
        where: { action: "question-publish", resourceId: id },
      }),
    );
    const audits = await database.db.adminAuditEvent.findMany({
      where: { resourceId: id },
    });
    assert.doesNotMatch(
      JSON.stringify(audits),
      /Erste Option|Testreferenz|example.org/,
    );
    const childQuestion = await request(editor, "", {
      draft: {
        ...draftFor(draftCategory.id, "Neue Frage im Trainingspool?"),
        difficulty: "EXPERT",
      },
      reason,
    });
    assert.equal(childQuestion.status, 201);
    for (const [actor, action] of [
      [editor, "submit"],
      [admin, "approve"],
      [admin, "publish"],
    ]) {
      assert.equal(
        (
          await request(actor, childQuestion.data.id + "/decision", {
            action,
            version: 1,
            reason,
          })
        ).status,
        201,
      );
    }
    assert.equal((await getContentHealth()).data.playableQuestions, 1);
  },
);

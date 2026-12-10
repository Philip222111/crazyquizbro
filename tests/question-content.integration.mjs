import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { authEnvironment } from "./auth-fixture.mjs";
import {
  editorialFixture,
  editorialRequest,
  editorialReason as reason,
  draftFor,
} from "./question-fixture.mjs";
import { inspectContent } from "../scripts/question-content.mjs";
import { runImport } from "../scripts/content.mjs";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";

test(
  "content API keeps IDs, works transactionally, and respects editorial history",
  { timeout: 100000 },
  async (t) => {
    const env = await authEnvironment(t);
    const { server, database } = env;
    const { editor, admin, player, category } = await editorialFixture(env);
    const child = await database.db.category.create({
      data: {
        slug: "editorial-test-content",
        name: "Testpaket",
        description: "Testdaten",
        themeColor: "#aabbee",
        iconRef: "book",
        parentId: category.id,
      },
    });
    const draft = {
      ...draftFor(
        child.id,
        "Welche Antwort benutzt der markierte Content-Integrationstest?",
      ),
      language: "de-ch",
      solution: {
        format: "MULTIPLE_CHOICE",
        options: [
          { text: "Option A", correct: true },
          { text: "Option B", correct: false },
          { text: "Option C", correct: false },
          { text: "Option D", correct: false },
        ],
      },
    };
    const checked = draft.sources;
    draft.sources = checked.map((source) => ({
      ...source,
      status: "TO_CHECK",
    }));
    const identity = {
      key: "de.editorial-test.integration",
      revision: 1,
      world: category.slug,
      category: child.slug,
    };
    const request = (who, path, body, method) =>
      editorialRequest(server, path, { cookie: who?.cookie, body, method });
    const payload = (entry = draft, content = identity) => ({
      schemaVersion: 1,
      questions: [entry],
      content: [content],
    });
    const confirm = (body, batchId = randomUUID()) =>
      request(editor, "import/confirm", { ...body, batchId, reason });

    const manual = await request(editor, "", {
      draft: { ...draft, text: "Eine eigenständige manuelle Testfrage" },
      reason,
    });
    assert.equal(manual.status, 201);
    assert.equal(
      (await request(player, "import/preview", payload())).status,
      403,
    );
    assert.equal(
      (await request(null, "import/preview", payload())).status,
      401,
    );
    assert.equal((await request(player, "coverage")).status, 403);
    assert.equal(
      (await request(admin, "import/preview", payload())).data.rows[0].action,
      "create",
    );
    assert.equal(
      await database.db.question.count({ where: { contentKey: identity.key } }),
      0,
    );

    const invalidIdentity = {
      ...identity,
      category: "wrong-category",
      key: "de.editorial-test.invalid",
    };
    assert.equal(
      (await request(admin, "import/preview", payload(draft, invalidIdentity)))
        .data.rows[0].valid,
      false,
    );
    assert.equal(
      (
        await confirm({
          schemaVersion: 1,
          questions: [draft, draft],
          content: [identity, invalidIdentity],
        })
      ).status,
      409,
    );
    assert.equal(
      await database.db.question.count({ where: { contentKey: identity.key } }),
      0,
    );
    assert.equal(
      (await confirm(payload({ ...draft, sources: checked }))).status,
      409,
    );

    const batchId = randomUUID();
    const first = await confirm(payload(), batchId);
    assert.equal(first.status, 201);
    const { id, version, action } = first.data.items[0];
    assert.equal(version, 1);
    assert.equal(action, "create");
    assert.equal((await confirm(payload(), batchId)).data.replayed, true);
    assert.equal((await confirm(payload())).data.items[0].action, "skip");
    assert.equal((await request(player, id)).status, 403);
    assert.equal(
      (
        await request(
          admin,
          "coverage?categoryId=" +
            child.id +
            "&status=DRAFT&type=MULTIPLE_CHOICE",
        )
      ).data[0].unchecked,
      2,
    );
    assert.equal(
      await database.db.adminAuditEvent.count({
        where: { resourceId: batchId, action: "question-import" },
      }),
      1,
    );

    const revisedDraft = {
      ...draft,
      explanation: "Geänderte Erklärung aus Revision zwei.",
    };
    assert.equal((await confirm(payload(revisedDraft))).status, 409);
    const revision = { ...identity, revision: 2 };
    const update = await confirm(payload(revisedDraft, revision));
    assert.deepEqual(update.data.items, [{ id, version: 2, action: "revise" }]);
    assert.equal(
      (
        await request(
          editor,
          id,
          { draft: { ...revisedDraft, sources: checked }, version: 2, reason },
          "PATCH",
        )
      ).status,
      200,
    );
    for (const [who, action] of [
      [editor, "submit"],
      [admin, "approve"],
      [admin, "publish"],
    ]) {
      const decision = await request(who, id + "/decision", {
        action,
        version: 3,
        reason,
      });
      assert.equal(decision.status, 201, action + " " + decision.code);
    }
    const published = await database.db.question.findUniqueOrThrow({
      where: { id },
    });
    assert.equal(published.publishedVersion, 3);
    assert.equal(
      (
        await confirm(
          payload(
            { ...draft, explanation: "Späterer Pakettext" },
            { ...identity, revision: 3 },
          ),
        )
      ).status,
      409,
    );
    const after = await database.db.question.findUniqueOrThrow({
      where: { id },
    });
    assert.equal(after.version, 3);
    assert.equal(after.publishedVersion, 3);
    assert.deepEqual(after.editorial, published.editorial);

    const multiKey = "de.editorial-test.integration-multi";
    const multiple = await confirm(
      payload(
        {
          ...draft,
          text: "Welche zwei markierten Optionen enthält die Mehrfachauswahl-Testfrage?",
          solution: {
            format: "MULTIPLE_SELECT",
            options: draft.solution.options.map((option, index) => ({
              ...option,
              correct: index < 2,
            })),
          },
        },
        { ...identity, key: multiKey },
      ),
    );
    assert.equal(multiple.status, 201);
    const storedMulti = await database.db.question.findUniqueOrThrow({
      where: { contentKey: multiKey },
      include: { options: true },
    });
    assert.equal(
      storedMulti.editorial.solution.options.filter((option) => option.correct)
        .length,
      2,
    );
    assert.equal(storedMulti.options.length, 0);
    assert.equal(
      await database.db.question.count({ where: { id: manual.data.id } }),
      1,
    );
  },
);

if (process.env.CONTENT_TEST_ROOT) {
  test(
    "local editorial packages import and replay on an isolated stack",
    { timeout: 4 * 60 * 60_000 },
    async (t) => {
      const env = await authEnvironment(t);
      const { database, server, origin } = env;
      await seedDevelopmentData(database.db);
      const before = await database.db.question.count({
        where: { developmentKey: { not: null } },
      });
      const { admin } = await editorialFixture(env);
      const roots = [
        process.env.CONTENT_TEST_ROOT,
        ...(process.env.CONTENT_TEST_EXTRA_ROOTS || "")
          .split("|")
          .filter(Boolean),
      ];
      async function inspectPackages(paths) {
        const reports = await Promise.all(
          paths.map((path) => inspectContent(path)),
        );
        for (const report of reports)
          assert.deepEqual(
            report.issues.filter((issue) => issue.level === "error"),
            [],
          );
        return reports.flatMap((report) => report.rows);
      }
      const revisionRoots = [
        process.env.CONTENT_TEST_REVISION_ROOT,
        ...(process.env.CONTENT_TEST_EXTRA_REVISION_ROOTS || "").split("|"),
      ].filter(Boolean);
      const revisions = await inspectPackages(revisionRoots);
      let bases = await inspectPackages(roots);
      if (process.env.CONTENT_TEST_REVISIONS_ONLY === "1") {
        const selected = new Set(revisions.map((row) => row.identity.key));
        assert.ok(selected.size > 0, "Select at least one revision package");
        assert.equal(
          selected.size,
          revisions.length,
          "Select disjoint revision packages",
        );
        bases = bases.filter((row) => selected.has(row.identity.key));
        assert.equal(
          bases.length,
          selected.size,
          "Every revision must have an original",
        );
      }
      const rowKeys = new Set(bases.map((row) => row.identity.key));
      assert.equal(rowKeys.size, bases.length, "Duplicate key across packages");
      const international = bases.filter((row) => row.draft.international);
      if (international.length) {
        const coverage = new Map();
        for (const { draft } of international) {
          const id = draft.international.canonicalId;
          const locales = coverage.get(id) ?? new Set();
          assert.ok(!locales.has(draft.language));
          locales.add(draft.language);
          coverage.set(id, locales);
        }
        assert.ok(
          [...coverage.values()].every((languages) => languages.size === 6),
        );
      }
      const config = { api: server.base, origin, cookie: admin.cookie };
      const dry = await runImport(bases, config);
      assert.equal(dry.itemCount, 0);
      assert.deepEqual(
        dry.results
          .filter((row) => row.action !== "create" || !row.valid)
          .map(({ action, issues }) => ({
            action,
            codes: issues.map(({ code }) => code),
          })),
        [],
        "The validated bundle must import into a fresh database",
      );
      assert.equal(await database.db.question.count(), before);
      const initial = await runImport(bases, {
        ...config,
        confirm: true,
      });
      assert.equal(initial.itemCount, bases.length);
      const replay = await runImport(bases, { ...config, confirm: true });
      assert.equal(replay.itemCount, 0);
      assert.ok(
        replay.results.every((row) => row.action === "skip" && row.valid),
      );
      assert.equal(
        await database.db.question.count({
          where: { developmentKey: { not: null } },
        }),
        before,
      );
      assert.equal(
        await database.db.question.count({
          where: { contentKey: { not: null }, status: "DRAFT" },
        }),
        bases.length,
      );
      console.log(
        JSON.stringify({
          fixtures: before,
          imported: initial.itemCount,
          batches: initial.batches,
          dryRunMs: dry.previewMs,
          importMs: initial.confirmMs,
          replayMs: replay.previewMs,
        }),
      );
      if (revisions.length) {
        const preview = await runImport(revisions, config);
        assert.ok(
          preview.results.every((row) => row.valid && row.action === "revise"),
        );
        const applied = await runImport(revisions, {
          ...config,
          confirm: true,
        });
        assert.equal(applied.itemCount, revisions.length);
        const repeated = await runImport(revisions, {
          ...config,
          confirm: true,
        });
        assert.equal(repeated.itemCount, 0);
        assert.ok(
          repeated.results.every((row) => row.valid && row.action === "skip"),
        );
        assert.equal(await database.db.question.count(), before + bases.length);
        console.log(
          JSON.stringify({
            revised: applied.itemCount,
            batches: applied.batches,
            replayWrites: repeated.itemCount,
          }),
        );
      }
    },
  );
}

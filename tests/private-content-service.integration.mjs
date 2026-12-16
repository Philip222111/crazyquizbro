import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { assertAllowed } from "../apps/server/dist/admin/admin-security.js";
import {
  planContentImport,
  saveContentImport,
} from "../apps/server/dist/admin/questions/content-import.js";
import { Sessions } from "../apps/server/dist/auth/sessions.js";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { inspectContent } from "../scripts/question-content.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

const root = process.env.CONTENT_TEST_ROOT;

test(
  "the full private collection and its revisions survive import and replay in a scratch schema",
  {
    skip: !root,
    timeout: 4 * 60 * 60_000,
  },
  async (t) => {
    const env = await authEnvironment(t);
    const db = env.database.db;
    await seedDevelopmentData(db);
    const fixtureIds = () =>
      db.question.findMany({
        where: { developmentKey: { not: null } },
        orderBy: { id: "asc" },
        select: {
          id: true,
          version: true,
          developmentKey: true,
          updatedAt: true,
        },
      });
    const fixtures = await fixtureIds();
    assert.equal(fixtures.length, 120);
    const { admin } = await editorialFixture(env);
    const sessions = new Sessions({ db });
    const secret = admin.cookie.slice(admin.cookie.indexOf("=") + 1);
    const categories = new Map(
      (
        await db.category.findMany({
          where: { active: true, archivedAt: null, parentId: { not: null } },
          select: { slug: true, id: true },
        })
      ).map((c) => [c.slug, c.id]),
    );
    const dirs = async (p) =>
      (await readdir(p, { withFileTypes: true }))
        .filter((d) => d.isDirectory() && !d.name.startsWith("."))
        .map((d) => d.name)
        .sort();
    const bases = [
      root,
      ...(await dirs(join(root, "international"))).map((d) =>
        join(root, "international", d),
      ),
    ];
    const revisions = (await dirs(join(root, "revisions"))).map((d) =>
      join(root, "revisions", d),
    );
    assert.ok(bases.length > 1 && revisions.length > 0);

    async function load(paths) {
      const rows = [];
      for (const path of paths) {
        const report = await inspectContent(path);
        assert.deepEqual(
          report.issues
            .filter((issue) => issue.level === "error")
            .map((i) => i.code),
          [],
        );
        for (const { identity, draft } of report.rows) {
          const categoryId = categories.get(identity.category);
          assert.ok(categoryId);
          rows.push({ identity, draft: { ...draft, categoryId } });
        }
      }
      return rows;
    }
    const initial = await load(bases);
    const updates = await load(revisions);
    const latest = new Map(initial.map((r) => [r.identity.key, r]));
    assert.equal(latest.size, initial.length);
    for (const row of updates) {
      assert.equal(
        latest.get(row.identity.key)?.identity.revision + 1,
        row.identity.revision,
      );
      latest.set(row.identity.key, row);
    }

    // Exercise the content service directly at volume. HTTP rate limits, audit and
    // request guards are exercised through the API suite on separate test data.
    async function processRows(rows, action, write) {
      const start = performance.now();
      for (let offset = 0; offset < rows.length; offset += 20) {
        const actor = await sessions.identify(secret);
        assert.equal(actor?.user.id, admin.id);
        assertAllowed(actor, "questions.import");
        await db.$transaction(
          async (tx) => {
            for (const { draft, identity } of rows.slice(offset, offset + 20)) {
              const plan = await planContentImport(tx, draft, identity, actor);
              assert.equal(
                plan.action,
                action,
                `Unexpected import plan for ${identity.key}`,
              );
              if (write) {
                const result = await saveContentImport(
                  tx,
                  draft,
                  identity,
                  actor.user.id,
                  plan,
                );
                assert.equal(result.action, action);
              }
            }
          },
          { timeout: 30000 },
        );
        if ((offset + 20) % 2000 === 0)
          console.log(
            "Processed",
            offset + 20,
            "/",
            rows.length,
            action,
            write ? "apply" : "preview",
          );
      }
      console.log(
        "Completed",
        action,
        write ? "apply" : "preview",
        rows.length,
        Math.round(performance.now() - start),
        "ms",
      );
    }

    await processRows(initial, "create", false);
    assert.equal(await db.question.count(), fixtures.length);
    await processRows(initial, "create", true);
    assert.equal(await db.question.count(), fixtures.length + initial.length);
    await processRows(updates, "revise", false);
    await processRows(updates, "revise", true);
    const state = async () => db.$queryRaw`
    SELECT count(*)::int AS questions,
      md5(string_agg(id::text || ':' || version || ':' || "contentDigest" || ':' || "updatedAt"::text, ',' ORDER BY id)) AS digest
    FROM "Question" WHERE "contentKey" IS NOT NULL`;
    const before = await state();
    await processRows([...latest.values()], "skip", true);
    assert.deepEqual(await state(), before);
    assert.deepEqual(await fixtureIds(), fixtures);
    assert.equal(
      await db.question.count({
        where: {
          contentKey: { not: null },
          status: "DRAFT",
          publishedVersion: null,
        },
      }),
      initial.length,
    );
    console.log(
      JSON.stringify({
        basePackages: bases.length,
        revisionPackages: revisions.length,
        imported: initial.length,
        revised: updates.length,
        replayed: latest.size,
        fixtureCount: fixtures.length,
      }),
    );
  },
);

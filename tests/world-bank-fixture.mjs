import { randomUUID } from "node:crypto";
import { join } from "node:path";
import assert from "node:assert/strict";
import {
  planContentImport,
  saveContentImport,
} from "../apps/server/dist/admin/questions/content-import.js";
import {
  current,
  publishReviewed,
  revise,
  submitReviewedDraft,
} from "../apps/server/dist/admin/questions/question-store.js";
import { Sessions } from "../apps/server/dist/auth/sessions.js";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { qualityIssues } from "../packages/shared/dist/questions.js";
import { inspectContent, worlds } from "../scripts/question-content.mjs";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";

export async function worldBankTestFixture(t, root, language, origin, options) {
  const { manifest, rows, issues } = await inspectContent(root);
  assert.deepEqual(
    issues.filter(({ level }) => level === "error"),
    [],
  );
  // An empty test schema must receive the original draft before its revision.
  const originals = new Map();
  let generation = rows;
  let directory = root;
  while (generation.some(({ identity }) => identity.revision > 1)) {
    directory = join(directory, "previous");
    const prior = await inspectContent(directory);
    assert.equal(prior.issues.filter((i) => i.level === "error").length, 0);
    const byKey = new Map(prior.rows.map((r) => [r.identity.key, r]));
    assert.equal(byKey.size, prior.rows.length);
    const predecessors = [];
    for (const { identity, draft } of generation) {
      if (identity.revision === 1) continue;
      const original = byKey.get(identity.key);
      assert.ok(original, "Missing predecessor in " + identity.world);
      assert.deepEqual(original.identity, {
        ...identity,
        revision: identity.revision - 1,
      });
      assert.deepEqual(original.draft.international, draft.international);
      if (!originals.has(identity.key)) originals.set(identity.key, []);
      originals.get(identity.key).unshift(original);
      predecessors.push(original);
    }
    generation = predecessors;
  }
  assert.equal(manifest.packages.length, worlds.size);
  const env = await authEnvironment(t, origin, options);
  const { db } = env.database;
  await seedDevelopmentData(db);
  const { admin, editor, player } = await editorialFixture(
    env,
    origin,
    language,
  );
  const importer = await new Sessions({ db }).identify(
    editor.cookie.split("=")[1],
  );
  assert.equal(importer.user.id, editor.id);
  const categories = new Map(
    (await db.category.findMany({ select: { slug: true, id: true } })).map(
      (category) => [category.slug, category.id],
    ),
  );
  const reason = "Isolierte technische Spielprüfung der Weltdatei";

  function localizedQuestions(locale) {
    return rows.flatMap(({ identity, draft }) => {
      if (draft.language !== locale) return [];
      const mapped = {
        ...draft,
        categoryId: categories.get(identity.category),
      };
      const checked = {
        ...mapped,
        sources: draft.sources.map((source) => ({
          ...source,
          // Mock review metadata in the scratch database only. Drafts keep TO_CHECK.
          accessed: source.accessed ?? new Date().toISOString().slice(0, 10),
          status: "CHECKED",
        })),
      };
      return qualityIssues(checked).some(({ level }) => level === "BLOCK")
        ? []
        : [{ identity, mapped, checked }];
    });
  }

  function publishTestQuestion({ identity, mapped, checked }) {
    return db.$transaction(async (tx) => {
      for (const previous of originals.get(identity.key) ?? []) {
        const draft = { ...previous.draft, categoryId: mapped.categoryId };
        const first = await planContentImport(
          tx,
          draft,
          previous.identity,
          importer,
        );
        assert.equal(
          first.action,
          previous.identity.revision === 1 ? "create" : "revise",
          "Invalid predecessor in " + identity.world,
        );
        await saveContentImport(tx, draft, previous.identity, editor.id, first);
      }
      const plan = await planContentImport(tx, mapped, identity, importer);
      assert.equal(
        plan.action,
        identity.revision > 1 ? "revise" : "create",
        `Import conflict in ${identity.world}`,
      );
      const { id } = await saveContentImport(
        tx,
        mapped,
        identity,
        editor.id,
        plan,
      );
      const { version } = await revise(
        tx,
        await current(tx, id),
        checked,
        editor.id,
      );
      await submitReviewedDraft(tx, await current(tx, id));
      const review = await tx.questionReview.create({
        data: {
          questionId: id,
          version,
          reviewerId: admin.id,
          status: "APPROVED",
          comment: reason,
        },
      });
      await tx.question.update({
        where: { id },
        data: { status: "APPROVED", reviewedAt: review.reviewedAt },
      });
      await publishReviewed(tx, await current(tx, id));
      await tx.adminAuditEvent.create({
        data: {
          actorId: admin.id,
          action: "world-bank-test-publication",
          resource: "question",
          resourceId: id,
          reason,
        },
      });
      return id;
    });
  }

  // High-volume sandbox only. Same test identities, checks and transaction boundary
  // as the single-row fixture. No production database or externally supplied client.
  async function seedPreview(batch) {
    assert.ok(batch.length > 0 && batch.length <= 500);
    const questions = batch.map(({ checked: draft }) => {
      assert.equal(draft.solution.format, "MULTIPLE_CHOICE");
      return {
        id: randomUUID(),
        type: draft.solution.format,
        categoryId: draft.categoryId,
        difficulty: draft.difficulty,
        language: draft.language,
        text: draft.text,
        explanation: draft.explanation,
        editorial: draft,
        editorId: editor.id,
        authorId: editor.id,
        origin: "IMPORTED",
      };
    });
    const where = { id: { in: questions.map((q) => q.id) } };
    await db.$transaction(
      async (tx) => {
        const [target] =
          await tx.$queryRaw`SELECT current_database() AS db, current_schema() AS schema`;
        assert.equal(target.db, "mindclash_test");
        assert.equal(target.schema, env.database.schema);
        assert.match(target.schema, /^test_[a-f0-9]{32}$/);
        await tx.question.createMany({ data: questions });
        await tx.questionOption.createMany({
          data: questions.flatMap((q) =>
            q.editorial.solution.options.map(({ text, correct }, position) => ({
              questionId: q.id,
              position,
              text,
              isCorrect: correct,
            })),
          ),
        });
        await tx.questionSource.createMany({
          data: questions.flatMap((q) =>
            q.editorial.sources.map((source) => ({
              questionId: q.id,
              name: source.title,
              reference: source.url,
            })),
          ),
        });
        await tx.question.updateMany({ where, data: { status: "IN_REVIEW" } });
        const reviewedAt = new Date();
        await tx.questionReview.createMany({
          data: questions.map((q) => ({
            questionId: q.id,
            version: 1,
            reviewedAt,
            reviewerId: admin.id,
            status: "APPROVED",
            comment: reason,
          })),
        });
        await tx.question.updateMany({
          where,
          data: { status: "APPROVED", reviewedAt },
        });
        await tx.question.updateMany({
          where,
          data: { status: "PUBLISHED", publishedVersion: 1 },
        });
        await tx.adminAuditEvent.createMany({
          data: questions.map((q) => ({
            actorId: admin.id,
            action: "world-bank-test-publication",
            resource: "question",
            resourceId: q.id,
            reason,
          })),
        });
      },
      { timeout: 30000 },
    );
  }

  return {
    seedPreview,
    opponentId: editor.id,
    env,
    db,
    player,
    manifest,
    issues,
    rows,
    categories,
    localizedQuestions,
    publishTestQuestion,
  };
}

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
      const plan = await planContentImport(tx, mapped, identity, importer);
      assert.equal(
        plan.action,
        "create",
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

  return {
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

import type { Prisma } from "@prisma/client";
import { allowed } from "@mindclash/shared";
import type { Identity } from "../../auth/sessions.js";
import {
  questionContentDraftSchema,
  type ContentIdentity,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import { create, current, hash, normalized, revise } from "./question-store.js";

export function canEditQuestion(
  row: { authorId: string | null },
  actor: Identity,
) {
  return (
    row.authorId === actor.user.id ||
    allowed(actor.user.role, "questions.editAny")
  );
}

export function importDigest(draft: QuestionDraft, identity: ContentIdentity) {
  return hash(JSON.stringify({ ...draft, world: identity.world, category: identity.category }));
}

export async function planContentImport(
  tx: Prisma.TransactionClient,
  draft: QuestionDraft,
  identity: ContentIdentity,
  actor: Identity,
) {
  const conflict = (message: string) => ({
    action: "conflict" as const,
    message,
  });
  const { categoryId, ...fields } = draft;
  if (!questionContentDraftSchema.safeParse(fields).success)
    return conflict("Der Entwurf verletzt die Regeln für Content-Pakete.");
  const category = await tx.category.findFirst({
    where: {
      id: categoryId,
      slug: identity.category,
      active: true,
      archivedAt: null,
      parent: {
        slug: identity.world,
        active: true,
        archivedAt: null,
        parentId: null,
      },
    },
    select: { slug: true },
  });
  if (!category) return conflict("Die aktive Kategoriezuordnung stimmt nicht.");
  const digest = importDigest(draft, identity);
  const row = await tx.question.findUnique({
    where: { contentKey: identity.key },
  });
  if (
    row?.contentRevision === identity.revision &&
    row.contentDigest === digest
  )
    return { action: "skip" as const, row };
  if (row) {
    if (!canEditQuestion(row, actor))
      return conflict(
        "Die Redaktion dieser Frage benötigt eine eigene Berechtigung.",
      );
    if (
      row.contentRevision === null ||
      row.contentRevision + 1 !== identity.revision ||
      row.version !== row.contentQuestionVersion ||
      !["DRAFT", "PUBLISHED"].includes(row.status)
    )
      return conflict(
        "Content-Version, Arbeitsversion oder redaktioneller Status weicht ab.",
      );
  } else if (identity.revision !== 1) {
    return conflict("Die erste Content-Revision fehlt.");
  }

  // The existing exact-match index covers editorial questions. Legacy development
  // rows have no key and are compared with the same normalisation in memory.
  const key = normalized(draft.text);
  const candidates = await tx.question.findMany({
    where: {
      id: row ? { not: row.id } : undefined,
      language: { equals: draft.language, mode: "insensitive" },
      OR: [{ normalizedKey: hash(key) }, { normalizedKey: null }],
    },
    select: { text: true },
  });
  if (candidates.some((candidate) => normalized(candidate.text) === key))
    return conflict("Der Fragetext existiert bereits.");
  return {
    action: row ? ("revise" as const) : ("create" as const),
    row,
    digest,
  };
}

export async function saveContentImport(
  tx: Prisma.TransactionClient,
  draft: QuestionDraft,
  identity: ContentIdentity,
  actor: string,
  plan: Exclude<
    Awaited<ReturnType<typeof planContentImport>>,
    { action: "conflict" }
  >,
) {
  if (plan.action === "skip")
    return { id: plan.row.id, version: plan.row.version, action: plan.action };
  const result = plan.row
    ? await revise(tx, await current(tx, plan.row.id), draft, actor)
    : await create(tx, draft, actor, "IMPORTED");
  await tx.question.update({
    where: { id: result.id },
    data: {
      contentKey: identity.key,
      contentRevision: identity.revision,
      contentQuestionVersion: result.version,
      contentDigest: plan.digest,
    },
  });
  return { id: result.id, version: result.version, action: plan.action };
}

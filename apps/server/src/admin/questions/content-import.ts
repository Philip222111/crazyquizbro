import { Prisma } from "@prisma/client";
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
  return hash(
    JSON.stringify({
      ...draft,
      world: identity.world,
      category: identity.category,
    }),
  );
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
  if (identity.key.split(".")[0] !== draft.language.toLowerCase().split("-")[0])
    return conflict("Die Paketsprache passt nicht zur Fragenkennung.");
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
  const meta = draft.international;
  if (meta && draft.solution.format === "MULTIPLE_CHOICE") {
    const [canonical] = await tx.$queryRaw<
      {
        answers: string[];
        correct: string;
        languageSpecific: boolean;
        localeRow: string | null;
      }[]
    >`SELECT c.answers,c.correct,c."languageSpecific",q.id AS "localeRow"
      FROM "CanonicalAnswerSet" c
      LEFT JOIN "Question" q ON q.editorial->'international'->>'canonicalId' = c.id::text
        AND lower(q.language) = ${draft.language}
      WHERE c.id = ${meta.canonicalId}::uuid`;
    const correct = draft.solution.options.findIndex(
      (option) => option.correct,
    );
    if (
      canonical &&
      ((canonical.localeRow && canonical.localeRow !== row?.id) ||
        canonical.correct !== meta.answerIds[correct] ||
        canonical.languageSpecific !== meta.languageSpecific ||
        canonical.answers.length !== meta.answerIds.length ||
        canonical.answers.some((id) => !meta.answerIds.includes(id)))
    ) {
      return conflict(
        "Sprachversion und kanonischer Antwortschlüssel stimmen nicht überein.",
      );
    }
  }
  if (
    row?.editorial &&
    typeof row.editorial === "object" &&
    !Array.isArray(row.editorial)
  ) {
    const previous = row.editorial.international;
    if (
      previous &&
      typeof previous === "object" &&
      !Array.isArray(previous) &&
      (previous.canonicalId !== meta?.canonicalId ||
        row.language !== draft.language)
    ) {
      return conflict(
        "Die kanonische Fragenkennung und die Sprache sind versionsgebunden.",
      );
    }
  }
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

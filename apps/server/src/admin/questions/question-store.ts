import { createHash } from "node:crypto";
import {isLocale} from "@mindclash/shared";
import { Prisma } from "@prisma/client";
import {
  booleanAnswerLabels,
  normalizeQuestionText,
  qualityIssues,
  questionDraftSchema,
  type QuestionDraft,
} from "@mindclash/shared/questions";
import { ApiException } from "../../common/errors.js";
import { found } from "../admin-data.js";

export const publishedQuestionCategories = Prisma.sql`
  SELECT coalesce((r.snapshot->>'categoryId')::uuid, q."categoryId") AS "categoryId"
  FROM "Question" q
  LEFT JOIN "QuestionRevision" r ON r."questionId" = q.id AND r.version = q."publishedVersion"
  WHERE q."publishedVersion" IS NOT NULL`;

const include = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      active: true,
      parent: { select: { id: true, name: true, slug: true } },
    },
  },
  options: {
    select: { text: true, isCorrect: true },
    orderBy: { position: "asc" },
  },
  sources: { select: { name: true, reference: true, verifiedAt: true } },
  reviews: {
    select: {
      status: true,
      reviewerId: true,
      reviewedAt: true,
      version: true,
      comment: true,
    },
    orderBy: { reviewedAt: "desc" },
    take: 30,
  },
} as const satisfies Prisma.QuestionInclude;
export type Stored = Prisma.QuestionGetPayload<{ include: typeof include }>;

export function current(tx: Prisma.TransactionClient, id: string) {
  return tx.question.findUnique({ where: { id }, include }).then(found);
}
export async function locked(
  tx: Prisma.TransactionClient,
  id: string,
  version: number,
) {
  await tx.$queryRaw`SELECT id FROM "Question" WHERE id=${id}::uuid FOR UPDATE`;
  const row = await current(tx, id);
  if (row.version !== version || row.developmentKey)
    throw new ApiException("CONFLICT", 409);
  return row;
}
export function hash(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
export function normalized(value: string) {
  return normalizeQuestionText(value, { ignorePunctuation: true });
}
export function readDraft(input: unknown): QuestionDraft {
  const parsed = questionDraftSchema.safeParse(input);
  if (!parsed.success) throw new ApiException("VALIDATION_FAILED", 400);
  return parsed.data;
}
export function reviewable(question: Stored) {
  const draft = readDraft(question.editorial);
  if (
    !question.category.active ||
    qualityIssues(draft).some((issue) => issue.level === "BLOCK")
  )
    throw new ApiException("VALIDATION_FAILED", 400);
  return draft;
}

export async function publishReviewed(tx: Prisma.TransactionClient, row: Stored) {
  if (row.status !== "APPROVED") throw new ApiException("CONFLICT", 409);
  reviewable(row);
  return tx.question.update({
    where: { id: row.id },
    data: { status: "PUBLISHED", publishedVersion: row.version },
    select: { id: true, version: true, status: true },
  });
}

export function submitReviewedDraft(tx: Prisma.TransactionClient, row: Stored) {
  if (row.status !== "DRAFT") throw new ApiException("CONFLICT", 409);
  reviewable(row);
  return tx.question.update({
    where: { id: row.id }, data: { status: "IN_REVIEW" },
    select: { id: true, version: true, status: true },
  });
}

export function soloApproval(tx: Prisma.TransactionClient, id: string, version: number) {
  return tx.adminAuditEvent.findFirst({
    where: { resource: "question-version", resourceId: id + ":" + version, action: "local-solo-approve" },
    select: { id: true },
  });
}

export async function validatedCategory(
  tx: Prisma.TransactionClient,
  draft: QuestionDraft,
  id?: string,
) {
  const category = await tx.category.findFirst({
    where: { id: draft.categoryId, active: true, archivedAt: null },
    select: { id: true },
  });
  if (!category || draft.translationOf === id || !isLocale(draft.language.toLowerCase().split("-")[0]))
    throw new ApiException("VALIDATION_FAILED", 400);
  if (draft.translationOf) {
    const source = await tx.question.findUnique({
      where: { id: draft.translationOf },
      select: { originalId: true, language: true },
    });
    if (
      !source ||
      source.originalId ||
      source.language.toLowerCase() === draft.language.toLowerCase()
    )
      throw new ApiException("VALIDATION_FAILED", 400);
  }
  return category;
}
function options(draft: QuestionDraft) {
  const solution = draft.solution;
  if (solution.format === "TRUE_FALSE")
    return booleanAnswerLabels(draft.language).map((text, position) => ({
      text,
      position,
      isCorrect: (position === 0) === solution.answer,
    }));
  // The legacy option table enforces one correct answer. Extended formats
  // use the typed editorial payload as their source of truth.
  if (solution.format === "MULTIPLE_CHOICE")
    return solution.options.map(({ text, correct }, position) => ({
      text,
      position,
      isCorrect: correct,
    }));
  return [];
}

function record(draft: QuestionDraft, editorId: string) {
  const data = readDraft(draft);
  return {
    category: { connect: { id: data.categoryId } },
    text: data.text,
    type: data.solution.format,
    difficulty: data.difficulty,
    language: data.language,
    explanation: data.explanation,
    editorial: data,
    editor: { connect: { id: editorId } },
    normalizedKey: hash(normalized(data.text)),
    original: data.translationOf
      ? { connect: { id: data.translationOf } }
      : undefined,
    options: { create: options(data) },
    sources: {
      create: data.sources.map((source) => ({
        name: source.title,
        reference: source.url,
        verifiedAt:
          source.status === "CHECKED" && source.accessed ? new Date(source.accessed) : null,
      })),
    },
  };
}
export async function create(
  tx: Prisma.TransactionClient,
  draft: QuestionDraft,
  actor: string,
  origin: "MANUAL" | "IMPORTED",
) {
  await validatedCategory(tx, draft);
  return tx.question.create({
    data: {
      ...record(draft, actor),
      author: { connect: { id: actor } },
      origin,
    },
    select: { id: true, version: true },
  });
}
export async function revise(
  tx: Prisma.TransactionClient,
  row: Stored,
  draft: QuestionDraft,
  actor: string,
) {
  await validatedCategory(tx, draft, row.id);
  // The revision trigger captures the previous content and its children. Update the
  // version and the new immutable payload together before replacing those children.
  const { options, sources, ...content } = record(draft, actor);
  const result = await tx.question.update({
    where: { id: row.id },
    data: {
      ...content,
      version: { increment: 1 },
      status: "DRAFT",
      reviewedAt: null,
      ...(draft.translationOf === null && row.originalId
        ? { original: { disconnect: true } }
        : {}),
    },
    select: { id: true, version: true, publishedVersion: true },
  });
  await tx.questionOption.deleteMany({ where: { questionId: row.id } });
  await tx.questionSource.deleteMany({ where: { questionId: row.id } });
  await tx.questionOption.createMany({
    data: options.create.map((option) => ({ ...option, questionId: row.id })),
  });
  await tx.questionSource.createMany({
    data: sources.create.map((source) => ({ ...source, questionId: row.id })),
  });
  return result;
}

export const listSelect = {
  id: true,
  text: true,
  type: true,
  difficulty: true,
  version: true,
  status: true,
  language: true,
  createdAt: true,
  updatedAt: true,
  publishedVersion: true,
  developmentKey: true,
  editorId: true,
  origin: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      parent: { select: { id: true, name: true, slug: true } },
    },
  },
} as const satisfies Prisma.QuestionSelect;

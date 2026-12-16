import {
  Difficulty,
  QuestionStatus,
  QuestionType,
  ReviewStatus,
  Prisma,
} from "@prisma/client";
import { z } from "zod";
import { languageTag, uuid } from "../../common/validation.js";

export const publishedRevisionJoin = Prisma.sql`
  LEFT JOIN "QuestionRevision" r ON r."questionId" = q.id AND r.version = q."publishedVersion"
  CROSS JOIN LATERAL (SELECT CASE WHEN q.version = q."publishedVersion"
    THEN to_jsonb(q) ELSE r.snapshot END AS content) release`;

const timestamp = z.iso.datetime({ offset: true });
export const questionSnapshot = z.object({
  id: uuid,
  categoryId: uuid,
  version: z.number().int().positive(),
  text: z.string(),
  type: z.enum(QuestionType),
  difficulty: z.enum(Difficulty),
  status: z.enum(QuestionStatus),
  language: languageTag,
  explanation: z.string(),
  createdAt: timestamp,
  updatedAt: timestamp,
  reviewedAt: timestamp.nullable(),
  options: z.array(
    z.object({
      id: uuid,
      text: z.string(),
      position: z.number().int(),
      isCorrect: z.boolean(),
    }),
  ),
  sources: z.array(
    z.object({
      id: uuid,
      name: z.string(),
      reference: z.string(),
      verifiedAt: timestamp.nullable(),
    }),
  ),
  reviews: z.array(
    z.object({
      id: uuid,
      status: z.enum(ReviewStatus),
      comment: z.string(),
      reviewedAt: timestamp,
      version: z.number().int(),
    }),
  ),
});
export type InternalQuestion = z.infer<typeof questionSnapshot>;
export const questionDetails = {
  options: { orderBy: { position: "asc" } },
  sources: { orderBy: { id: "asc" } },
  reviews: { orderBy: [{ reviewedAt: "asc" }, { id: "asc" }] },
} satisfies Prisma.QuestionInclude;
type StoredQuestion = Prisma.QuestionGetPayload<{
  include: typeof questionDetails;
}>;

export function readCurrent(question: StoredQuestion): InternalQuestion {
  return questionSnapshot.parse({
    ...question,
    createdAt: question.createdAt.toISOString(),
    updatedAt: question.updatedAt.toISOString(),
    reviewedAt: question.reviewedAt?.toISOString() ?? null,
    sources: question.sources.map((source) => ({
      ...source,
      verifiedAt: source.verifiedAt?.toISOString() ?? null,
    })),
    reviews: question.reviews
      .filter((review) => review.version === question.version)
      .map((review) => ({
        ...review,
        reviewedAt: review.reviewedAt.toISOString(),
      })),
  });
}
export const questionFilter = z.strictObject({
  search: z.string().trim().min(1).max(160).optional(),
  categoryId: uuid.optional(),
  difficulty: z.enum(Difficulty).optional(),
  language: languageTag.optional(),
  type: z.enum(QuestionType).optional(),
  status: z.enum(QuestionStatus).optional(),
  matchId: uuid.optional(),
  excludedIds: z.array(uuid).max(1000).optional(),
  page: z.number().int().optional(),
  limit: z.number().int().optional(),
});
export type QuestionFilter = z.infer<typeof questionFilter>;

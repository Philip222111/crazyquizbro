import { Inject, Injectable, Module, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { DatabaseModule } from "../../database/database.module.js";
import { PrismaService } from "../../database/prisma.service.js";
import { publicQuestion } from "../../database/question.service.js";
import { CONFIG, type RuntimeConfig } from "../../config/runtime-config.js";
import { pageMeta, pageWindow } from "../../common/pagination.js";
import { ApiException } from "../../common/errors.js";
import { uuid } from "../../common/validation.js";
import {
  questionDetails,
  questionFilter,
  questionSnapshot,
  readCurrent,
  type QuestionFilter,
  type InternalQuestion,
} from "./question-read-model.js";

@Injectable()
export class QuestionsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}

  async load(id: string, version?: number): Promise<InternalQuestion> {
    if (
      !uuid.safeParse(id).success ||
      (version !== undefined &&
        (!Number.isSafeInteger(version) || version < 1 || version > 2147483647))
    ) {
      throw new ApiException("VALIDATION_FAILED", 400);
    }
    return this.read(async (tx) => {
      const current = await tx.question.findUnique({
        where: { id },
        include: questionDetails,
      });
      if (!current) throw new NotFoundException();
      if (version === undefined || current.version === version)
        return readCurrent(current);
      const revision = await tx.questionRevision.findUnique({
        where: { questionId_version: { questionId: id, version } },
      });
      if (!revision) throw new NotFoundException();
      return questionSnapshot.parse(revision.snapshot);
    });
  }

  search(filter: QuestionFilter = {}) {
    return this.query(filter, false);
  }

  selectApproved(filter: Omit<QuestionFilter, "status"> = {}) {
    return this.query(filter, true);
  }

  // Internal selection for the future authoritative engine. Historic versions remain selectable until explicitly replaced or withdrawn.
  selectPublished(filter: Omit<QuestionFilter, "status"> = {}) {
    const parsed = questionFilter.safeParse(filter);
    if (!parsed.success) throw new ApiException("VALIDATION_FAILED", 400);
    const criteria = parsed.data;
    const window = pageWindow(criteria, this.config.pagination);
    const day = new Date().toISOString().slice(0, 10);
    const conditions = [
      Prisma.sql`c.active AND c."archivedAt" IS NULL`,
      Prisma.sql`release.content->>'type' IN ('MULTIPLE_CHOICE','TRUE_FALSE')`,
      Prisma.sql`coalesce(release.content->'editorial'->'currency'->>'validUntil', '9999-12-31') >= ${day}`,
    ];
    if (criteria.type)
      conditions.push(Prisma.sql`release.content->>'type' = ${criteria.type}`);
    if (criteria.difficulty)
      conditions.push(
        Prisma.sql`release.content->>'difficulty' = ${criteria.difficulty}`,
      );
    if (criteria.language)
      conditions.push(
        Prisma.sql`lower(release.content->>'language') = ${criteria.language.toLowerCase()}`,
      );
    if (criteria.categoryId)
      conditions.push(Prisma.sql`c.id = ${criteria.categoryId}::uuid`);
    if (criteria.search)
      conditions.push(
        Prisma.sql`to_tsvector('simple',release.content->>'text') @@ plainto_tsquery('simple',${criteria.search})`,
      );
    if (criteria.excludedIds?.length)
      conditions.push(
        Prisma.sql`q.id NOT IN (${Prisma.join(criteria.excludedIds.map((id) => Prisma.sql`${id}::uuid`))})`,
      );
    if (criteria.matchId)
      conditions.push(
        Prisma.sql`NOT EXISTS(SELECT 1 FROM "MatchQuestion" used WHERE used."questionId"=q.id AND used."matchId"=${criteria.matchId}::uuid)`,
      );
    return this.read(async (tx) => {
      const rows = await tx.$queryRaw<
        { id: string; version: number; previous: unknown }[]
      >`
        SELECT q.id,q."publishedVersion" AS version,r.snapshot AS previous
        FROM "Question" q
        LEFT JOIN "QuestionRevision" r ON r."questionId"=q.id AND r.version=q."publishedVersion"
        CROSS JOIN LATERAL(SELECT coalesce(r.snapshot,to_jsonb(q)) AS content) release
        JOIN "Category" c ON c.id=(release.content->>'categoryId')::uuid
        WHERE q."publishedVersion" IS NOT NULL AND ${Prisma.join(conditions, " AND ")}
        ORDER BY q.id LIMIT ${window.take} OFFSET ${window.skip}`;
      const active = await tx.question.findMany({
        where: {
          id: { in: rows.filter((row) => !row.previous).map((row) => row.id) },
        },
        include: questionDetails,
      });
      const byId = new Map(active.map((row) => [row.id, row]));
      return rows.map((row) =>
        row.previous
          ? questionSnapshot.parse(row.previous)
          : readCurrent(byId.get(row.id)!),
      );
    });
  }

  toPublic(question: InternalQuestion) {
    return publicQuestion(question);
  }

  private query(filter: QuestionFilter, approvedOnly: boolean) {
    const parsed = questionFilter.safeParse(filter);
    if (!parsed.success) throw new ApiException("VALIDATION_FAILED", 400);
    const criteria = parsed.data;
    const window = pageWindow(criteria, this.config.pagination);
    const where: Prisma.QuestionWhereInput = {
      categoryId: criteria.categoryId,
      difficulty: criteria.difficulty,
      type: criteria.type,
      language: criteria.language
        ? { equals: criteria.language, mode: "insensitive" }
        : undefined,
      text: criteria.search
        ? {
            contains: criteria.search.replace(/[\\%_]/g, "\\$&"),
            mode: "insensitive",
          }
        : undefined,
      status: approvedOnly ? "APPROVED" : criteria.status,
      category: approvedOnly ? { active: true } : undefined,
      developmentKey: approvedOnly ? null : undefined,
      editorial: approvedOnly ? { equals: Prisma.DbNull } : undefined,
      id: criteria.excludedIds ? { notIn: criteria.excludedIds } : undefined,
      matchQuestions: criteria.matchId
        ? { none: { matchId: criteria.matchId } }
        : undefined,
    };
    return this.read(async (tx) => {
      const questions = await tx.question.findMany({
        where,
        orderBy: { id: "asc" },
        skip: window.skip,
        take: window.take,
        include: questionDetails,
      });
      const total = await tx.question.count({ where });
      return {
        items: questions.map(readCurrent),
        pagination: pageMeta(window, total),
      };
    });
  }

  private read<T>(query: (tx: Prisma.TransactionClient) => Promise<T>) {
    const deadline = this.config.requestTimeoutMs;
    return this.prisma.db.$transaction(query, {
      isolationLevel: "RepeatableRead",
      maxWait: Math.min(1000, deadline),
      timeout: deadline,
    });
  }
}

@Module({
  imports: [DatabaseModule],
  providers: [QuestionsService],
  exports: [QuestionsService],
})
export class QuestionsModule {}

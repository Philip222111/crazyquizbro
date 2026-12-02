import { Inject, Injectable, Module, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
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

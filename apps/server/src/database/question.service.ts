import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  Prisma,
  type Difficulty,
  type QuestionType,
  type ReviewStatus,
} from "@prisma/client";
import type { PublicQuizQuestion } from "@mindclash/shared";
import { PrismaService } from "./prisma.service.js";

export interface QuestionContent {
  categoryId: string;
  text: string;
  type: QuestionType;
  difficulty: Difficulty;
  language: string;
  explanation: string;
  options: ReadonlyArray<{ text: string; isCorrect: boolean }>;
  sources?: ReadonlyArray<{
    name: string;
    reference: string;
    verifiedAt?: Date;
  }>;
}

function questionData(input: QuestionContent) {
  if (
    !input.text.trim() ||
    !input.explanation.trim() ||
    input.language.length > 35 ||
    !/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(input.language) ||
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(input.categoryId)
  ) {
    throw new BadRequestException("Invalid question content");
  }
  const options = input.options.map((option) => ({
    ...option,
    text: option.text.trim(),
  }));
  const distinct = new Set(options.map((option) => option.text.toLowerCase()));
  const validCount =
    input.type === "TRUE_FALSE"
      ? options.length === 2
      : input.type === "MULTIPLE_CHOICE" &&
        options.length >= 2 &&
        options.length <= 6;
  const primaryLanguage = input.language.toLowerCase().split("-")[0];
  const validTruthLabels =
    input.type !== "TRUE_FALSE" ||
    (primaryLanguage === "de" &&
      distinct.has("wahr") &&
      distinct.has("falsch")) ||
    (primaryLanguage === "en" && distinct.has("true") && distinct.has("false"));
  if (
    !validCount ||
    !validTruthLabels ||
    distinct.has("") ||
    distinct.size !== options.length ||
    options.filter((option) => option.isCorrect === true).length !== 1
  ) {
    throw new BadRequestException(
      "Invalid options: distinct answers and exactly one correct answer required",
    );
  }
  const sources =
    input.sources?.map((source) => ({
      name: source.name.trim(),
      reference: source.reference.trim(),
      verifiedAt: source.verifiedAt,
    })) ?? [];
  if (sources.some((source) => !source.name || !source.reference)) {
    throw new BadRequestException(
      "Sources require a name and traceable reference",
    );
  }
  return {
    text: input.text.trim(),
    type: input.type,
    difficulty: input.difficulty,
    language: input.language,
    explanation: input.explanation.trim(),
    options: {
      create: options.map((option, position) => ({ ...option, position })),
    },
    sources: { create: sources },
  };
}

type Snapshot = Omit<PublicQuizQuestion, "options" | "type"> & {
  type: QuestionType;
  explanation: string;
  options: Array<{ id: string; text: string; isCorrect: boolean }>;
};

export function publicQuestion(snapshot: Snapshot): PublicQuizQuestion {
  if (snapshot.type !== "MULTIPLE_CHOICE" && snapshot.type !== "TRUE_FALSE")
    throw new ConflictException(
      "Question format is reserved for editorial use",
    );
  return {
    id: snapshot.id,
    type: snapshot.type,
    difficulty: snapshot.difficulty,
    text: snapshot.text,
    options: snapshot.options.map(({ id, text }) => ({ id, text })),
  };
}

// Serialize all application mutations for one question. READ COMMITTED lets waiters see the new version.
async function lockedQuestion(tx: Prisma.TransactionClient, id: string) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))
    throw new NotFoundException("Question not found");
  const rows = await tx.$queryRaw<
    Array<{ id: string }>
  >`SELECT id FROM "Question" WHERE id = ${id}::uuid FOR UPDATE`;
  if (!rows.length) throw new NotFoundException("Question not found");
  return tx.question.findUniqueOrThrow({
    where: { id },
    include: {
      options: { orderBy: { position: "asc" } },
      sources: true,
      category: true,
    },
  });
}

@Injectable()
export class QuestionService {
  constructor(
    @Inject(PrismaService) private readonly prisma: Pick<PrismaService, "db">,
  ) {}

  async createDraft(input: QuestionContent, developmentKey?: string) {
    const data = {
      ...questionData(input),
      category: { connect: { id: input.categoryId } },
    };
    return this.prisma.db.$transaction(async (tx) => {
      await this.requireCategory(tx, input.categoryId);
      if (developmentKey) {
        return tx.question.upsert({
          where: { developmentKey },
          create: { ...data, developmentKey },
          update: {},
        });
      }
      return tx.question.create({ data });
    });
  }

  async revise(id: string, expectedVersion: number, input: QuestionContent) {
    const data = questionData(input);
    return this.prisma.db.$transaction(async (tx) => {
      const question = await lockedQuestion(tx, id);
      if (
        question.version !== expectedVersion ||
        question.status === "ARCHIVED"
      )
        throw new ConflictException("Question changed or archived");
      await this.requireCategory(tx, input.categoryId);
      // Separate writes preserve correctness regardless of Prisma nested operation order.
      await tx.question.update({
        where: { id },
        data: { version: { increment: 1 }, status: "DRAFT", reviewedAt: null },
      });
      await tx.questionOption.deleteMany({ where: { questionId: id } });
      await tx.questionSource.deleteMany({ where: { questionId: id } });
      return tx.question.update({
        where: { id },
        data: { ...data, category: { connect: { id: input.categoryId } } },
      });
    });
  }

  submit(id: string, expectedVersion: number) {
    return this.prisma.db.$transaction(async (tx) => {
      const question = await lockedQuestion(tx, id);
      if (
        question.version !== expectedVersion ||
        question.status !== "DRAFT" ||
        question.developmentKey
      ) {
        throw new ConflictException(
          "Only the current non-development draft can be submitted",
        );
      }
      return tx.question.update({
        where: { id },
        data: { status: "IN_REVIEW" },
      });
    });
  }

  async review(
    id: string,
    input: {
      version: number;
      status: ReviewStatus;
      comment: string;
      reviewerId?: string;
    },
  ) {
    if (!input.comment.trim())
      throw new BadRequestException("A review comment is required");
    return this.prisma.db.$transaction(async (tx) => {
      const question = await lockedQuestion(tx, id);
      if (
        question.version !== input.version ||
        question.status !== "IN_REVIEW" ||
        question.developmentKey
      ) {
        throw new ConflictException(
          "Only the submitted question version can be reviewed",
        );
      }
      if (input.status === "APPROVED") {
        questionData({
          ...question,
          categoryId: question.categoryId,
          sources: question.sources.map((source) => ({
            ...source,
            verifiedAt: source.verifiedAt ?? undefined,
          })),
        });
        if (
          question.editorial !== null ||
          !question.category.active ||
          !question.sources.some(
            (source) => source.name.trim() && source.reference.trim(),
          )
        ) {
          throw new BadRequestException(
            "Approval requires an active category and a traceable source",
          );
        }
      }
      const record = await tx.questionReview.create({
        data: {
          questionId: id,
          version: input.version,
          status: input.status,
          comment: input.comment.trim(),
          reviewerId: input.reviewerId,
        },
      });
      return tx.question.update({
        where: { id },
        data: { status: input.status, reviewedAt: record.reviewedAt },
      });
    });
  }

  archive(id: string, expectedVersion: number) {
    return this.prisma.db.$transaction(async (tx) => {
      const question = await lockedQuestion(tx, id);
      if (question.version !== expectedVersion)
        throw new ConflictException("Question changed");
      return tx.question.update({
        where: { id },
        data: { status: "ARCHIVED" },
      });
    });
  }

  addMatchQuestion(input: {
    matchId: string;
    roundId: string;
    questionId: string;
    position: number;
    timeLimitMs: number;
  }) {
    return this.prisma.db.$transaction(async (tx) => {
      const question = await lockedQuestion(tx, input.questionId);
      const round = await tx.matchRound.findUnique({
        where: { matchId_id: { matchId: input.matchId, id: input.roundId } },
        include: { match: true },
      });
      if (!round) throw new NotFoundException("Match round not found");
      if (round.match.gamePhase !== null)
        throw new ConflictException("Managed matches select their own questions");
      if (
        !question.category.active ||
        (round.match.ranked && question.status !== "APPROVED")
      ) {
        throw new ConflictException("Question is not eligible for this match");
      }
      const snapshot: Snapshot = {
        id: question.id,
        type: question.type,
        text: question.text,
        difficulty: question.difficulty,
        explanation: question.explanation,
        options: question.options.map(({ id, text, isCorrect }) => ({
          id,
          text,
          isCorrect,
        })),
      };
      const { id } = await tx.matchQuestion.create({
        data: {
          ...input,
          questionVersion: question.version,
          difficulty: question.difficulty,
          snapshot: { ...snapshot },
        },
        select: { id: true },
      });
      return { id, question: publicQuestion(snapshot) };
    });
  }

  private async requireCategory(tx: Prisma.TransactionClient, id: string) {
    if (
      !(await tx.category.findFirst({
        where: { id, active: true },
        select: { id: true },
      }))
    ) {
      throw new BadRequestException("An active category is required");
    }
  }
}

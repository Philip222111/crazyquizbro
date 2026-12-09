import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthGuard, AuthOriginGuard } from "../auth/auth.guard.js";
import { PrismaService } from "../database/prisma.service.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { AdminGuard, AdminWrites, Requires } from "./admin-security.js";
import { found } from "./admin-data.js";
import { CategoryChange, Id, Reason } from "./admin.dto.js";
import { publishedQuestionCategories } from "./questions/question-store.js";
import { trainingConfigSchema } from "@mindclash/shared/training";
import { trainingAvailability } from "../game/questions.js";

@Controller("/api/v1/admin")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class ContentAdmin {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {}
  @Get("categories")
  @Requires("categories.read")
  async categories() {
    const rows = await this.prisma.db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
      take: 2001,
      include: {
        _count: {
          select: {
            children: true,
            questions: true,
            rounds: true,
            playerPreferences: true,
          },
        },
      },
    });
    return { items: rows.slice(0, 2000), truncated: rows.length > 2000 };
  }
  @Get("categories/:id")
  @Requires("categories.read")
  async category(@Param() { id }: Id) {
    return found(
      await this.prisma.db.category.findUnique({
        where: { id },
        include: {
          _count: {
            select: {
              children: true,
              questions: true,
              rounds: true,
              playerPreferences: true,
            },
          },
        },
      }),
    );
  }
  @Post("categories")
  @Requires("categories.manage")
  create(@Req() request: Request, @Body() input: CategoryChange) {
    return this.write(request, input);
  }
  @Patch("categories/:id")
  @Requires("categories.manage")
  edit(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: CategoryChange,
  ) {
    return this.write(request, input, id);
  }
  private write(request: Request, input: CategoryChange, id?: string) {
    return this.changes.run(
      request,
      "categories.manage",
      async (tx, _actor, audit) => {
        const { reason, ...data } = input;
        const previous = id
          ? found(await tx.category.findUnique({ where: { id } }))
          : null;
        if (previous?.archivedAt) throw new ApiException("CONFLICT", 409);
        if (data.parentId) {
          if (data.parentId === id)
            throw new ApiException("VALIDATION_FAILED", 400);
          const parent = found(
            await tx.category.findUnique({ where: { id: data.parentId } }),
          );
          if (parent.archivedAt || (data.active && !parent.active))
            throw new ApiException("CONFLICT", 409);
          const ancestors = await tx.$queryRaw<
            { id: string }[]
          >`WITH RECURSIVE ancestors AS (
      SELECT id,"parentId" FROM "Category" WHERE id = ${parent.id}::uuid
      UNION SELECT c.id,c."parentId" FROM "Category" c JOIN ancestors a ON c.id=a."parentId"
    ) SELECT id FROM ancestors`;
          if (ancestors.some((row) => row.id === id) || ancestors.length >= 8)
            throw new ApiException("VALIDATION_FAILED", 400);
          if (id && previous?.parentId !== data.parentId) {
            const heights = await tx.$queryRaw<
              { depth: number }[]
            >`WITH RECURSIVE subtree AS (
        SELECT id,1 AS depth FROM "Category" WHERE id=${id}::uuid
        UNION ALL SELECT c.id,s.depth+1 FROM "Category" c JOIN subtree s ON c."parentId"=s.id
      ) SELECT max(depth)::integer AS depth FROM subtree`;
            if (ancestors.length + (heights[0]?.depth ?? 1) > 8)
              throw new ApiException("VALIDATION_FAILED", 400);
          }
        }
        if (
          id &&
          !data.active &&
          (await tx.category.count({ where: { parentId: id, active: true } }))
        )
          throw new ApiException("CONFLICT", 409);
        const category = id
          ? await tx.category.update({ where: { id }, data })
          : await tx.category.create({ data });
        await audit(
          !id
            ? "create"
            : previous?.active && !data.active
              ? "deactivate"
              : "update",
          "category",
          category.id,
          reason,
        );
        return category;
      },
    );
  }
  @Post("categories/:id/archive")
  @Requires("categories.manage")
  archive(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() { reason }: Reason,
  ) {
    return this.changes.run(
      request,
      "categories.manage",
      async (tx, _actor, audit) => {
        const row = found(await tx.category.findUnique({ where: { id } }));
        if (
          row.archivedAt ||
          (await tx.category.count({
            where: { parentId: id, archivedAt: null },
          }))
        )
          throw new ApiException("CONFLICT", 409);
        const category = await tx.category.update({
          where: { id },
          data: { active: false, archivedAt: new Date() },
        });
        await audit("archive", "category", id, reason);
        return category;
      },
    );
  }
  @Get("content-health")
  @Requires("questions.read")
  async contentHealth() {
    const db = this.prisma.db;
    const [statuses, pool, categories] = await Promise.all([
      db.question.groupBy({ by: ["status"], _count: { _all: true } }),
      trainingAvailability(
        db,
        trainingConfigSchema.parse({ trainingMode: "SOLO_STANDARD" }),
        new Date(),
        "",
      ),
      db.$queryRaw<
        {
          id: string;
          name: string;
          children: number;
          questions: number;
          approved: number;
          published: number;
        }[]
      >`
    WITH releases AS (${publishedQuestionCategories})
    SELECT c.id,c.name,coalesce(children.n,0)::integer children,
      coalesce(questions.n,0)::integer questions,coalesce(questions.approved,0)::integer approved,
      coalesce(published.n,0)::integer published
    FROM "Category" c
    LEFT JOIN (SELECT "parentId",count(*) n FROM "Category" GROUP BY "parentId") children ON children."parentId"=c.id
    LEFT JOIN (SELECT "categoryId",count(*) n,count(*) FILTER(WHERE status='APPROVED') approved FROM "Question" GROUP BY "categoryId") questions ON questions."categoryId"=c.id
    LEFT JOIN (SELECT "categoryId",count(*) n FROM releases GROUP BY "categoryId") published ON published."categoryId"=c.id
    WHERE c.active ORDER BY c.name,c.id LIMIT 2000`,
    ]);
    return { statuses, categories, playableQuestions: pool.available };
  }
}

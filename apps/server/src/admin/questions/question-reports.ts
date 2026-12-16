import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";
import { AuthGuard, AuthOriginGuard } from "../../auth/auth.guard.js";
import { Envelope } from "../../common/envelope.js";
import { queryInteger } from "../../common/validation.js";
import { PrismaService } from "../../database/prisma.service.js";
import { found, pageResult, windowFor } from "../admin-data.js";
import { AdminGuard, AdminWrites, Requires } from "../admin-security.js";
import { Id, Reason } from "../admin.dto.js";

class TicketPage {
  static schema = z.strictObject({
    status: z.enum(["OPEN", "CLOSED"]).default("OPEN"),
    page: queryInteger(1000).optional().default(1),
  });
  declare page: number;
  declare status: "OPEN" | "CLOSED";
}

@Controller("/api/v1/admin/question-reports")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class QuestionReports {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {}
  @Get()
  @Requires("questions.review")
  async list(@Query() query: TicketPage) {
    const rows = await this.prisma.db.questionReport.findMany({
      where: { status: query.status },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      ...windowFor(query.page),
      select: {
        id: true,
        questionId: true,
        questionVersion: true,
        language: true,
        reason: true,
        status: true,
        createdAt: true,
      },
    });
    return pageResult(rows, query.page);
  }

  @Post(":id/close")
  @Requires("questions.review")
  close(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() { reason }: Reason,
  ) {
    return this.changes.run(
      request,
      "questions.review",
      async (tx, _actor, audit) => {
        const ticket = found(
          await tx.questionReport.findUnique({
            where: { id },
            select: { id: true, status: true },
          }),
        );
        if (ticket.status === "CLOSED") return ticket;
        const updated = await tx.questionReport.update({
          where: { id },
          data: { status: "CLOSED" },
          select: { id: true, status: true },
        });
        await audit("question.report.close", "question-report", id, reason);
        return updated;
      },
    );
  }
}

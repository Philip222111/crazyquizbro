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
import { z } from "zod";
import type { Request } from "express";
import type { Prisma } from "@prisma/client";
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { lockUser, type Identity } from "../auth/sessions.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { queryInteger } from "../common/validation.js";
import { PrismaService } from "../database/prisma.service.js";
import { AdminGuard, AdminWrites, Requires } from "../admin/admin-security.js";
import { Id, text } from "../admin/admin.dto.js";
import { current, matches, conflict, rename, undo } from "./store.js";
import { policy, setRule, type Field } from "./policy.js";
import type { RuleKind } from "./filter.js";

const reason = text(300).refine((s) => s.length >= 5);
class Decision {
  static schema = z
    .strictObject({
      action: z.enum(["confirm", "reject", "undo"]),
      reason,
      updatedAt: z.iso.datetime().transform((s) => new Date(s)),
      field: z.enum(["DISPLAY", "USERNAME", "BOTH"]).optional(),
    })
    .refine((s) => s.action !== "confirm" || Boolean(s.field));
  declare action: "confirm" | "reject" | "undo";
  declare reason: string;
  declare field?: Field;
  declare updatedAt: Date;
}
class List {
  static schema = z.strictObject({
    page: queryInteger(100000).default(1),
    closed: z.enum(["true", "false"]).optional(),
  });
  declare page: number;
  declare closed?: string;
}
class EditRule {
  static schema = z
    .strictObject({
      kind: z.enum([
        "PART",
        "EXACT",
        "COMBINATION",
        "CONTEXT",
        "RESERVED",
        "ALLOW",
      ]),
      term: z
        .string()
        .trim()
        .min(2)
        .max(64)
        .regex(/^[\p{L}\p{N}]+(?: [\p{L}\p{N}]+){0,5}$/u),
      enabled: z.boolean(),
      reason,
    })
    .refine((s) => s.kind !== "COMBINATION" || s.term.includes(" "));
  declare kind: RuleKind;
  declare term: string;
  declare enabled: boolean;
  declare reason: string;
}

export function visibleNameCases(actor: Identity): Prisma.NameCaseWhereInput {
  return {
    targetId: { not: actor.user.id },
    reports: { none: { reporterId: actor.user.id } },
    target: {
      status: { not: "ANONYMIZED" },
      ...(actor.user.role === "ADMIN" ? {} : { role: "PLAYER" }),
    },
  };
}

@Controller("/api/v1/admin/names")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class NameAdmin {
  constructor(
    private readonly prisma: PrismaService,
    private readonly writes: AdminWrites,
  ) {}
  @Get("cases")
  @Requires("moderation.manage")
  async list(@Req() request: Request, @Query() query: List) {
    const where = {
      ...visibleNameCases(requestIdentity(request)),
      status: query.closed === "true" ? { not: "OPEN" } : "OPEN",
    };
    const [rows, total] = await this.prisma.db.$transaction([
      this.prisma.db.nameCase.findMany({
        where,
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }, { id: "desc" }],
        take: 20,
        skip: (query.page - 1) * 20,
        include: {
          _count: { select: { reports: true } },
          target: { select: { nameVersion: true } },
        },
      }),
      this.prisma.db.nameCase.count({ where }),
    ]);
    return {
      items: rows.map(({ _count, target, ...row }) => ({
        ...row,
        reportCount: _count.reports,
        canUndo:
          row.status === "RENAMED" && target.nameVersion === row.version + 1,
      })),
      total,
    };
  }
  @Get("history/:id")
  @Requires("moderation.manage")
  async history(@Req() request: Request, @Param() { id }: Id) {
    const actor = requestIdentity(request);
    const items = await this.prisma.db.nameHistory.findMany({
      where: {
        targetId: id,
        target: {
          id: { not: actor.user.id },
          status: { not: "ANONYMIZED" },
          ...(actor.user.role === "ADMIN" ? {} : { role: "PLAYER" }),
          nameCases: {
            none: { reports: { some: { reporterId: actor.user.id } } },
          },
        },
      },
      omit: { oldCredit: true },
      take: 50,
      orderBy: { version: "desc" },
    });
    return { items };
  }
  @Post("cases/:id")
  @Requires("moderation.manage")
  async decide(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: Decision,
  ) {
    return this.writes.run(
      request,
      "moderation.manage",
      async (tx, actor, audit) => {
        const subject = await tx.nameCase.findFirst({
          where: { id, ...visibleNameCases(actor) },
          select: { targetId: true },
        });
        if (!subject) throw new ApiException("RESOURCE_NOT_FOUND", 404);
        await lockUser(tx, subject.targetId);
        const row = await tx.nameCase.findFirst({
          where: { id, ...visibleNameCases(actor) },
        });
        if (!row || +row.updatedAt !== +input.updatedAt) conflict();
        const user = await current(tx, row.targetId);
        if (input.action === "undo") {
          await undo(tx, user, row, actor.user.id, input.reason);
        } else {
          if (row.status !== "OPEN" || !matches(user, row)) conflict();
          if (input.action === "confirm" && input.field) {
            await rename(
              tx,
              user,
              row,
              input.field,
              row.rule || "MANUAL",
              input.reason,
              actor.user.id,
            );
          } else {
            const rules = await policy(tx);
            await tx.user.update({
              where: { id: user.id },
              data: { nameDismissed: rules.hash },
            });
            await tx.nameCase.update({
              where: { id },
              data: { status: "REJECTED" },
            });
          }
        }
        await audit("name-" + input.action, "name-case", id, input.reason, {
          version: row.version,
        });
        return { changed: true };
      },
    );
  }
  @Get("rules")
  @Requires("platform.manage")
  async rules() {
    return { items: (await policy(this.prisma.db)).rules };
  }
  @Post("rules")
  @Requires("platform.manage")
  async edit(@Req() request: Request, @Body() input: EditRule) {
    return this.writes.run(
      request,
      "platform.manage",
      async (tx, _actor, audit) => {
        const { kind, term, enabled, reason } = input;
        await setRule(tx, { kind, term }, enabled);
        await audit(
          enabled ? "name-rule-add" : "name-rule-remove",
          "name-policy",
          kind,
          reason,
          { term },
        );
        return { changed: true };
      },
    );
  }
}

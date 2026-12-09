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
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { AuthSecurity } from "../auth/security.js";
import { lockUser } from "../auth/sessions.js";
import { PrismaService } from "../database/prisma.service.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { AdminGuard, AdminWrites, Requires } from "./admin-security.js";
import { found, newest, pageResult, windowFor } from "./admin-data.js";
import { Id, ReportDecision, ReportInput, ReportQuery } from "./admin.dto.js";

const reportView = {
  id: true,
  targetId: true,
  assigneeId: true,
  reason: true,
  detail: true,
  status: true,
  priority: true,
  decision: true,
  createdAt: true,
  updatedAt: true,
  target: { select: { username: true } },
} as const;

@Controller("/api/v1/profiles")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard)
export class ProfileReporting {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
  ) {}
  @Post(":id/reports")
  async report(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: ReportInput,
  ) {
    const actor = requestIdentity(request);
    if (id === actor.user.id) throw new ApiException("VALIDATION_FAILED", 400);
    await this.security.limit(
      "profile-report",
      request.ip ?? "unknown",
      actor.user.id,
      5,
    );
    return this.prisma.db.$transaction(async (tx) => {
      const target = await tx.user.findFirst({
        where: {
          id,
          status: "ACTIVE",
          emailVerified: true,
          settings: { profileVisibility: "PUBLIC" },
        },
        select: { id: true },
      });
      const platform = await tx.platformControl.findUnique({
        where: { id: 1 },
      });
      if (!platform?.publicProfiles || platform.maintenance || !target)
        throw new ApiException("RESOURCE_NOT_FOUND", 404);
      await tx.profileReport.create({
        data: { targetId: id, reporterId: actor.user.id, ...input },
      });
      return { received: true };
    });
  }
}

@Controller("/api/v1/admin/moderation/reports")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class Moderation {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {}
  @Get()
  @Requires("moderation.manage")
  async list(@Query() q: ReportQuery) {
    const reports = await this.prisma.db.profileReport.findMany({
      where: {
        status: q.status,
        target: q.q
          ? { username: { contains: q.q, mode: "insensitive" } }
          : undefined,
      },
      select: reportView,
      orderBy: [{ priority: "desc" }, ...newest],
      ...windowFor(q.page),
    });
    return pageResult(reports, q.page);
  }
  @Get(":id")
  @Requires("moderation.manage")
  async detail(@Param() { id }: Id) {
    const report = found(
      await this.prisma.db.profileReport.findUnique({
        where: { id },
        select: reportView,
      }),
    );
    const target = found(
      await this.prisma.db.user.findUnique({
        where: { id: report.targetId },
        select: {
          role: true,
          settings: { select: { profileVisibility: true, showBio: true } },
          profile: {
            select: { displayName: true, bio: true, avatarRef: true },
          },
        },
      }),
    );
    const show = target.settings?.profileVisibility === "PUBLIC";
    return {
      ...report,
      profile:
        show && target.profile
          ? {
              displayName: target.profile.displayName,
              avatarRef: target.profile.avatarRef,
              bio: target.settings?.showBio ? target.profile.bio : undefined,
            }
          : null,
      history: await this.prisma.db.adminAuditEvent.findMany({
        where: { resource: "report", resourceId: id },
        orderBy: [...newest],
        take: 25,
      }),
    };
  }
  @Post(":id")
  @Requires("moderation.manage")
  decide(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: ReportDecision,
  ) {
    return this.changes.run(
      request,
      "moderation.manage",
      async (tx, actor, audit) => {
        const row = found(
          await tx.profileReport.findUnique({
            where: { id },
            select: reportView,
          }),
        );
        if (
          +row.updatedAt !== +input.updatedAt ||
          !["OPEN", "ASSIGNED"].includes(row.status) ||
          (row.assigneeId &&
            row.assigneeId !== actor.user.id &&
            actor.user.role !== "ADMIN")
        )
          throw new ApiException("CONFLICT", 409);
        if (input.remove !== "none") {
          if (input.action !== "resolve")
            throw new ApiException("VALIDATION_FAILED", 400);
          if (row.targetId === actor.user.id)
            throw new ApiException("FORBIDDEN", 403);
          await lockUser(tx, row.targetId);
          const target = found(
            await tx.user.findUnique({
              where: { id: row.targetId },
              select: { role: true, username: true },
            }),
          );
          if (actor.user.role !== "ADMIN" && target.role !== "PLAYER")
            throw new ApiException("FORBIDDEN", 403);
          await tx.playerProfile.updateMany({
            where: { userId: row.targetId },
            data:
              input.remove === "bio"
                ? { bio: null }
                : input.remove === "avatar"
                  ? { avatarRef: null }
                  : { displayName: target.username },
          });
          await tx.userSettings.updateMany({
            where: { userId: row.targetId },
            data: { revision: { increment: 1 } },
          });
        }
        const status = {
          assign: "ASSIGNED",
          resolve: "RESOLVED",
          reject: "REJECTED",
        }[input.action];
        await tx.profileReport.update({
          where: { id },
          data: {
            status,
            updatedAt: new Date(Math.max(Date.now(), +row.updatedAt + 1)),
            priority: input.priority,
            assigneeId: actor.user.id,
            decision: input.reason,
          },
        });
        await audit(
          input.remove === "none" ? input.action : "remove-" + input.remove,
          "report",
          id,
          input.reason,
        );
        return { updated: true };
      },
    );
  }
}

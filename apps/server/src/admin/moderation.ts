import { reportName } from "../names/report.js";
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
import type { Prisma } from "@prisma/client";
import { lockUser, type Identity } from "../auth/sessions.js";
import { PrismaService } from "../database/prisma.service.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { AdminGuard, AdminWrites, Requires } from "./admin-security.js";
import { found, newest, pageResult, windowFor } from "./admin-data.js";
import { Id, ReportDecision, ReportInput, ReportQuery } from "./admin.dto.js";

const appeal = "SOCIAL_APPEAL";

// A moderator must not see their own case on either side. Appeals are routed
// to administrators. No query or decision path returns a reporter identity.
export function visibleReports(actor: Identity) {
  return {
    targetId: { not: actor.user.id },
    reporterId: { not: actor.user.id },
    ...(actor.user.role === "ADMIN" ? {} : { reason: { not: appeal } }),
  };
}

async function reportingOptions(
  tx: Prisma.TransactionClient,
  reporterId: string,
  targetId: string,
  social: boolean,
) {
  const platform = await tx.platformControl.findUnique({ where: { id: 1 } });
  if (!platform || platform.maintenance || reporterId === targetId)
    return { available: false, pending: false, canAppeal: false };
  // Sending an unsolicited request is insufficient to establish contact.
  const visible: Prisma.UserWhereInput[] = platform.publicProfiles
    ? [{ settings: { profileVisibility: "PUBLIC" } }]
    : [];
  if (social)
    visible.push(
      { coreRequests: { some: { recipientId: reporterId } } },
      { coreReceived: { some: { requesterId: reporterId, accepted: true } } },
      { coreBlockedBy: { some: { userId: reporterId } } },
    );
  const target = await tx.user.findFirst({
    where: { id: targetId, status: "ACTIVE", emailVerified: true, OR: visible },
    select: {
      id: true,
      username: true,
      nameVersion: true,
      profile: { select: { displayName: true } },
    },
  });
  const last = await tx.profileReport.findFirst({
    where: { reporterId, targetId },
    orderBy: [...newest],
    select: { status: true, reason: true },
  });
  const pending = last?.status === "OPEN" || last?.status === "ASSIGNED";
  return {
    available: Boolean(target),
    ...(target
      ? {
          nameVersion: target.nameVersion,
          username: target.username,
          displayName: target.profile?.displayName ?? target.username,
          namePending: Boolean(
            await tx.nameReport.findFirst({
              where: {
                reporterId,
                case: { targetId, version: target.nameVersion },
              },
              select: { caseId: true },
            }),
          ),
        }
      : {}),
    pending,
    canAppeal: Boolean(
      social &&
      !pending &&
      last?.reason.startsWith("SOCIAL_") &&
      last.reason !== appeal,
    ),
  };
}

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
  @Get(":id/reports/options")
  async options(@Req() request: Request, @Param() { id }: Id) {
    id = id.toLowerCase();
    const reporterId = requestIdentity(request).user.id;
    await this.security.limit(
      "report-options",
      request.ip ?? "unknown",
      reporterId,
      60,
    );
    return reportingOptions(this.prisma.db, reporterId, id, true);
  }
  @Post(":id/reports")
  async report(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: ReportInput,
  ) {
    id = id.toLowerCase();
    const actor = requestIdentity(request);
    if (id === actor.user.id) throw new ApiException("VALIDATION_FAILED", 400);
    await this.security.limit(
      "profile-report",
      request.ip ?? "unknown",
      actor.user.id,
      5,
    );
    return this.prisma.db.$transaction(async (tx) => {
      if (input.reason === "NAME") {
        for (const uid of [id, actor.user.id].sort()) await lockUser(tx, uid);
      } else await lockUser(tx, actor.user.id);
      // A concurrent account deletion must not recreate scrubbed details.
      const reporter = await tx.user.findFirst({
        where: {
          id: actor.user.id,
          status: "ACTIVE",
          emailVerified: true,
          guest: false,
        },
        select: { id: true },
      });
      if (!reporter) throw new ApiException("UNAUTHENTICATED", 401);
      const options = await reportingOptions(
        tx,
        actor.user.id,
        id,
        input.reason === "NAME" || input.reason.startsWith("SOCIAL_"),
      );
      if (input.reason === "NAME" && input.nameVersion !== undefined) {
        if (!options.available)
          throw new ApiException("RESOURCE_NOT_FOUND", 404);
        await reportName(tx, id, actor.user.id, input.nameVersion);
        return { received: true };
      }
      if (options.pending) throw new ApiException("CONFLICT", 409);
      if (input.reason === appeal ? !options.canAppeal : !options.available)
        throw new ApiException("RESOURCE_NOT_FOUND", 404);
      await tx.profileReport.create({
        data: {
          targetId: id,
          reporterId: actor.user.id,
          reason: input.reason,
          detail: input.detail,
        },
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
  async list(@Req() request: Request, @Query() q: ReportQuery) {
    const reports = await this.prisma.db.profileReport.findMany({
      where: {
        ...visibleReports(requestIdentity(request)),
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
  async detail(@Req() request: Request, @Param() { id }: Id) {
    const { reporterId, ...report } = found(
      await this.prisma.db.profileReport.findUnique({
        where: { id, ...visibleReports(requestIdentity(request)) },
        select: { ...reportView, reporterId: true },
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
    const show =
      !report.reason.startsWith("SOCIAL_") &&
      target.settings?.profileVisibility === "PUBLIC";
    return {
      ...report,
      // The partial unique index permits only one open case per pair.
      // Appeals follow the latest closed social case, never another appeal.
      previous:
        report.reason === appeal
          ? await this.prisma.db.profileReport.findFirst({
              where: {
                reporterId,
                targetId: report.targetId,
                createdAt: { lt: report.createdAt },
                reason: { startsWith: "SOCIAL_", not: appeal },
                status: { in: ["RESOLVED", "REJECTED"] },
              },
              orderBy: [...newest],
              select: {
                id: true,
                reason: true,
                status: true,
                decision: true,
                detail: true,
                updatedAt: true,
              },
            })
          : undefined,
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
            where: { id, ...visibleReports(actor) },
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
          if (input.action !== "resolve" || row.reason.startsWith("SOCIAL_"))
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
            data: input.remove === "bio" ? { bio: null } : { avatarRef: null },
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

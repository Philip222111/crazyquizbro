import {
  current,
  openCase,
  rename,
  checkExisting,
  conflict,
} from "../names/store.js";
import { policy } from "../names/policy.js";
import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import type { Prisma } from "@prisma/client";
import { allowed, type AdminRight } from "@mindclash/shared";
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { lockUser } from "../auth/sessions.js";
import { PrismaService } from "../database/prisma.service.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { AdminGuard, AdminWrites, Requires } from "./admin-security.js";
import { found, newest, pageResult, windowFor } from "./admin-data.js";
import { ListQuery, Id, Measure } from "./admin.dto.js";

const account = {
  id: true,
  username: true,
  nameVersion: true,
  role: true,
  status: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
  suspendedUntil: true,
  profile: { select: { displayName: true, avatarRef: true } },
} as const;
const actions = {
  suspend: "users.suspend",
  restore: "users.suspend",
  disable: "users.disable",
  enable: "users.disable",
  revoke: "users.sessions.revoke",
  role: "roles.manage",
  note: "moderation.manage",
  "clear-bio": "moderation.manage",
  "reset-name": "moderation.manage",
} as const satisfies Record<Measure["action"], AdminRight>;

@Controller("/api/v1/admin/users")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
export class UserAdmin {
  constructor(
    private readonly prisma: PrismaService,
    private readonly changes: AdminWrites,
  ) {}
  @Get()
  @Requires("users.read")
  async list(@Query() query: ListQuery) {
    const orderBy: Prisma.UserOrderByWithRelationInput[] =
      query.sort === "username"
        ? [{ username: "asc" }]
        : query.sort === "oldest"
          ? [{ createdAt: "asc" }, { id: "asc" }]
          : [...newest];
    const rows = await this.prisma.db.user.findMany({
      where: {
        role: query.role,
        status: query.status,
        emailVerified:
          query.verified === undefined ? undefined : query.verified === "true",
        ...(query.q
          ? {
              OR: [
                { username: { contains: query.q, mode: "insensitive" } },
                {
                  profile: {
                    displayName: { contains: query.q, mode: "insensitive" },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy,
      ...windowFor(query.page),
      select: account,
    });
    return pageResult(rows, query.page);
  }
  @Get(":id")
  @Requires("users.read")
  async detail(@Param() { id }: Id, @Req() request: Request) {
    const user = found(
      await this.prisma.db.user.findUnique({ where: { id }, select: account }),
    );
    const history = await this.prisma.db.adminAuditEvent.findMany({
      where: { resource: "user", resourceId: id },
      orderBy: [...newest],
      take: 25,
      select: {
        id: true,
        actorId: true,
        action: true,
        reason: true,
        details: true,
        createdAt: true,
      },
    });
    const events = allowed(requestIdentity(request).user.role, "security.read")
      ? await this.prisma.db.securityEvent.findMany({
          where: { userId: id },
          take: 25,
          orderBy: [...newest],
          select: { id: true, type: true, createdAt: true },
        })
      : null;
    return { user, history, events };
  }
  @Post(":id/actions")
  @Requires("users.read")
  change(@Req() request: Request, @Param() { id }: Id, @Body() input: Measure) {
    id = id.toLowerCase();
    const { action, reason, role, until } = input;
    if (action !== "note" && !input.password)
      throw new ApiException("VALIDATION_FAILED", 400);
    if (
      (action === "role") !== (role !== undefined) ||
      (until && (action !== "suspend" || +until <= Date.now()))
    )
      throw new ApiException("VALIDATION_FAILED", 400);
    return this.changes.run(
      request,
      actions[action],
      async (tx, actor, audit) => {
        if (actor.user.id === id) throw new ApiException("FORBIDDEN", 403);
        await lockUser(tx, id);
        const target = found(
          await tx.user.findUnique({ where: { id }, select: account }),
        );
        if (
          target.status === "ANONYMIZED" ||
          (actor.user.role !== "ADMIN" && target.role !== "PLAYER")
        )
          throw new ApiException("FORBIDDEN", 403);
        if (
          target.role === "ADMIN" &&
          ["suspend", "disable", "role"].includes(action)
        ) {
          const other = await tx.user.count({
            where: {
              id: { not: id },
              role: "ADMIN",
              status: "ACTIVE",
              emailVerified: true,
              passwordHash: { not: null },
            },
          });
          if (!other) throw new ApiException("CONFLICT", 409);
        }
        const status: Partial<
          Record<
            Measure["action"],
            [typeof target.status, typeof target.status]
          >
        > = {
          suspend: ["ACTIVE", "SUSPENDED"],
          restore: ["SUSPENDED", "ACTIVE"],
          disable: ["ACTIVE", "DISABLED"],
          enable: ["DISABLED", "ACTIVE"],
        };
        const transition = status[action];
        if (transition) {
          if (target.status !== transition[0] || !target.emailVerified)
            throw new ApiException("CONFLICT", 409);
          await tx.user.update({
            where: { id },
            data: {
              status: transition[1],
              suspendedUntil: action === "suspend" ? until : null,
            },
          });
        }
        if (action === "role") {
          if (target.status !== "ACTIVE" || !target.emailVerified)
            throw new ApiException("CONFLICT", 409);
          await tx.user.update({
            where: { id },
            data: { role, nameDismissed: null },
          });
          if (role === "PLAYER" || role === "EDITOR") {
            const rules = await policy(tx);
            await checkExisting(tx, id, target.nameVersion, true, rules.hash);
          }
        }
        if (transition || action === "role" || action === "revoke") {
          await tx.authenticationSession.deleteMany({ where: { userId: id } });
          if (action === "suspend" || action === "disable")
            await tx.authenticationToken.deleteMany({ where: { userId: id } });
        }
        if (action === "reset-name") {
          if (input.nameVersion !== target.nameVersion) conflict();
          const user = await current(tx, id);
          const row = await openCase(tx, user, "MANUAL");
          if (
            await tx.nameReport.findUnique({
              where: {
                caseId_reporterId: {
                  caseId: row.id,
                  reporterId: actor.user.id,
                },
              },
            })
          )
            throw new ApiException("FORBIDDEN", 403);
          await rename(
            tx,
            user,
            row,
            "DISPLAY",
            "MANUAL",
            reason,
            actor.user.id,
          );
        }
        if (action === "clear-bio") {
          await tx.playerProfile.updateMany({
            where: { userId: id },
            data: { bio: null },
          });
          await tx.userSettings.updateMany({
            where: { userId: id },
            data: { revision: { increment: 1 } },
          });
        }
        await audit(
          action,
          "user",
          id,
          action === "reset-name" ? "NAME_RESET" : reason,
          transition
            ? {
                previousStatus: transition[0],
                status: transition[1],
                until: until?.toISOString() ?? null,
              }
            : role
              ? { previousRole: target.role, role }
              : undefined,
        );
        return { updated: true };
      },
      input.password,
    );
  }
}

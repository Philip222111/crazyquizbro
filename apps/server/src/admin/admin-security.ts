import {
  Injectable,
  SetMetadata,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { allowed, type AdminRight } from "@mindclash/shared";
import type { Prisma } from "@prisma/client";
import { requestIdentity } from "../auth/auth.guard.js";
import { lockUser, type Identity } from "../auth/sessions.js";
import { AuthSecurity } from "../auth/security.js";
import { ApiException } from "../common/errors.js";
import { PrismaService } from "../database/prisma.service.js";

const permission = Symbol("adminPermission");
export const Requires = (right: AdminRight) => SetMetadata(permission, right);
export function assertAllowed(identity: Identity, right: AdminRight) {
  if (!allowed(identity.user.role, right))
    throw new ApiException("FORBIDDEN", 403);
}
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext) {
    const right = this.reflector.get<AdminRight>(
      permission,
      context.getHandler(),
    );
    if (!right) throw new ApiException("FORBIDDEN", 403);
    assertAllowed(requestIdentity(context.switchToHttp().getRequest()), right);
    return true;
  }
}
@Injectable()
export class AdminWrites {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
  ) {}
  async run<T>(
    request: Request,
    right: AdminRight,
    work: (
      tx: Prisma.TransactionClient,
      actor: Identity,
      audit: Audit,
    ) => Promise<T>,
    password?: string,
  ) {
    const actor = requestIdentity(request);
    const requestId = request.res?.getHeader("X-Request-Id");
    await this.security.limit(
      password === undefined ? "admin-change" : "admin-confirm",
      request.ip ?? "unknown",
      actor.user.id,
      password === undefined ? 60 : 8,
    );
    const verifiedHash =
      password === undefined
        ? undefined
        : (
            await this.prisma.db.user.findUnique({
              where: { id: actor.user.id },
              select: { passwordHash: true },
            })
          )?.passwordHash;
    if (
      password !== undefined &&
      !(await this.security.matches(password, verifiedHash))
    )
      throw new ApiException("INVALID_CREDENTIALS", 401);
    return this.prisma.db.$transaction(async (tx) => {
      // The singleton row establishes one write order across instances, including bootstrap.
      await tx.$queryRaw`SELECT id FROM "PlatformControl" WHERE id = 1 FOR UPDATE`;
      await lockUser(tx, actor.user.id);
      const session = await tx.authenticationSession.findFirst({
        where: {
          id: actor.sessionId,
          userId: actor.user.id,
          expiresAt: { gt: new Date() },
        },
        select: {
          user: {
            select: {
              role: true,
              status: true,
              emailVerified: true,
              passwordHash: true,
            },
          },
        },
      });
      if (
        !session ||
        session.user.status !== "ACTIVE" ||
        !session.user.emailVerified ||
        (password !== undefined && session.user.passwordHash !== verifiedHash)
      )
        throw new ApiException("UNAUTHENTICATED", 401);
      const current = {
        ...actor,
        user: { ...actor.user, role: session.user.role },
      };
      assertAllowed(current, right);
      return work(tx, current, (action, resource, resourceId, reason) =>
        tx.adminAuditEvent.create({
          data: {
            actorId: current.user.id,
            action,
            resource,
            resourceId,
            reason,
            requestId: typeof requestId === "string" ? requestId : undefined,
          },
          select: { id: true },
        }),
      );
    });
  }
}
type Audit = (
  action: string,
  resource: string,
  resourceId: string,
  reason: string,
) => Promise<{ id: string }>;

import {verifiedSessionRole} from "../auth/factor-session.js";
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
import { ApiException, classifyError } from "../common/errors.js";
import { PrismaService } from "../database/prisma.service.js";

const permission = Symbol("adminPermission");
export const Requires = (right: AdminRight) => SetMetadata(permission, right);
export function assertAllowed(identity: Identity, right: AdminRight) {
  if (identity.verifiedRole !== identity.user.role || !allowed(identity.user.role, right))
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
    try {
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
      return await this.prisma.db.$transaction(async (tx) => {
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
            verifiedRole: true,
        factorVerifiedAt:true,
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
          verifiedRole: verifiedSessionRole(session),
          user: { ...actor.user, role: session.user.role },
        };
        assertAllowed(current, right);
        return work(
          tx,
          current,
          (action, resource, resourceId, reason, details) =>
            tx.adminAuditEvent.create({
              data: {
                actorId: current.user.id,
                action,
                resource,
                resourceId,
                reason,
                details,
                requestId:
                  typeof requestId === "string" ? requestId : undefined,
              },
              select: { id: true },
            }),
        );
      });
    } catch (error) {
      const [status, code] = classifyError(error);
      // Failure records live outside the rolled-back transaction and contain only the error code.
      if (typeof requestId === "string" && status !== 429 && status !== 503) {
        await this.prisma.db.adminAuditEvent
          .create({
            data: {
              actorId: actor.user.id,
              resource: "operation",
              resourceId: requestId,
              requestId,
              action: right,
              reason: code,
              result: status >= 500 ? "FAILED" : "REJECTED",
            },
            select: { id: true },
          })
          .catch(() => {});
      }
      throw error;
    }
  }
}
type Audit = (
  action: string,
  resource: string,
  resourceId: string,
  reason: string,
  details?: Prisma.InputJsonObject,
) => Promise<{ id: string }>;

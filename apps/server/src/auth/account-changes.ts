import { current, queueReview, selfChange } from "../names/store.js";
import { selectLogin } from "../names/selection.js";
import { Injectable } from "@nestjs/common";
import { type Prisma } from "@prisma/client";
import { PrismaService } from "../database/prisma.service.js";
import { ApiException } from "../common/errors.js";
import { idleFor, lockUser, type Identity } from "./sessions.js";
import { verifiedSessionRole } from "./factor-session.js";
import { AuthMail } from "./mail.service.js";
import { AuthSecurity, digest, minute, newSecret } from "./security.js";

@Injectable()
export class AccountChanges {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
    private readonly mail: AuthMail,
  ) {}

  private async session(
    tx: Prisma.TransactionClient,
    userId: string,
    sessionId: string,
  ) {
    const session = await tx.authenticationSession.findFirst({
      where: {
        id: sessionId,
        userId,
        expiresAt: { gt: new Date() },
        user: { status: "ACTIVE", emailVerified: true },
      },
      include: {
        user: {
          select: {
            settings: { select: { language: true } },
            username: true,
            email: true,
            passwordHash: true,
            role: true,
          },
        },
      },
    });
    if (
      !session ||
      +session.lastSeenAt + idleFor(session.remembered) <= Date.now()
    )
      throw new ApiException("UNAUTHENTICATED", 401);
    if (
      session.user.role !== "PLAYER" &&
      verifiedSessionRole(session) !== session.user.role
    )
      throw new ApiException("FORBIDDEN", 403);
    return session.user;
  }

  async change(
    identity: Identity,
    input: {
      password: string;
      username?: string;
      email?: string;
      resend?: boolean;
    },
  ) {
    const userId = identity.user.id;
    await this.mail.checkConfigured();
    const token = newSecret();
    const result = await this.prisma.db.$transaction(async (tx) => {
      await lockUser(tx, userId);
      const user = await this.session(tx, userId, identity.sessionId);
      if (!(await this.security.matches(input.password, user.passwordHash)))
        throw new ApiException("INVALID_CREDENTIALS", 401);
      if (input.username) {
        const old = await current(tx, userId);
        const { username, displayName, result } = await selectLogin(
          tx,
          input.username,
          user.role,
          userId,
        );
        if (
          await tx.usernameClaim.findUnique({
            where: { key: digest(username) },
          })
        )
          throw new ApiException("USERNAME_TAKEN", 409);
        const sync =
          old.displayName.normalize("NFKC").toLowerCase() === old.username;
        await selfChange(
          tx,
          old,
          username,
          sync ? displayName : old.displayName,
        );
        await queueReview(tx, userId, result);
        await tx.userSettings.updateMany({
          where: { userId },
          data: { revision: { increment: 1 } },
        });
        await tx.securityEvent.create({
          data: { userId, type: "username_changed" },
        });
        return {
          language: user.settings?.language,
          old: user.email,
          kind: "username" as const,
        };
      }
      if (
        input.email &&
        (await tx.pendingEmailChange.count({
          where: { userId, expiresAt: { gt: new Date() } },
        }))
      )
        throw new ApiException("CONFLICT", 409);
      const email =
        input.email ??
        (input.resend
          ? (await tx.pendingEmailChange.findUnique({ where: { userId } }))
              ?.email
          : undefined);
      if (!email) {
        if (input.resend) throw new ApiException("RESOURCE_NOT_FOUND", 404);
        await tx.pendingEmailChange.deleteMany({ where: { userId } });
        return {
          language: user.settings?.language,
          old: user.email,
          kind: "cancel" as const,
        };
      }
      if (
        await tx.user.findFirst({
          where: { email: { equals: email, mode: "insensitive" } },
          select: { id: true },
        })
      )
        throw new ApiException("DUPLICATE_RESOURCE", 409);
      // Expired reservations can be reclaimed by a new request.
      await tx.pendingEmailChange.deleteMany({
        where: { email, expiresAt: { lte: new Date() } },
      });
      const data = {
        email,
        sessionId: identity.sessionId,
        tokenHash: digest(token),
        expiresAt: new Date(Date.now() + 30 * minute),
      };
      await tx.pendingEmailChange.upsert({
        where: { userId },
        create: { userId, ...data },
        update: data,
      });
      await tx.securityEvent.create({
        data: { userId, type: "email_change_requested" },
      });
      return {
        language: user.settings?.language,
        old: user.email,
        email,
        kind: "email" as const,
      };
    });
    if (result.kind === "username")
      this.mail.send(result.old, "username", result.language);
    if (result.kind === "email") {
      this.mail.send(result.old, "requested", result.language);
      this.mail.send(result.email, "confirmChange", result.language, token);
    }
    return { changed: true };
  }

  async confirm(token: string) {
    const tokenHash = digest(token);
    const changed = await this.prisma.db.$transaction(async (tx) => {
      const candidate = await tx.pendingEmailChange.findUnique({
        where: { tokenHash },
      });
      if (!candidate) throw new ApiException("INVALID_AUTH_TOKEN", 400);
      const { userId, email, sessionId } = candidate;
      await lockUser(tx, userId);
      const consumed = await tx.pendingEmailChange.deleteMany({
        where: { userId, tokenHash, expiresAt: { gt: new Date() } },
      });
      if (!consumed.count) throw new ApiException("INVALID_AUTH_TOKEN", 400);
      const user = await this.session(tx, userId, sessionId);
      await tx.user.update({
        where: { id: userId },
        data: { email, emailVerifiedAt: new Date() },
      });
      await tx.loginChallenge.deleteMany({ where: { userId } });
      await tx.authenticationToken.deleteMany({ where: { userId } });
      await tx.authenticationSession.deleteMany({ where: { userId } });
      await tx.securityEvent.create({
        data: { userId, type: "email_changed" },
      });
      return { language: user.settings?.language, old: user.email, email };
    });
    this.mail.send(changed.old, "emailChanged", changed.language);
    this.mail.send(changed.email, "emailChanged", changed.language);
    return { changed: true };
  }
}

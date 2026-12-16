import { Injectable } from "@nestjs/common";
import { Prisma, type AuthenticationTokenPurpose } from "@prisma/client";
import type { z } from "zod";
import { ApiException } from "../common/errors.js";
import { PrismaService } from "../database/prisma.service.js";
import { type LoginDto, type RegisterDto } from "./auth.dto.js";
import { AuthMail } from "./mail.service.js";
import { AuthSecurity, day, digest, minute, newSecret } from "./security.js";
import { verifiedSessionRole } from "./factor-session.js";
import { lockUser, Sessions, type Identity } from "./sessions.js";

function invalidToken(): never {
  throw new ApiException("INVALID_AUTH_TOKEN", 400);
}

@Injectable()
export class Accounts {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
    private readonly sessions: Sessions,
    private readonly mail: AuthMail,
  ) {}

  async mailStatus() {
    return { available: await this.mail.available() };
  }

  async register(input: z.infer<typeof RegisterDto.schema>) {
    await this.mail.checkConfigured();
    const { username, email, password } = input;
    const passwordHash = await this.security.hashPassword(password);
    const token = newSecret();
    try {
      const user = await this.prisma.db.user.create({
        data: {
          username,
          email,
          passwordHash,
          status: "PENDING_VERIFICATION",
          profile: { create: { displayName: username } },
          settings: { create: { language: input.language ?? "en" } },
          authTokens: {
            create: {
              purpose: "VERIFY_EMAIL",
              tokenHash: digest(token),
              expiresAt: new Date(Date.now() + day),
            },
          },
        },
        select: { id: true },
      });
      await this.security.event("registered", user.id);
      this.mail.send(email, "verification", input.language, token);
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== "P2002"
      )
        throw error;
      const sameName = await this.prisma.db.user.findFirst({
        where: { username: { equals: username, mode: "insensitive" } },
        select: { id: true },
      });
      const claimed = await this.prisma.db.usernameClaim.count({
        where: { key: digest(username) },
      });
      if (sameName || claimed) throw new ApiException("USERNAME_TAKEN", 409);
    }
    return { accepted: true };
  }

  async login(input: z.infer<typeof LoginDto.schema>, previous?: string) {
    const account = await this.prisma.db.user.findFirst({
      where: input.identity.includes("@")
        ? { email: { equals: input.identity, mode: "insensitive" } }
        : { username: { equals: input.identity, mode: "insensitive" } },
      select: {
        id: true,
        status: true,
        suspendedUntil: true,
        passwordHash: true,
        emailVerified: true,
      },
    });
    const matches = await this.security.matches(
      input.password,
      account?.passwordHash,
    );
    if (
      !matches ||
      !account?.passwordHash ||
      (!["ACTIVE", "PENDING_VERIFICATION"].includes(account.status) &&
        !(
          account.status === "SUSPENDED" &&
          account.suspendedUntil &&
          +account.suspendedUntil <= Date.now()
        ))
    ) {
      await this.security.event("login_failed");
      throw new ApiException("INVALID_CREDENTIALS", 401);
    }
    if (!account.emailVerified || account.status === "PENDING_VERIFICATION")
      throw new ApiException("EMAIL_VERIFICATION_REQUIRED", 403);
    const session = await this.sessions.create(
      account.id,
      account.passwordHash,
      input.remember,
      input.identity,
      previous,
    );
    await this.security.event("login", account.id);
    return session;
  }

  async request(email: string, purpose: AuthenticationTokenPurpose) {
    await this.mail.checkConfigured();
    void this.issue(email, purpose).catch(() =>
      this.security.event("mail_request_failed"),
    );
    return { accepted: true };
  }

  private async issue(email: string, purpose: AuthenticationTokenPurpose) {
    const token = newSecret();
    const account = await this.prisma.db.$transaction(async (tx) => {
      const candidate = await tx.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        select: { id: true },
      });
      if (!candidate) return null;
      await lockUser(tx, candidate.id);
      const user = await tx.user.findUnique({
        where: { id: candidate.id },
        select: {
          id: true,
          email: true,
          settings: { select: { language: true } },
          status: true,
          emailVerified: true,
          passwordHash: true,
        },
      });
      if (
        !user ||
        !user.passwordHash ||
        user.email.toLowerCase() !== email.toLowerCase()
      )
        return null;
      const verify = purpose === "VERIFY_EMAIL";
      if (
        verify
          ? user.emailVerified ||
            !["ACTIVE", "PENDING_VERIFICATION"].includes(user.status)
          : user.status !== "ACTIVE" || !user.emailVerified
      )
        return null;
      const data = {
        tokenHash: digest(token),
        expiresAt: new Date(Date.now() + (verify ? day : 30 * minute)),
      };
      await tx.authenticationToken.upsert({
        where: { userId_purpose: { userId: user.id, purpose } },
        create: { ...data, userId: user.id, purpose },
        update: data,
      });
      return {
        id: user.id,
        email: user.email,
        language: user.settings?.language,
      };
    });
    await this.security.event(
      purpose === "VERIFY_EMAIL" ? "verification_requested" : "reset_requested",
      account?.id,
    );
    if (account)
      this.mail.send(
        account.email,
        purpose === "VERIFY_EMAIL" ? "verification" : "reset",
        account.language,
        token,
      );
  }

  private async consume<T>(
    token: string,
    purpose: AuthenticationTokenPurpose,
    change: (tx: Prisma.TransactionClient, userId: string) => Promise<T>,
  ) {
    const tokenHash = digest(token);
    return this.prisma.db.$transaction(async (tx) => {
      const row = await tx.authenticationToken.findUnique({
        where: { tokenHash },
      });
      if (!row || row.purpose !== purpose || +row.expiresAt <= Date.now())
        invalidToken();
      await lockUser(tx, row.userId);
      const used = await tx.authenticationToken.deleteMany({
        where: { id: row.id, tokenHash, expiresAt: { gt: new Date() } },
      });
      if (used.count !== 1) invalidToken();
      return change(tx, row.userId);
    });
  }

  async verify(token: string) {
    const id = await this.consume(token, "VERIFY_EMAIL", async (tx, id) => {
      const result = await tx.user.updateMany({
        where: {
          id,
          emailVerified: false,
          status: { in: ["PENDING_VERIFICATION", "ACTIVE"] },
        },
        data: {
          status: "ACTIVE",
          emailVerified: true,
          emailVerifiedAt: new Date(),
        },
      });
      if (result.count !== 1) invalidToken();
      return id;
    });
    await this.security.event("email_verified", id);
    return { verified: true };
  }

  async reset(token: string, password: string) {
    const passwordHash = await this.security.hashPassword(password);
    const changed = await this.consume(
      token,
      "RESET_PASSWORD",
      async (tx, id) => {
        const user = await tx.user.findUnique({
          where: { id },
          select: {
            status: true,
            email: true,
            emailVerified: true,
            settings: { select: { language: true } },
          },
        });
        if (user?.status !== "ACTIVE" || !user.emailVerified) invalidToken();
        await this.replacePassword(tx, id, passwordHash);
        return { id, email: user.email, language: user.settings?.language };
      },
    );
    await this.security.event("password_reset", changed.id);
    this.mail.send(changed.email, "changed", changed.language);
    return { changed: true };
  }

  async change(identity: Identity, currentPassword: string, password: string) {
    const id = identity.user.id;
    const user = await this.prisma.db.user.findUnique({
      where: { id },
      select: {
        email: true,
        passwordHash: true,
        settings: { select: { language: true } },
      },
    });
    if (
      !(await this.security.matches(currentPassword, user?.passwordHash)) ||
      !user?.passwordHash
    )
      throw new ApiException("INVALID_CREDENTIALS", 401);
    const passwordHash = await this.security.hashPassword(password);
    await this.prisma.db.$transaction(async (tx) => {
      await lockUser(tx, id);
      const current = await tx.authenticationSession.findFirst({
        where: {
          id: identity.sessionId,
          userId: id,
          expiresAt: { gt: new Date() },
          user: {
            status: "ACTIVE",
            emailVerified: true,
            passwordHash: user.passwordHash,
          },
        },
        select: {
          verifiedRole: true,
          factorVerifiedAt: true,
          user: { select: { role: true } },
        },
      });
      if (!current) throw new ApiException("UNAUTHENTICATED", 401);
      if (
        current.user.role !== "PLAYER" &&
        verifiedSessionRole(current) !== current.user.role
      )
        throw new ApiException("FORBIDDEN", 403);
      await this.replacePassword(tx, id, passwordHash);
    });
    await this.security.event("password_changed", id);
    this.mail.send(user.email, "changed", user.settings?.language);
    return { changed: true };
  }

  private async replacePassword(
    tx: Prisma.TransactionClient,
    id: string,
    passwordHash: string,
  ) {
    await tx.pendingEmailChange.deleteMany({ where: { userId: id } });
    await tx.user.update({ where: { id }, data: { passwordHash } });
    await tx.authenticationToken.deleteMany({
      where: { userId: id, purpose: "RESET_PASSWORD" },
    });
    await tx.authenticationSession.deleteMany({ where: { userId: id } });
  }
}

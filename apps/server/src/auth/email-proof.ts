import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { ApiException } from "../common/errors.js";
import { PrismaService } from "../database/prisma.service.js";
import { factorKey } from "./factor-crypto.js";
import { AuthMail } from "./mail.service.js";
import { AuthSecurity, minute } from "./security.js";
import { lockUser } from "./sessions.js";

function hashCode(email: string, code: string) {
  return createHmac("sha256", factorKey())
    .update("verify-email\0" + email + "\0" + code)
    .digest("hex");
}

export function newEmailProof(email: string) {
  const code = randomInt(1_000_000).toString().padStart(6, "0");
  const sentAt = new Date();
  return {
    code,
    data: {
      tokenHash: hashCode(email, code),
      sentAt,
      attempts: 0,
      expiresAt: new Date(+sentAt + 10 * minute),
    },
  };
}

@Injectable()
export class EmailProof {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
    private readonly mail: AuthMail,
  ) {}

  async send(
    email: string,
    correction?: { password: string; newEmail: string },
  ) {
    await this.mail.checkConfigured();
    const candidate = await this.prisma.db.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
    if (
      correction &&
      !(await this.security.matches(
        correction.password,
        candidate?.passwordHash,
      ))
    )
      throw new ApiException("INVALID_CREDENTIALS", 401);
    if (!candidate) return;
    const target = correction?.newEmail ?? email;
    const proof = newEmailProof(target);
    try {
      const changed = await this.prisma.db.$transaction(async (tx) => {
        await lockUser(tx, candidate.id);
        const user = await tx.user.findUnique({
          where: { id: candidate.id },
          select: {
            status: true,
            email: true,
            emailVerified: true,
            passwordHash: true,
            settings: { select: { language: true } },
          },
        });
        if (
          !user ||
          user.email !== email ||
          user.status !== "PENDING_VERIFICATION" ||
          user.emailVerified ||
          !user.passwordHash ||
          user.passwordHash !== candidate.passwordHash
        )
          return null;
        const where = {
          userId_purpose: {
            userId: candidate.id,
            purpose: "VERIFY_EMAIL" as const,
          },
        };
        const old = await tx.authenticationToken.findUnique({ where });
        if (
          target === email &&
          old?.sentAt &&
          +old.sentAt + minute > Date.now()
        )
          return null;
        if (target !== email) {
          await tx.user.update({
            where: { id: candidate.id },
            data: { email: target },
          });
          await tx.authenticationToken.deleteMany({
            where: { userId: candidate.id, purpose: "RESET_PASSWORD" },
          });
        }
        await tx.authenticationToken.upsert({
          where,
          create: { ...where.userId_purpose, ...proof.data },
          update: proof.data,
        });
        return user;
      });
      if (changed) {
        this.mail.send(
          target,
          "verification",
          changed.settings?.language,
          proof.code,
        );
        await this.security.event("verification_requested", candidate.id);
      }
    } catch (error) {
      if (!(
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ))
        throw error;
    }
  }

  async verify(email: string, code: string) {
    const expected = hashCode(email, code);
    const id = await this.prisma.db.$transaction(async (tx) => {
      const candidate = await tx.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (!candidate) return;
      const userId = candidate.id;
      await lockUser(tx, userId);
      const proof = await tx.authenticationToken.findUnique({
        where: { userId_purpose: { userId, purpose: "VERIFY_EMAIL" } },
      });
      if (
        !proof?.sentAt ||
        +proof.expiresAt <= Date.now() ||
        proof.attempts >= 5
      )
        return;
      if (
        !timingSafeEqual(Buffer.from(proof.tokenHash), Buffer.from(expected))
      ) {
        // Commit the attempt before raising the generic error.
        await tx.authenticationToken.update({
          where: { id: proof.id },
          data: { attempts: { increment: 1 } },
        });
        return;
      }
      const updated = await tx.user.updateMany({
        where: {
          id: userId,
          email,
          status: "PENDING_VERIFICATION",
          emailVerified: false,
        },
        data: {
          status: "ACTIVE",
          emailVerified: true,
          emailVerifiedAt: new Date(),
        },
      });
      if (updated.count !== 1) return;
      await tx.authenticationToken.delete({ where: { id: proof.id } });
      return userId;
    });
    if (!id) throw new ApiException("INVALID_AUTH_TOKEN", 400);
    await this.security.event("email_verified", id);
    return { verified: true };
  }
}

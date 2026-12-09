import { Injectable } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import type { Prisma, SecondFactor } from "@prisma/client";
import { PrismaService } from "../database/prisma.service.js";
import { ApiException } from "../common/errors.js";
import { AuthSecurity, digest, minute, newSecret } from "./security.js";
import { lockUser, type Identity } from "./sessions.js";
import { acceptedStep, newFactorSecret, open, seal } from "./factor-crypto.js";

type Tx = Prisma.TransactionClient;
type Action = "setup" | "confirm" | "verify" | "renew";
function denied(): never {
  throw new ApiException("INVALID_CREDENTIALS", 401);
}
function codes() {
  return Array.from({ length: 10 }, () => randomBytes(16).toString("hex"));
}
@Injectable()
export class FactorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
  ) {}
  async status(actor: Identity) {
    if (actor.user.role === "PLAYER") throw new ApiException("FORBIDDEN", 403);
    const factor = await this.prisma.db.secondFactor.findUnique({
      where: { userId: actor.user.id },
      select: { secret: true },
    });
    return {
      enrolled: !!factor?.secret,
      verified: actor.verifiedRole === actor.user.role,
    };
  }
  private async consume(tx: Tx, factor: SecondFactor | null, proof: string) {
    if (!factor?.secret) denied();
    if (/^[0-9a-f]{32}$/i.test(proof)) {
      const hash = digest(proof.toLowerCase());
      if (!factor.recoveryHashes.includes(hash)) denied();
      await tx.secondFactor.update({
        where: { userId: factor.userId },
        data: {
          recoveryHashes: factor.recoveryHashes.filter((x) => x !== hash),
        },
      });
      return "recovery";
    }
    const step = acceptedStep(
      open(factor.secret, factor.userId),
      proof,
      factor.lastStep,
    );
    if (step === null) denied();
    await tx.secondFactor.update({
      where: { userId: factor.userId },
      data: { lastStep: step },
    });
    return "totp";
  }
  async change(
    actor: Identity,
    action: Action,
    ip: string,
    input: { password?: string; code?: string },
  ) {
    const id = actor.user.id;
    if (actor.user.role === "PLAYER") throw new ApiException("FORBIDDEN", 403);
    try {
      await this.security.limit("second-factor", ip, id, 10);
      const needsPassword = action === "setup" || action === "renew";
      const credential = needsPassword
        ? await this.prisma.db.user.findUnique({
            where: { id },
            select: { passwordHash: true },
          })
        : null;
      if (
        needsPassword &&
        (!credential?.passwordHash ||
          !(await this.security.matches(
            input.password ?? "",
            credential.passwordHash,
          )))
      )
        denied();
      return await this.prisma.db.$transaction(async (tx) => {
        await lockUser(tx, id);
        const session = await tx.authenticationSession.findFirst({
          where: {
            id: actor.sessionId,
            userId: id,
            expiresAt: { gt: new Date() },
          },
          include: {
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
          session.user.role !== actor.user.role ||
          (needsPassword &&
            session.user.passwordHash !== credential?.passwordHash)
        )
          denied();
        const factor = await tx.secondFactor.findUnique({
          where: { userId: id },
        });
        let secret: string | undefined,
          recoveryCodes: string[] | undefined,
          cookie: string | undefined;
        let event: string = action;
        if (action === "setup") {
          if (factor?.secret) await this.consume(tx, factor, input.code ?? "");
          secret = newFactorSecret();
          const pending = {
            pending: seal(secret, id),
            pendingSession: session.id,
            pendingUntil: new Date(Date.now() + 10 * minute),
          };
          await tx.secondFactor.upsert({
            where: { userId: id },
            create: { userId: id, ...pending },
            update: pending,
          });
        } else {
          if (action === "confirm") {
            if (
              !factor?.pending ||
              factor.pendingSession !== session.id ||
              !factor.pendingUntil ||
              +factor.pendingUntil <= Date.now()
            )
              denied();
            const step = acceptedStep(
              open(factor.pending, id),
              input.code ?? "",
              null,
            );
            if (step === null) denied();
            recoveryCodes = codes();
            await tx.secondFactor.update({
              where: { userId: id },
              data: {
                secret: factor.pending,
                lastStep: step,
                recoveryHashes: recoveryCodes.map(digest),
                pending: null,
                pendingSession: null,
                pendingUntil: null,
              },
            });
          } else {
            event =
              action + "." + (await this.consume(tx, factor, input.code ?? ""));
            if (action === "renew") {
              recoveryCodes = codes();
              await tx.secondFactor.update({
                where: { userId: id },
                data: {
                  recoveryHashes: recoveryCodes.map(digest),
                  pending: null,
                  pendingUntil: null,
                  pendingSession: null,
                },
              });
            }
          }
          cookie = newSecret();
          if (action !== "verify")
            await tx.authenticationSession.deleteMany({
              where: { userId: id, id: { not: session.id } },
            });
          await tx.authenticationSession.delete({ where: { id: session.id } });
          await tx.authenticationSession.create({
            data: {
              userId: id,
              createdAt: session.createdAt,
              expiresAt: session.expiresAt,
              remembered: session.remembered,
              tokenHash: digest(cookie),
              verifiedRole: session.user.role,
              factorVerifiedAt: new Date(),
            },
          });
        }
        await tx.securityEvent.create({
          data: { userId: id, type: "factor." + event },
        });
        return {
          body: { secret, recoveryCodes },
          cookie,
          remember: session.remembered,
        };
      });
    } catch (error) {
      if (error instanceof ApiException && error.getStatus() === 401)
        await this.security.event("factor.denied", id);
      throw error;
    }
  }
}

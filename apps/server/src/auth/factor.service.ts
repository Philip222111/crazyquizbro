import { AuthMail } from "./mail.service.js";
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
    private readonly mail: AuthMail,
  ) {}
  async status(actor: Identity) {
    const factor = await this.prisma.db.secondFactor.findUnique({
      where: { userId: actor.user.id },
      select: { secret: true },
    });
    return {
      enrolled: !!factor?.secret,
      verified: actor.verifiedRole === actor.user.role,
    };
  }
  async consume(tx: Tx, factor: SecondFactor | null, proof: string) {
    if (!factor?.secret) return undefined;
    if (/^[0-9a-f]{32}$/i.test(proof)) {
      const hash = digest(proof.toLowerCase());
      if (!factor.recoveryHashes.includes(hash)) return undefined;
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
    if (step === null) return undefined;
    await tx.secondFactor.update({
      where: { userId: factor.userId },
      data: { lastStep: step },
    });
    return "totp";
  }

  async renewCodes(tx: Tx, userId: string) {
    const recoveryCodes = codes();
    await tx.secondFactor.update({
      where: { userId },
      data: {
        recoveryHashes: recoveryCodes.map(digest),
        pending: null,
        pendingUntil: null,
        pendingSession: null,
      },
    });
    return recoveryCodes;
  }

  async activate(tx: Tx, id: string, encrypted: string, code: string) {
    const step = acceptedStep(open(encrypted, id), code, null);
    if (step === null) return undefined;
    const recoveryCodes = codes();
    const data = {
      secret: encrypted,
      lastStep: step,
      recoveryHashes: recoveryCodes.map(digest),
      pending: null,
      pendingSession: null,
      pendingUntil: null,
    };
    await tx.secondFactor.upsert({
      where: { userId: id },
      create: { userId: id, ...data },
      update: data,
    });
    return recoveryCodes;
  }
  async change(
    actor: Identity,
    action: Action,
    ip: string,
    input: { password?: string; code?: string },
  ) {
    const id = actor.user.id;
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
      const result = await this.prisma.db.$transaction(async (tx) => {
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
                email: true,
                settings: { select: { language: true } },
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
          if (
            factor?.secret &&
            !(await this.consume(tx, factor, input.code ?? ""))
          )
            denied();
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
            recoveryCodes = await this.activate(
              tx,
              id,
              factor.pending,
              input.code ?? "",
            );
            if (!recoveryCodes) denied();
          } else {
            const method = await this.consume(tx, factor, input.code ?? "");
            if (!method) denied();
            event = action + "." + method;
            if (
              action === "renew" ||
              (method === "recovery" && factor?.recoveryHashes.length === 1)
            )
              recoveryCodes = await this.renewCodes(tx, id);
          }
          cookie = newSecret();
          if (action !== "verify" || event.endsWith(".recovery")) {
            await tx.loginChallenge.deleteMany({ where: { userId: id } });
            await tx.authenticationSession.deleteMany({
              where: { userId: id, id: { not: session.id } },
            });
          }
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
          notify: recoveryCodes
            ? ("factor" as const)
            : event.endsWith(".recovery")
              ? ("recovery" as const)
              : undefined,
          email: session.user.email,
          language: session.user.settings?.language,
          body: { secret, recoveryCodes },
          cookie,
          remember: session.remembered,
        };
      });
      if (result.notify)
        this.mail.send(result.email, result.notify, result.language);
      return result;
    } catch (error) {
      if (error instanceof ApiException && error.getStatus() === 401)
        await this.security.event("factor.denied", id);
      throw error;
    }
  }
}

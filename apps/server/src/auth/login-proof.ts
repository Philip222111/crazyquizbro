import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { ApiException } from "../common/errors.js";
import { PrismaService } from "../database/prisma.service.js";
import { AuthMail } from "./mail.service.js";
import { FactorService } from "./factor.service.js";
import { newFactorSecret, seal } from "./factor-crypto.js";
import { AuthSecurity, digest, minute, newSecret } from "./security.js";
import { lockUser, Sessions } from "./sessions.js";

const selection = {
  id: true,
  email: true,
  username: true,
  passwordHash: true,
  emailVerified: true,
  guest: true,
  status: true,
  role: true,
  secondFactor: true,
  settings: { select: { language: true } },
} as const;
type Account = Prisma.UserGetPayload<{ select: typeof selection }>;
function active(user: Account | null): user is Account {
  return (
    !!user &&
    !user.guest &&
    user.status === "ACTIVE" &&
    user.emailVerified &&
    !!user.passwordHash
  );
}
// Bind the password proof to a specific revision of all security credentials.
function binding(user: Account) {
  return digest(
    JSON.stringify([
      user.id,
      user.email,
      user.username,
      user.role,
      user.passwordHash,
      user.secondFactor?.secret,
    ]),
  );
}
function denied(): never {
  throw new ApiException("INVALID_CREDENTIALS", 401);
}

@Injectable()
export class LoginProof {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
    private readonly sessions: Sessions,
    private readonly factors: FactorService,
    private readonly mail: AuthMail,
  ) {}

  async begin(
    userId: string,
    passwordHash: string,
    identity: string,
    remembered: boolean,
    previous?: string,
  ) {
    const nonce = newSecret();
    return this.prisma.db.$transaction(async (tx) => {
      await lockUser(tx, userId);
      await tx.user.updateMany({
        where: {
          id: userId,
          status: "SUSPENDED",
          suspendedUntil: { lte: new Date() },
        },
        data: { status: "ACTIVE", suspendedUntil: null },
      });
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: selection,
      });
      if (
        !active(user) ||
        user.passwordHash !== passwordHash ||
        (identity.includes("@") ? user.email : user.username).toLowerCase() !==
          identity
      )
        denied();
      const secret = user.secondFactor?.secret ? undefined : newFactorSecret();
      const row = await tx.loginChallenge.create({
        data: {
          userId,
          tokenHash: digest(nonce),
          binding: binding(user),
          remembered,
          previousHash: previous ? digest(previous) : null,
          setup: secret ? seal(secret, userId) : null,
          expiresAt: new Date(Date.now() + 5 * minute),
        },
      });
      return {
        nonce,
        body: {
          challenge: row.id,
          step: secret ? "setup" : "verify",
          secret,
          username: user.username,
        },
      };
    });
  }

  async cancel(nonce?: string) {
    if (nonce)
      await this.prisma.db.loginChallenge.deleteMany({
        where: { tokenHash: digest(nonce) },
      });
  }

  async complete(
    input: { challenge: string; code: string },
    ip: string,
    nonce?: string,
    previous?: string,
  ) {
    await this.security.limit("login-proof", ip);
    if (!nonce) denied();
    const where = { id: input.challenge, tokenHash: digest(nonce) };
    const candidate = await this.prisma.db.loginChallenge.findFirst({
      where,
      select: { userId: true },
    });
    if (!candidate) denied();
    const { userId } = candidate;
    await this.security.limit("login-factor", ip, userId, 12);
    const result = await this.prisma.db.$transaction(async (tx) => {
      await lockUser(tx, userId);
      const challenge = await tx.loginChallenge.findFirst({ where });
      if (
        !challenge ||
        +challenge.expiresAt <= Date.now() ||
        challenge.attempts >= 5 ||
        challenge.previousHash !== (previous ? digest(previous) : null)
      )
        return null;
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: selection,
      });
      if (!active(user) || challenge.binding !== binding(user)) return null;

      let recoveryCodes: string[] | undefined;
      let method: string | undefined;
      if (challenge.setup) {
        recoveryCodes = await this.factors.activate(
          tx,
          userId,
          challenge.setup,
          input.code,
        );
        if (recoveryCodes) method = "setup";
      } else {
        method = await this.factors.consume(tx, user.secondFactor, input.code);
        // Do not strand an owner who needs one more proof to replace a lost phone.
        if (
          method === "recovery" &&
          user.secondFactor?.recoveryHashes.length === 1
        )
          recoveryCodes = await this.factors.renewCodes(tx, userId);
      }
      if (!method) {
        await tx.loginChallenge.update({
          where: { id: challenge.id },
          data: { attempts: { increment: 1 } },
        });
        return null;
      }
      // A cancellation racing this commit must also roll back proof consumption.
      const taken = await tx.loginChallenge.deleteMany({
        where: { ...where, expiresAt: { gt: new Date() } },
      });
      if (taken.count !== 1) denied();
      if (recoveryCodes || method === "recovery") {
        await tx.authenticationSession.deleteMany({ where: { userId } });
        await tx.loginChallenge.deleteMany({ where: { userId } });
      }
      const session = await this.sessions.issue(
        tx,
        userId,
        challenge.remembered,
        challenge.previousHash,
      );
      await tx.securityEvent.create({
        data: { userId, type: "login." + method },
      });
      return {
        session,
        remember: challenge.remembered,
        recoveryCodes,
        method,
        email: user.email,
        language: user.settings?.language,
      };
    });
    if (!result) {
      await this.security.event("login_factor_denied", userId);
      denied();
    }
    if (result.method !== "totp")
      this.mail.send(
        result.email,
        result.method === "setup" ? "factor" : "recovery",
        result.language,
      );
    return {
      secret: result.session.secret,
      remember: result.remember,
      body: { user: result.session.user, recoveryCodes: result.recoveryCodes },
    };
  }
}

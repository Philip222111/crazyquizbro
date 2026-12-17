import { pruneNames } from "../names/retention.js";
import { verifiedSessionRole } from "./factor-session.js";
import {
  Injectable,
  type OnApplicationShutdown,
  type OnModuleInit,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { AuthUser } from "@mindclash/shared";
import { PrismaService } from "../database/prisma.service.js";
import { day, digest, hour, minute, newSecret } from "./security.js";

const userSelection = {
  id: true,
  username: true,
  nameChange: true,
  role: true,
  status: true,
  emailVerified: true,
  guest: true,
  profile: { select: { displayName: true } },
} as const satisfies Prisma.UserSelect;

export function publicUser(
  user: Prisma.UserGetPayload<{ select: typeof userSelection }>,
): AuthUser {
  return {
    id: user.id,
    username: user.username,
    ...(user.nameChange
      ? { nameChange: user.nameChange as AuthUser["nameChange"] }
      : {}),
    role: user.role,
    displayName: user.profile?.displayName ?? user.username,
    ...(user.guest ? { guest: true } : {}),
  };
}

export async function lockUser(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${id}::uuid FOR UPDATE`;
}

export const idleFor = (remembered: boolean) =>
  remembered ? 7 * day : 30 * minute;
export type Identity = {
  sessionId: string;
  user: AuthUser;
  verifiedRole?: AuthUser["role"] | null;
};

@Injectable()
export class Sessions implements OnModuleInit, OnApplicationShutdown {
  private cleanup?: NodeJS.Timeout;
  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.cleanup = setInterval(() => {
      const now = new Date();
      void Promise.resolve()
        .then(() =>
          this.prisma.db.$transaction([
            this.prisma.db.authenticationSession.deleteMany({
              where: {
                OR: [
                  { expiresAt: { lte: now } },
                  {
                    remembered: false,
                    lastSeenAt: { lte: new Date(+now - idleFor(false)) },
                  },
                  {
                    remembered: true,
                    lastSeenAt: { lte: new Date(+now - idleFor(true)) },
                  },
                ],
              },
            }),
            this.prisma.db.loginChallenge.deleteMany({
              where: { expiresAt: { lte: now } },
            }),
            this.prisma.db.pendingEmailChange.deleteMany({
              where: { expiresAt: { lte: now } },
            }),
            this.prisma.db.authenticationToken.deleteMany({
              where: { expiresAt: { lte: now } },
            }),
            this.prisma.db.securityEvent.deleteMany({
              where: { createdAt: { lt: new Date(+now - 30 * day) } },
            }),
          ]),
        )
        .then(() => this.prisma.db.$transaction((tx) => pruneNames(tx, now)))
        .catch(() => {});
    }, hour);
    this.cleanup.unref();
  }

  onApplicationShutdown() {
    clearInterval(this.cleanup);
  }

  async issue(
    tx: Prisma.TransactionClient,
    userId: string,
    remembered: boolean,
    previousHash: string | null,
  ) {
    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: userSelection,
    });
    const secret = newSecret();
    if (previousHash)
      await tx.authenticationSession.deleteMany({
        where: { tokenHash: previousHash },
      });
    await tx.authenticationSession.create({
      data: {
        tokenHash: digest(secret),
        userId,
        remembered,
        verifiedRole: user.role,
        factorVerifiedAt: new Date(),
        expiresAt: new Date(Date.now() + (remembered ? 30 * day : 12 * hour)),
      },
    });
    return { secret, user: publicUser(user) };
  }

  async createGuest() {
    const secret = newSecret();
    const username = "guest_" + digest(secret).slice(0, 26);
    const user = await this.prisma.db.user.create({
      data: {
        username,
        email: username + "@accounts.invalid",
        guest: true,
        profile: { create: { displayName: "Guest" } },
        sessions: {
          create: {
            tokenHash: digest(secret),
            remembered: false,
            expiresAt: new Date(Date.now() + 12 * hour),
          },
        },
      },
      select: userSelection,
    });
    return { secret, user: publicUser(user) };
  }

  async identifySocket(secret: string | undefined, touch = true) {
    if (!secret) return null;
    const platform = await this.prisma.db.platformControl.findUnique({
      where: { id: 1 },
      select: { maintenance: true },
    });
    return platform?.maintenance ? null : this.identify(secret, touch);
  }

  async identify(
    secret: string | undefined,
    touch = true,
  ): Promise<Identity | null> {
    if (!secret) return null;
    const session = await this.prisma.db.authenticationSession.findUnique({
      where: { tokenHash: digest(secret) },
      select: {
        id: true,
        expiresAt: true,
        lastSeenAt: true,
        remembered: true,
        verifiedRole: true,
        factorVerifiedAt: true,
        user: { select: userSelection },
      },
    });
    const now = Date.now();
    if (
      !session ||
      +session.expiresAt <= now ||
      +session.lastSeenAt + idleFor(session.remembered) <= now ||
      session.user.status !== "ACTIVE" ||
      (!session.user.guest && !session.factorVerifiedAt) ||
      !(session.user.emailVerified || session.user.guest)
    )
      return null;
    if (touch && now - +session.lastSeenAt > minute)
      await this.prisma.db.authenticationSession.updateMany({
        where: { id: session.id, lastSeenAt: session.lastSeenAt },
        data: { lastSeenAt: new Date(now) },
      });
    return {
      sessionId: session.id,
      user: publicUser(session.user),
      verifiedRole: verifiedSessionRole(session),
    };
  }

  async list(identity: Identity) {
    const entries = await this.prisma.db.authenticationSession.findMany({
      where: {
        userId: identity.user.id,
        factorVerifiedAt: { not: null },
        expiresAt: { gt: new Date() },
      },
      select: {
        id: true,
        createdAt: true,
        lastSeenAt: true,
        expiresAt: true,
        remembered: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return entries
      .filter(
        (entry) => +entry.lastSeenAt + idleFor(entry.remembered) > Date.now(),
      )
      .map((entry) => ({ ...entry, current: identity.sessionId === entry.id }));
  }

  async revoke(identity: Identity, scope: "all" | "others" | { id: string }) {
    if (typeof scope === "string")
      return this.prisma.db.$transaction(async (tx) => {
        const userId = identity.user.id;
        await lockUser(tx, userId);
        await tx.loginChallenge.deleteMany({ where: { userId } });
        const result = await tx.authenticationSession.deleteMany({
          where: {
            userId,
            ...(scope === "others" ? { id: { not: identity.sessionId } } : {}),
          },
        });
        return result.count;
      });
    const { count } = await this.prisma.db.authenticationSession.deleteMany({
      where: {
        userId: identity.user.id,
        id: scope.id,
      },
    });
    return count;
  }
}

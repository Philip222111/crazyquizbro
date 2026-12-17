import { z } from "zod";
import {
  gameConfigSchema,
  onlineGameConfigSchema,
  pyramidGameConfigSchema,
} from "@mindclash/shared/game";
import { trainingConfigSchema } from "@mindclash/shared/training";
import { showJokers, showStatuses } from "@mindclash/shared/quizshow";
import {
  roundScoreSchema,
  participantScoreSchema,
} from "@mindclash/shared/scoring";
import { trainingStatistics } from "../game/training-statistics.js";
import { displaySyntax } from "./profile.dto.js";
import { current, queueReview, selfChange } from "../names/store.js";
import { validateNames } from "../names/policy.js";
import { randomBytes } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { Prisma, type PlayerCategoryKind } from "@prisma/client";
import type { ProfileKnowledge, ProfileUpdate } from "@mindclash/shared";
import { verifiedSessionRole } from "../auth/factor-session.js";
import { AuthSecurity, digest } from "../auth/security.js";
import { lockUser, type Identity } from "../auth/sessions.js";
import { ApiException } from "../common/errors.js";
import { lockMatchmaking } from "../database/matchmaking-lock.js";
import { PrismaService } from "../database/prisma.service.js";
import {
  ownProfile,
  profileSelect,
  publicProfile,
  publicProfileSelect,
} from "./profile-view.js";

const exportAnswer = z.object({ optionId: z.uuid() }).nullable().catch(null);
const exportConfig = z
  .union([
    trainingConfigSchema,
    gameConfigSchema,
    onlineGameConfigSchema,
    pyramidGameConfigSchema,
  ])
  .nullable()
  .catch(null);
const exportScore = participantScoreSchema.nullable().catch(null);
const exportRound = roundScoreSchema.nullable().catch(null);
const exportShowStanding = z.object({
  id: z.uuid(),
  status: z.enum(showStatuses),
  reached: z.number(),
  secured: z.number(),
  correct: z.number(),
  averageMs: z.number().nullable(),
  used: z.array(z.enum(showJokers)),
});

const kinds = {
  favorites: "FAVORITE",
  interests: "INTEREST",
  loadout: "LOADOUT",
} as const satisfies Record<keyof ProfileKnowledge, PlayerCategoryKind>;

@Injectable()
export class ProfilesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly security: AuthSecurity,
  ) {}

  private async validateSession(
    tx: Prisma.TransactionClient,
    identity: Identity,
  ) {
    await lockUser(tx, identity.user.id);
    const row = await tx.authenticationSession.findFirst({
      where: {
        id: identity.sessionId,
        userId: identity.user.id,
        expiresAt: { gt: new Date() },
        user: { status: "ACTIVE", emailVerified: true },
      },
      select: { id: true },
    });
    if (!row) throw new ApiException("UNAUTHENTICATED", 401);
  }

  private async readOwn(tx: Prisma.TransactionClient, id: string) {
    const row = await tx.user.findUnique({
      where: { id },
      select: profileSelect,
    });
    if (!row || row.status !== "ACTIVE" || !row.emailVerified)
      throw new ApiException("UNAUTHENTICATED", 401);
    return ownProfile(row);
  }

  me(id: string) {
    return this.prisma.db.$transaction((tx) => this.readOwn(tx, id), {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
    });
  }

  async readPublic(username: string) {
    const profile = await this.prisma.db.$transaction(
      async (tx) => {
        const row = await tx.user.findFirst({
          where: {
            usernameClaims: { some: { key: digest(username.toLowerCase()) } },
            status: "ACTIVE",
            emailVerified: true,
            settings: { profileVisibility: "PUBLIC" },
          },
          select: publicProfileSelect,
        });
        return row && publicProfile(row);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    if (!profile) throw new ApiException("RESOURCE_NOT_FOUND", 404);
    return profile;
  }

  async preview(id: string) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const row = await tx.user.findUnique({
          where: { id },
          select: publicProfileSelect,
        });
        return row ? publicProfile(row) : null;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  update(identity: Identity, input: ProfileUpdate) {
    return this.prisma.db.$transaction(async (tx) => {
      const hideProfile = input.privacy?.publicProfile === false;
      if (hideProfile) await lockMatchmaking(tx);
      await this.validateSession(tx, identity);
      const userId = identity.user.id;
      if (hideProfile) {
        await tx.coreQueue.deleteMany({
          where: { userId, mode: "RANKED", matchId: null },
        });
      }
      await tx.userSettings.upsert({
        where: { userId },
        update: {},
        create: { userId },
      });
      const updated = await tx.userSettings.updateMany({
        where: { userId, revision: input.revision },
        data: {
          revision: { increment: 1 },
          ...input.settings,
          ...(input.trainingPresets && {
            trainingPresets: input.trainingPresets,
          }),
          ...(input.privacy
            ? {
                visibilityChosen: true,
                profileVisibility: input.privacy.publicProfile
                  ? "PUBLIC"
                  : "PRIVATE",
                showBio: input.privacy.bio,
                showInterests: input.privacy.interests,
                showSignature: input.privacy.signature,
                showJoinedAt: input.privacy.joinedAt,
              }
            : {}),
        },
      });
      if (updated.count !== 1) throw new ApiException("PROFILE_CHANGED", 409);
      if (input.edit) {
        const { displayName, bio, avatar, banner, accent } = input.edit;
        const user = await current(tx, userId);
        // A bio or avatar edit does not select a new name. Respect manual
        // reversals for an unchanged spelling, and never consume a credit.
        if (user.displayName !== displayName || !user.profile) {
          const verdict = await validateNames(
            tx,
            displayName,
            displayName,
            identity.verifiedRole === user.role ? user.role : "PLAYER",
          );
          if (!displaySyntax.safeParse(displayName).success)
            throw new ApiException("VALIDATION_FAILED", 400);
          await selfChange(tx, user, user.username, displayName);
          await queueReview(tx, userId, verdict);
        }
        const data = {
          displayName,
          bio: bio || null,
          avatarRef: avatar,
          bannerRef: banner,
          accent,
        };
        await tx.playerProfile.upsert({
          where: { userId },
          update: data,
          create: { userId, ...data },
        });
      }
      if (input.knowledge) {
        const listNames = Object.keys(kinds) as (keyof ProfileKnowledge)[];
        for (const listName of listNames) {
          const ids = input.knowledge[listName];
          if (!ids) continue;
          const validCount = await tx.category.count({
            where: {
              id: { in: ids },
              active: true,
              ...(listName === "interests" ? { parentId: null } : {}),
            },
          });
          if (validCount !== ids.length)
            throw new ApiException("VALIDATION_FAILED", 400);
          const kind = kinds[listName];
          await tx.playerCategoryPreference.deleteMany({
            where: { userId, kind },
          });
          if (ids.length)
            await tx.playerCategoryPreference.createMany({
              data: ids.map((categoryId, position) => ({
                userId,
                categoryId,
                kind,
                position,
              })),
            });
        }
      }
      return this.readOwn(tx, userId);
    });
  }

  async export(id: string) {
    return this.prisma.db.$transaction(
      async (tx) => {
        const account = await this.readOwn(tx, id);
        const entries = await tx.matchParticipant.findMany({
          where: { playerId: id },
          orderBy: [{ match: { createdAt: "asc" } }, { id: "asc" }],
          select: {
            score: true,
            correctCount: true,
            wrongCount: true,
            timeoutCount: true,
            longestCombo: true,
            averageTimeMs: true,
            placement: true,
            team: true,
            outcome: true,
            joinedAt: true,
            results: {
              select: {
                outcome: true,
                placement: true,
                experience: true,
                ratingDelta: true,
                scoreSummary: true,
              },
            },
            answers: {
              orderBy: [{ answeredAt: "asc" }, { id: "asc" }],
              select: {
                matchQuestionId: true,
                attempt: true,
                answer: true,
                answeredAt: true,
                responseTimeMs: true,
                correct: true,
                gameOutcome: true,
                points: true,
                scoreBreakdown: true,
              },
            },
            match: {
              select: {
                id: true,
                mode: true,
                ranked: true,
                gameConfig: true,
                gamePhase: true,
                createdAt: true,
                endedAt: true,
              },
            },
          },
        });
        const matches = entries.map(
          ({ match, results, answers, ...participation }) => ({
            ...participation,
            match: {
              ...match,
              gameConfig: exportConfig.parse(match.gameConfig),
            },
            results: results.map((row) => ({
              ...row,
              scoreSummary: exportScore.parse(row.scoreSummary),
            })),
            answers: answers.map((row) => ({
              ...row,
              answer: exportAnswer.parse(row.answer),
              scoreBreakdown: exportRound.parse(row.scoreBreakdown),
            })),
          }),
        );
        // Keep the existing compact training export for older consumers.
        const training = matches
          .filter(({ match }) => match.mode === "TRAINING" && !match.ranked)
          .map(
            ({
              score,
              correctCount,
              wrongCount,
              timeoutCount,
              longestCombo,
              outcome,
              match,
            }) => ({
              score,
              correctCount,
              wrongCount,
              timeoutCount,
              longestCombo,
              outcome,
              match: {
                id: match.id,
                gameConfig: match.gameConfig,
                gamePhase: match.gamePhase,
                createdAt: match.createdAt,
                endedAt: match.endedAt,
              },
            }),
          );
        const quizshow = await tx.quizshowSeat.findMany({
          where: { userId: id },
          select: {
            id: true,
            roomId: true,
            name: true,
            avatar: true,
            room: {
              select: {
                results: {
                  select: { run: true, endedAt: true, standings: true },
                  orderBy: { run: "asc" },
                },
              },
            },
          },
        });
        return {
          version: 1,
          exportedAt: new Date().toISOString(),
          account,
          training,
          trainingStatistics: await trainingStatistics(tx, id),
          shop: {
            entries: await tx.coinEntry.findMany({
              where: { userId: id },
              orderBy: { createdAt: "asc" },
              select: { reference: true, amount: true, createdAt: true },
            }),
            equipment: await tx.equipment.findMany({
              where: { userId: id },
              select: { slot: true, item: true },
            }),
          },
          matches,
          quizshowHistory: await tx.quizshowExposure.findMany({
            where: { userId: id },
            select: { canonical: true, seenAt: true },
            orderBy: { seenAt: "desc" },
          }),
          quizshow: quizshow.map(({ id, roomId, name, avatar, room }) => ({
            roomId,
            name,
            avatar,
            results: room.results.flatMap(({ run, endedAt, standings }) => {
              const own = z
                .array(exportShowStanding)
                .safeParse(standings)
                .data?.find((entry) => entry.id === id);
              return own ? [{ run, endedAt, ...own }] : [];
            }),
          })),
          questionReports: await tx.questionReport.findMany({
            where: { reporterId: id },
            select: {
              id: true,
              language: true,
              questionVersion: true,
              reason: true,
              status: true,
              createdAt: true,
            },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          }),
          multiplayer: {
            queue: await tx.coreQueue.findUnique({
              where: { userId: id },
              select: {
                mode: true,
                language: true,
                capacity: true,
                rating: true,
                queuedAt: true,
                expiresAt: true,
                matchId: true,
              },
            }),
            // Exclude lobby codes, host profiles and the room state with pinned questions.
            matchInvites: await tx.coreInvite.findMany({
              where: {
                OR: [{ userId: id }, { lobby: { match: { creatorId: id } } }],
              },
              select: { matchId: true, userId: true },
              orderBy: [{ matchId: "asc" }, { userId: "asc" }],
            }),
            showInvites: await tx.quizshowInvite.findMany({
              where: { OR: [{ userId: id }, { hostId: id }] },
              select: { roomId: true, hostId: true, userId: true },
              orderBy: [{ roomId: "asc" }, { userId: "asc" }],
            }),
            rating: await tx.coreRating.findUnique({
              where: { userId: id },
              select: { value: true, matches: true },
            }),
            relationships: await tx.coreFriendship.findMany({
              where: { OR: [{ requesterId: id }, { recipientId: id }] },
              select: { requesterId: true, recipientId: true, accepted: true },
              orderBy: { id: "asc" },
            }),
            blocks: await tx.coreBlock.findMany({
              where: { userId: id },
              select: { blockedId: true },
              orderBy: { blockedId: "asc" },
            }),
          },
          activity: await tx.user.findUniqueOrThrow({
            where: { id },
            select: {
              status: true,
              role: true,
              emailVerifiedAt: true,
              sessions: {
                select: {
                  createdAt: true,
                  lastSeenAt: true,
                  expiresAt: true,
                  remembered: true,
                },
              },
              submittedReports: {
                select: {
                  reason: true,
                  status: true,
                  createdAt: true,
                  updatedAt: true,
                },
              },
              auditEntries: {
                select: { action: true, result: true, createdAt: true },
              },
              authoredQuestions: { select: { id: true, createdAt: true } },
              editedQuestions: { select: { id: true, updatedAt: true } },
              reviews: {
                select: { version: true, status: true, reviewedAt: true },
              },
              questionImports: { select: { createdAt: true } },
              createdGameMatches: { select: { id: true, createdAt: true } },
            },
          }),
          usernames: await tx.usernameClaim.findMany({
            where: { userId: id },
            select: { name: true, claimedAt: true },
            orderBy: { claimedAt: "asc" },
          }),
          securityEvents: await tx.securityEvent.findMany({
            where: { userId: id },
            select: { type: true, createdAt: true },
            orderBy: { createdAt: "asc" },
          }),
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  async removeAccount(identity: Identity, password: string) {
    const id = identity.user.id;
    const user = await this.prisma.db.user.findUnique({
      where: { id },
      select: { passwordHash: true, role: true },
    });
    if (
      !(await this.security.matches(password, user?.passwordHash)) ||
      !user?.passwordHash
    )
      throw new ApiException("INVALID_CREDENTIALS", 401);
    await this.prisma.db.$transaction(async (tx) => {
      await this.validateSession(tx, identity);
      const active = await tx.authenticationSession.findUniqueOrThrow({
        where: { id: identity.sessionId },
        include: { user: { select: { role: true } } },
      });
      if (
        active.user.role === "ADMIN" ||
        (active.user.role !== "PLAYER" &&
          verifiedSessionRole(active) !== active.user.role)
      )
        throw new ApiException("FORBIDDEN", 403);
      await tx.pendingEmailChange.deleteMany({ where: { userId: id } });
      await tx.nameReport.deleteMany({ where: { reporterId: id } });
      await tx.nameCase.deleteMany({ where: { targetId: id } });
      await tx.nameHistory.deleteMany({ where: { targetId: id } });
      await tx.nameHistory.updateMany({
        where: { moderatorId: id },
        data: { moderatorId: null },
      });
      await tx.usernameClaim.updateMany({
        where: { userId: id },
        data: { userId: null, name: null },
      });
      const alias = "removed_" + randomBytes(11).toString("hex");
      const result = await tx.user.updateMany({
        where: { id, passwordHash: user.passwordHash, status: "ACTIVE" },
        data: {
          status: "ANONYMIZED",
          nameChange: null,
          nameDismissed: null,
          username: alias,
          email: alias + "@accounts.invalid",
          passwordHash: null,
          emailVerified: false,
          emailVerifiedAt: null,
          role: "PLAYER",
        },
      });
      if (result.count !== 1) throw new ApiException("UNAUTHENTICATED", 401);
      await tx.playerProfile.updateMany({
        where: { userId: id },
        data: {
          displayName: "Ehemaliger Spieler",
          avatarRef: null,
          bannerRef: null,
          bio: null,
          region: null,
          accent: "violett",
        },
      });
      await tx.gameCommand.deleteMany({ where: { actorId: id } });
      await tx.coinEntry.deleteMany({ where: { userId: id } });
      await tx.equipment.deleteMany({ where: { userId: id } });
      await tx.coreRating.deleteMany({ where: { userId: id } });
      await tx.coreQueue.deleteMany({ where: { userId: id } });
      await tx.coreBlock.deleteMany({
        where: { OR: [{ userId: id }, { blockedId: id }] },
      });
      await tx.coreFriendship.deleteMany({
        where: { OR: [{ requesterId: id }, { recipientId: id }] },
      });
      await tx.quizshowInvite.deleteMany({
        where: { OR: [{ userId: id }, { hostId: id }] },
      });
      await tx.coreInvite.deleteMany({
        where: {
          OR: [{ userId: id }, { lobby: { match: { creatorId: id } } }],
        },
      });
      await tx.$executeRaw`
        UPDATE "QuizshowRoom" room SET
          phase = CASE WHEN room."hostSeat" = seat.id THEN 'CANCELLED' ELSE room.phase END,
          "dueAt" = CASE WHEN room."hostSeat" = seat.id THEN NULL ELSE clock_timestamp() END,
          version = version + 1
        FROM "QuizshowSeat" seat
        WHERE seat."userId" = ${id}::uuid AND room.id = seat."roomId"
          AND room.phase IN ('LOBBY', 'QUESTION', 'REVEAL')`;
      await tx.quizshowExposure.deleteMany({ where: { userId: id } });
      await tx.quizshowSeat.updateMany({
        where: { userId: id },
        data: {
          userId: null,
          removed: true,
          name: "Ehemaliger Spieler",
          avatar: "weltraum",
        },
      });
      await tx.questionReport.updateMany({
        where: { reporterId: id },
        data: { reporterId: null },
      });
      await tx.profileReport.updateMany({
        where: { reporterId: id },
        data: { detail: "" },
      });
      await tx.profileReport.updateMany({
        where: { assigneeId: id },
        data: { assigneeId: null },
      });
      await tx.userSettings.deleteMany({ where: { userId: id } });
      await tx.playerCategoryPreference.deleteMany({ where: { userId: id } });
      await tx.secondFactor.deleteMany({ where: { userId: id } });
      await tx.loginChallenge.deleteMany({ where: { userId: id } });
      await tx.authenticationToken.deleteMany({ where: { userId: id } });
      await tx.authenticationSession.deleteMany({ where: { userId: id } });
      await tx.securityEvent.updateMany({
        where: { userId: id },
        data: { userId: null },
      });
    });
    return { deleted: true };
  }
}

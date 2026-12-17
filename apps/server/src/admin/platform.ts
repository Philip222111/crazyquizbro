import { NameAdmin, visibleNameCases } from "../names/admin.js";
import {
  Body,
  Controller,
  Get,
  Injectable,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
  type ExecutionContext,
  type CanActivate,
  Module,
} from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import type { Request } from "express";
import { API_VERSION, authRoles, allowed } from "@mindclash/shared";
import { AuthModule } from "../auth/auth.module.js";
import {
  AuthGuard,
  AuthOriginGuard,
  requestIdentity,
} from "../auth/auth.guard.js";
import { PrismaService } from "../database/prisma.service.js";
import { DatabaseModule } from "../database/database.module.js";
import { RedisModule } from "../redis/redis.module.js";
import { RedisService } from "../redis/redis.service.js";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { Envelope } from "../common/envelope.js";
import { ApiException } from "../common/errors.js";
import { AdminGuard, AdminWrites, Requires } from "./admin-security.js";
import { found, newest, pageResult, windowFor } from "./admin-data.js";
import {
  AnnouncementChange,
  HistoryQuery,
  Id,
  PlatformChange,
} from "./admin.dto.js";
import { QuestionsAdmin } from "./questions/questions-admin.js";
import { SoloAdmin } from "./questions/solo-admin.js";
import { publishedQuestionCategories } from "./questions/question-store.js";
import { ContentAdmin } from "./content-admin.js";
import { QuestionReports } from "./questions/question-reports.js";
import { Moderation, ProfileReporting, visibleReports } from "./moderation.js";
import { UserAdmin } from "./user-admin.js";

@Injectable()
class PlatformPolicy implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const path = request.path.toLowerCase().replace(/\/+$/, "");
    const registration = path === "/api/v1/auth/register";
    const profiles = path.startsWith("/api/v1/profiles/");
    const categories =
      path === "/api/v1/categories" || path.startsWith("/api/v1/categories/");
    if (!this.config.database || !(registration || profiles || categories))
      return true;
    const control = await this.prisma.db.platformControl.findUnique({
      where: { id: 1 },
    });
    if (!control) return true;
    if (control.maintenance || (registration && !control.registrations))
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    const publicProfile =
      profiles &&
      !path.startsWith("/api/v1/profiles/me/") &&
      path !== "/api/v1/profiles/me";
    if (publicProfile && !control.publicProfiles)
      throw new ApiException("RESOURCE_NOT_FOUND", 404);
    if (
      path === "/api/v1/profiles/me/public-preview" &&
      !control.publicProfiles
    )
      throw new ApiException("RESOURCE_NOT_FOUND", 404);
    return true;
  }
}
@Controller("/api/v1/platform")
@Envelope()
@UseGuards(AuthOriginGuard)
class PublicPlatform {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}
  @Get()
  async read() {
    if (!this.config.database)
      return { maintenance: false, announcements: [], registrations: true };
    const now = new Date();
    const [control, announcements] = await Promise.all([
      this.prisma.db.platformControl.findUnique({ where: { id: 1 } }),
      this.prisma.db.announcement.findMany({
        where: {
          status: "PUBLISHED",
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
          ],
        },
        select: { id: true, title: true, message: true, kind: true },
        orderBy: [{ priority: "desc" }, { updatedAt: "desc" }, { id: "asc" }],
        take: 5,
      }),
    ]);
    return {
      maintenance: control?.maintenance ?? false,
      message: control?.maintenance ? control.message : undefined,
      until: control?.maintenance ? control.until : undefined,
      registrations: control?.registrations ?? true,
      announcements,
    };
  }
}

@Controller("/api/v1/admin")
@Envelope()
@UseGuards(AuthOriginGuard, AuthGuard, AdminGuard)
class PlatformAdmin {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly changes: AdminWrites,
  ) {}
  @Get("dashboard")
  @Requires("admin.dashboard.read")
  async dashboard(@Req() request: Request) {
    const db = this.prisma.db;
    const [
      accounts,
      categories,
      questions,
      reports,
      nameCases,
      recent,
      roots,
      contentGaps,
      security,
      audit,
      control,
    ] = await Promise.all([
      db.user.groupBy({
        by: ["status", "emailVerified"],
        _count: { _all: true },
      }),
      db.category.groupBy({ by: ["active"], _count: { _all: true } }),
      db.question.groupBy({
        by: ["status"],
        _count: { _all: true, publishedVersion: true },
      }),
      allowed(requestIdentity(request).user.role, "moderation.manage")
        ? db.profileReport.count({
            where: {
              ...visibleReports(requestIdentity(request)),
              status: { in: ["OPEN", "ASSIGNED"] },
            },
          })
        : 0,
      allowed(requestIdentity(request).user.role, "moderation.manage")
        ? db.nameCase.count({
            where: {
              ...visibleNameCases(requestIdentity(request)),
              status: "OPEN",
            },
          })
        : 0,
      db.$queryRaw<{ day: string; registrations: number }[]>`
    SELECT to_char(d.bucket,'YYYY-MM-DD') AS "day",count(u.id)::integer registrations
    FROM generate_series(date_trunc('day',now() AT TIME ZONE 'UTC')-interval '13 days',date_trunc('day',now() AT TIME ZONE 'UTC'),interval '1 day') AS d(bucket)
    LEFT JOIN "User" u ON u."createdAt" >= d.bucket AT TIME ZONE 'UTC' AND u."createdAt" < (d.bucket+interval '1 day') AT TIME ZONE 'UTC'
    GROUP BY d.bucket ORDER BY d.bucket`,
      db.category.count({ where: { parentId: null } }),
      db.$queryRaw<
        [{ emptyCategories: number; emptyPublishedCategories: number }]
      >`
        WITH releases AS (${publishedQuestionCategories})
        SELECT count(*) FILTER (WHERE NOT EXISTS (
                 SELECT 1 FROM "Question" q WHERE q."categoryId" = c.id AND q.status = 'APPROVED'
               ))::integer AS "emptyCategories",
               count(*) FILTER (WHERE NOT EXISTS (
                 SELECT 1 FROM releases WHERE releases."categoryId" = c.id
               ))::integer AS "emptyPublishedCategories"
        FROM "Category" c WHERE c.active`,
      allowed(requestIdentity(request).user.role, "security.read")
        ? db.securityEvent.groupBy({
            by: ["type"],
            where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
            _count: { _all: true },
          })
        : null,
      allowed(requestIdentity(request).user.role, "audit.read")
        ? db.adminAuditEvent.count({
            where: { createdAt: { gte: new Date(Date.now() - 86400000) } },
          })
        : null,
      db.platformControl.findUnique({
        where: { id: 1 },
        select: {
          maintenance: true,
          registrations: true,
          publicProfiles: true,
        },
      }),
    ]);
    return {
      accounts,
      categories,
      questions,
      openReports: reports + nameCases,
      recent,
      roots,
      emptyCategories: contentGaps[0].emptyCategories,
      emptyPublishedCategories: contentGaps[0].emptyPublishedCategories,
      publishedQuestions: questions.reduce(
        (sum, row) => sum + row._count.publishedVersion,
        0,
      ),
      security,
      audit,
      control,
    };
  }
  @Get("system")
  @Requires("system.read")
  async system() {
    const began = performance.now();
    const [database, redis] = await Promise.all([
      this.prisma.status(),
      this.redis.status(),
    ]);
    return {
      backend: "available",
      apiVersion: API_VERSION,
      database,
      redis,
      realtime: this.redis.realtimeAttached ? "available" : "unavailable",
      checkedAt: new Date(),
      durationMs: Math.round(performance.now() - began),
    };
  }
  @Get("roles")
  @Requires("roles.manage")
  roles() {
    return authRoles;
  }
  @Get("settings")
  @Requires("platform.manage")
  async settings() {
    return found(
      await this.prisma.db.platformControl.findUnique({ where: { id: 1 } }),
    );
  }
  @Patch("settings")
  @Requires("platform.manage")
  changeSettings(@Req() request: Request, @Body() input: PlatformChange) {
    return this.changes.run(
      request,
      "platform.manage",
      async (tx, _actor, audit) => {
        if (input.until && +input.until <= Date.now())
          throw new ApiException("VALIDATION_FAILED", 400);
        const data =
          input.key === "maintenance"
            ? {
                maintenance: input.enabled,
                message: input.message,
                until: input.enabled ? input.until : null,
              }
            : { [input.key]: input.enabled };
        const settings = await tx.platformControl.update({
          where: { id: 1 },
          data,
        });
        await audit(
          input.enabled ? "enable" : "disable",
          "platform",
          input.key,
          input.reason,
        );
        return settings;
      },
      input.password,
    );
  }
  @Get("announcements")
  @Requires("platform.manage")
  async announcements(@Query() q: HistoryQuery) {
    return pageResult(
      await this.prisma.db.announcement.findMany({
        where: {
          title: q.q ? { contains: q.q, mode: "insensitive" } : undefined,
        },
        orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
        ...windowFor(q.page),
      }),
      q.page,
    );
  }
  @Post("announcements")
  @Requires("platform.manage")
  create(@Req() request: Request, @Body() input: AnnouncementChange) {
    return this.announce(request, input);
  }
  @Patch("announcements/:id")
  @Requires("platform.manage")
  edit(
    @Req() request: Request,
    @Param() { id }: Id,
    @Body() input: AnnouncementChange,
  ) {
    return this.announce(request, input, id);
  }
  private announce(
    request: Request,
    { reason, ...data }: AnnouncementChange,
    id?: string,
  ) {
    return this.changes.run(
      request,
      "platform.manage",
      async (tx, _actor, audit) => {
        const entry = id
          ? await tx.announcement.update({ where: { id }, data })
          : await tx.announcement.create({ data });
        await audit(
          data.status === "PUBLISHED"
            ? "publish"
            : data.status === "ARCHIVED"
              ? "archive"
              : "draft",
          "announcement",
          entry.id,
          reason,
        );
        return entry;
      },
    );
  }
  @Get("security/events")
  @Requires("security.read")
  async security(@Query() q: HistoryQuery) {
    return pageResult(
      await this.prisma.db.securityEvent.findMany({
        where: {
          type: q.action ?? q.q,
          createdAt: { gte: q.from, lte: q.to },
          userId: q.actorId,
        },
        select: { id: true, type: true, createdAt: true, userId: true },
        orderBy: [...newest],
        ...windowFor(q.page),
      }),
      q.page,
    );
  }
  @Get("audit-log")
  @Requires("audit.read")
  async audit(@Query() q: HistoryQuery) {
    return pageResult(
      await this.prisma.db.adminAuditEvent.findMany({
        where: {
          action: q.action ?? q.q,
          resource: q.resource,
          result: q.result,
          actorId: q.actorId,
          createdAt: { gte: q.from, lte: q.to },
        },
        orderBy: [...newest],
        ...windowFor(q.page),
      }),
      q.page,
    );
  }
}

@Module({
  imports: [DatabaseModule, AuthModule, RedisModule],
  controllers: [
    PlatformAdmin,
    PublicPlatform,
    UserAdmin,
    ContentAdmin,
    QuestionsAdmin,
    SoloAdmin,
    Moderation,
    ProfileReporting,
    NameAdmin,
    QuestionReports,
  ],
  providers: [
    AdminGuard,
    AdminWrites,
    { provide: APP_GUARD, useClass: PlatformPolicy },
  ],
})
export class AdminModule {}

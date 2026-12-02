import {
  Controller,
  Get,
  Header,
  Inject,
  Injectable,
  Module,
  Res,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import { API, type HealthResponse } from "@mindclash/shared";
import { DatabaseModule } from "../../database/database.module.js";
import { PrismaService } from "../../database/prisma.service.js";
import { ApiException } from "../../common/errors.js";
import { Envelope } from "../../common/envelope.js";
import {
  healthSchema,
  responseSchema,
  errorResponse,
} from "../../common/openapi.js";
import type { Response } from "express";
import { RedisModule } from "../../redis/redis.module.js";
import { RedisService } from "../../redis/redis.service.js";
import { CONFIG, type RuntimeConfig } from "../../config/runtime-config.js";

@Injectable()
export class HealthState {
  private phase: "starting" | "running" | "draining" = "starting";
  running() {
    if (this.phase === "starting") this.phase = "running";
  }
  drain() {
    this.phase = "draining";
  }
  isReady() {
    return this.phase === "running";
  }
}

@ApiTags("System")
@Controller()
class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly state: HealthState,
    private readonly redis: RedisService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}

  @Get(API.health)
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Abwärtskompatibler Health-Check" })
  @ApiOkResponse({ schema: healthSchema })
  @ApiServiceUnavailableResponse({ schema: healthSchema })
  async health(
    @Res({ passthrough: true }) response: Response,
  ): Promise<HealthResponse> {
    const database = await this.prisma.status();
    const uptimeSeconds = process.uptime();
    if (database !== "available") {
      response.status(503);
      return { status: "degraded", database, uptimeSeconds };
    }
    return { status: "ok", database, uptimeSeconds };
  }

  @Get(API.live)
  @Envelope()
  @Header("Cache-Control", "no-store")
  @ApiOperation({ summary: "Prozess-Liveness, unabhängig von PostgreSQL" })
  @ApiOkResponse({
    schema: responseSchema({
      type: "object",
      required: ["status", "uptimeSeconds"],
      properties: {
        status: { type: "string", enum: ["ok"] },
        uptimeSeconds: { type: "number" },
      },
    }),
  })
  live() {
    return { status: "ok", uptimeSeconds: process.uptime() };
  }

  @Get(API.ready)
  @Envelope()
  @Header("Cache-Control", "no-store")
  @ApiOperation({
    summary: "Readiness: Initialisierung, Dienste und Shutdown",
  })
  @ApiOkResponse({
    schema: responseSchema({
      ...healthSchema,
      required: [...healthSchema.required!, "redis", "realtime"],
      properties: {
        ...healthSchema.properties,
        redis: { type: "string", enum: ["available", "disabled"] },
        realtime: { type: "string", enum: ["available", "disabled"] },
      },
    }),
  })
  @ApiServiceUnavailableResponse(errorResponse)
  async ready() {
    if (!this.state.isReady())
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    const [database, redis] = await Promise.all([
      this.prisma.status(),
      this.redis.status(),
    ]);
    if (
      database !== "available" ||
      redis === "unavailable" ||
      (this.config.realtime.enabled && !this.redis.realtimeAttached) ||
      !this.state.isReady()
    ) {
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    }
    return {
      status: "ok",
      database: "available",
      redis,
      realtime: this.config.realtime.enabled ? "available" : "disabled",
      uptimeSeconds: process.uptime(),
    };
  }
}

@Module({
  imports: [DatabaseModule, RedisModule],
  providers: [HealthState],
  controllers: [HealthController],
  exports: [HealthState],
})
export class HealthModule {}

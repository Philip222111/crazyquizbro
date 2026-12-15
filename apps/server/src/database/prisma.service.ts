import {
  Injectable,
  Inject,
  type OnApplicationShutdown,
  type OnModuleInit,
  ServiceUnavailableException,
} from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
import {
  CONFIG,
  LOGGER,
  type RuntimeConfig,
} from "../config/runtime-config.js";
import type { JsonLogger } from "../common/logger.js";

@Injectable()
export class PrismaService implements OnModuleInit, OnApplicationShutdown {
  private readonly client?: PrismaClient;
  private healthProbe?: Promise<"available" | "unavailable">;
  private previousStatus?: "available" | "unavailable";
  private localPublicationDetected = false;

  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
  ) {
    if (!config.database) return;
    const url = new URL(config.database);
    for (const key of ["connect_timeout", "pool_timeout"])
      url.searchParams.set(key, "2");
    // A full six-language catalogue scan can outlast the connection deadline.
    url.searchParams.set("socket_timeout", String(Math.ceil((config.requestTimeoutMs ?? 8000) / 1000)));
    this.client = new PrismaClient({ datasourceUrl: url.toString() });
  }

  get db(): PrismaClient {
    if (!this.client)
      throw new ServiceUnavailableException("Database is not configured");
    if (
      this.config.environment === "production" &&
      this.previousStatus !== "available"
    ) {
      void this.status();
      throw new ServiceUnavailableException(
        "Database has not passed its production readiness check",
      );
    }
    return this.client;
  }

  async onModuleInit() {
    if (this.config.environment === "production") {
      await this.status();
      if (this.localPublicationDetected)
        throw new Error(
          "Produktionsstart mit lokalen Solo-Veröffentlichungen gesperrt.",
        );
    } else if (this.client) void this.status();
  }

  private async probe(
    client: PrismaClient,
  ): Promise<"available" | "unavailable"> {
    if (this.config.environment === "production") {
      const [row] = await client.$queryRaw<{ localRelease: boolean }[]>`
        SELECT EXISTS (SELECT 1 FROM "Question" q JOIN "AdminAuditEvent" a
          ON a.resource='question-version' AND a.action='local-solo-approve'
          AND a."resourceId"=q.id::text || ':' || q."publishedVersion"::text
          WHERE q."publishedVersion" IS NOT NULL) AS "localRelease"`;
      this.localPublicationDetected = row?.localRelease === true;
      return row?.localRelease === false ? "available" : "unavailable";
    }
    await client.$queryRaw`SELECT 1`;
    return "available";
  }

  async onApplicationShutdown() {
    await this.healthProbe;
    await this.client?.$disconnect();
  }

  status(): Promise<"available" | "unavailable" | "not_configured"> {
    if (!this.client) return Promise.resolve("not_configured");
    this.healthProbe ??= this.probe(this.client)
      .catch(() => "unavailable" as const)
      .then((status) => {
        if (status !== this.previousStatus) {
          this.logger.event(
            status === "available" ? "INFO" : "WARN",
            "database." + status,
          );
          this.previousStatus = status;
        }
        return status;
      })
      .finally(() => {
        this.healthProbe = undefined;
      });
    return this.healthProbe;
  }
}

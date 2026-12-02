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

  constructor(
    @Inject(CONFIG) config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
  ) {
    if (!config.database) return;
    const url = new URL(config.database);
    for (const key of ["connect_timeout", "pool_timeout", "socket_timeout"])
      url.searchParams.set(key, "2");
    this.client = new PrismaClient({ datasourceUrl: url.toString() });
  }

  get db(): PrismaClient {
    if (!this.client)
      throw new ServiceUnavailableException("Database is not configured");
    return this.client;
  }

  onModuleInit() {
    if (this.client) void this.status();
  }

  async onApplicationShutdown() {
    await this.healthProbe;
    await this.client?.$disconnect();
  }

  status(): Promise<"available" | "unavailable" | "not_configured"> {
    if (!this.client) return Promise.resolve("not_configured");
    this.healthProbe ??= this.client.$queryRaw`SELECT 1`
      .then(
        () => "available" as const,
        () => "unavailable" as const,
      )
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

import "reflect-metadata";
import type { Server } from "node:http";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.js";
import { HealthState } from "./modules/health/health.module.js";
import { ApiExceptionFilter } from "./common/errors.js";
import { SchemaValidationPipe } from "./common/validation.js";
import { ResponseInterceptor } from "./common/envelope.js";
import { setupHttp } from "./common/http-security.js";
import { setupSwagger } from "./common/openapi.js";
import { JsonLogger } from "./common/logger.js";
import type { RuntimeConfig } from "./config/runtime-config.js";
import { RedisService } from "./redis/redis.service.js";
import { RedisIoAdapter } from "./realtime/redis-io.adapter.js";
import { Connections } from "./realtime/connections.js";
import { RealtimeGateway } from "./realtime/realtime.gateway.js";
import { Sessions } from "./auth/sessions.js";
import { AuthSecurity } from "./auth/security.js";
import { GameEngine } from "./game/engine.js";

export async function startApplication(
  config: RuntimeConfig,
  logger = new JsonLogger(config.logLevel),
) {
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.with(config, logger),
    {
      logger,
      bodyParser: false,
      abortOnError: false,
    },
  );
  const server: Server = app.getHttpServer();
  server.requestTimeout = config.requestTimeoutMs;
  server.headersTimeout = Math.min(5000, config.requestTimeoutMs);
  server.keepAliveTimeout = 5000;
  server.setTimeout(config.requestTimeoutMs + 1000);
  const closeHttpResources = setupHttp(app, config, logger);
  app.useGlobalPipes(new SchemaValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter(logger));
  app.useGlobalInterceptors(new ResponseInterceptor(config.requestTimeoutMs));
  setupSwagger(app, config);
  const gateway = config.realtime.enabled
    ? app.get(RealtimeGateway)
    : undefined;
  if (gateway)
    app.useWebSocketAdapter(
      new RedisIoAdapter(
        app,
        config.realtime,
        app.get(RedisService),
        app.get(Connections),
        app.get(AuthSecurity),
        app.get(Sessions),
        config.gameEngine || config.training || config.coreMultiplayer ? app.get(GameEngine) : undefined,
      ),
    );
  const state = app.get(HealthState);
  let closing: Promise<void> | undefined;
  function shutdown() {
    closing ??= (async () => {
      state.drain();
      logger.event("INFO", "server.draining");
      const deadline = setTimeout(
        () => server.closeAllConnections(),
        config.requestTimeoutMs + 1000,
      );
      deadline.unref();
      try {
        await gateway?.drain();
        await app.close();
        logger.event("INFO", "server.stopped");
      } finally {
        clearTimeout(deadline);
        closeHttpResources();
      }
    })();
    return closing;
  }
  try {
    await app.listen(config.port, config.host);
    state.running();
    logger.event("INFO", "server.started", {
      port: config.port,
      environment: config.environment,
      ...(config.soloCatalog ? { localSoloEditorial: true } : {}),
    });
  } catch (error) {
    await shutdown();
    throw error;
  }
  return { shutdown };
}

import express, { type Express, type RequestHandler } from "express";
import type { NestExpressApplication } from "@nestjs/platform-express";
import rateLimit, { MemoryStore } from "express-rate-limit";
import helmet from "helmet";
import type { RuntimeConfig } from "../config/runtime-config.js";
import { RedisService } from "../redis/redis.service.js";
import { RedisHttpRateStore } from "./redis-http-rate-store.js";
import type { JsonLogger } from "./logger.js";
import { trackRequests } from "./http-context.js";
import { writeError } from "./errors.js";
import { API, AUTH_PATH, PROFILE_PATH } from "@mindclash/shared";
import { CORE_PATH, GAME_PATH } from "@mindclash/shared/game";
import { TRAINING_PATH } from "@mindclash/shared/training";

function parseJson(config: RuntimeConfig): RequestHandler {
  const parse = express.json({
    limit: config.bodyLimit,
    strict: true,
    inflate: false,
  });
  return (request, response, next) => {
    const length = Number(request.headers["content-length"]);
    if (length > config.bodyLimit)
      return writeError(response, 413, "PAYLOAD_TOO_LARGE");
    if (!length && !request.headers["transfer-encoding"]) return next();
    if (!request.is("application/json"))
      return writeError(response, 415, "UNSUPPORTED_MEDIA");
    let expired = false;
    const deadline = setTimeout(() => {
      expired = true;
      if (!response.destroyed) {
        response.setHeader("Connection", "close");
        writeError(response, 504, "REQUEST_TIMEOUT");
      }
    }, config.requestTimeoutMs);
    response.once("close", () => clearTimeout(deadline));
    parse(request, response, (error?: { type?: string }) => {
      clearTimeout(deadline);
      if (expired || response.destroyed) return;
      if (!error) return next();
      if (error.type === "entity.too.large")
        return writeError(response, 413, "PAYLOAD_TOO_LARGE");
      if (
        error.type === "encoding.unsupported" ||
        error.type === "charset.unsupported"
      ) {
        return writeError(response, 415, "UNSUPPORTED_MEDIA");
      }
      return writeError(response, 400, "BAD_REQUEST");
    });
  };
}

export function setupHttp(
  app: NestExpressApplication,
  config: RuntimeConfig,
  logger: JsonLogger,
) {
  const expressApp: Express = app.getHttpAdapter().getInstance();
  expressApp.disable("x-powered-by");
  expressApp.set("trust proxy", false);
  expressApp.set("query parser", "simple");
  app.use(trackRequests(logger));
  app.use(
    helmet({
      strictTransportSecurity:
        config.environment === "production" ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests":
            config.environment === "production" ? [] : null,
        },
      },
    }),
  );
  app.enableCors((request: express.Request, callback) => {
    const auth =
      [AUTH_PATH, PROFILE_PATH, "/api/v1/admin"].some((path) =>
        request.path.startsWith(path + "/"),
      ) ||
      ((config.gameEngine || config.training || config.coreMultiplayer) &&
        (request.path === GAME_PATH ||
          request.path.startsWith(GAME_PATH + "/"))) ||
      (config.training && request.path.startsWith(TRAINING_PATH + "/")) ||
      ((config.training || config.coreMultiplayer) && request.path.startsWith(CORE_PATH + "/"));
    callback(null, {
      origin: [...config.origins],
      methods: auth
        ? ["GET", "HEAD", "OPTIONS", "POST", "PATCH", "DELETE"]
        : ["GET", "HEAD", "OPTIONS"],
      credentials: auth,
      allowedHeaders: auth
        ? ["Accept", "Content-Type", "X-Mindclash-Auth", "X-Mindclash-Account"]
        : undefined,
      exposedHeaders: ["X-Request-Id", "Retry-After"],
    });
  });
  const publicStatus = new Set<string>([
    API.health,
    API.live,
    API.ready,
    "/api/v1/platform",
  ]);
  const isPublicStatus = (request: express.Request) =>
    ["GET", "HEAD"].includes(request.method) &&
    publicStatus.has(request.path.toLowerCase().replace(/\/+$/, ""));
  const statusStore = new MemoryStore();
  const applicationStore = config.sharedHttpRateLimit
    ? new RedisHttpRateStore(app.get(RedisService), config.rateWindowMs)
    : new MemoryStore();
  const window = {
    windowMs: config.rateWindowMs,
    limit: config.rateMax,
    standardHeaders: "draft-8" as const,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, forwardedHeader: false },
    handler: (_request: express.Request, response: express.Response) =>
      writeError(response, 429, "RATE_LIMITED"),
  };
  app.use(
    rateLimit({
      ...window,
      store: statusStore,
      skip: (request) => !isPublicStatus(request),
    }),
  );
  const limitApplication = rateLimit({
    ...window,
    store: applicationStore,
    skip: isPublicStatus,
  });
  const applicationLimiter: RequestHandler = (request, response, next) =>
    limitApplication(request, response, (error?: unknown) => {
      if (!error) return next();
      logger.event("WARN", "http.rate_limit_store_unavailable");
      writeError(response, 503, "SERVICE_UNAVAILABLE");
    });
  app.use(applicationLimiter);
  app.use(parseJson(config));
  return () => {
    statusStore.shutdown();
    if (applicationStore instanceof MemoryStore) applicationStore.shutdown();
  };
}

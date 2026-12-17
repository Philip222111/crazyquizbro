import express, { type Express, type RequestHandler } from "express";
import type { NestExpressApplication } from "@nestjs/platform-express";
import rateLimit, { ipKeyGenerator, MemoryStore } from "express-rate-limit";
import helmet from "helmet";
import type { RuntimeConfig } from "../config/runtime-config.js";
import { RedisService } from "../redis/redis.service.js";
import { RedisHttpRateStore } from "./redis-http-rate-store.js";
import type { JsonLogger } from "./logger.js";
import { trackRequests } from "./http-context.js";
import { writeError } from "./errors.js";
import { API, AUTH_PATH, PROFILE_PATH } from "@mindclash/shared";
import { CORE_PATH, GAME_PATH, teamCapacities } from "@mindclash/shared/game";
import { uuid } from "./validation.js";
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
  expressApp.disable("etag");
  expressApp.set("trust proxy", false);
  expressApp.set("query parser", "simple");
  app.use(trackRequests(logger));
  // Include parser errors, rate limits and unmatched routes before any guards.
  const preventStorage: RequestHandler = (_request, response, next) => {
    response.setHeader("Cache-Control", "no-store");
    next();
  };
  app.use(preventStorage);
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
      ((config.training || config.coreMultiplayer) &&
        request.path.startsWith(CORE_PATH + "/"));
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
  // HTTP polling behind a common proxy must not consume the budget for
  // submitting answers. Bound the shared read bucket to one full team match.
  const matchPrefix = GAME_PATH + "/";
  const sharedReaders = Math.max(...teamCapacities);
  function isMatchRead(request: express.Request) {
    if (request.method !== "GET" && request.method !== "HEAD") return false;
    if (!config.coreMultiplayer && !config.training && !config.gameEngine)
      return false;
    const path = request.path.toLowerCase().replace(/\/$/, "");
    return (
      path.startsWith(matchPrefix) &&
      uuid.safeParse(path.slice(matchPrefix.length)).success
    );
  }
  const limitApplication = rateLimit({
    ...window,
    keyGenerator(request) {
      const address = ipKeyGenerator(request.ip ?? "unknown");
      return isMatchRead(request) ? "snapshot:" + address : address;
    },
    limit: (request) =>
      isMatchRead(request) ? config.rateMax * sharedReaders : config.rateMax,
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

import express, { type Express, type RequestHandler } from "express";
import type { NestExpressApplication } from "@nestjs/platform-express";
import rateLimit, { MemoryStore } from "express-rate-limit";
import helmet from "helmet";
import type { RuntimeConfig } from "../config/runtime-config.js";
import type { JsonLogger } from "./logger.js";
import { trackRequests } from "./http-context.js";
import { writeError } from "./errors.js";
import { AUTH_PATH, PROFILE_PATH } from "@mindclash/shared";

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
    const auth = [AUTH_PATH, PROFILE_PATH, "/api/v1/admin"].some((path) =>
      request.path.startsWith(path + "/"),
    );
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
  const store = new MemoryStore();
  const limiter = rateLimit({
    store,
    windowMs: config.rateWindowMs,
    limit: config.rateMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, forwardedHeader: false },
    handler: (_request, response) => writeError(response, 429, "RATE_LIMITED"),
  });
  app.use(limiter);
  app.use(parseJson(config));
  return () => store.shutdown();
}

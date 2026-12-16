import { isIP } from "node:net";
import { Global, Module, type DynamicModule } from "@nestjs/common";
import { API_VERSION, PAGINATION_DEFAULTS } from "@mindclash/shared";
import { databaseUrl } from "../database/database-url.js";
import type { JsonLogger } from "../common/logger.js";
import { integer, parseOrigins } from "./environment.js";
import { readRedisConfig } from "../redis/redis.config.js";
import { readRealtimeConfig } from "../realtime/realtime.config.js";
import { localEditorialCatalog } from "./local-editorial.js";

export const CONFIG = Symbol("RuntimeConfig");
export const LOGGER = Symbol("JsonLogger");
export const LOG_LEVELS = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

function readOrigins(env: NodeJS.ProcessEnv, environment: string) {
  const raw =
    env.CORS_ORIGINS ??
    env.WEB_ORIGIN ??
    (environment === "production" ? "" : "http://localhost:5173");
  return parseOrigins(
    raw,
    environment === "production",
    "CORS_ORIGINS/WEB_ORIGIN",
  );
}

export class MailConfigError extends Error {
  constructor(
    readonly field:
      | "AUTH_SMTP_URL"
      | "AUTH_MAIL_FROM"
      | "AUTH_WEB_ORIGIN"
      | "BREVO_SMTP_LOGIN"
      | "BREVO_SMTP_KEY",
  ) {
    super("Invalid " + field);
  }
}

function smtpUrl(env: NodeJS.ProcessEnv, production: boolean) {
  const login = env.BREVO_SMTP_LOGIN?.trim();
  const key = env.BREVO_SMTP_KEY?.trim();
  if (login || key) {
    if (!login || !/^[^\s@]+@[^\s@]+$/.test(login))
      throw new MailConfigError("BREVO_SMTP_LOGIN");
    if (!key || /\s/.test(key)) throw new MailConfigError("BREVO_SMTP_KEY");
    // Separate credentials must only ever be sent to the fixed Brevo relay.
    return `smtp://${encodeURIComponent(login)}:${encodeURIComponent(key)}@smtp-relay.brevo.com:2525`;
  }
  return (
    env.AUTH_SMTP_URL?.trim() ??
    (production ? undefined : "smtp://127.0.0.1:1025")
  );
}

function readMail(
  env: NodeJS.ProcessEnv,
  production: boolean,
  origins: readonly string[],
) {
  const raw = smtpUrl(env, production);
  const origin = env.AUTH_WEB_ORIGIN?.trim() ?? origins[0];
  if (!origin || !origins.includes(origin))
    throw new MailConfigError("AUTH_WEB_ORIGIN");
  let url: string | undefined;
  if (raw) {
    let parsed: URL;
    try {
      parsed = new URL(raw);
      // Validate percent escapes before constructing the SMTP transport.
      decodeURIComponent(parsed.username);
      decodeURIComponent(parsed.password);
    } catch {
      throw new MailConfigError("AUTH_SMTP_URL");
    }
    if (
      !["smtp:", "smtps:"].includes(parsed.protocol) ||
      !parsed.hostname ||
      parsed.search ||
      parsed.hash ||
      (parsed.pathname && parsed.pathname !== "/")
    )
      throw new MailConfigError("AUTH_SMTP_URL");
    url = parsed.href;
  }
  const from = env.AUTH_MAIL_FROM?.trim() ?? "no-reply@mindclash.test";
  if (
    !/^[a-z0-9._+%-]+@[a-z0-9.-]+$/i.test(from) ||
    (production && url && !env.AUTH_MAIL_FROM)
  )
    throw new MailConfigError("AUTH_MAIL_FROM");
  return { url, from, origin };
}
export function readConfig(env: NodeJS.ProcessEnv) {
  const environment = env.NODE_ENV ?? "development";
  if (
    environment !== "development" &&
    environment !== "test" &&
    environment !== "production"
  ) {
    throw new Error("NODE_ENV must be development, test or production");
  }
  const database = databaseUrl(env.DATABASE_URL)?.toString();
  if (!database && environment === "production")
    throw new Error("DATABASE_URL is required in production");
  const logLevel = env.LOG_LEVEL ?? "INFO";
  if (
    logLevel !== "DEBUG" &&
    logLevel !== "INFO" &&
    logLevel !== "WARN" &&
    logLevel !== "ERROR"
  ) {
    throw new Error("LOG_LEVEL must be DEBUG, INFO, WARN or ERROR");
  }
  if (env.API_VERSION !== undefined && env.API_VERSION !== API_VERSION)
    throw new Error("API_VERSION is not supported");
  const maxLimit = integer(
    env,
    "API_MAX_PAGE_SIZE",
    PAGINATION_DEFAULTS.maxLimit,
    1,
    100,
  );
  const pageSize = integer(
    env,
    "API_PAGE_SIZE",
    Math.min(PAGINATION_DEFAULTS.limit, maxLimit),
    1,
    maxLimit,
  );
  const origins = readOrigins(env, environment);
  const redis = readRedisConfig(env, environment);
  const sharedHttpRateLimit = env.RATE_LIMIT_SHARED === "true";
  if (sharedHttpRateLimit && !redis.url) {
    throw new Error("RATE_LIMIT_SHARED requires REDIS_URL");
  }
  const host = env.BIND_HOST ?? "127.0.0.1";
  if (!isIP(host) && host !== "localhost") {
    throw new Error("BIND_HOST must be an IP address or localhost");
  }
  return {
    host,
    environment,
    soloCatalog: localEditorialCatalog(env, host, origins),
    gameEngine:
      environment !== "production" && env.GAME_ENGINE_ENABLED === "true",
    training: env.TRAINING_ENABLED === "true",
    coreMultiplayer: env.CORE_MULTIPLAYER_ENABLED === "true",
    database,
    origins,
    redis,
    sharedHttpRateLimit,
    mail: readMail(env, environment === "production", origins),
    realtime: readRealtimeConfig(env, environment, origins, Boolean(redis.url)),
    logLevel,
    port: integer(env, "PORT", 3000, 1, 65535),
    apiVersion: API_VERSION,
    bodyLimit: integer(env, "REQUEST_BODY_LIMIT_BYTES", 32768, 256, 1048576),
    requestTimeoutMs: integer(env, "REQUEST_TIMEOUT_MS", 8000, 1000, 60000),
    rateWindowMs: integer(env, "RATE_LIMIT_WINDOW_MS", 60000, 1000, 3600000),
    rateMax: integer(env, "RATE_LIMIT_MAX", 120, 1, 10000),
    pagination: {
      defaultLimit: pageSize,
      maxLimit,
      maxPage: integer(
        env,
        "API_MAX_PAGE",
        PAGINATION_DEFAULTS.maxPage,
        1,
        10000,
      ),
    },
    swagger: environment === "development",
  } as const;
}
export type RuntimeConfig = ReturnType<typeof readConfig>;

// Keep guest play available on a bad transport setting. Never fall back to
// another relay or relax validation of the verification origin or sender.
export function readStartupConfig(env: NodeJS.ProcessEnv, logger: JsonLogger) {
  try {
    return readConfig(env);
  } catch (error) {
    if (
      env.NODE_ENV !== "production" ||
      !(error instanceof MailConfigError) ||
      error.field === "AUTH_WEB_ORIGIN" ||
      error.field === "AUTH_MAIL_FROM"
    )
      throw error;
    logger.event("ERROR", "auth.mail_disabled", { field: error.field });
    return readConfig({
      ...env,
      AUTH_SMTP_URL: "",
      BREVO_SMTP_LOGIN: "",
      BREVO_SMTP_KEY: "",
    });
  }
}

@Global()
@Module({})
export class RuntimeConfigModule {
  static with(config: RuntimeConfig, logger: JsonLogger): DynamicModule {
    return {
      module: RuntimeConfigModule,
      providers: [
        { provide: CONFIG, useValue: config },
        { provide: LOGGER, useValue: logger },
      ],
      exports: [CONFIG, LOGGER],
    };
  }
}

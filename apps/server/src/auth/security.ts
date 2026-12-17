import { createHash, randomBytes } from "node:crypto";
import { Algorithm, hash, verify } from "@node-rs/argon2";
import { Inject, Injectable } from "@nestjs/common";
import type { Request, Response } from "express";
import {
  CONFIG,
  LOGGER,
  type RuntimeConfig,
} from "../config/runtime-config.js";
import { ApiException, RateWindowException } from "../common/errors.js";
import type { JsonLogger } from "../common/logger.js";
import { PrismaService } from "../database/prisma.service.js";
import { RedisService } from "../redis/redis.service.js";
import { RedisHttpRateStore } from "../common/redis-http-rate-store.js";

export const secretPattern = /^[A-Za-z0-9_-]{43}$/;
export const newSecret = () => randomBytes(32).toString("base64url");
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

const argon = {
  algorithm: Algorithm.Argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};
let operations = 0;
async function bounded<T>(work: () => Promise<T>): Promise<T> {
  if (operations >= 4) throw new ApiException("RATE_LIMITED", 429);
  operations++;
  try {
    return await work();
  } finally {
    operations--;
  }
}

@Injectable()
export class AuthSecurity {
  private dummyHash?: Promise<string>;
  private readonly matchReads: RedisHttpRateStore;
  constructor(
    @Inject(CONFIG) private readonly config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {
    this.matchReads = new RedisHttpRateStore(redis, config.rateWindowMs);
  }

  hashPassword(password: string) {
    return bounded(() => hash(password, argon));
  }

  async matches(password: string, passwordHash?: string | null) {
    const valid = passwordHash?.startsWith("$argon2id$")
      ? passwordHash
      : undefined;
    if (!this.dummyHash && !valid) {
      this.dummyHash = this.hashPassword(newSecret()).catch(
        (error: unknown) => {
          this.dummyHash = undefined;
          throw error;
        },
      );
    }
    const encoded = valid ?? (await this.dummyHash);
    if (!encoded) return false;
    const matches = await bounded(() =>
      verify(encoded, password).catch(() => false),
    );
    return matches && encoded === passwordHash;
  }

  // The owner comes from the validated session, never from request headers.
  // Count across all matches and sessions of the same player.
  async limitMatchRead(userId: string) {
    const { totalHits, resetTime } = await this.matchReads.increment(
      "player-snapshot:" + userId,
    );
    if (totalHits > this.config.rateMax) {
      const remaining = resetTime
        ? resetTime.getTime() - Date.now()
        : this.config.rateWindowMs;
      throw new RateWindowException(Math.max(1, Math.ceil(remaining / 1000)));
    }
  }

  async limit(action: string, ip: string, identity?: string, accountLimit = 6) {
    const key = (scope: string, value: string) =>
      this.redis.keys.key(
        "ratelimit",
        "auth-" + digest(action + "|" + scope + "|" + value),
      );
    const retryMs = await this.redis.atomic(
      `local retry = 0
      for i, k in ipairs(KEYS) do
        local value = redis.call('INCR', k)
        if value == 1 then redis.call('PEXPIRE', k, ARGV[1]) end
        if value > tonumber(ARGV[i + 1]) then
          local ttl = redis.call('PTTL', k)
          if ttl < 1 then ttl = tonumber(ARGV[1]) end
          retry = math.max(retry,ttl)
        end
      end
      return retry`,
      identity ? [key("ip", ip), key("identity", identity)] : [key("ip", ip)],
      [15 * minute, 35, accountLimit],
    );
    if (retryMs !== 0) {
      this.logger.event("WARN", "auth.rate_limited", { action });
      throw new RateWindowException(
        typeof retryMs === "number" && retryMs > 0
          ? Math.ceil(retryMs / 1000)
          : 900,
      );
    }
  }

  async event(type: string, userId?: string) {
    this.logger.event("INFO", "auth." + type);
    await this.prisma.db.securityEvent
      .create({ data: { type, userId } })
      .catch(() => {
        this.logger.event("WARN", "auth.security_record_failed");
      });
  }

  allowedOrigin(origin: string | undefined) {
    return Boolean(
      origin && this.config.origins.some((allowed) => allowed === origin),
    );
  }

  protect(request: Request) {
    if (
      !this.allowedOrigin(request.get("Origin")) ||
      request.get("X-Mindclash-Auth") !== "1"
    )
      throw new ApiException("FORBIDDEN", 403);
  }

  private get cookieName() {
    return this.config.environment === "production"
      ? "__Host-mindclash"
      : "mindclash_session";
  }

  setProof(response: Response, nonce?: string) {
    const name = this.cookieName + "-proof";
    if (nonce)
      response.cookie(name, nonce, {
        ...this.cookieOptions,
        maxAge: 5 * minute,
      });
    else response.clearCookie(name, this.cookieOptions);
  }

  cookie(header?: string, proof = false) {
    const prefix = this.cookieName + (proof ? "-proof" : "") + "=";
    const cookies = header
      ?.split(";")
      .map((part) => part.trim())
      .filter((part) => part.startsWith(prefix));
    const value = cookies?.[0]?.slice(prefix.length);
    return cookies?.length === 1 && value && secretPattern.test(value)
      ? value
      : undefined;
  }

  private get cookieOptions() {
    return {
      httpOnly: true,
      secure: this.config.environment === "production",
      sameSite: "lax" as const,
      path: "/",
    };
  }

  setCookie(response: Response, secret: string, remembered: boolean) {
    response.cookie(this.cookieName, secret, {
      ...this.cookieOptions,
      ...(remembered ? { maxAge: 30 * day } : {}),
    });
  }

  clearCookie(response: Response) {
    response.clearCookie(this.cookieName, this.cookieOptions);
  }
}

import { createHash } from "node:crypto";
import type { IncrementResponse, Store } from "express-rate-limit";
import type { RedisService } from "../redis/redis.service.js";

const incrementWindow = `
local hits = redis.call('INCR', KEYS[1])
if hits == 1 then
  redis.call('PEXPIRE', KEYS[1], ARGV[1])
end
return {hits, redis.call('PTTL', KEYS[1])}
`;

export class RedisHttpRateStore implements Store {
  constructor(
    private readonly redis: RedisService,
    private readonly windowMs: number,
  ) {}

  private key(client: string) {
    const hash = createHash("sha256").update(client).digest("hex");
    return this.redis.keys.key("ratelimit", "http-" + hash);
  }

  async increment(client: string): Promise<IncrementResponse> {
    const result = await this.redis.atomic(
      incrementWindow,
      [this.key(client)],
      [this.windowMs],
    );
    if (
      !Array.isArray(result) ||
      result.length !== 2 ||
      !result.every(Number.isInteger)
    ) {
      throw new Error("Redis returned an invalid rate window");
    }
    const [totalHits, ttl] = result as [number, number];
    if (totalHits < 1 || ttl < 0)
      throw new Error("Redis rate window has expired");
    return { totalHits, resetTime: new Date(Date.now() + ttl) };
  }

  async decrement(client: string) {
    await this.redis.atomic(
      "if tonumber(redis.call('GET', KEYS[1]) or '0') > 0 then redis.call('DECR', KEYS[1]) end",
      [this.key(client)],
      [],
    );
  }

  async resetKey(client: string) {
    await this.redis.delete(this.key(client));
  }
}

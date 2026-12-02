import {
  Inject,
  Injectable,
  type OnApplicationShutdown,
  type OnModuleInit,
} from "@nestjs/common";
import { Redis } from "ioredis";
import {
  CONFIG,
  LOGGER,
  type RuntimeConfig,
} from "../config/runtime-config.js";
import type { JsonLogger } from "../common/logger.js";
import { ApiException } from "../common/errors.js";
import { RedisKeys } from "./redis.keys.js";

type Availability = "disabled" | "unavailable" | "available";
type Listener = (message: string) => void;
type Subscription = { listeners: Set<Listener>; ready: Promise<unknown> };

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown {
  readonly keys: RedisKeys;
  private readonly command?: Redis;
  private readonly publisher?: Redis;
  private readonly subscriber?: Redis;
  private readonly sockets: Redis[] = [];
  private readonly subscriptions = new Map<string, Subscription>();
  private readonly observers = new Set<(status: Availability) => void>();
  private stopping = false;
  private last?: Availability;
  private probe?: Promise<Availability>;
  errors = 0;
  realtimeAttached = false;

  constructor(
    @Inject(CONFIG) config: RuntimeConfig,
    @Inject(LOGGER) private readonly logger: JsonLogger,
  ) {
    const settings = config.redis;
    this.keys = new RedisKeys(settings.prefix);
    if (!settings.url) return;
    const options = {
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 0,
      commandTimeout: settings.commandTimeout,
      connectTimeout: settings.connectTimeout,
      retryStrategy: (attempt: number) =>
        attempt <= settings.reconnectAttempts && !this.stopping
          ? Math.min(200 * 2 ** Math.min(attempt - 1, 4), 3000)
          : null,
      autoResubscribe: true,
      autoResendUnfulfilledCommands: false,
    };
    this.command = new Redis(settings.url, options);
    this.publisher = this.command.duplicate();
    this.subscriber = this.command.duplicate();
    this.sockets.push(this.command, this.publisher, this.subscriber);
    for (const socket of this.sockets) {
      socket.on("error", () => {
        this.errors++;
        this.changed();
      });
      for (const event of ["ready", "close", "end"])
        socket.on(event, () => this.changed());
    }
    this.subscriber.on("message", (channel: string, message: string) => {
      for (const listener of this.subscriptions.get(channel)?.listeners ?? []) {
        try {
          listener(message);
        } catch {
          this.logger.event("WARN", "redis.subscriber_callback_failed");
        }
      }
    });
  }

  onModuleInit() {
    for (const socket of this.sockets)
      void socket.connect().catch(() => this.changed());
  }

  get current(): Availability {
    if (!this.command) return "disabled";
    return !this.stopping &&
      this.sockets.every((socket) => socket.status === "ready")
      ? "available"
      : "unavailable";
  }

  private changed() {
    const status = this.current;
    if (this.last === status) return;
    this.last = status;
    this.logger.event(
      status === "available" ? "INFO" : "WARN",
      "redis." + status,
    );
    for (const observer of this.observers) observer(status);
  }
  observe(observer: (status: Availability) => void) {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }
  async status(): Promise<Availability> {
    if (this.current !== "available") return this.current;
    this.probe ??= this.execute((client) => client.ping())
      .then(
        () => this.current,
        () => "unavailable" as const,
      )
      .finally(() => {
        this.probe = undefined;
      });
    return this.probe;
  }
  get pubSub() {
    if (!this.publisher || !this.subscriber)
      throw new Error("Redis is not configured");
    return { publisher: this.publisher, subscriber: this.subscriber };
  }

  async execute<T>(operation: (client: Redis) => Promise<T>): Promise<T> {
    if (!this.command || this.current !== "available")
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    try {
      return await operation(this.command);
    } catch {
      this.errors++;
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    }
  }

  get(key: string) {
    return this.execute((client) => client.get(key));
  }
  set(
    key: string,
    value: string,
    options: { ttlMs?: number; onlyIfAbsent?: boolean } = {},
  ) {
    const { ttlMs, onlyIfAbsent } = options;
    if (onlyIfAbsent && ttlMs === undefined)
      throw new Error("SET NX requires a TTL");
    if (onlyIfAbsent && ttlMs !== undefined)
      return this.execute((client) =>
        client.set(key, value, "PX", ttlMs, "NX"),
      );
    return this.execute((client) =>
      ttlMs === undefined
        ? client.set(key, value)
        : client.set(key, value, "PX", ttlMs),
    );
  }
  delete(key: string) {
    return this.execute((client) => client.del(key));
  }
  exists(key: string) {
    return this.execute((client) => client.exists(key));
  }
  expire(key: string, seconds: number) {
    return this.execute((client) => client.expire(key, seconds));
  }
  ttl(key: string) {
    return this.execute((client) => client.ttl(key));
  }
  increment(key: string) {
    return this.execute((client) => client.incr(key));
  }
  hashSet(key: string, fields: Record<string, string>) {
    return this.execute((client) => client.hset(key, fields));
  }
  hashGetAll(key: string) {
    return this.execute((client) => client.hgetall(key));
  }
  setAdd(key: string, member: string) {
    return this.execute((client) => client.sadd(key, member));
  }
  setMembers(key: string) {
    return this.execute((client) => client.smembers(key));
  }
  sortedAdd(key: string, score: number, member: string) {
    return this.execute((client) => client.zadd(key, score, member));
  }
  sortedRange(key: string, start: number, stop: number) {
    return this.execute((client) => client.zrange(key, start, stop));
  }
  atomic(
    script: string,
    keys: readonly string[],
    args: readonly (number | string)[],
  ) {
    return this.execute<unknown>((client) =>
      client.eval(script, keys.length, ...keys, ...args),
    );
  }
  compareAndDelete(key: string, owner: string) {
    return this.atomic(
      "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0",
      [key],
      [owner],
    );
  }

  async publish(channel: string, message: string) {
    if (this.current !== "available")
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    return this.pubSub.publisher.publish(channel, message).catch(() => {
      this.errors++;
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    });
  }
  async subscribe(channel: string, listener: Listener) {
    if (this.current !== "available")
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    const { subscriber } = this.pubSub;
    let entry = this.subscriptions.get(channel);
    if (!entry) {
      entry = { listeners: new Set(), ready: subscriber.subscribe(channel) };
      this.subscriptions.set(channel, entry);
    }
    entry.listeners.add(listener);
    try {
      await entry.ready;
    } catch {
      this.subscriptions.delete(channel);
      this.errors++;
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    }
    return async () => {
      entry.listeners.delete(listener);
      if (
        this.subscriptions.get(channel) === entry &&
        entry.listeners.size === 0
      ) {
        this.subscriptions.delete(channel);
        await subscriber.unsubscribe(channel).catch(() => {
          this.errors++;
        });
      }
    };
  }

  async onApplicationShutdown() {
    this.stopping = true;
    this.observers.clear();
    this.subscriptions.clear();
    await Promise.all(
      this.sockets.map(async (socket) => {
        if (socket.status === "ready") await socket.quit().catch(() => {});
        socket.disconnect();
      }),
    );
  }
}

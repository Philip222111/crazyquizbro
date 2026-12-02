import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { ApiException } from "../common/errors.js";
import { RedisService } from "../redis/redis.service.js";
import { ADMIT, CONNECTION, RATE } from "./state-scripts.js";
import {
  CONNECTION_MS,
  EVENT_DEDUP_MS,
  EVENT_WINDOW_MS,
  ROOM_MS,
  SESSION_MS,
} from "./realtime.config.js";

export const fingerprint = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export interface Peer {
  id: string;
  sessionId: string;
  proof: string;
  digest: string;
  ip: string;
  socketId: string;
  connectedAt: number;
  lastActivityAt: number;
  expiresAt: number;
  resumed: boolean;
  room?: string;
  previousRoom?: string;
  busy: boolean;
  events: number;
  windowStart: number;
}

@Injectable()
export class Connections {
  readonly instance = randomUUID();
  readonly peers = new Map<string, Peer>();
  received = 0;
  rejected = 0;
  disconnects = 0;
  limited = 0;
  gateway = false;

  constructor(
    private readonly redis: RedisService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}

  async allowTransport(address: string) {
    if (
      !this.gateway ||
      !this.redis.realtimeAttached ||
      this.redis.current !== "available"
    )
      return false;
    const count = await this.redis.atomic(
      RATE,
      [this.redis.keys.key("ratelimit", "ip-" + fingerprint(address))],
      [EVENT_WINDOW_MS, this.config.realtime.handshakeLimit],
    );
    if (count !== 1) this.limited++;
    return count === 1;
  }

  async admit(
    socketId: string,
    address: string,
    previousProof?: string,
  ): Promise<Peer> {
    if (!this.gateway || !this.redis.realtimeAttached)
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    const proof = previousProof ?? randomBytes(32).toString("base64url");
    const digest = fingerprint(proof);
    const ip = fingerprint(address);
    const id = randomUUID();
    const { maxConnected, maxPerIp } = this.config.realtime;
    const result = (await this.redis.atomic(
      ADMIT,
      [],
      [
        this.redis.keys.prefix,
        digest,
        id,
        ip,
        previousProof ? 1 : 0,
        maxConnected,
        maxPerIp,
        randomUUID(),
        CONNECTION_MS,
        SESSION_MS,
        socketId,
        this.instance,
      ],
    )) as string[];
    const [code, sessionId, expires, room, connectedAt] = result;
    if (code === "UNAUTHENTICATED") throw new ApiException(code, 401);
    if (code === "CONFLICT") throw new ApiException(code, 409);
    if (code === "RATE_LIMITED") {
      this.limited++;
      throw new ApiException(code, 429);
    }
    if (code !== "OK" || !sessionId)
      throw new ApiException("INTERNAL_ERROR", 500);
    return {
      id,
      sessionId,
      proof,
      digest,
      ip,
      socketId,
      connectedAt: Number(connectedAt),
      lastActivityAt: Number(connectedAt),
      expiresAt: Number(expires),
      previousRoom: room || undefined,
      resumed: !!previousProof,
      busy: false,
      events: 0,
      windowStart: Date.now(),
    };
  }

  async acceptEvent(peer: Peer, requestId: string) {
    const now = Date.now();
    const result = await this.redis.atomic(
      RATE,
      [
        this.redis.keys.key("ratelimit", "session-" + peer.sessionId),
        this.redis.keys.key("event", peer.sessionId + "-" + requestId),
      ],
      [EVENT_WINDOW_MS, this.config.realtime.eventLimit, EVENT_DEDUP_MS],
    );
    if (result === 0) throw new ApiException("RATE_LIMITED", 429);
    if (result !== 1) throw new ApiException("CONFLICT", 409);
    peer.lastActivityAt = now;
  }
  countEvent(peer: Peer) {
    // Malformed or unknown packets still consume the local allowance.
    const now = Date.now();
    if (now - peer.windowStart >= EVENT_WINDOW_MS) {
      peer.windowStart = now;
      peer.events = 0;
    }
    if (++peer.events > this.config.realtime.eventLimit)
      throw new ApiException("RATE_LIMITED", 429);
  }

  async update(peer: Peer, action: "refresh" | "release") {
    const result = await this.redis.atomic(
      CONNECTION,
      [],
      [
        this.redis.keys.prefix,
        peer.digest,
        peer.id,
        peer.ip,
        action,
        CONNECTION_MS,
        peer.lastActivityAt,
        peer.room ?? "",
        ROOM_MS,
      ],
    );
    return result === 1;
  }
}

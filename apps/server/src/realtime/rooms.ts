import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import type { RoomState } from "@mindclash/shared";
import { CONFIG, type RuntimeConfig } from "../config/runtime-config.js";
import { ApiException } from "../common/errors.js";
import { RedisService } from "../redis/redis.service.js";
import type { Peer } from "./connections.js";
import { ROOM, ROOM_SNAPSHOT } from "./state-scripts.js";
import { ROOM_MS } from "./realtime.config.js";

@Injectable()
export class Rooms {
  constructor(
    private readonly redis: RedisService,
    @Inject(CONFIG) private readonly config: RuntimeConfig,
  ) {}

  join(peer: Peer, roomId: string | undefined) {
    return this.run(peer, roomId ? "join" : "create", roomId ?? randomUUID());
  }
  async run(
    peer: Peer,
    action: "join" | "create" | "leave" | "state" | "message",
    roomId: string,
  ): Promise<RoomState> {
    const { maxRooms, maxMembers } = this.config.realtime;
    const [code, revision, ...members] = (await this.redis.atomic(
      ROOM,
      [],
      [
        this.redis.keys.prefix,
        peer.digest,
        peer.id,
        action,
        roomId,
        maxRooms,
        maxMembers,
        ROOM_MS,
      ],
    )) as string[];
    if (code === "UNAUTHENTICATED") throw new ApiException(code, 401);
    if (code === "CONFLICT") throw new ApiException(code, 409);
    if (code === "RATE_LIMITED") throw new ApiException(code, 429);
    if (code === "RESOURCE_NOT_FOUND") throw new ApiException(code, 404);
    if (code === "FORBIDDEN") throw new ApiException(code, 403);
    if (code !== "OK") throw new ApiException("INTERNAL_ERROR", 500);
    return {
      roomId,
      memberIds: members,
      memberCount: members.length,
      revision: Number(revision),
    };
  }
  async snapshot(roomId: string): Promise<RoomState> {
    const [revision, ...members] = (await this.redis.atomic(
      ROOM_SNAPSHOT,
      [this.redis.keys.key("room", roomId)],
      [ROOM_MS],
    )) as string[];
    return {
      roomId,
      memberIds: members,
      memberCount: members.length,
      revision: Number(revision),
    };
  }
}

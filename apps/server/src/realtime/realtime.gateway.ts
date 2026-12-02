import { Inject } from "@nestjs/common";
import {
  WebSocketGateway,
  type OnGatewayInit,
  type OnGatewayConnection,
  type OnGatewayDisconnect,
} from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";
import {
  REALTIME_EVENTS as E,
  type RealtimeAck,
  type RealtimeCalls,
  type RealtimeEvent,
  type RealtimeNotifications,
  type RoomState,
} from "@mindclash/shared";
import { ApiException, classifyError } from "../common/errors.js";
import type { JsonLogger } from "../common/logger.js";
import { LOGGER } from "../config/runtime-config.js";
import { RedisService } from "../redis/redis.service.js";
import { Connections, type Peer } from "./connections.js";
import { Rooms } from "./rooms.js";
import {
  correlation,
  event,
  failure,
  handshake,
  validPacket,
  type Packet,
} from "./protocol.js";
import { REFRESH_MS } from "./realtime.config.js";

type SocketData = { peer?: Peer };
type LabSocket = Socket<
  RealtimeCalls,
  RealtimeNotifications,
  Record<string, never>,
  SocketData
>;
type LabServer = Server<
  RealtimeCalls,
  RealtimeNotifications,
  Record<string, never>,
  SocketData
>;

@WebSocketGateway()
export class RealtimeGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private io?: LabServer;
  private timer?: NodeJS.Timeout;
  private updating = false;
  private unobserve?: () => unknown;
  private readonly pending = new Set<Promise<void>>();

  constructor(
    private readonly connections: Connections,
    private readonly rooms: Rooms,
    private readonly redis: RedisService,
    @Inject(LOGGER) private readonly logger: JsonLogger,
  ) {}

  afterInit(io: LabServer) {
    this.io = io;
    io.use((socket, next) => {
      void this.authorize(socket).then(
        () => next(),
        (error) => {
          const [, code] = classifyError(error);
          this.connections.rejected++;
          const denial = Object.assign(
            new Error("Technical session rejected"),
            { data: failure(E.connectionError, code) },
          );
          next(denial);
        },
      );
    });
    this.connections.gateway = true;
    this.unobserve = this.redis.observe((status) => {
      if (status !== "available") {
        for (const socket of io.sockets.sockets.values()) socket.conn.close();
      }
    });
    this.timer = setInterval(() => {
      void this.refresh();
    }, REFRESH_MS);
    this.timer.unref();
  }

  private async authorize(socket: LabSocket) {
    const auth = handshake.safeParse(socket.handshake.auth);
    if (!auth.success) throw new ApiException("VALIDATION_FAILED", 400);
    const address = socket.conn.remoteAddress;
    if (!address) throw new ApiException("FORBIDDEN", 403);
    const peer = await this.connections.admit(
      socket.id,
      address,
      auth.data.proof,
    );
    if (socket.conn.readyState !== "open" || !this.connections.gateway) {
      await this.connections.update(peer, "release").catch(() => {});
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    }
    socket.data.peer = peer;
  }

  handleConnection(socket: LabSocket) {
    const peer = socket.data.peer;
    if (!peer) {
      socket.disconnect(true);
      return;
    }
    this.connections.peers.set(socket.id, peer);
    peer.busy = true;
    socket.onAny((name: string, ...args: unknown[]) => {
      void this.handle(socket, peer, name, args);
    });
    void this.initialize(socket, peer).catch(() => {
      if (socket.connected) socket.conn.close();
    });
  }

  private async initialize(socket: LabSocket, peer: Peer) {
    let restored: RoomState | undefined;
    if (peer.previousRoom) {
      try {
        restored = await this.rooms.join(peer, peer.previousRoom);
        if (!socket.connected) return;
        peer.room = restored.roomId;
        await socket.join(this.channel(restored.roomId));
      } catch (error) {
        const [status] = classifyError(error);
        if (status !== 404 && status !== 409) throw error;
      }
    }
    peer.busy = false;
    if (!socket.connected) return;
    socket.emit(
      E.ready,
      event(E.ready, {
        connectionId: peer.id,
        sessionId: peer.sessionId,
        proof: peer.proof,
        expiresAt: new Date(peer.expiresAt).toISOString(),
        resumed: peer.resumed,
      }),
    );
    socket.emit(E.status, event(E.status, { status: "connected" }));
    if (restored) {
      socket.emit(E.joined, event(E.joined, restored));
      this.broadcastState(restored);
    }
  }

  handleDisconnect(socket: LabSocket) {
    const peer = socket.data.peer;
    if (!peer || !this.connections.peers.delete(socket.id)) return;
    this.connections.disconnects++;
    const cleanup = this.remove(peer);
    this.pending.add(cleanup);
    void cleanup.finally(() => this.pending.delete(cleanup));
  }

  private async remove(peer: Peer) {
    try {
      await this.connections.update(peer, "release");
      if (peer.room && this.connections.gateway)
        this.broadcastState(await this.rooms.snapshot(peer.room));
    } catch {
      // Leases expire even when Redis is unreachable.
    }
  }

  private async refresh() {
    if (this.updating || !this.connections.gateway) return;
    this.updating = true;
    try {
      await Promise.all(
        [...this.connections.peers.values()].map(async (peer) => {
          if (peer.busy) return;
          try {
            if (await this.connections.update(peer, "refresh")) return;
          } catch {
            // An unverified lease must not continue to receive messages.
          }
          this.io?.sockets.sockets.get(peer.socketId)?.conn.close();
        }),
      );
    } finally {
      this.updating = false;
    }
  }

  private async handle(
    socket: LabSocket,
    peer: Peer,
    name: string,
    args: unknown[],
  ) {
    this.connections.received++;
    const reply =
      typeof args[1] === "function"
        ? (args[1] as (ack: RealtimeAck) => void)
        : undefined;
    let ownsSlot = false;
    try {
      this.connections.countEvent(peer);
      if (peer.busy) throw new ApiException("CONFLICT", 409);
      if (!reply || args.length !== 2)
        throw new ApiException("VALIDATION_FAILED", 400);
      const packet = validPacket(name, args[0]);
      peer.busy = true;
      ownsSlot = true;
      await this.connections.acceptEvent(peer, packet.requestId);
      this.requireConnected(socket);
      const result = await this.dispatch(socket, peer, packet);
      if (socket.connected) reply({ ok: true, event: result });
    } catch (error) {
      this.connections.rejected++;
      const [, code] = classifyError(error);
      if (code === "RATE_LIMITED") this.connections.limited++;
      if (code === "SERVICE_UNAVAILABLE" || code === "INTERNAL_ERROR")
        this.logger.event("WARN", "realtime.event_failed", { code });
      const result = failure(E.error, code, correlation(args[0]));
      if (socket.connected) {
        if (reply) reply({ ok: false, event: result });
        else socket.emit(E.error, result);
      }
    } finally {
      if (ownsSlot) peer.busy = false;
    }
  }

  private requireConnected(socket: LabSocket) {
    if (
      !socket.connected ||
      !this.connections.gateway ||
      this.redis.current !== "available"
    ) {
      throw new ApiException("SERVICE_UNAVAILABLE", 503);
    }
  }
  private channel(id: string) {
    return "technical:" + id;
  }
  private broadcastState(state: RoomState) {
    this.io
      ?.to(this.channel(state.roomId))
      .emit(E.state, event(E.state, state));
  }
  private requireRoom(socket: LabSocket, peer: Peer, roomId?: string) {
    if (
      !peer.room ||
      (roomId && roomId !== peer.room) ||
      !socket.rooms.has(this.channel(peer.room))
    ) {
      throw new ApiException("FORBIDDEN", 403);
    }
    return peer.room;
  }

  private async dispatch(
    socket: LabSocket,
    peer: Peer,
    packet: Packet,
  ): Promise<RealtimeEvent> {
    const { requestId } = packet;
    switch (packet.name) {
      case E.ping: {
        const pong = event(
          E.pong,
          { serverTime: new Date().toISOString() },
          requestId,
        );
        socket.emit(E.pong, pong);
        return pong;
      }
      case E.status: {
        const status = event(E.status, { status: "connected" }, requestId);
        socket.emit(E.status, status);
        return status;
      }
      case E.join: {
        const state = await this.rooms.join(peer, packet.data.roomId);
        if (!socket.connected) {
          // A disconnect during the write must also remove any newly committed room membership.
          await this.connections
            .update({ ...peer, room: state.roomId }, "release")
            .catch(() => {});
        }
        this.requireConnected(socket);
        peer.room = state.roomId;
        await socket.join(this.channel(state.roomId));
        const joined = event(E.joined, state, requestId);
        socket.emit(E.joined, joined);
        this.broadcastState(state);
        return joined;
      }
      case E.leave: {
        const room = this.requireRoom(socket, peer, packet.data.roomId);
        const state = await this.rooms.run(peer, "leave", room);
        await socket.leave(this.channel(room));
        peer.room = undefined;
        const left = event(E.left, { roomId: room }, requestId);
        socket.emit(E.left, left);
        this.broadcastState(state);
        return left;
      }
      case E.state: {
        const result = event(
          E.state,
          await this.rooms.run(peer, "state", this.requireRoom(socket, peer)),
          requestId,
        );
        socket.emit(E.state, result);
        return result;
      }
      case E.message: {
        const room = this.requireRoom(socket, peer, packet.data.roomId);
        await this.rooms.run(peer, "message", room);
        this.requireConnected(socket);
        const result = event(
          E.message,
          { roomId: room, connectionId: peer.id, text: packet.data.text },
          requestId,
        );
        this.io?.to(this.channel(room)).emit(E.message, result);
        return result;
      }
    }
  }

  async drain() {
    this.connections.gateway = false;
    this.redis.realtimeAttached = false;
    clearInterval(this.timer);
    this.unobserve?.();
    if (this.io) {
      this.io.local.emit(E.status, event(E.status, { status: "disconnected" }));
      this.io.local.disconnectSockets(true);
    }
    await Promise.allSettled([...this.pending]);
  }
}

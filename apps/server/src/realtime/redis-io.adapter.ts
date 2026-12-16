import type { INestApplicationContext } from "@nestjs/common";
import { IoAdapter } from "@nestjs/platform-socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import type { ServerOptions, Server } from "socket.io";
import { REALTIME_PATH } from "@mindclash/shared";
import type { RuntimeConfig } from "../config/runtime-config.js";
import type { RedisService } from "../redis/redis.service.js";
import type { Connections } from "./connections.js";
import { attachAuthenticatedSockets } from "../auth/auth-socket.js";
import type { AuthSecurity } from "../auth/security.js";
import type { Sessions } from "../auth/sessions.js";
import type { GameEngine } from "../game/engine.js";

export class RedisIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly settings: RuntimeConfig["realtime"],
    private readonly redis: RedisService,
    private readonly connections: Connections,
    private readonly auth: AuthSecurity,
    private readonly sessions: Sessions,
    private readonly game?: GameEngine,
  ) {
    super(app);
  }

  override createIOServer(
    port: number,
    options?: Partial<ServerOptions>,
  ): Server {
    const allowed = new Set(this.settings.origins);
    const server: Server = super.createIOServer(port, {
      ...options,
      path: REALTIME_PATH,
      transports: ["websocket"],
      maxHttpBufferSize: this.settings.maxPayload,
      pingInterval: this.settings.pingInterval,
      pingTimeout: this.settings.pingTimeout,
      connectTimeout: 4000,
      perMessageDeflate: false,
      allowRequest: (
        request: Parameters<NonNullable<ServerOptions["allowRequest"]>>[0],
        callback: Parameters<NonNullable<ServerOptions["allowRequest"]>>[1],
      ) => {
        const origin = request.headers.origin;
        const ip = request.socket.remoteAddress;
        if (!origin || !allowed.has(origin) || !ip)
          return callback("Connection denied", false);
        void this.connections.allowTransport(ip).then(
          (ok) => callback(ok ? null : "Connection unavailable", ok),
          () => callback("Connection unavailable", false),
        );
      },
    });
    const { publisher, subscriber } = this.redis.pubSub;
    let attached = false;
    const wire = () => {
      this.redis.realtimeAttached = false;
      if (this.redis.current !== "available") return;
      if (!attached) {
        server.adapter(
          createAdapter(
            {
              on: publisher.on.bind(publisher),
              off: publisher.off.bind(publisher),
              send_command: publisher.call.bind(publisher),
              // Socket.IO dispatches broadcasts without awaiting the Redis write.
              publish: (channel: string, data: string | Buffer) =>
                publisher.publish(channel, data).catch(() => {
                  this.redis.errors++;
                }),
            },
            subscriber,
            {
              key: this.redis.keys.topic("socket-v1"),
              requestsTimeout: 2000,
              publishOnSpecificResponseChannel: true,
            },
          ),
        );
        attached = true;
      }
      // The PING follows the adapter's subscriptions on the dedicated Redis connection.
      void subscriber.ping().then(
        () => {
          this.redis.realtimeAttached = this.redis.current === "available";
        },
        () => {
          this.redis.errors++;
        },
      );
    };
    this.redis.observe(wire);
    wire();
    attachAuthenticatedSockets(
      server,
      this.auth,
      this.sessions,
      this.redis,
      this.game,
    );
    return server;
  }
}

import type { Server } from "socket.io";
import { AUTH_SOCKET_NAMESPACE } from "@mindclash/shared";
import type { AuthSecurity } from "./security.js";
import type { Sessions } from "./sessions.js";
import type { RedisService } from "../redis/redis.service.js";
import type { GameEngine } from "../game/engine.js";
import { attachMatchStream } from "../game/realtime.js";

export function attachAuthenticatedSockets(
  server: Server,
  security: AuthSecurity,
  sessions: Sessions,
  redis: RedisService,
  game?: GameEngine,
) {
  const namespace = server.of(AUTH_SOCKET_NAMESPACE);
  namespace.use(async (socket, next) => {
    try {
      const { origin, cookie } = socket.handshake.headers;
      const secret = security.cookie(cookie);
      const identity =
        redis.current === "available" &&
        security.allowedOrigin(origin) &&
        (await sessions.identifySocket(secret));
      if (!identity) return next(new Error("UNAUTHENTICATED"));
      socket.data.identity = identity;
      next();
    } catch {
      next(new Error("SERVICE_UNAVAILABLE"));
    }
  });
  namespace.on("connection", (socket) => {
    const secret = security.cookie(socket.handshake.headers.cookie);
    if (game)
      attachMatchStream(socket, game, () => redis.current === "available");
    const check = async () =>
      redis.current === "available"
        ? sessions.identifySocket(secret, false)
        : null;
    let checking = false;
    const heartbeat = setInterval(() => {
      if (checking) return;
      checking = true;
      void check()
        .then((identity) => {
          if (!identity) socket.disconnect();
        })
        .catch(() => socket.disconnect())
        .finally(() => {
          checking = false;
        });
    }, 5000);
    heartbeat.unref();
    socket.once("disconnect", () => clearInterval(heartbeat));
    socket.on("session:check", (ack: unknown) => {
      if (typeof ack !== "function" || checking) return;
      checking = true;
      void check()
        .then((identity) => {
          if (!identity) return socket.disconnect();
          ack({ userId: identity.user.id });
        })
        .catch(() => socket.disconnect())
        .finally(() => {
          checking = false;
        });
    });
  });
}

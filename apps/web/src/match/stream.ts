import { io } from "socket.io-client";
import { AUTH_SOCKET_NAMESPACE, REALTIME_PATH } from "@mindclash/shared";
import {
  gameEventSchema,
  MATCH_STREAM,
  type GameEvent,
} from "@mindclash/shared/game";
import { apiOrigin } from "../config";

export function connectMatch(
  matchId: string,
  version: () => number,
  onEvents: (events: GameEvent[]) => void,
  onStatus: (live: boolean) => void,
) {
  const socket = io(new URL(AUTH_SOCKET_NAMESPACE, apiOrigin).href, {
    path: REALTIME_PATH,
    transports: ["websocket"],
    withCredentials: true,
    forceNew: true,
    autoConnect: false,
    timeout: 4000,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
    reconnectionDelayMax: 30000,
  });
  let stopped = false;
  let reconnect: number | undefined;
  function unavailable() {
    socket.disconnect();
    if (stopped || reconnect !== undefined) return;
    // A server declining the subscription disables Socket.IO auto-reconnect.
    // Keep HTTP running and periodically ask for a fresh subscription.
    reconnect = window.setTimeout(() => {
      reconnect = undefined;
      if (!stopped) socket.connect();
    }, 30000);
  }
  socket.on("connect", () => {
    socket
      .timeout(3500)
      .emit(
        MATCH_STREAM.subscribe,
        { matchId, after: version() },
        (error: unknown, ack: { ok?: boolean } | undefined) => {
          if (stopped || !socket.connected) return;
          const live = !error && ack?.ok === true;
          onStatus(live);
          if (!live) unavailable();
        },
      );
  });
  socket.on(MATCH_STREAM.events, (raw: unknown) => {
    const parsed = gameEventSchema.array().max(100).safeParse(raw);
    if (parsed.success) onEvents(parsed.data);
  });
  socket.on(MATCH_STREAM.unavailable, unavailable);
  socket.on("connect_error", () => onStatus(false));
  socket.on("disconnect", (reason) => {
    onStatus(false);
    if (reason === "io server disconnect") unavailable();
  });
  socket.connect();
  return () => {
    stopped = true;
    window.clearTimeout(reconnect);
    socket.removeAllListeners();
    socket.disconnect();
  };
}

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
    reconnectionAttempts: 4,
  });
  socket.on("connect", () => {
    socket
      .timeout(3500)
      .emit(
        MATCH_STREAM.subscribe,
        { matchId, after: version() },
        (error: unknown, ack: { ok?: boolean } | undefined) => {
          const live = !error && ack?.ok === true;
          onStatus(live);
          if (!live) socket.disconnect();
        },
      );
  });
  socket.on(MATCH_STREAM.events, (raw: unknown) => {
    const parsed = gameEventSchema.array().max(100).safeParse(raw);
    if (parsed.success) onEvents(parsed.data);
  });
  socket.on(MATCH_STREAM.unavailable, () => socket.disconnect());
  socket.on("connect_error", () => onStatus(false));
  socket.on("disconnect", () => onStatus(false));
  socket.connect();
  return () => {
    socket.removeAllListeners();
    socket.disconnect();
  };
}

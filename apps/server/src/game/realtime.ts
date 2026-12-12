import type { Socket } from "socket.io";
import { MATCH_STREAM, matchSubscriptionSchema } from "@mindclash/shared/game";
import type { Identity } from "../auth/sessions.js";
import type { GameEngine } from "./engine.js";

export function attachMatchStream(
  socket: Socket,
  engine: GameEngine,
  available: () => boolean,
) {
  const actor: Identity = socket.data.identity;
  let subscribed = false;
  let timer: NodeJS.Timeout | undefined;
  socket.once("disconnect", () => clearTimeout(timer));
  socket.on(MATCH_STREAM.subscribe, (input: unknown, ack: unknown) => {
    if (typeof ack !== "function") return;
    const request = matchSubscriptionSchema.safeParse(input);
    if (!request.success || subscribed) return ack({ ok: false });
    // A socket can follow one match. Each journal read checks membership and session.
    subscribed = true;
    const { matchId } = request.data;
    let cursor = request.data.after;
    let first = true;
    const tick = async () => {
      try {
        if (!available()) throw new Error("Match transport unavailable");
        const events = await engine.events(actor, matchId, cursor);
        if (!socket.connected) return;
        if (first) ack({ ok: true });
        first = false;
        const last = events.at(-1);
        if (last) {
          cursor = last.version;
          socket.emit(MATCH_STREAM.events, events);
          if (
            events.some(
              ({ type }) =>
                type === "MATCH_COMPLETED" ||
                type === "MATCH_CANCELLED" ||
                type === "MATCH_FAILED",
            )
          )
            return;
        }
        timer = setTimeout(() => void tick(), 800);
        timer.unref();
      } catch {
        if (!socket.connected) return;
        if (first) ack({ ok: false });
        else socket.emit(MATCH_STREAM.unavailable);
      }
    };
    void tick();
  });
}

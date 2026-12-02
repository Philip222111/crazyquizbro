import { io, type Socket } from "socket.io-client";
import {
  REALTIME_EVENTS as E,
  REALTIME_PATH,
  REALTIME_VERSION,
  type ClientEvent,
  type ClientPayloads,
  type RealtimeCalls,
  type RealtimeEvent,
  type RealtimeNotifications,
  type PeerStatus,
  type RoomState,
  type RealtimeAck,
  type RealtimeRequest,
} from "@mindclash/shared";
import { apiOrigin } from "../config";

export interface LabState {
  status: PeerStatus;
  connectionId?: string;
  room?: RoomState;
  error?: string;
  latency?: number;
  average?: number;
  lastPingAt?: string;
  sent: number;
  received: number;
  reconnects: number;
  disconnects: number;
  attempts: number;
  recent: { id: string; label: string }[];
}
export const initialLab: LabState = {
  status: "disconnected",
  sent: 0,
  received: 0,
  reconnects: 0,
  disconnects: 0,
  attempts: 0,
  recent: [],
};

const MAX_RETRIES = 9;
export function createRealtimeClient(
  render: (state: LabState) => void,
  origin = apiOrigin,
) {
  const socket: Socket<RealtimeNotifications, RealtimeCalls> = io(origin, {
    path: REALTIME_PATH,
    transports: ["websocket"],
    autoConnect: false,
    reconnection: false,
    forceNew: true,
    timeout: 4000,
  });
  let wanted = false;
  let proof: string | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let tries = 0;
  let state: LabState = { ...initialLab };
  let pingSamples = 0;
  let readyBefore = false;

  function update(fields: Partial<LabState>) {
    state = { ...state, ...fields };
    render(state);
  }
  function info(message: string) {
    update({ error: message });
  }
  function record(event: RealtimeEvent) {
    const label =
      event.event === E.message
        ? event.event + ": " + event.data.text
        : event.event;
    update({
      received: state.received + 1,
      recent: [{ id: event.eventId, label }, ...state.recent].slice(0, 8),
    });
  }
  function initialize() {
    socket.auth = {
      protocolVersion: REALTIME_VERSION,
      ...(proof ? { proof } : {}),
    };
    socket.connect();
  }
  function reconnect() {
    if (!wanted || retry !== undefined) return;
    if (tries >= MAX_RETRIES) {
      wanted = false;
      update({
        status: "disconnected",
        error: "Wiederverbindung nicht möglich. Bitte erneut verbinden.",
      });
      return;
    }
    update({ status: "reconnecting" });
    const backoff = Math.min(300 * 2 ** tries, 3000);
    retry = setTimeout(
      () => {
        retry = undefined;
        if (!wanted) return;
        tries++;
        update({ attempts: state.attempts + 1 });
        initialize();
      },
      backoff + Math.floor(Math.random() * 100),
    );
  }

  socket.on(E.ready, (notification) => {
    proof = notification.data.proof;
    socket.auth = { protocolVersion: REALTIME_VERSION, proof };
    tries = 0;
    update({
      status: "connected",
      connectionId: notification.data.connectionId,
      reconnects: state.reconnects + (readyBefore ? 1 : 0),
      error: undefined,
    });
    readyBefore = true;
    record(notification);
  });
  socket.on(E.status, record);
  socket.on(E.pong, record);
  socket.on(E.joined, (notification) => {
    update({ room: notification.data });
    record(notification);
  });
  socket.on(E.left, (notification) => {
    update({ room: undefined });
    record(notification);
  });
  socket.on(E.state, (notification) => {
    if (
      state.room?.roomId === notification.data.roomId &&
      notification.data.revision >= state.room.revision
    ) {
      update({ room: notification.data });
      record(notification);
    }
  });
  socket.on(E.message, (notification) => {
    if (state.room?.roomId === notification.data.roomId) record(notification);
  });
  socket.on(E.error, (notification) => {
    info(notification.data.message);
    record(notification);
  });
  socket.on("disconnect", (reason) => {
    update({
      connectionId: undefined,
      room: undefined,
      disconnects: state.disconnects + 1,
      status: "disconnected",
    });
    if (reason === "io server disconnect") {
      wanted = false;
      info("Die Gegenstelle hat die Verbindung beendet.");
    } else if (wanted) reconnect();
  });
  socket.on("connect_error", (error) => {
    const details: unknown = Reflect.get(error, "data");
    if (
      details &&
      typeof details === "object" &&
      "data" in details &&
      details.data &&
      typeof details.data === "object" &&
      "code" in details.data
    ) {
      const code = details.data.code;
      if (code === "UNAUTHENTICATED") proof = undefined;
      if (
        code !== "UNAUTHENTICATED" &&
        code !== "CONFLICT" &&
        code !== "SERVICE_UNAVAILABLE" &&
        code !== "RATE_LIMITED"
      ) {
        wanted = false;
        update({
          status: "disconnected",
          error: "Technische Sitzung wurde abgelehnt.",
        });
        return;
      }
    }
    info("Echtzeitserver nicht erreichbar oder Sitzung noch belegt.");
    reconnect();
  });

  async function request<K extends ClientEvent>(
    name: K,
    data: ClientPayloads[K],
  ) {
    if (!socket.connected || state.status !== "connected")
      throw new Error("Keine aktive Echtzeitverbindung.");
    const requestId = crypto.randomUUID();
    update({ sent: state.sent + 1, error: undefined });
    let ack: RealtimeAck;
    try {
      const transport = socket.volatile.timeout(4000);
      const emit = transport.emitWithAck.bind(transport) as (event:ClientEvent, value:RealtimeRequest)=>Promise<RealtimeAck>;
      ack = await emit(name, {
        protocolVersion: REALTIME_VERSION,
        requestId,
        data,
      });
    } catch {
      throw new Error("Keine rechtzeitige Event-Bestätigung.");
    }
    if (
      ack.event.protocolVersion !== REALTIME_VERSION ||
      ack.event.requestId !== requestId
    ) {
      throw new Error("Ungültige Echtzeit-Bestätigung.");
    }
    if (!ack.ok) throw new Error(ack.event.data.message);
    return ack.event;
  }
  const refresh = setInterval(() => {
    if (state.room && state.status === "connected")
      void request(E.state, {}).catch(() => {});
  }, 8000);

  function disconnect() {
    wanted = false;
    clearTimeout(retry);
    retry = undefined;
    socket.disconnect();
    update({
      status: "disconnected",
      connectionId: undefined,
      room: undefined,
      error: undefined,
    });
  }

  return {
    connect() {
      if (wanted || socket.connected) return;
      tries = 0;
      wanted = true;
      update({ status: "connecting", error: undefined });
      initialize();
    },
    disconnect,
    request,
    async ping() {
      const started = performance.now();
      const reply = await request(E.ping, {});
      if (reply.event !== E.pong) throw new Error("Ungültige Ping-Antwort.");
      const latency = performance.now() - started;
      pingSamples++;
      const average =
        (state.average ?? 0) + (latency - (state.average ?? 0)) / pingSamples;
      update({ latency, average, lastPingAt: reply.timestamp });
    },
    destroy() {
      clearInterval(refresh);
      clearTimeout(retry);
      wanted = false;
      socket.removeAllListeners();
      socket.disconnect();
    },
  };
}

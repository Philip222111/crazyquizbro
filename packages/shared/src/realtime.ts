import type { ApiErrorCode } from "./api.js";

export const REALTIME_VERSION = 1;
export const REALTIME_PATH = "/realtime/socket.io";
export const REALTIME_STATUS = "/api/v1/realtime/status";
export const REALTIME_EVENTS = {
  ready: "connection:ready",
  status: "connection:status",
  connectionError: "connection:error",
  ping: "system:ping",
  pong: "system:pong",
  error: "system:error",
  join: "room:join",
  leave: "room:leave",
  joined: "room:joined",
  left: "room:left",
  state: "room:state",
  message: "room:message",
} as const;

type Empty = Record<string, never>;
export interface RoomState {
  roomId: string;
  memberIds: string[];
  memberCount: number;
  revision: number;
}
export type PeerStatus =
  "connecting" | "connected" | "reconnecting" | "disconnected";
export interface ClientPayloads {
  "connection:status": Empty;
  "system:ping": Empty;
  "room:join": { roomId?: string };
  "room:leave": { roomId: string };
  "room:state": Empty;
  "room:message": { roomId: string; text: string };
}
export interface ServerPayloads {
  "connection:ready": {
    connectionId: string;
    sessionId: string;
    proof: string;
    expiresAt: string;
    resumed: boolean;
  };
  "connection:status": { status: PeerStatus };
  "connection:error": { code: ApiErrorCode; message: string };
  "system:pong": { serverTime: string };
  "room:joined": RoomState;
  "room:left": { roomId: string };
  "room:state": RoomState;
  "room:message": { roomId: string; connectionId: string; text: string };
  "system:error": { code: ApiErrorCode; message: string };
}
export type ClientEvent = keyof ClientPayloads;
export type ServerEvent = keyof ServerPayloads;
export type RealtimeRequest<K extends ClientEvent = ClientEvent> = {
  protocolVersion: typeof REALTIME_VERSION;
  requestId: string;
  data: ClientPayloads[K];
};
export type RealtimeEvent<K extends ServerEvent = ServerEvent> = {
  [E in K]: {
    protocolVersion: typeof REALTIME_VERSION;
    event: E;
    eventId: string;
    requestId?: string;
    timestamp: string;
    data: ServerPayloads[E];
  };
}[K];
export type RealtimeAck =
  | { ok: true; event: RealtimeEvent }
  | { ok: false; event: RealtimeEvent<"system:error"> };
export type RealtimeCalls = {
  [K in ClientEvent]: (
    request: RealtimeRequest<K>,
    ack: (result: RealtimeAck) => void,
  ) => void;
};
export type RealtimeNotifications = {
  [K in ServerEvent]: (event: RealtimeEvent<K>) => void;
};
export interface RealtimeHealth {
  database: "available" | "unavailable" | "not_configured";
  redis: "available" | "unavailable" | "disabled";
  gateway: "available" | "unavailable" | "disabled";
  metrics: {
    connections: number;
    rooms: number;
    received: number;
    rejected: number;
    disconnects: number;
    redisErrors: number;
    rateLimit: number;
  };
}

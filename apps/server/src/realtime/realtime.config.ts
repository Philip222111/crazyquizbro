import { integer, parseOrigins } from "../config/environment.js";

export function readRealtimeConfig(
  env: NodeJS.ProcessEnv,
  environment: string,
  origins: readonly string[],
  redisConfigured: boolean,
) {
  const mode = env.WEBSOCKET_TEST_MODE ?? "false";
  if (mode !== "true" && mode !== "false")
    throw new Error("WEBSOCKET_TEST_MODE must be true or false");
  const enabled = mode === "true";
  if (enabled && environment === "production")
    throw new Error("Technical WebSocket testing is disabled in production");
  if (enabled && !redisConfigured)
    throw new Error("REDIS_URL is required for technical WebSocket mode");
  return {
    enabled,
    origins:
      env.WEBSOCKET_ALLOWED_ORIGINS === undefined
        ? [...origins]
        : parseOrigins(
            env.WEBSOCKET_ALLOWED_ORIGINS,
            environment === "production",
            "WEBSOCKET_ALLOWED_ORIGINS",
          ),
    maxPayload: integer(env, "WEBSOCKET_MAX_PAYLOAD", 4096, 1024, 16384),
    eventLimit: integer(env, "WEBSOCKET_RATE_LIMIT", 60, 1, 300),
    maxConnected: integer(env, "WEBSOCKET_MAX_CONNECTIONS", 250, 1, 2000),
    maxPerIp: integer(env, "WEBSOCKET_MAX_PER_IP", 64, 1, 2000),
    handshakeLimit: integer(env, "WEBSOCKET_HANDSHAKE_LIMIT", 150, 1, 1000),
    maxRooms: integer(env, "WEBSOCKET_MAX_ROOMS", 64, 1, 250),
    maxMembers: integer(env, "WEBSOCKET_MAX_ROOM_MEMBERS", 50, 1, 50),
    pingInterval: integer(env, "WEBSOCKET_PING_INTERVAL", 15000, 500, 60000),
    pingTimeout: integer(env, "WEBSOCKET_PING_TIMEOUT", 5000, 500, 30000),
  };
}
export const SESSION_MS = 15 * 60 * 1000;
export const ROOM_MS = 2 * 60 * 1000;
export const CONNECTION_MS = 15000;
export const REFRESH_MS = 4000;
export const EVENT_WINDOW_MS = 10000;
export const EVENT_DEDUP_MS = 30000;

import { randomUUID } from "node:crypto";
import { z } from "zod";
import {
  API_ERROR_MESSAGES,
  REALTIME_VERSION,
  type ApiErrorCode,
  type ClientEvent,
  type RealtimeEvent,
  type ServerEvent,
  type ServerPayloads,
} from "@mindclash/shared";
import { ApiException } from "../common/errors.js";
import { uuid } from "../common/validation.js";

const empty = z.strictObject({});
const room = z.strictObject({ roomId: uuid });
export const handshake = z.strictObject({
  protocolVersion: z.literal(REALTIME_VERSION),
  proof: z
    .string()
    .regex(/^[A-Za-z0-9_-]{43}$/)
    .optional(),
});
const schemas = {
  "connection:status": empty,
  "system:ping": empty,
  "room:join": z.strictObject({ roomId: uuid.optional() }),
  "room:leave": room,
  "room:state": empty,
  "room:message": z.strictObject({
    roomId: uuid,
    text: z
      .string()
      .trim()
      .min(1)
      .max(240)
      .regex(/^[^\p{Cc}\p{Cf}]+$/u),
  }),
} satisfies Record<ClientEvent, z.ZodType>;

function request<K extends ClientEvent>(name: K) {
  return z
    .strictObject({
      protocolVersion: z.literal(REALTIME_VERSION),
      requestId: uuid,
      data: schemas[name],
    })
    .transform((envelope) => ({ name, ...envelope }));
}

export type Packet = {
  [K in ClientEvent]: z.output<ReturnType<typeof request<K>>>;
}[ClientEvent];

export function validPacket(name: string, value: unknown): Packet {
  if (!Object.hasOwn(schemas, name)) throw new ApiException("BAD_REQUEST", 400);
  const packet = request(name as ClientEvent).safeParse(value);
  if (!packet.success) throw new ApiException("VALIDATION_FAILED", 400);
  return packet.data as Packet;
}
export function correlation(value: unknown) {
  if (
    value &&
    typeof value === "object" &&
    "requestId" in value &&
    uuid.safeParse(value.requestId).success
  ) {
    return value.requestId as string;
  }
  return undefined;
}

export function event<K extends ServerEvent>(
  name: K,
  data: ServerPayloads[K],
  requestId?: string,
): RealtimeEvent<K> {
  return {
    protocolVersion: REALTIME_VERSION,
    event: name,
    eventId: randomUUID(),
    timestamp: new Date().toISOString(),
    requestId,
    data,
  } as RealtimeEvent<K>;
}
export function failure<K extends "system:error" | "connection:error">(
  type: K,
  code: ApiErrorCode,
  requestId?: string,
) {
  return event(type, { code, message: API_ERROR_MESSAGES[code] }, requestId);
}

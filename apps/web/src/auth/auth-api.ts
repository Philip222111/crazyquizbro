import {
  AUTH_PATH,
  authRoles,
  type AuthSession,
  type AuthUser,
} from "@mindclash/shared";
import { api, ApiClientError, object } from "../api-client";

const options = { authenticated: true, retry: false };
function data(value: unknown) {
  const response = object(value);
  if (response.success !== true) throw new ApiClientError("invalid");
  return response.data;
}

function user(value: unknown): AuthUser {
  const item = object(data(value));
  const role = authRoles.find((role) => role === item.role);
  if (
    typeof item.id !== "string" ||
    typeof item.username !== "string" ||
    typeof item.displayName !== "string" ||
    !role
  )
    throw new ApiClientError("invalid");
  return {
    id: item.id,
    username: item.username,
    displayName: item.displayName,
    role,
    ...(item.guest === true ? { guest: true } : {}),
  };
}

function sessions(value: unknown): AuthSession[] {
  const list = data(value);
  if (!Array.isArray(list)) throw new ApiClientError("invalid");
  return list.map((entry: unknown) => {
    const row = object(entry);
    const { id, createdAt, expiresAt, lastSeenAt, current, remembered } = row;
    if (
      typeof id !== "string" ||
      typeof createdAt !== "string" ||
      typeof expiresAt !== "string" ||
      typeof lastSeenAt !== "string" ||
      typeof current !== "boolean" ||
      typeof remembered !== "boolean"
    )
      throw new ApiClientError("invalid");
    return { id, createdAt, expiresAt, lastSeenAt, current, remembered };
  });
}

export const authApi = {
  mailAvailable: (signal: AbortSignal) =>
    api.get(AUTH_PATH + "/mail-status", (value) => {
      const { available } = object(data(value));
      if (typeof available !== "boolean") throw new ApiClientError("invalid");
      return available;
    }, { ...options, signal }),
  me: (signal: AbortSignal) =>
    api.get(AUTH_PATH + "/me", user, { ...options, signal }),
  login: (input: { identity: string; password: string; remember: boolean }) =>
    api.post(AUTH_PATH + "/login", input, user, options),
  guest: () => api.post(AUTH_PATH + "/guest", {}, user, options),
  action: (
    name: "register" | "reset-password" | "forgot-password" |
      "resend-verification" | "verify-email" | "confirm-email-change",
    body: Record<string, unknown>,
  ) =>
    api.post(AUTH_PATH + "/" + name, body, data, options),
  accountAction: (
    expectedAccount: string,
    name: "logout" | "logout-all" | "logout-others" | "change-password",
    body: Record<string, unknown> = {},
  ) =>
    api.post(AUTH_PATH + "/" + name, body, data, { ...options, expectedAccount }),
  changeIdentity: (expectedAccount: string, body: Record<string, unknown>) =>
    api.post(AUTH_PATH + "/change-identity", body, data, {
      ...options,
      expectedAccount,
    }),
  sessions: (expectedAccount: string, signal: AbortSignal) =>
    api.get(AUTH_PATH + "/sessions", sessions, { ...options, expectedAccount, signal }),
  revoke: (expectedAccount: string, id: string) =>
    api.delete(
      AUTH_PATH + "/sessions/" + encodeURIComponent(id),
      data,
      { ...options, expectedAccount },
    ),
};

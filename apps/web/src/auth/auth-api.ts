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
  return readUser(data(value));
}
function readUser(value: unknown): AuthUser {
  const item = object(value);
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
    ...(item.nameChange === "USERNAME" ||
    item.nameChange === "DISPLAY" ||
    item.nameChange === "BOTH"
      ? { nameChange: item.nameChange }
      : {}),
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

export type Challenge = { challenge: string; username: string } & (
  { step: "setup"; secret: string } | { step: "verify" }
);
function loginStep(
  value: unknown,
): Challenge | { step: "email"; email: string } {
  const { step, challenge, secret, username, email } = object(data(value));
  if (step === "email" && typeof email === "string") return { step, email };
  if (typeof challenge === "string" && typeof username === "string") {
    if (
      step === "setup" &&
      typeof secret === "string" &&
      /^[A-Z2-7]{32}$/.test(secret)
    )
      return { step, secret, username, challenge };
    if (step === "verify") return { step, username, challenge };
  }
  throw new ApiClientError("invalid");
}
function completion(value: unknown) {
  const { user, recoveryCodes } = object(data(value));
  if (
    recoveryCodes !== undefined &&
    (!Array.isArray(recoveryCodes) ||
      recoveryCodes.length !== 10 ||
      !recoveryCodes.every(
        (s: unknown) => typeof s === "string" && /^[a-f0-9]{32}$/.test(s),
      ))
  )
    throw new ApiClientError("invalid");
  return {
    user: readUser(user),
    recoveryCodes: recoveryCodes as string[] | undefined,
  };
}

export const authApi = {
  mailAvailable: (signal: AbortSignal) =>
    api.get(
      AUTH_PATH + "/mail-status",
      (value) => {
        const { available } = object(data(value));
        if (typeof available !== "boolean") throw new ApiClientError("invalid");
        return available;
      },
      { ...options, signal },
    ),
  me: (signal: AbortSignal) =>
    api.get(AUTH_PATH + "/me", user, { ...options, signal }),
  login: (input: { identity: string; password: string; remember: boolean }) =>
    api.post(AUTH_PATH + "/login", input, loginStep, options),
  complete: (challenge: string, code: string) =>
    api.post(
      AUTH_PATH + "/login/complete",
      { challenge, code },
      completion,
      options,
    ),
  guest: () => api.post(AUTH_PATH + "/guest", {}, user, options),
  action: (
    name:
      | "correct-email"
      | "register"
      | "reset-password"
      | "forgot-password"
      | "resend-verification"
      | "verify-email"
      | "confirm-email-change",
    body: Record<string, unknown>,
  ) => api.post(AUTH_PATH + "/" + name, body, data, options),
  accountAction: (
    expectedAccount: string,
    name: "logout" | "logout-all" | "logout-others" | "change-password",
    body: Record<string, unknown> = {},
  ) =>
    api.post(AUTH_PATH + "/" + name, body, data, {
      ...options,
      expectedAccount,
    }),
  changeIdentity: (expectedAccount: string, body: Record<string, unknown>) =>
    api.post(AUTH_PATH + "/change-identity", body, data, {
      ...options,
      expectedAccount,
    }),
  sessions: (expectedAccount: string, signal: AbortSignal) =>
    api.get(AUTH_PATH + "/sessions", sessions, {
      ...options,
      expectedAccount,
      signal,
    }),
  revoke: (expectedAccount: string, id: string) =>
    api.delete(AUTH_PATH + "/sessions/" + encodeURIComponent(id), data, {
      ...options,
      expectedAccount,
    }),
};

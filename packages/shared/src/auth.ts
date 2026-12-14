export const AUTH_PATH = "/api/v1/auth";
export const AUTH_SOCKET_NAMESPACE = "/authenticated";
export const passwordLimits = { min: 15, max: 128 } as const;
export const usernamePattern = /^[a-z0-9_-]{3,24}$/;
const reservedNames = new Set([
  "admin",
  "administrator",
  "support",
  "system",
  "mindclash",
  "moderator",
  "editor",
  "redakteur",
  "root",
  "guest",
  "gast",
  "security",
  "staff",
]);

export function normalizeUsername(value: string) {
  return value.normalize("NFKC").trim().toLowerCase();
}

export function validUsername(value: string) {
  if (/[\p{Cc}\p{Cf}]/u.test(value)) return false;
  const name = normalizeUsername(value);
  return (
    usernamePattern.test(name) && !reservedNames.has(name.replace(/\d+$/, ""))
  );
}

export const authRoles = ["PLAYER", "EDITOR", "MODERATOR", "ADMIN"] as const;
export type AuthRole = (typeof authRoles)[number];
export type AuthUser = {
  id: string;
  username: string;
  displayName: string;
  role: AuthRole;
  guest?: true;
};
export type AuthSession = {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  remembered: boolean;
  current: boolean;
};

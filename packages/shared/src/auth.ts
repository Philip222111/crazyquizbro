export const AUTH_PATH = "/api/v1/auth";
export const AUTH_SOCKET_NAMESPACE = "/authenticated";
export const passwordLimits = { min: 8, max: 128 } as const;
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
  nameChange?: "USERNAME" | "DISPLAY" | "BOTH";
};
export type AuthSession = {
  id: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  remembered: boolean;
  current: boolean;
};

// Applied only when choosing a new password. Never trim or normalise the credential itself.
export function validNewPassword(value: string) {
  if (
    [...value].length < passwordLimits.min ||
    value.length > passwordLimits.max
  )
    return false;
  const canonical = value.normalize("NFKC").trim().toLowerCase();
  if (!canonical || /^(.)\1+$/u.test(canonical)) return false;
  return !/^(?:password|passwort|motdepasse|contraseña|senha|letmein|welcome|qwerty|qwertz|azerty|iloveyou|mindclash|abc123|12345678(?:9(?:0)?)?|87654321)[\d!@#$%.?_-]*$/u.test(
    canonical,
  );
}

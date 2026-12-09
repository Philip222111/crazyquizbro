import type { AuthRole } from "./auth.js";
const moderation = [
  "users.read",
  "users.suspend",
  "users.sessions.revoke",
  "moderation.manage",
] as const;
const content = [
  "categories.read",
  "categories.manage",
  "questions.read",
  "questions.create",
  "questions.editOwn",
  "questions.submit",
  "questions.import",
] as const;
export const adminRights = {
  PLAYER: [],
  EDITOR: ["admin.dashboard.read", ...content],
  MODERATOR: ["admin.dashboard.read", ...moderation],
  ADMIN: [
    "admin.dashboard.read",
    ...moderation,
    ...content,
    "questions.editAny",
    "questions.review",
    "questions.publish",
    "questions.plan",
    "questions.archive",
    "questions.export",
    "roles.manage",
    "security.read",
    "audit.read",
    "platform.manage",
    "users.disable",
    "system.read",
  ],
} as const satisfies Record<AuthRole, readonly string[]>;
export type AdminRight = (typeof adminRights.ADMIN)[number];
export function allowed(role: AuthRole, right: AdminRight) {
  return (adminRights[role] as readonly string[]).includes(right);
}

export const categoryIcons = [
  "book",
  "brain",
  "chart",
  "chip",
  "columns",
  "controller",
  "cross",
  "cup",
  "film",
  "flask",
  "globe",
  "hammer",
  "language",
  "leaf",
  "moon",
  "music",
  "news",
  "palette",
  "planet",
  "puzzle",
  "scroll",
  "sigma",
  "spark",
  "trophy",
] as const;

export const PROJECT_NAME = "MINDCLASH";
export * from "./api.js";
export * from "./realtime.js";
export * from "./auth.js";
export * from "./locales.js";
export * from "./player-profile.js";
export const API = {
  health: "/api/health",
  live: "/api/health/live",
  ready: "/api/health/ready",
  version: "/api/version",
} as const;
export type HealthResponse = {
  uptimeSeconds: number;
} & (
  | { status: "ok"; database: "available" }
  | { status: "degraded"; database: "unavailable" | "not_configured" }
);
export interface PublicQuizQuestion {
  id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE";
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  text: string;
  options: Array<{ id: string; text: string }>;
}
export interface VersionResponse {
  version: string;
}
// Injected at runtime from the shared release manifest; both apps use this release.
import release from "../package.json" with { type: "json" };
export const APPLICATION_VERSION = release.version;
export * from "./admin.js";

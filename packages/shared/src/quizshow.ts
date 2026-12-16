import type { Locale } from "./locales.js";
import { z } from "zod";
import { CORE_PATH, type GameQuestion } from "./game.js";

export const QUIZSHOW_PATH = CORE_PATH + "/quizshow";
export const showJokers = ["fifty", "audience", "swap", "time"] as const;
export const showLevels = [
  "EASY",
  "EASY",
  "EASY",
  "EASY",
  "EASY",
  "MEDIUM",
  "MEDIUM",
  "MEDIUM",
  "MEDIUM",
  "MEDIUM",
  "HARD",
  "HARD",
  "HARD",
  "HARD",
  "EXPERT",
] as const;
export const safetyLevels = [5, 10] as const;
export const showStatuses = ["ACTIVE", "OUT", "BANKED", "JACKPOT"] as const;
export const showPhases = [
  "LOBBY",
  "QUESTION",
  "REVEAL",
  "RESULTS",
  "CANCELLED",
] as const;
export const showSettingsSchema = z.strictObject({
  capacity: z.number().int().min(1).max(10),
  seconds: z.array(z.number().int().min(0).max(180)).length(showLevels.length),
  roots: z
    .array(z.uuid())
    .max(12)
    .refine((ids) => new Set(ids).size === ids.length),
  jokers: z.boolean(),
  safety: z.boolean(),
  music: z.boolean(),
  effects: z.boolean(),
  public: z.boolean(),
});
export type ShowSettings = z.infer<typeof showSettingsSchema>;
export const defaultShowSettings: ShowSettings = {
  capacity: 10,
  seconds: showLevels.map((_, i) =>
    i < 5 ? 20 : i < 10 ? 30 : i < 14 ? 45 : 60,
  ),
  roots: [],
  jokers: true,
  safety: true,
  music: true,
  effects: true,
  public: false,
};
export const showActionSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("settings"), settings: showSettingsSchema }),
  z.strictObject({
    kind: z.literal("identity"),
    name: z.string().trim().min(1).max(32),
    avatar: z.string().min(1).max(50),
  }),
  z.strictObject({ kind: z.literal("kick"), seat: z.uuid() }),
  z.strictObject({
    kind: z.literal("answer"),
    round: z.number().int().min(1).max(showLevels.length),
    option: z.uuid(),
  }),
  z.strictObject({
    kind: z.literal("joker"),
    round: z.number().int().min(1).max(showLevels.length),
    joker: z.enum(showJokers),
  }),
  z.strictObject({ kind: z.enum(["start", "pause", "resume", "rematch"]) }),
  z.strictObject({
    kind: z.literal("bank"),
    round: z.number().int().min(1).max(showLevels.length),
  }),
]);
export type ShowAction = z.infer<typeof showActionSchema>;
export type ShowJoker = (typeof showJokers)[number];
export type ShowStatus = (typeof showStatuses)[number];
export type ShowPhase = (typeof showPhases)[number];

export type ShowPlayer = {
  outfit?: import('./shop.js').Outfit;
  host?: boolean;
  id: string;
  name: string;
  avatar: string;
  connected: boolean;
  submitted: boolean;
  status: ShowStatus;
  reached: number;
  secured: number;
  correct: number;
  averageMs: number | null;
  used: ShowJoker[];
};
export type ShowFrame = {
  id: string;
  code: string;
  host: boolean;
  own: string;
  version: number;
  serverTime: number;
  phase: ShowPhase;
  round: number;
  paused: boolean;
  settings: ShowSettings;
  players: ShowPlayer[];
  question: GameQuestion | null;
  timer: { deadline: number; total: number } | null;
  submitted: string | null;
  hidden: string[];
  audience: number[] | null;
  reveal: {
    correct: string;
    explanation: string;
    language?: Locale;
    ownCorrect: boolean | null;
  } | null;
  failure: "CONTENT_WITHDRAWN" | null;
};
export type PublicShow = {
  id: string;
  host: string;
  players: number;
  capacity: number;
  language: string;
};

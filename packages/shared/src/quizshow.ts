import { supportedLocales } from "./locales.js";
import { questionDifficulties } from "./questions.js";
import { slots } from "./shop.js";
import { z } from "./schema-runtime.js";
import { CORE_PATH } from "./game.js";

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

const level = z.int().min(0).max(showLevels.length);
const count = z.int().min(1).max(10);
const player = z.strictObject({
  outfit: z.partialRecord(z.enum(slots), z.string()).optional(),
  host: z.boolean().optional(),
  id: z.uuid(),
  name: z.string().min(1),
  avatar: z.string(),
  connected: z.boolean(),
  submitted: z.boolean(),
  status: z.enum(showStatuses),
  reached: level,
  secured: level,
  correct: level,
  averageMs: z.int().nonnegative().nullable(),
  used: z.array(z.enum(showJokers)).max(showJokers.length),
});
export type ShowPlayer = z.infer<typeof player>;
const question = z.strictObject({
  type: z.literal("MULTIPLE_CHOICE"),
  text: z.string().min(1),
  categoryId: z.uuid(),
  difficulty: z.enum(questionDifficulties),
  options: z
    .array(z.strictObject({ id: z.uuid(), text: z.string().min(1) }))
    .length(4),
});
export const showPreparationMs = 3000;
export const showPreparationSchema = z.strictObject({
  categoryId: z.uuid(),
  opensAt: z.int().nonnegative(),
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  rootSlug: z.string().min(1).optional(),
});
export const showFrameSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    resultRun: z.int().nonnegative().optional(),
    id: z.uuid(),
    code: z.string().regex(/^[A-F0-9]{10}$/),
    host: z.boolean(),
    own: z.uuid(),
    version: z.int().nonnegative(),
    serverTime: z.int().nonnegative(),
    phase: z.enum(showPhases),
    round: level,
    paused: z.boolean(),
    settings: showSettingsSchema,
    players: z.array(player).min(1).max(10),
    preparation: showPreparationSchema.optional(),
    question: question.nullable(),
    timer: z
      .strictObject({ deadline: z.int(), total: z.int().positive() })
      .nullable(),
    submitted: z.uuid().nullable(),
    hidden: z.array(z.uuid()).max(2),
    audience: z.array(z.int().min(0).max(100)).length(4).nullable(),
    reveal: z
      .strictObject({
        correct: z.uuid(),
        explanation: z.string(),
        language: z.enum(supportedLocales).optional(),
        ownCorrect: z.boolean().nullable(),
      })
      .nullable(),
    failure: z.literal("CONTENT_WITHDRAWN").nullable(),
  })
  .refine((frame) => {
    const players = new Set(frame.players.map((p) => p.id));
    const inRound = frame.phase === "QUESTION" || frame.phase === "REVEAL";
    if (
      !players.has(frame.own) ||
      players.size !== frame.players.length ||
      inRound !== !!(frame.question || frame.preparation) ||
      (frame.phase === "REVEAL") !== !!frame.reveal ||
      (frame.timer && frame.phase !== "QUESTION")
    )
      return false;
    if (frame.preparation)
      return (
        frame.phase === "QUESTION" &&
        frame.round > 0 &&
        !frame.question &&
        !frame.timer &&
        !frame.submitted &&
        !frame.hidden.length &&
        !frame.audience &&
        frame.players.every((player) => !player.submitted)
      );
    if (!frame.question) return true;
    const options = new Set(frame.question.options.map((option) => option.id));
    return (
      frame.round > 0 &&
      options.size === 4 &&
      (!frame.reveal || options.has(frame.reveal.correct)) &&
      (!frame.submitted || options.has(frame.submitted)) &&
      frame.hidden.every((id) => options.has(id))
    );
  });
export type ShowFrame = z.infer<typeof showFrameSchema>;
const publicShow = z.strictObject({
  id: z.uuid(),
  host: z.string(),
  players: count,
  capacity: count,
  language: z.string(),
});
export type PublicShow = z.infer<typeof publicShow>;
export const showDirectorySchema = z.strictObject({
  resume: z.uuid().nullable(),
  rooms: z.array(publicShow),
});
export const showRoomSchema = z.strictObject({ roomId: z.uuid() });

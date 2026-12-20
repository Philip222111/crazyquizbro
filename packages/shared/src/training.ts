import { z } from "./schema-runtime.js";
import { API_V1 } from "./api.js";
import { gameConfigSchema } from "./game.js";
import { questionDifficulties } from "./questions.js";
import type { MatchPlacement } from "./scoring.js";

export const TRAINING_PATH = API_V1 + "/training";
export const coreTrainingDifficulties = {
  all: questionDifficulties,
  easy: ["EASY"],
  normal: ["EASY", "MEDIUM"],
  hard: ["HARD", "EXPERT"],
} as const;
export const trainingModes = [
  "SOLO_STANDARD",
  "SOLO_RELAXED",
  "CATEGORY_TRAINING",
  "DIFFICULTY_TRAINING",
  "BOT_DUEL",
  "BOT_ARENA",
] as const;
export const botDifficulties = [
  "ROOKIE",
  "CASUAL",
  "COMPETITIVE",
  "EXPERT",
  "MINDMASTER",
] as const;
export const botPersonalities = [
  "ATLAS",
  "NOVA",
  "BYTE",
  "ORACLE",
  "ECHO",
  "TITAN",
  "SAGE",
  "PULSE",
  "FORGE",
  "VITAL",
  "SPECTRE",
  "NEXUS",
] as const;
export const botBehaviors = [
  "METHODICAL",
  "SPEED_FOCUSED",
  "BALANCED",
  "SPECIALIST",
] as const;
export const trainingTimes = [
  5000, 10000, 15000, 20000, 30000, 60000, 120000,
] as const;
export type TrainingMode = (typeof trainingModes)[number];
export type BotDifficulty = (typeof botDifficulties)[number];
export type BotPersonality = (typeof botPersonalities)[number];
export type BotBehavior = (typeof botBehaviors)[number];
export type BotSummary = {
  id: BotPersonality;
  name: string;
  description: string;
  avatar: string;
  accent: string;
  strengths: readonly string[];
  weaknesses: readonly string[];
  behavior: BotBehavior;
};

export const trainingModeCatalog = {
  SOLO_STANDARD: {
    name: "Solo-Training",
    description: "Gemischte Fragen im eigenen Rhythmus üben.",
    minBots: 0,
    maxBots: 0,
  },
  SOLO_RELAXED: {
    name: "Entspanntes Training",
    description: "Zwei Minuten pro Frage und längere Erklärungen.",
    minBots: 0,
    maxBots: 0,
  },
  CATEGORY_TRAINING: {
    name: "Themenmeisterschaft",
    description: "Gezielt eine oder mehrere Wissenswelten trainieren.",
    minBots: 0,
    maxBots: 0,
  },
  DIFFICULTY_TRAINING: {
    name: "Schwierigkeits-Challenge",
    description: "Fragen auf der gewählten Schwierigkeit lösen.",
    minBots: 0,
    maxBots: 0,
  },
  BOT_DUEL: {
    name: "Bot-Duell",
    description: "Tritt gegen einen ausgewählten Computergegner an.",
    minBots: 1,
    maxBots: 1,
  },
  BOT_ARENA: {
    name: "Bot-Arena",
    description: "Spiele gleichzeitig gegen zwei bis drei Computergegner.",
    minBots: 2,
    maxBots: 3,
  },
} as const satisfies Record<
  TrainingMode,
  { name: string; description: string; minBots: number; maxBots: number }
>;

export const botChoiceSchema = z.strictObject({
  personality: z.enum(botPersonalities).nullable(),
  difficulty: z.enum(botDifficulties),
});
export const soloPresets = {
  sprint: { trainingMode: "SOLO_STANDARD", answerMs: 5000, revealMs: 4000, scoringStrategy: "STANDARD", questionCount: 5 },
  relaxed: { trainingMode: "SOLO_RELAXED", answerMs: 120000, revealMs: 8000, scoringStrategy: "PURE_ACCURACY" },
} as const;
export const trainingConfigSchema = gameConfigSchema
  .omit({ mode: true })
  .extend({
    mode: z.literal("TRAINING").default("TRAINING"),
    trainingMode: z.enum(trainingModes),
    bots: z.array(botChoiceSchema).max(3).default([]),
    ascending: z.boolean().default(false),
    spacedReview: z.literal(true).optional(),
    reviewMistakes: z.boolean().default(false),
    autoStart: z.literal(true).optional(),
  })
  .superRefine((config, ctx) => {
    const mode = trainingModeCatalog[config.trainingMode];
    const problem = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });
    const standard = ["SOLO_STANDARD", "BOT_DUEL", "BOT_ARENA"].includes(config.trainingMode) &&
      config.answerMs === 15_000 && config.revealMs === 4000 && config.scoringStrategy === "STANDARD";
    const solo = Object.values(soloPresets).some(preset =>
      preset.trainingMode === config.trainingMode && preset.answerMs === config.answerMs &&
      preset.revealMs === config.revealMs && preset.scoringStrategy === config.scoringStrategy &&
      (!("questionCount" in preset) || config.questionCount === preset.questionCount));
    if (config.autoStart && (
      (!standard && !solo) || config.preparationMs !== 3000 ||
      ![5, 10, 20].includes(config.questionCount) ||
      config.rootIds.length + config.categoryIds.length > 1 || config.ascending || config.reviewMistakes ||
      !Object.values(coreTrainingDifficulties).some((levels) =>
        levels.length === config.difficulties.length && levels.every((level) => config.difficulties.includes(level)),
      ) ||
      config.bots.some(({ personality, difficulty }) =>
        personality !== null || !["ROOKIE", "CASUAL", "EXPERT"].includes(difficulty) ||
        difficulty !== config.bots[0]?.difficulty)
    )) problem("autoStart", "Ungültige Konfiguration für den Direktstart.");
    if (config.bots.length < mode.minBots || config.bots.length > mode.maxBots)
      problem("bots", "Unzulässige Anzahl Computergegner");
    const chosen = config.bots.flatMap(({ personality }) =>
      personality ? [personality] : [],
    );
    if (new Set(chosen).size !== chosen.length)
      problem("bots", "Computergegner doppelt gewählt");
    if (
      config.trainingMode === "CATEGORY_TRAINING" &&
      !config.rootIds.length &&
      !config.categoryIds.length
    )
      problem("rootIds", "Eine Wissenswelt oder Unterkategorie auswählen");
    if (
      !trainingTimes.some((time) => time === config.answerMs) ||
      (config.trainingMode === "SOLO_RELAXED") !== (config.answerMs === 120000)
    )
      problem("answerMs", "Antwortzeit passt nicht zum Trainingsmodus");
    if (
      config.trainingMode === "SOLO_RELAXED" &&
      (config.scoringStrategy !== "PURE_ACCURACY" || config.revealMs < 8000)
    )
      problem(
        "scoringStrategy",
        "Entspanntes Training verwendet Pure Accuracy und eine längere Erklärung",
      );
    if (config.spacedReview && (!config.reviewMistakes || config.trainingMode !== "SOLO_STANDARD"))
      problem("spacedReview", "Wiederholung nur im Solo-Fehlertraining");
    if (config.reviewMistakes && config.bots.length)
      problem("reviewMistakes", "Fehlertraining ist solo");
  });
export type TrainingConfig = z.output<typeof trainingConfigSchema>;
export const savedTrainingPresetsSchema = z
  .array(
    z.strictObject({
      name: z.string().normalize("NFC").trim().min(1).max(50),
      config: trainingConfigSchema,
    }),
  )
  .max(12)
  .refine(
    (rows) =>
      new Set(rows.map((row) => row.name.toLocaleLowerCase("de-CH"))).size ===
      rows.length,
    "Vorlagennamen müssen eindeutig sein.",
  );
export type SavedTrainingPreset = z.output<
  typeof savedTrainingPresetsSchema
>[number];

export type BotChoice = z.output<typeof botChoiceSchema>;
export const trainingCreateSchema = z.strictObject({
  requestId: z.uuid(),
  config: trainingConfigSchema,
});
export const quickTraining = trainingConfigSchema.parse({
  trainingMode: "SOLO_STANDARD",
  difficulties: ["EASY", "MEDIUM"],
});
export const trainingPresets = [
  {
    name: "Quick Brain",
    config: { trainingMode: "SOLO_STANDARD", questionCount: 5 },
  },
  {
    name: "Knowledge Marathon",
    config: { trainingMode: "SOLO_STANDARD", questionCount: 30 },
  },
  {
    name: "Expert Challenge",
    config: {
      trainingMode: "DIFFICULTY_TRAINING",
      difficulties: ["HARD", "EXPERT"],
    },
  },
  {
    name: "Pure Knowledge",
    config: {
      trainingMode: "SOLO_RELAXED",
      scoringStrategy: "PURE_ACCURACY",
      answerMs: 120000,
      revealMs: 10000,
    },
  },
  { name: "Topic Master", config: { trainingMode: "CATEGORY_TRAINING" } },
  {
    name: "Bot Duel",
    config: {
      trainingMode: "BOT_DUEL",
      bots: [{ personality: null, difficulty: "CASUAL" }],
    },
  },
] as const;

export type TrainingAvailability = {
  available: number;
  maximum: number;
  canStart: boolean;
};
export type TrainingStatistics = {
  matches: number;
  correct: number;
  incorrect: number;
  timeout: number;
  accuracy: number | null;
  averageMs: number | null;
  bestScore: number;
  longestCombo: number;
  wins: number;
  losses: number;
  draws: number;
  duels: number;
  recommendation: "easier" | "harder" | null;
  latest: {
    matchId: string;
    total: number;
    accuracy: number;
    endedAt: string;
    outcome: MatchPlacement["outcome"];
  } | null;
  lastConfig: TrainingConfig | null;
  categories: { id: string; slug: string; name: string; correct: number; total: number }[];
  difficulties: {
    difficulty: TrainingConfig["difficulties"][number];
    correct: number;
    total: number;
  }[];
};

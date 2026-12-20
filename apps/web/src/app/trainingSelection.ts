import type { CategoryNode, Locale } from "@mindclash/shared";
import {
  coreTrainingDifficulties,
  soloPresets,
  trainingConfigSchema,
} from "@mindclash/shared/training";

export const difficulty = [
  ["all", "Alle Schwierigkeitsstufen"],
  ["easy", "Einfach"],
  ["normal", "Normal"],
  ["hard", "Schwierig"],
] as const;
export const botLevels = [
  ["ROOKIE", "Einfach"],
  ["CASUAL", "Normal"],
  ["EXPERT", "Schwierig"],
] as const;
export const counts = [5, 10, 20] as const;
export const botCounts = [1, 2, 3] as const;
export type TrainingFormat = "bots" | keyof typeof soloPresets;
export type Selection = {
  count: (typeof counts)[number];
  level: (typeof difficulty)[number][0];
  topic: string;
  bots: (typeof botCounts)[number];
  opponent: (typeof botLevels)[number][0];
};
export type TrainingRequest = {
  topic: string | null;
  mastery: boolean;
  quickFallback?: boolean;
  botsOnly?: boolean;
  opponent: string | null;
};

// A link with its own rules must never inherit a five-second sprint.
export function trainingFormat(
  value: unknown,
  request: TrainingRequest,
): TrainingFormat {
  if (
    request.topic ||
    request.quickFallback ||
    request.botsOnly ||
    request.mastery ||
    botLevels.some(([id]) => id === request.opponent)
  )
    return "bots";
  if (!value || typeof value !== "object" || !("format" in value))
    return "bots";
  return value.format === "sprint" || value.format === "relaxed"
    ? value.format
    : "bots";
}

export function trainingSelection(
  value: unknown,
  request: TrainingRequest,
): Selection {
  const stored =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  const last: Selection = {
    count: counts.find((item) => item === stored.count) ?? 10,
    level: difficulty.find(([id]) => id === stored.level)?.[0] ?? "normal",
    topic: typeof stored.topic === "string" ? stored.topic : "",
    bots: botCounts.find((item) => item === stored.bots) ?? 1,
    opponent: botLevels.find(([id]) => id === stored.opponent)?.[0] ?? "CASUAL",
  };
  if (request.topic)
    return { ...last, topic: request.topic, count: 5, level: "all" };
  if (request.quickFallback)
    return { topic: "", count: 5, level: "all", bots: 1, opponent: "ROOKIE" };
  if (request.mastery) return { ...last, topic: "", count: 10, level: "all" };
  const opponent = botLevels.find(([id]) => id === request.opponent)?.[0];
  if (opponent)
    return { topic: "", count: 5, level: "normal", bots: 1, opponent };
  return { ...last, topic: request.topic ?? last.topic };
}

export function trainingConfig(
  selection: Selection,
  format: TrainingFormat,
  language: Locale,
  topic?: Pick<CategoryNode, "id" | "parentId">,
) {
  if (selection.topic !== (topic?.id ?? "")) return undefined;
  const bots = format === "bots" ? selection.bots : 0;
  return trainingConfigSchema.parse({
    autoStart: true,
    questionCount: selection.count,
    ...(format === "bots"
      ? {
          trainingMode: bots === 1 ? "BOT_DUEL" : "BOT_ARENA",
          answerMs: 15_000,
        }
      : soloPresets[format]),
    language,
    difficulties: coreTrainingDifficulties[selection.level],
    rootIds: topic && !topic.parentId ? [topic.id] : [],
    categoryIds: topic?.parentId ? [topic.id] : [],
    bots: Array.from({ length: bots }, () => ({
      personality: null,
      difficulty: selection.opponent,
    })),
  });
}

// Prefer the same pool when a shorter round fits. Any wider pool needs its own server check.
export function alternativeSelection(
  selection: Selection,
  count: number,
  available: number,
): Selection | undefined {
  if (available >= count) return;
  if (available >= 5) return { ...selection, count: 5 };
  if (selection.topic || selection.level !== "all")
    return { ...selection, count: 5, topic: "", level: "all" };
}

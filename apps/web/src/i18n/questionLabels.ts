import type { AnswerOutcome } from "@mindclash/shared/game";
import type { questionDifficulties } from "@mindclash/shared/questions";

export const difficultyLabels = {
  EASY: "Einfach",
  MEDIUM: "Mittel",
  HARD: "Schwierig",
  EXPERT: "Experte",
} satisfies Record<(typeof questionDifficulties)[number], string>;

export const outcomeLabels = {
  CORRECT: "Richtig",
  INCORRECT: "Falsch",
  TIMEOUT: "Zeit abgelaufen",
} satisfies Record<AnswerOutcome, string>;

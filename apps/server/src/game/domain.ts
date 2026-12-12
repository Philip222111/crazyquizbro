import { z } from "zod";
import type {
  AnswerOutcome,
  GameQuestion,
  MatchPhase,
  RoundPhase,
} from "@mindclash/shared/game";
import { questionDifficulties } from "@mindclash/shared/questions";
import { ApiException } from "../common/errors.js";

const matchTransitions: Record<MatchPhase, readonly MatchPhase[]> = {
  WAITING_FOR_PLAYERS: ["READY", "CANCELLED", "FAILED"],
  READY: ["STARTING", "CANCELLED", "FAILED"],
  STARTING: ["IN_PROGRESS", "CANCELLED", "FAILED"],
  IN_PROGRESS: ["FINISHING", "CANCELLED", "FAILED"],
  FINISHING: ["COMPLETED", "CANCELLED", "FAILED"],
  COMPLETED: [],
  CANCELLED: [],
  FAILED: [],
};
const roundTransitions: Record<RoundPhase, readonly RoundPhase[]> = {
  PENDING: ["PREPARING", "CANCELLED"],
  PREPARING: ["QUESTION_ACTIVE", "CANCELLED"],
  QUESTION_ACTIVE: ["RESOLVED", "CANCELLED"],
  RESOLVED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const stateConflict = () => new ApiException("GAME_STATE_CONFLICT", 409);
export function moveMatch(from: MatchPhase, to: MatchPhase) {
  if (!matchTransitions[from].includes(to)) throw stateConflict();
  return to;
}
export function moveRound(from: RoundPhase, to: RoundPhase) {
  if (!roundTransitions[from].includes(to)) throw stateConflict();
  return to;
}
export function roundIsOpen(
  startedAt: Date | null,
  deadlineAt: Date | null,
  now: Date,
) {
  return (
    startedAt !== null &&
    deadlineAt !== null &&
    startedAt <= now &&
    now < deadlineAt
  );
}

const singleChoice = z
  .object({
    id: z.uuid(),
    type: z.literal("MULTIPLE_CHOICE"),
    difficulty: z.enum(questionDifficulties),
    text: z.string().trim().min(1),
    explanation: z.string().trim().min(1),
    categoryId: z.uuid(),
    options: z
      .array(
        z.object({
          id: z.uuid(),
          text: z.string().trim().min(1),
          isCorrect: z.boolean(),
        }),
      )
      .min(2)
      .max(6),
    currency: z
      .object({ validUntil: z.iso.date().optional(), nextReview: z.iso.date() })
      .nullish(),
  })
  .refine(
    ({ options }) =>
      new Set(options.map(({ id }) => id)).size === options.length &&
      options.filter(({ isCorrect }) => isCorrect).length === 1,
  );
type SingleChoice = z.infer<typeof singleChoice>;
const singleChoiceRules = {
  parse: singleChoice,
  project(snapshot: SingleChoice): GameQuestion {
    return {
      type: snapshot.type,
      text: snapshot.text,
      categoryId: snapshot.categoryId,
      difficulty: snapshot.difficulty,
      options: snapshot.options.map(({ id, text }) => ({ id, text })),
    };
  },
  valid(snapshot: SingleChoice, optionId: string) {
    return snapshot.options.some(({ id }) => id === optionId);
  },
  resolve(
    snapshot: SingleChoice,
    answer: unknown,
  ): Exclude<AnswerOutcome, "TIMEOUT"> {
    const parsed = z.strictObject({ optionId: z.uuid() }).safeParse(answer);
    if (!parsed.success || !this.valid(snapshot, parsed.data.optionId))
      throw new Error("Stored answer violates the pinned question contract");
    return parsed.data.optionId === this.correctOption(snapshot)
      ? "CORRECT"
      : "INCORRECT";
  },
  correctOption(snapshot: SingleChoice) {
    const option = snapshot.options.find(({ isCorrect }) => isCorrect);
    if (!option) throw new Error("Pinned question has no correct option");
    return option.id;
  },
};
export const questionHandlers = { MULTIPLE_CHOICE: singleChoiceRules } as const;
export const gameRulesets = {
  TRAINING: { version: "training/1", questions: questionHandlers },
  RANKED: { version: "ranked/1", questions: questionHandlers },
  UNRANKED: { version: "unranked/1", questions: questionHandlers },
  PYRAMID: { version: "pyramid/1", questions: questionHandlers },
  REFERENCE: {
    version: "reference/1",
    questions: questionHandlers,
  },
} as const;

export function eligibilityDay(date: Date) {
  return date.toISOString().slice(0, 10);
}
export function withinCurrency(snapshot: SingleChoice, day: string) {
  return (
    !snapshot.currency ||
    (snapshot.currency.nextReview >= day &&
      (snapshot.currency.validUntil === undefined ||
        snapshot.currency.validUntil >= day))
  );
}
export function shuffle<T>(
  items: readonly T[],
  pickIndex: (exclusiveMax: number) => number,
): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const chosen = pickIndex(index + 1);
    if (!Number.isInteger(chosen) || chosen < 0 || chosen > index)
      throw new Error("Random source returned an invalid index");
    [result[index], result[chosen]] = [result[chosen]!, result[index]!];
  }
  return result;
}

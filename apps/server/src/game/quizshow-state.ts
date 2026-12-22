import { randomInt } from "node:crypto";
import { z } from "zod";
import {
  safetyLevels,
  showJokers,
  showLevels,
  showPreparationMs,
  showPreparationSchema,
  showSettingsSchema,
  showStatuses,
  type ShowAction,
  type ShowPhase,
} from "@mindclash/shared/quizshow";
import { ApiException } from "../common/errors.js";
import { questionHandlers, shuffle, stateConflict } from "./domain.js";

const playerSchema = z.object({
  status: z.enum(showStatuses),
  reached: z.number(),
  secured: z.number(),
  elapsed: z.number(),
  answers: z.number().default(0),
  used: z.array(z.enum(showJokers)),
});
const turnSchema = z.object({
  option: z.string().nullable(),
  elapsed: z.number(),
  extra: z.number(),
  swapped: z.boolean(),
  hidden: z.array(z.string()),
  audience: z.array(z.number()).nullable(),
});
const pinned = questionHandlers.MULTIPLE_CHOICE.parse;
const recentLimit = showLevels.length * 6;
export const showStateSchema = z.object({
  settings: showSettingsSchema,
  run: z.number().int(),
  round: z.number().int(),
  players: z.record(z.string(), playerSchema),
  turns: z.record(z.string(), turnSchema),
  // Only new multilingual runs carry per-seat language choices and translated snapshots.
  languages: z.record(z.string(), z.string()).optional(),
  translations: z.record(z.string(), z.record(z.string(), pinned)).optional(),
  questions: z.array(
    z.object({
      primary: pinned,
      spare: pinned.nullable(),
      // Older rooms only have the pinned question IDs.
      primaryFact: z.uuid().optional(),
      spareFact: z.uuid().nullable().optional(),
    }),
  ),
  recent: z.array(z.uuid()).max(recentLimit).default([]),
  // Missing in active rooms created before the category countdown.
  preparation: showPreparationSchema.optional(),
  opened: z.number(),
  paused: z.number().nullable(),
  revealAt: z.number().nullable(),
  failure: z.literal("CONTENT_WITHDRAWN").nullable(),
});
export type ShowState = z.infer<typeof showStateSchema>;
export const emptyPlayer = (): z.infer<typeof playerSchema> => ({
  status: "ACTIVE",
  reached: 0,
  secured: 0,
  elapsed: 0,
  answers: 0,
  used: [],
});
const emptyTurn = (): z.infer<typeof turnSchema> => ({
  option: null,
  elapsed: 0,
  extra: 0,
  swapped: false,
  hidden: [],
  audience: null,
});
export const initialShow = (
  settings: ShowState["settings"],
  run = 0,
  recent: string[] = [],
): ShowState => ({
  settings,
  run,
  recent,
  round: 0,
  players: {},
  turns: {},
  questions: [],
  opened: 0,
  paused: null,
  revealAt: null,
  failure: null,
});

export function roundQuestion(state: ShowState, seat: string) {
  const entry = state.questions[state.round - 1];
  return state.turns[seat]?.swapped ? entry?.spare : entry?.primary;
}
export function personalDeadline(state: ShowState, seat: string) {
  if (state.preparation) return null;
  const seconds = state.settings.seconds[state.round - 1] ?? 0;
  return seconds
    ? state.opened + seconds * 1000 + (state.turns[seat]?.extra ?? 0)
    : null;
}
const active = (state: ShowState) =>
  Object.keys(state.players).filter(
    (id) => state.players[id]?.status === "ACTIVE",
  );
export function nextShowDue(state: ShowState, phase: ShowPhase, now: number) {
  if (state.paused !== null) return null;
  if (phase === "REVEAL") return state.revealAt;
  if (phase !== "QUESTION") return null;
  if (state.preparation) return state.preparation.opensAt;
  const outstanding = active(state).filter((id) => !state.turns[id]?.option);
  if (!outstanding.length) return now;
  const deadlines = outstanding.map((id) => personalDeadline(state, id));
  return deadlines.some((date) => date === null)
    ? null
    : Math.max(...deadlines.map((date) => date!));
}

function remember(state: ShowState, questionId: string) {
  state.recent = [
    ...state.recent.filter((id) => id !== questionId),
    questionId,
  ].slice(-recentLimit);
}

export function openShowRound(state: ShowState, now: number) {
  state.round++;
  state.preparation = {
    categoryId: state.questions[state.round - 1]!.primary.categoryId,
    opensAt: now + showPreparationMs,
  };
  state.opened = 0;
  state.revealAt = null;
  state.turns = Object.fromEntries(
    active(state).map((id) => [id, emptyTurn()]),
  );
  return "QUESTION" as const;
}

export function advanceShow(
  state: ShowState,
  phase: ShowPhase,
  now: number,
): ShowPhase {
  const due = nextShowDue(state, phase, now);
  if (due === null || due > now) return phase;
  if (phase === "QUESTION") {
    if (state.preparation) {
      delete state.preparation;
      if (!active(state).length) return "RESULTS";
      // Start the full answer window at publication, even on a late tick.
      state.opened = now;
      remember(state, state.questions[state.round - 1]!.primary.id);
      return phase;
    }
    for (const id of active(state)) {
      const player = state.players[id]!;
      const turn = state.turns[id]!;
      const question = roundQuestion(state, id)!;
      if (turn.option) {
        player.answers++;
        player.elapsed += turn.elapsed;
      }
      if (
        turn.option &&
        turn.option === questionHandlers.MULTIPLE_CHOICE.correctOption(question)
      ) {
        player.reached = state.round;
        if (
          state.settings.safety &&
          safetyLevels.some((level) => level === state.round)
        )
          player.secured = state.round;
        if (state.round === showLevels.length) {
          player.status = "JACKPOT";
          player.secured = state.round;
        }
      } else player.status = "OUT";
    }
    state.revealAt = now + 4000;
    return "REVEAL";
  }
  return active(state).length ? openShowRound(state, now) : "RESULTS";
}

export function playShowAction(
  state: ShowState,
  phase: ShowPhase,
  id: string,
  action: Extract<ShowAction, { kind: "answer" | "joker" | "bank" }>,
  now: number,
) {
  const player = state.players[id];
  const turn = state.turns[id];
  if (
    !player ||
    !turn ||
    player.status !== "ACTIVE" ||
    state.paused !== null ||
    state.round !== action.round
  )
    throw stateConflict();
  if (state.preparation) throw new ApiException("GAME_WINDOW_CLOSED", 409);
  if (
    action.kind === "bank" &&
    (phase === "REVEAL" ||
      (phase === "QUESTION" &&
        !turn.option &&
        (personalDeadline(state, id) ?? Infinity) > now))
  ) {
    player.status = "BANKED";
    player.secured = player.reached;
    return;
  }
  if (
    phase !== "QUESTION" ||
    turn.option ||
    (personalDeadline(state, id) ?? Infinity) <= now
  )
    throw new ApiException("GAME_WINDOW_CLOSED", 409);
  const question = roundQuestion(state, id)!;
  if (action.kind === "answer") {
    if (
      turn.hidden.includes(action.option) ||
      !question.options.some(({ id }) => id === action.option)
    )
      throw new ApiException("GAME_ANSWER_INVALID", 400);
    turn.option = action.option;
    turn.elapsed = Math.max(0, now - state.opened);
    return;
  }
  if (
    action.kind !== "joker" ||
    !state.settings.jokers ||
    player.used.includes(action.joker)
  )
    throw stateConflict();
  switch (action.joker) {
    case "fifty":
      turn.hidden = shuffle(
        question.options
          .filter((option) => !option.isCorrect)
          .map((option) => option.id),
        randomInt,
      ).slice(0, 2);
      break;
    case "audience": {
      const weights = question.options.map((option) =>
        turn.hidden.includes(option.id)
          ? 0
          : randomInt(12, 55) + (option.isCorrect ? 13 : 0),
      );
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      let rounded = 0;
      turn.audience = weights.map((weight, index) => {
        const cumulative = Math.round(
          (weights.slice(0, index + 1).reduce((sum, value) => sum + value, 0) *
            100) /
            total,
        );
        const share = cumulative - rounded;
        rounded = cumulative;
        return share;
      });
      break;
    }
    case "swap":
      if (!state.questions[state.round - 1]?.spare) throw stateConflict();
      turn.swapped = true;
      remember(state, state.questions[state.round - 1]!.spare!.id);
      turn.hidden = [];
      turn.audience = null;
      break;
    case "time":
      if (personalDeadline(state, id) === null) throw stateConflict();
      turn.extra = 30_000;
      break;
  }
  player.used.push(action.joker);
}

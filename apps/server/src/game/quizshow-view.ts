import { asLocale } from "@mindclash/shared";
import {
  showPhases,
  type ShowPlayer,
  type ShowFrame,
} from "@mindclash/shared/quizshow";
import type { QuizshowRoom, QuizshowSeat } from "@prisma/client";
import { questionHandlers } from "./domain.js";
import {
  emptyPlayer,
  personalDeadline,
  roundQuestion,
  type ShowState,
} from "./quizshow-state.js";
import { lobbyOutfits } from "./shop.js";
import type { Tx } from "./store.js";

export type Room = QuizshowRoom & { seats: QuizshowSeat[] };
const offlineMs = 32_000;
export const roomPhase = (room: QuizshowRoom) =>
  showPhases.find((phase) => phase === room.phase)!;

export function participants(room: Room) {
  return room.seats.flatMap((s) => (!s.removed && s.userId ? [s.userId] : []));
}

export function standings(
  room: Room,
  state: ShowState,
  now: number,
): ShowPlayer[] {
  return room.seats
    .filter((seat) => !seat.removed || state.players[seat.id])
    .map((seat) => {
      const player = state.players[seat.id] ?? emptyPlayer();
      return {
        id: seat.id,
        name: seat.name,
        avatar: seat.avatar,
        connected: !seat.removed && now - +seat.seenAt < offlineMs,
        submitted: !!state.turns[seat.id]?.option,
        status: player.status,
        reached: player.reached,
        secured: player.secured,
        correct: player.reached,
        averageMs: player.answers
          ? Math.round(player.elapsed / player.answers)
          : null,
        used: player.used,
      };
    })
    .sort(
      (a, b) =>
        b.secured - a.secured ||
        b.correct - a.correct ||
        (a.averageMs ?? Infinity) - (b.averageMs ?? Infinity),
    );
}

export async function publicPlayers(
  tx: Tx,
  room: Room,
  state: ShowState,
  now: number,
) {
  const players = standings(room, state, now);
  if (room.phase === "LOBBY") {
    const outfits = await lobbyOutfits(tx, participants(room));
    for (const player of players) {
      const user = room.seats.find((s) => s.id === player.id)?.userId;
      player.host = player.id === room.hostSeat;
      player.outfit = user ? (outfits.get(user) ?? {}) : {};
    }
  }
  return players;
}

export function frame(
  room: Room,
  state: ShowState,
  seat: QuizshowSeat,
  now: number,
  players: ShowPlayer[],
): ShowFrame {
  const phase = roomPhase(room);
  const turn = state.turns[seat.id];
  const preparation = phase === "QUESTION" ? state.preparation : undefined;
  const question =
    (phase === "QUESTION" && !preparation) || phase === "REVEAL"
      ? roundQuestion(state, seat.id)
      : null;
  const language = state.languages?.[seat.id] ?? room.language;
  const display =
    question && (state.translations?.[question.id]?.[language] ?? question);
  const deadline =
    phase === "QUESTION" ? personalDeadline(state, seat.id) : null;
  const correct =
    question && phase === "REVEAL"
      ? questionHandlers.MULTIPLE_CHOICE.correctOption(question)
      : null;
  return {
    schemaVersion: 1,
    ...(phase === "RESULTS" ? { resultRun: state.run } : {}),
    id: room.id,
    code: room.code,
    host: room.hostSeat === seat.id,
    own: seat.id,
    version: room.version,
    serverTime: state.paused ?? now,
    phase,
    round: state.round,
    paused: state.paused !== null,
    settings: state.settings,
    players,
    ...(preparation ? { preparation } : {}),
    question: display
      ? questionHandlers.MULTIPLE_CHOICE.project(display)
      : null,
    timer:
      deadline === null ? null : { deadline, total: deadline - state.opened },
    submitted: turn?.option ?? null,
    hidden: turn?.hidden ?? [],
    audience: turn?.audience ?? null,
    reveal:
      correct && display
        ? {
            correct,
            explanation: display.explanation,
            language: asLocale(language),
            ownCorrect: turn?.option ? turn.option === correct : null,
          }
        : null,
    failure: state.failure,
  };
}

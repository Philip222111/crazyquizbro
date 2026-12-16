import type { Message } from "../i18n/messages";
import type { ShowPlayer } from "@mindclash/shared/quizshow";

// The server has already sorted these rows. Explain the first differing
// criterion without breaking ties by name, seat ID or array position.
function decision(a: ShowPlayer, b: ShowPlayer): Message {
  if (a.secured !== b.secured)
    return "{name} liegt dank der höheren gesicherten Stufe vorn.";
  if (a.correct !== b.correct)
    return "{name} liegt dank mehr richtiger Antworten vorn.";
  if (a.averageMs === b.averageMs) return "Du teilst den Platz mit {name}.";
  if (b.averageMs === null) return "{name} hat eine Antwort abgegeben.";
  return "{name} liegt dank der kürzeren durchschnittlichen Antwortzeit vorn.";
}
function tied(a: ShowPlayer, b: ShowPlayer) {
  return (
    a.secured === b.secured &&
    a.correct === b.correct &&
    a.averageMs === b.averageMs
  );
}
export function showStandings(players: ShowPlayer[], own: string) {
  const rows = players.map((player) => ({
    player,
    rank: players.findIndex((p) => tied(p, player)) + 1,
  }));
  const index = players.findIndex((p) => p.id === own);
  const me = players[index]!;
  const other =
    players.find((p) => p.id !== own && tied(p, me)) ??
    players[index - 1] ??
    players[index + 1];
  const ahead = index === 0 ? me : other;
  const behind = index === 0 ? other : me;
  const reason =
    other && ahead && behind
      ? {
          message: decision(ahead, behind),
          name: tied(me, other) ? other.name : ahead.name,
        }
      : undefined;
  return { rows, rank: rows[index]!.rank, reason };
}

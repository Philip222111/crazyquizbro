import type { MatchPlacement } from "@mindclash/shared/scoring";
import type { MatchPresentation } from "@mindclash/shared/game";

type Totals = Pick<
  MatchPlacement,
  "total" | "correct" | "timeout" | "correctTimeSumMs"
>;

// Compare the actual finalists. Team placements contain individual scores,
// so sum the same criteria as server-side teamStandings before comparing.
export function decisiveCriterion(
  standings: MatchPlacement[],
  presentation: Pick<
    MatchPresentation,
    "ownParticipantId" | "participants" | "teamSize"
  >,
) {
  const own = standings.find(
    (row) => row.participantId === presentation.ownParticipantId,
  );
  if (!own || own.outcome === "SOLO") return;
  if (own.outcome === "DRAW") return "Alle Wertungskriterien sind gleich.";
  let player: Totals = own;
  let opponent: Totals | undefined;
  if (presentation.teamSize) {
    const teams = new Map(
      presentation.participants.map((member) => [member.id, member.team]),
    );
    if (standings.some((row) => !teams.get(row.participantId))) return;
    const sum = (same: boolean) =>
      standings
        .filter(
          (row) =>
            (teams.get(row.participantId) === teams.get(own.participantId)) ===
            same,
        )
        .reduce(
          (total, row) => ({
            total: total.total + row.total,
            correct: total.correct + row.correct,
            timeout: total.timeout + row.timeout,
            correctTimeSumMs: total.correctTimeSumMs + row.correctTimeSumMs,
          }),
          { total: 0, correct: 0, timeout: 0, correctTimeSumMs: 0 },
        );
    player = sum(true);
    opponent = sum(false);
  } else {
    opponent = standings.find((row) => row.participantId !== own.participantId);
  }
  if (!opponent) return;
  if (player.total !== opponent.total) return "Entscheidend waren die Punkte.";
  if (player.correct !== opponent.correct)
    return "Bei Punktgleichstand zählten mehr richtige Antworten.";
  if (player.timeout !== opponent.timeout)
    return "Weniger Zeitüberschreitungen gaben den Ausschlag.";
  if (player.correctTimeSumMs !== opponent.correctTimeSumMs)
    return "Entscheidend war die kürzere Gesamtzeit für richtige Antworten.";
  return;
}

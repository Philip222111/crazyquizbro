import { initialRating, type MatchTeam } from "@mindclash/shared/game";
import type { MatchPlacement } from "@mindclash/shared/scoring";
import { stateConflict } from "./domain.js";
import { rankScores } from "./scoring/calculation.js";
import type { ManagedMatch, Tx } from "./store.js";

export const matchTeam = (value: string | null): MatchTeam | undefined =>
  value === "A" || value === "B" ? value : undefined;

export async function assignTeams(
  tx: Tx,
  match: ManagedMatch,
  capacity: number,
) {
  const players = await tx.matchParticipant.findMany({
    where: { matchId: match.id, gamePhase: "READY", playerId: { not: null } },
    select: { id: true, playerId: true },
    orderBy: { id: "asc" },
  });
  if (players.length !== capacity) throw stateConflict();
  if (match.ranked) {
    const ratings = await tx.coreRating.findMany({
      where: {
        userId: {
          in: players.flatMap(({ playerId }) => (playerId ? [playerId] : [])),
        },
      },
    });
    const values = new Map(ratings.map(({ userId, value }) => [userId, value]));
    players.sort(
      (a, b) =>
        (values.get(b.playerId!) ?? initialRating) -
        (values.get(a.playerId!) ?? initialRating),
    );
  }
  const pattern = ["A", "B", "B", "A"] as const;
  for (const [index, player] of players.entries())
    await tx.matchParticipant.update({
      where: { id: player.id },
      data: { team: pattern[index % pattern.length] },
    });
}

type Entry = Omit<MatchPlacement, "outcome" | "placement">;
export function teamStandings(
  entries: (Entry & { team: MatchTeam })[],
): MatchPlacement[] {
  const totals = (["A", "B"] as const).map((team) =>
    entries
      .filter((entry) => entry.team === team)
      .reduce(
        (sum, entry) => ({
          participantId: team,
          total: sum.total + entry.total,
          correct: sum.correct + entry.correct,
          timeout: sum.timeout + entry.timeout,
          correctTimeSumMs: sum.correctTimeSumMs + entry.correctTimeSumMs,
        }),
        {
          participantId: team,
          total: 0,
          correct: 0,
          timeout: 0,
          correctTimeSumMs: 0,
        },
      ),
  );
  return rankScores(totals, true).flatMap(
    ({ participantId: team, outcome, placement }) =>
      entries
        .filter((entry) => entry.team === team)
        .map(
          ({ participantId, total, correct, timeout, correctTimeSumMs }) => ({
            participantId,
            total,
            correct,
            timeout,
            correctTimeSumMs,
            outcome,
            placement,
          }),
        ),
  );
}

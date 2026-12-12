import { pyramidRules } from "@mindclash/shared/game";
import type { Tx } from "./store.js";

export function pyramidVote(votes: readonly string[], correctOptionId: string) {
  const counts = new Map<string, number>();
  for (const vote of votes) counts.set(vote, (counts.get(vote) ?? 0) + 1);
  const correct = counts.get(correctOptionId) ?? 0;
  return (
    correct > 0 &&
    [...counts].every(
      ([optionId, count]) => optionId === correctOptionId || count < correct,
    )
  );
}

export async function pyramidProgress(
  tx: Tx,
  matchId: string,
  current: number,
) {
  const rounds = await tx.matchRound.findMany({
    where: { matchId, pyramidCleared: { not: null } },
    select: { number: true, pyramidCleared: true },
  });
  const cleared = rounds.filter(({ pyramidCleared }) => pyramidCleared).length;
  const tier = Math.floor(cleared / pyramidRules.questionsPerTier);
  return {
    cleared,
    points: pyramidRules.tiers[tier - 1]?.points ?? 0,
    roundCleared:
      rounds.find(({ number }) => number === current)?.pyramidCleared ?? null,
  };
}

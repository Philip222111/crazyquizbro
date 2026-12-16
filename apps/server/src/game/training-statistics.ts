import type { TrainingStatistics } from "@mindclash/shared/training";
import { trainingConfigSchema } from "@mindclash/shared/training";
import type { Tx } from "./store.js";

export async function trainingStatistics(
  tx: Tx,
  playerId: string,
): Promise<TrainingStatistics> {
  const completed = {
    playerId,
    match: { mode: "TRAINING", ranked: false, gamePhase: "COMPLETED" as const },
  };
  const [stats, last, outcomes, recentDuels, grouped] = await Promise.all([
    tx.matchParticipant.aggregate({
      where: completed,
      _count: true,
      _sum: { correctCount: true, wrongCount: true, timeoutCount: true },
      _max: { score: true, longestCombo: true },
    }),
    tx.matchParticipant.findFirst({
      where: completed,
      orderBy: { match: { endedAt: "desc" } },
      select: {
        score: true,
        outcome: true,
        correctCount: true,
        wrongCount: true,
        timeoutCount: true,
        match: { select: { id: true, endedAt: true, gameConfig: true } },
      },
    }),
    tx.matchParticipant.groupBy({
      by: ["outcome"],
      where: {
        ...completed,
        match: {
          ...completed.match,
          gameConfig: { path: ["trainingMode"], equals: "BOT_DUEL" },
        },
      },
      _count: true,
    }),
    tx.matchParticipant.findMany({
      where: {
        ...completed,
        match: {
          ...completed.match,
          gameConfig: { path: ["trainingMode"], equals: "BOT_DUEL" },
        },
      },
      select: { outcome: true },
      orderBy: { match: { endedAt: "desc" } },
      take: 5,
    }),
    tx.$queryRaw<
      {
        id: string;
        slug: string;
        name: string;
        difficulty: TrainingStatistics["difficulties"][number]["difficulty"];
        correct: number;
        total: number;
        duration: number;
        answered: number;
      }[]
    >`
      SELECT c.id, c.slug, c.name, mq.difficulty, count(*)::int AS total,
        count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT')::int AS correct,
        coalesce(sum(pa."responseTimeMs") FILTER (WHERE pa."gameOutcome" IN ('CORRECT','INCORRECT')),0)::double precision AS duration,
        count(*) FILTER (WHERE pa."gameOutcome" IN ('CORRECT','INCORRECT'))::int AS answered
      FROM "MatchParticipant" p JOIN "Match" m ON m.id = p."matchId"
      JOIN "PlayerAnswer" pa ON pa."participantId" = p.id
      JOIN "MatchQuestion" mq ON mq.id = pa."matchQuestionId"
      JOIN "MatchRound" r ON r.id = mq."roundId" JOIN "Category" c ON r."categoryId" = c.id
      WHERE p."playerId" = ${playerId}::uuid AND m.mode = 'TRAINING' AND NOT m.ranked
        AND m."gamePhase" = 'COMPLETED' AND pa."gameOutcome" IN ('CORRECT', 'INCORRECT', 'TIMEOUT')
      GROUP BY c.id,c.name,mq.difficulty ORDER BY c.name,mq.difficulty`,
  ]);
  const categories = new Map<
    string,
    TrainingStatistics["categories"][number]
  >();
  const difficulties = new Map<
    string,
    TrainingStatistics["difficulties"][number]
  >();
  let sum = 0;
  let answered = 0;
  for (const row of grouped) {
    const category = categories.get(row.id) ?? {
      id: row.id,
      slug: row.slug,
      name: row.name,
      correct: 0,
      total: 0,
    };
    const difficulty = difficulties.get(row.difficulty) ?? {
      difficulty: row.difficulty,
      correct: 0,
      total: 0,
    };
    category.correct += row.correct;
    category.total += row.total;
    difficulty.correct += row.correct;
    difficulty.total += row.total;
    categories.set(row.id, category);
    difficulties.set(row.difficulty, difficulty);
    sum += row.duration;
    answered += row.answered;
  }
  const correct = stats._sum.correctCount ?? 0,
    incorrect = stats._sum.wrongCount ?? 0,
    timeout = stats._sum.timeoutCount ?? 0;
  const rounds = correct + incorrect + timeout;
  const count = (outcome: string) =>
    outcomes.find((row) => row.outcome === outcome)?._count ?? 0;
  const lastOutcome = last?.outcome;
  const lastConfig = trainingConfigSchema.safeParse(last?.match.gameConfig);
  return {
    matches: stats._count,
    correct,
    incorrect,
    timeout,
    accuracy: rounds ? correct / rounds : null,
    averageMs: answered ? Math.round(sum / answered) : null,
    bestScore: stats._max.score ?? 0,
    longestCombo: stats._max.longestCombo ?? 0,
    wins: count("WON"),
    losses: count("LOST"),
    draws: count("DRAW"),
    duels: count("WON") + count("LOST") + count("DRAW"),
    recommendation:
      recentDuels.filter((row) => row.outcome === "LOST").length >= 3
        ? "easier"
        : recentDuels.filter((row) => row.outcome === "WON").length >= 3
          ? "harder"
          : null,
    latest:
      last?.match.endedAt &&
      (lastOutcome === "SOLO" ||
        lastOutcome === "WON" ||
        lastOutcome === "LOST" ||
        lastOutcome === "DRAW")
        ? {
            matchId: last.match.id,
            total: last.score,
            endedAt: last.match.endedAt.toISOString(),
            accuracy:
              last.correctCount /
              Math.max(
                1,
                last.correctCount + last.wrongCount + last.timeoutCount,
              ),
            outcome: lastOutcome,
          }
        : null,
    lastConfig: lastConfig.success ? lastConfig.data : null,
    categories: [...categories.values()],
    difficulties: [...difficulties.values()],
  };
}

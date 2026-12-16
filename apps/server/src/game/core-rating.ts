import { Prisma } from "@prisma/client";
import {
  initialRating,
  pyramidRules,
  type CoreLeaderboard,
  type CoreProgress,
  type CoreRank,
  type ModeStats,
} from "@mindclash/shared/game";
import type { MatchPlacement } from "@mindclash/shared/scoring";
import type { Tx } from "./store.js";

export async function rateMatch(
  tx: Tx,
  matchId: string,
  standings: MatchPlacement[],
) {
  const delta = new Map<string, number>();
  const players = await tx.matchParticipant.findMany({
    where: { matchId },
    select: { id: true, playerId: true, team: true },
    orderBy: { playerId: "asc" },
  });
  const eligiblePlayers = players.flatMap((player) =>
    player.playerId ? [{ ...player, playerId: player.playerId }] : [],
  );
  if (
    players.length < 2 ||
    eligiblePlayers.length !== players.length ||
    standings.length !== players.length
  )
    return delta;
  const legacy =
    players.length === 2 && players.every(({ team }) => team === null);
  const first = legacy
    ? eligiblePlayers.slice(0, 1)
    : eligiblePlayers.filter(({ team }) => team === "A");
  const second = legacy
    ? eligiblePlayers.slice(1)
    : eligiblePlayers.filter(({ team }) => team === "B");
  if (
    !first.length ||
    first.length !== second.length ||
    first.length * 2 !== players.length
  )
    return delta;
  const result = standings.find(
    ({ participantId }) => participantId === first[0]!.id,
  )?.outcome;
  if (!result || result === "SOLO") return delta;
  const ids = eligiblePlayers.map(({ playerId }) => playerId);
  const eligible = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "User" WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
      AND status = 'ACTIVE' AND "emailVerified" ORDER BY id FOR KEY SHARE`;
  if (eligible.length !== ids.length) return delta;
  for (const userId of ids)
    await tx.coreRating.upsert({
      where: { userId },
      create: { userId, value: initialRating },
      update: {},
    });
  const ratings = await tx.$queryRaw<{ userId: string; value: number }[]>`
    SELECT "userId", value FROM "CoreRating"
    WHERE "userId" IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
    ORDER BY "userId" FOR UPDATE`;
  const values = new Map(ratings.map(({ userId, value }) => [userId, value]));
  const firstRatings = first.map(({ playerId }) => values.get(playerId)!);
  const secondRatings = second.map(({ playerId }) => values.get(playerId)!);
  const average = (group: number[]) =>
    group.reduce((sum, value) => sum + value, 0) / group.length;
  const expected =
    1 / (1 + 10 ** ((average(secondRatings) - average(firstRatings)) / 400));
  const actual = result === "DRAW" ? 0.5 : result === "WON" ? 1 : 0;
  const change = Math.min(
    Math.min(...secondRatings),
    Math.max(-Math.min(...firstRatings), Math.round(32 * (actual - expected))),
  );
  const firstTeam = new Set(first.map(({ id }) => id));
  for (const { id, playerId } of eligiblePlayers) {
    const increment = firstTeam.has(id) ? change : -change;
    await tx.coreRating.update({
      where: { userId: playerId },
      data: { value: { increment }, matches: { increment: 1 } },
    });
    delta.set(id, increment);
  }
  return delta;
}

const rankingFor = (source: Prisma.Sql) => Prisma.sql`
  WITH ranked AS (
    SELECT r.*, u.id, u.username, p."displayName",
      (rank() OVER (ORDER BY value DESC))::int AS position
    FROM ${source} r
    JOIN "User" u ON u.id = r."userId"
    JOIN "PlayerProfile" p ON p."userId" = u.id
    JOIN "UserSettings" s ON s."userId" = u.id AND s."profileVisibility" = 'PUBLIC'
    WHERE u.status = 'ACTIVE' AND u."emailVerified" AND NOT u.guest AND r.matches > 0
  )`;

const ranking = rankingFor(Prisma.sql`"CoreRating"`);

// A draw counts as a played match, never as a win. A missing history has no rate.
const winRate = Prisma.sql`avg((mr.outcome = 'WON')::int)::float8`;
const rankedResults = Prisma.sql`
  FROM "Match" m
  JOIN "MatchResult" mr ON mr."matchId" = m.id
  JOIN "MatchParticipant" p ON p.id = mr."participantId" AND p."matchId" = m.id
  WHERE m.mode = 'RANKED' AND m.ranked AND m."gamePhase" = 'COMPLETED'
    AND p."playerId" IS NOT NULL`;

// Quarter boundaries are UTC and based on settlement, not signup or match start.
export async function seasonBoard(tx: Tx, now = new Date()) {
  const month = Math.floor(now.getUTCMonth() / 3) * 3;
  const start = new Date(Date.UTC(now.getUTCFullYear(), month, 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), month + 3, 1));
  const season = rankingFor(Prisma.sql`(
    SELECT p."playerId" AS "userId", COUNT(*)::int AS matches,
      (${initialRating} + SUM(mr."ratingDelta"))::int AS value,
      ${winRate} AS "winRate"
    ${rankedResults}
      AND m."endedAt" >= ${start} AND m."endedAt" < ${end}
    GROUP BY p."playerId"
  )`);
  return {
    start: start.toISOString(),
    end: end.toISOString(),
    rows: await topPlayers(tx, season, Prisma.sql`ranked."winRate"`),
  };
}

export function leaderboard(tx: Tx) {
  // Look up outcomes only for the displayed players, using the playerId index.
  return topPlayers(tx, ranking, Prisma.sql`(
    SELECT ${winRate} ${rankedResults} AND p."playerId" = ranked.id
  )`);
}

function topPlayers(tx: Tx, board: Prisma.Sql, rate: Prisma.Sql) {
  // The shared CTE filters private accounts before rank() so places have no gaps.
  return tx.$queryRaw<CoreLeaderboard>`
    ${board}
    SELECT position, value, matches, id, username, "displayName", ${rate} AS "winRate"
    FROM ranked
    ORDER BY position, ranked.id LIMIT 100`;
}

export function experience(correct: number) {
  const xp = correct * 10;
  const level = 1 + Math.floor(xp / 250);
  return { xp, level, nextLevel: level * 250 };
}

export async function progress(tx: Tx, id: string): Promise<CoreProgress> {
  const games = Prisma.sql`
    WITH own AS (
      SELECT m.id, m.mode, m."endedAt", m."gameConfig", mr.outcome, mr."scoreSummary", mr."ratingDelta", p.id AS participant
      FROM "MatchParticipant" p JOIN "Match" m ON m.id = p."matchId"
      JOIN "MatchResult" mr ON mr."matchId" = m.id AND mr."participantId" = p.id
      WHERE p."playerId" = ${id}::uuid AND m."gamePhase" = 'COMPLETED'
        AND m.mode IN ('RANKED', 'UNRANKED', 'TRAINING', 'PYRAMID')
    )`;
  const [ranks, stats, history, categories, totals, shows] = await Promise.all([
    tx.$queryRaw<
      CoreRank[]
    >`${ranking} SELECT value, matches, position FROM ranked WHERE id = ${id}::uuid`,
    tx.$queryRaw<
      (ModeStats & { mode: string | null })[]
    >`
      ${games} SELECT mode, count(*)::int AS matches,
        count(*) FILTER (WHERE outcome = 'WON')::int AS wins,
        count(*) FILTER (WHERE outcome = 'LOST')::int AS losses,
        round(100.0 * sum(("scoreSummary"->>'correct')::int) /
          nullif(sum(coalesce(("scoreSummary"->>'gradedRounds')::int, ("gameConfig"->>'questionCount')::int)), 0))::int AS accuracy
      FROM own GROUP BY GROUPING SETS ((), (mode))`,
    tx.$queryRaw<
      (Omit<CoreProgress["history"][number], "endedAt"> & { endedAt: Date })[]
    >`
      ${games} SELECT id AS "matchId", "endedAt", outcome,
        CASE WHEN mode = 'TRAINING' AND "gameConfig"->>'trainingMode' NOT IN ('BOT_DUEL', 'BOT_ARENA') THEN 'SOLO' ELSE mode END AS mode,
        coalesce(CASE WHEN mode = 'PYRAMID' THEN (
          SELECT (ARRAY[${Prisma.join(pyramidRules.tiers.map(({ points }) => points))}]::int[])[(count(*) / ${pyramidRules.questionsPerTier})::int]
          FROM "MatchRound" r WHERE r."matchId" = own.id AND r."pyramidCleared"
        ) ELSE ("scoreSummary"->>'total')::int END, 0)::int AS total,
        CASE WHEN mode = 'RANKED' THEN "ratingDelta" ELSE NULL END AS "ratingDelta"
      FROM own ORDER BY "endedAt" DESC, id LIMIT 20`,
    tx.$queryRaw<CoreProgress["categories"]>`
      ${games} SELECT c.id, c.slug, c.name, count(*)::int AS total,
        count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT')::int AS correct
      FROM own JOIN "PlayerAnswer" pa ON pa."participantId" = own.participant AND pa."matchId" = own.id
      JOIN "MatchQuestion" mq ON mq.id = pa."matchQuestionId"
      JOIN "MatchRound" r ON r.id = mq."roundId"
      JOIN "Category" topic ON topic.id = r."categoryId"
      JOIN "Category" c ON c.id = coalesce(topic."parentId",topic.id)
      WHERE pa.attempt = 1 AND pa."gameOutcome" IN ('CORRECT', 'INCORRECT', 'TIMEOUT')
      GROUP BY c.id
      ORDER BY count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT')::numeric / count(*) DESC, total DESC, c.id`,
    tx.$queryRaw<{correct:number; best:number}[]>`
      ${games} SELECT coalesce(sum(("scoreSummary"->>'correct')::int),0)::int AS correct,
        coalesce(max(("scoreSummary"->>'longestCombo')::int),0) AS best FROM own`,
    tx.$queryRaw<{correct:number; best:number}[]>`
      SELECT coalesce(sum((entry->>'correct')::int),0)::int AS correct,
        coalesce(max((entry->>'reached')::int),0) AS best
      FROM "QuizshowSeat" s JOIN "QuizshowResult" qr ON qr."roomId"=s."roomId"
      CROSS JOIN LATERAL jsonb_array_elements(qr.standings) entry
      WHERE s."userId"=${id}::uuid AND entry->>'id'=s.id::text`,
  ]);
  function summary(mode: string | null): ModeStats {
    const row = stats.find((item) => item.mode === mode);
    return {
      matches: row?.matches ?? 0, wins: row?.wins ?? 0,
      losses: row?.losses ?? 0, accuracy: row?.accuracy ?? null,
    };
  }
  const correct = totals[0]!.correct + shows[0]!.correct;
  return {
    ...summary(null),
    milestones:{correct, bestCombo:Math.max(totals[0]!.best, shows[0]!.best), worlds:categories.length,
      pyramid:shows[0]!.best, ...experience(correct)},
    byMode: { ranked: summary("RANKED"), unranked: summary("UNRANKED") },
    rank: ranks[0] ?? null,
    history: history.map((row) => ({
      ...row,
      endedAt: row.endedAt.toISOString(),
    })),
    categories,
  };
}

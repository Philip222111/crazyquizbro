import { Prisma } from "@prisma/client";
import {
  initialRating,
  categorySampleSize,
  pyramidRules,
  type CoreLeaderboard,
  type CoreProgress,
  type CoreRank,
  type ModeStats,
  type ProgressSummary,
} from "@mindclash/shared/game";
import type { MatchPlacement } from "@mindclash/shared/scoring";
import type { Tx } from "./store.js";

export async function rateMatch(
  tx: Tx,
  matchId: string,
  standings: MatchPlacement[],
) {
  const delta = new Map<string, { before: number; change: number }>();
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
    delta.set(id, { before: values.get(playerId)!, change: increment });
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
const record = Prisma.sql`
  avg((mr.outcome = 'WON')::int)::float8 AS "winRate",
  CASE WHEN count(*) > 0 THEN jsonb_build_object(
    'wins', count(*) FILTER (WHERE mr.outcome = 'WON'),
    'draws', count(*) FILTER (WHERE mr.outcome = 'DRAW'),
    'losses', count(*) FILTER (WHERE mr.outcome = 'LOST')
  ) END AS outcomes`;
const rankedResults = Prisma.sql`
  FROM "Match" m
  JOIN "MatchResult" mr ON mr."matchId" = m.id
  JOIN "MatchParticipant" p ON p.id = mr."participantId" AND p."matchId" = m.id
  WHERE m.mode = 'RANKED' AND m.ranked AND m."gamePhase" = 'COMPLETED'
    AND p."playerId" IS NOT NULL`;

// Quarter boundaries are UTC and based on settlement, not signup or match start.
export async function seasonBoard(tx: Tx, now = new Date(), userId?: string) {
  const month = Math.floor(now.getUTCMonth() / 3) * 3;
  const start = new Date(Date.UTC(now.getUTCFullYear(), month, 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), month + 3, 1));
  const season = rankingFor(Prisma.sql`(
    SELECT p."playerId" AS "userId", COUNT(*)::int AS matches,
      (${initialRating} + SUM(mr."ratingDelta"))::int AS value,
      ${record}
    ${rankedResults}
      AND m."endedAt" >= ${start} AND m."endedAt" < ${end}
    GROUP BY p."playerId"
  )`);
  // The extra row comes from the very same filtered, ranked snapshot. Ties
  // share position, and only the stable ID order determines the 100-row cutoff.
  const rows = await tx.$queryRaw<CoreLeaderboard>`
    ${season}, ordered AS (
      SELECT *, row_number() OVER (ORDER BY position, id) AS ordinal FROM ranked
    )
    SELECT position, value, matches, id, username, "displayName", "winRate", outcomes
    FROM ordered WHERE ordinal <= 100 OR id = ${userId ?? null}::uuid
    ORDER BY ordinal`;
  return {
    start: start.toISOString(),
    end: end.toISOString(),
    rows: rows.slice(0, 100),
    ...(userId ? { own: rows.find((row) => row.id === userId) ?? null } : {}),
  };
}

export function leaderboard(tx: Tx) {
  // Restrict history lookups to the displayed rows before counting outcomes.
  return tx.$queryRaw<CoreLeaderboard>`
    ${ranking}, listed AS (
      SELECT * FROM ranked ORDER BY position, id LIMIT 100
    )
    SELECT position, value, matches, id, username, "displayName", summary.*
    FROM listed CROSS JOIN LATERAL (
      SELECT ${record} ${rankedResults} AND p."playerId" = listed.id
    ) summary ORDER BY position, id`;
}

export function experience(correct: number) {
  const xp = correct * 10;
  const level = 1 + Math.floor(xp / 250);
  return { xp, level, nextLevel: level * 250 };
}

const ownGames = (id: string) => Prisma.sql`
    WITH own AS (
      SELECT m.id, m.mode, m."endedAt", m."gameConfig", mr.outcome, mr."scoreSummary", mr."ratingDelta", p.id AS participant
      FROM "MatchParticipant" p JOIN "Match" m ON m.id = p."matchId"
      JOIN "MatchResult" mr ON mr."matchId" = m.id AND mr."participantId" = p.id
      WHERE p."playerId" = ${id}::uuid AND m."gamePhase" = 'COMPLETED'
        AND m.mode IN ('RANKED', 'UNRANKED', 'TRAINING', 'PYRAMID')
    )`;
export async function progressSummary(
  tx: Tx,
  id: string,
): Promise<ProgressSummary> {
  const games = ownGames(id);
  const [ranks, stats] = await Promise.all([
    tx.$queryRaw<
      (Omit<CoreRank, "position"> & { position: number | null })[]
    >`${ranking}
      SELECT own.value, own.matches, ranked.position
      FROM "CoreRating" own LEFT JOIN ranked ON ranked.id = own."userId"
      WHERE own."userId" = ${id}::uuid AND own.matches > 0`,
    tx.$queryRaw<(ModeStats & { mode: string | null })[]>`
      ${games} SELECT mode, count(*)::int AS matches,
        count(*) FILTER (WHERE outcome = 'WON')::int AS wins,
        count(*) FILTER (WHERE outcome = 'LOST')::int AS losses,
        round(100.0 * sum(("scoreSummary"->>'correct')::int) /
          nullif(sum(coalesce(("scoreSummary"->>'gradedRounds')::int, ("gameConfig"->>'questionCount')::int)), 0))::int AS accuracy
      FROM own GROUP BY GROUPING SETS ((), (mode))`,
  ]);
  function summary(mode: string | null): ModeStats {
    const row = stats.find((item) => item.mode === mode);
    return {
      matches: row?.matches ?? 0,
      wins: row?.wins ?? 0,
      losses: row?.losses ?? 0,
      accuracy: row?.accuracy ?? null,
    };
  }
  const rating = ranks[0];
  return {
    ...summary(null),
    byMode: { ranked: summary("RANKED"), unranked: summary("UNRANKED") },
    rank: rating?.position ? { ...rating, position: rating.position } : null,
    savedRating: rating?.value ?? null,
  };
}

export async function progress(tx: Tx, id: string): Promise<CoreProgress> {
  const games = ownGames(id);
  const [summary, history, categories, totals, shows] = await Promise.all([
    progressSummary(tx, id),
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
      ORDER BY (count(*) >= ${categorySampleSize}) DESC, count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT')::numeric / count(*) DESC, total DESC, c.id`,
    tx.$queryRaw<{ correct: number; best: number }[]>`
      ${games} SELECT coalesce(sum(("scoreSummary"->>'correct')::int),0)::int AS correct,
        coalesce(max(("scoreSummary"->>'longestCombo')::int),0) AS best FROM own`,
    tx.$queryRaw<CoreProgress["quizshow"][]>`
      SELECT count(*)::int AS matches, coalesce(sum((entry->>'correct')::int),0)::int AS correct,
        coalesce(max((entry->>'reached')::int),0) AS reached,
        coalesce(max((entry->>'secured')::int),0) AS secured
      FROM "QuizshowSeat" s JOIN "QuizshowResult" qr ON qr."roomId"=s."roomId"
      CROSS JOIN LATERAL jsonb_array_elements(qr.standings) entry
      WHERE s."userId"=${id}::uuid AND entry->>'id'=s.id::text`,
  ]);
  const correct = totals[0]!.correct + shows[0]!.correct;
  return {
    ...summary,
    quizshow: shows[0]!,
    milestones: {
      correct,
      bestCombo: totals[0]!.best,
      worlds: categories.length,
      pyramid: shows[0]!.reached,
      ...experience(correct),
    },
    history: history.map((row) => ({
      ...row,
      endedAt: row.endedAt.toISOString(),
    })),
    categories,
  };
}

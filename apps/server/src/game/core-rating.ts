import { Prisma } from "@prisma/client";
import {
  initialRating,
  type CoreProgress,
  type CoreRank,
} from "@mindclash/shared/game";
import type { MatchPlacement } from "@mindclash/shared/scoring";
import type { Tx } from "./store.js";

export async function rateDuel(
  tx: Tx,
  matchId: string,
  standings: MatchPlacement[],
) {
  const delta = new Map<string, number>();
  const players = await tx.matchParticipant.findMany({
    where: { matchId },
    select: { id: true, playerId: true },
    orderBy: { playerId: "asc" },
  });
  const [one, two] = players;
  if (
    players.length !== 2 ||
    standings.length !== 2 ||
    !one?.playerId ||
    !two?.playerId
  )
    return delta;
  const result = standings.find(
    ({ participantId }) => participantId === one.id,
  )?.outcome;
  if (!result || result === "SOLO") return delta;
  const ids = [one.playerId, two.playerId];
  const eligible = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "User" WHERE id IN (${Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`))})
      AND status = 'ACTIVE' AND "emailVerified" ORDER BY id FOR KEY SHARE`;
  if (eligible.length !== 2) return delta;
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
  const first = ratings.find(({ userId }) => userId === one.playerId)!.value;
  const second = ratings.find(({ userId }) => userId === two.playerId)!.value;
  const expected = 1 / (1 + 10 ** ((second - first) / 400));
  const actual = result === "DRAW" ? 0.5 : result === "WON" ? 1 : 0;
  const change = Math.min(
    second,
    Math.max(-first, Math.round(32 * (actual - expected))),
  );
  await tx.coreRating.update({
    where: { userId: one.playerId },
    data: { value: { increment: change }, matches: { increment: 1 } },
  });
  await tx.coreRating.update({
    where: { userId: two.playerId },
    data: { value: { decrement: change }, matches: { increment: 1 } },
  });
  delta.set(one.id, change);
  delta.set(two.id, -change);
  return delta;
}

const ranking = Prisma.sql`
  WITH ranked AS (
    SELECT r."userId" AS id, value, matches, u.username, p."displayName",
      (s."profileVisibility" = 'PUBLIC') AS public,
      (rank() OVER (ORDER BY value DESC))::int AS position
    FROM "CoreRating" r
    JOIN "User" u ON u.id = r."userId"
    JOIN "PlayerProfile" p ON p."userId" = u.id
    LEFT JOIN "UserSettings" s ON s."userId" = u.id
    WHERE u.status = 'ACTIVE' AND u."emailVerified" AND r.matches > 0
  )`;

export function leaderboard(tx: Tx) {
  return tx.$queryRaw<
    (CoreRank & { id: string; username: string; displayName: string })[]
  >`
    ${ranking} SELECT id, username, "displayName", value, matches, position FROM ranked
    WHERE public ORDER BY position, username LIMIT 100`;
}

export async function progress(tx: Tx, id: string): Promise<CoreProgress> {
  const games = Prisma.sql`
    WITH own AS (
      SELECT m.id, m.mode, m."endedAt", m."gameConfig", mr.outcome, mr."scoreSummary", mr."ratingDelta", p.id AS participant
      FROM "MatchParticipant" p JOIN "Match" m ON m.id = p."matchId"
      JOIN "MatchResult" mr ON mr."matchId" = m.id AND mr."participantId" = p.id
      WHERE p."playerId" = ${id}::uuid AND m."gamePhase" = 'COMPLETED'
        AND m.mode IN ('RANKED', 'UNRANKED', 'TRAINING')
    )`;
  const [ranks, stats, history, categories] = await Promise.all([
    tx.$queryRaw<
      CoreRank[]
    >`${ranking} SELECT value, matches, position FROM ranked WHERE id = ${id}::uuid`,
    tx.$queryRaw<
      {
        matches: number;
        wins: number;
        losses: number;
        accuracy: number | null;
      }[]
    >`
      ${games} SELECT count(*)::int AS matches,
        count(*) FILTER (WHERE outcome = 'WON')::int AS wins,
        count(*) FILTER (WHERE outcome = 'LOST')::int AS losses,
        round(100.0 * sum(("scoreSummary"->>'correct')::int) /
          nullif(sum(("gameConfig"->>'questionCount')::int), 0))::int AS accuracy
      FROM own`,
    tx.$queryRaw<
      (Omit<CoreProgress["history"][number], "endedAt"> & { endedAt: Date })[]
    >`
      ${games} SELECT id AS "matchId", "endedAt", outcome,
        CASE WHEN mode = 'TRAINING' AND "gameConfig"->>'trainingMode' NOT IN ('BOT_DUEL', 'BOT_ARENA') THEN 'SOLO' ELSE mode END AS mode,
        coalesce(("scoreSummary"->>'total')::int, 0) AS total,
        CASE WHEN mode = 'RANKED' THEN "ratingDelta" ELSE NULL END AS "ratingDelta"
      FROM own ORDER BY "endedAt" DESC, id LIMIT 20`,
    tx.$queryRaw<CoreProgress["categories"]>`
      ${games} SELECT c.id, c.slug, c.name, count(*)::int AS total,
        count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT')::int AS correct
      FROM own JOIN "PlayerAnswer" pa ON pa."participantId" = own.participant AND pa."matchId" = own.id
      JOIN "MatchQuestion" mq ON mq.id = pa."matchQuestionId"
      JOIN "MatchRound" r ON r.id = mq."roundId"
      JOIN "Category" c ON c.id = r."categoryId"
      WHERE pa.attempt = 1 AND pa."gameOutcome" IN ('CORRECT', 'INCORRECT', 'TIMEOUT')
      GROUP BY c.id HAVING count(*) FILTER (WHERE pa."gameOutcome" = 'CORRECT') > 0
      ORDER BY correct DESC, total ASC, c.id LIMIT 3`,
  ]);
  return {
    ...stats[0]!,
    rank: ranks[0] ?? null,
    history: history.map((row) => ({
      ...row,
      endedAt: row.endedAt.toISOString(),
    })),
    categories,
  };
}

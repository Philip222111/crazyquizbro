import { Prisma } from "@prisma/client";
import { profileDefaults } from "@mindclash/shared";
import type { CoreFriend } from "@mindclash/shared/game";
import { experience } from "./core-rating.js";
import type { Tx } from "./store.js";

// Called only with accepted friends from the same repeatable-read snapshot.
// Keep session times, match identifiers and individual results on the server.
export async function addFriendDetails(
  tx: Tx,
  friends: CoreFriend[],
  now: Date,
) {
  if (!friends.length) return;
  const recent = new Date(now.getTime() - 120_000);
  const ids = friends.map(({ id }) => Prisma.sql`${id}::uuid`);
  const rows = await tx.$queryRaw<
    {
      id: string;
      avatar: string | null;
      online: boolean;
      busy: boolean;
      correct: number;
    }[]
  >`
    WITH visible AS (
      SELECT p."userId" AS id, p."avatarRef" AS avatar
      FROM "PlayerProfile" p JOIN "UserSettings" u ON u."userId" = p."userId"
      WHERE p."userId" IN (${Prisma.join(ids)}) AND u."profileVisibility" = 'PUBLIC'
    ), games AS (
      SELECT p."playerId" AS id,
        bool_or(m.mode IN ('RANKED','UNRANKED','PYRAMID') AND m."gameDueAt" IS NOT NULL) AS busy,
        sum((r."scoreSummary"->>'correct')::int) FILTER (WHERE m."gamePhase" = 'COMPLETED') AS correct
      FROM visible v JOIN "MatchParticipant" p ON p."playerId" = v.id
      JOIN "Match" m ON m.id = p."matchId"
      LEFT JOIN "MatchResult" r ON r."matchId" = m.id AND r."participantId" = p.id
      WHERE m.mode IN ('RANKED','UNRANKED','TRAINING','PYRAMID')
      GROUP BY p."playerId"
    ), shows AS (
      SELECT v.id, sum((entry->>'correct')::int) AS correct
      FROM visible v JOIN "QuizshowSeat" s ON s."userId" = v.id
      JOIN "QuizshowResult" q ON q."roomId" = s."roomId"
      CROSS JOIN LATERAL jsonb_array_elements(q.standings) entry
      WHERE entry->>'id' = s.id::text GROUP BY v.id
    )
    SELECT v.*, coalesce(g.busy, false) AS busy,
      (coalesce(g.correct, 0) + coalesce(q.correct, 0))::int AS correct,
      EXISTS(SELECT 1 FROM "AuthenticationSession" a WHERE a."userId" = v.id
        AND a."expiresAt" > ${now} AND a."lastSeenAt" >= ${recent}) AS online
    FROM visible v LEFT JOIN games g ON g.id = v.id LEFT JOIN shows q ON q.id = v.id`;
  const details = new Map(rows.map((row) => [row.id, row]));
  for (const friend of friends) {
    const row = details.get(friend.id);
    if (row)
      friend.details = {
        avatar: row.avatar ?? profileDefaults.avatar,
        level: experience(row.correct).level,
        status: row.busy ? "busy" : row.online ? "online" : "offline",
      };
  }
}

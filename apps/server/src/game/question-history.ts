import { Prisma } from "@prisma/client";

export const repeatWindow = 1000;
export const variantWindow = 50;

// Rank each person's distinct facts BEFORE merging players or filtering by
// language, subject or difficulty. A prolific opponent cannot evict my history.
export function questionHistory(members: string[]) {
  if (!members.length)
    return Prisma.sql`SELECT NULL::text AS canonical,
    NULL::timestamptz AS seen, NULL::bigint AS recency WHERE false`;
  const ids = [...new Set(members)].sort();
  return Prisma.sql`
    WITH exposures AS (
      SELECT p."playerId" AS person,
        coalesce(qa."canonicalId"::text, mq.snapshot->>'canonicalId',
                 old."originalId"::text, mq."questionId"::text) AS canonical,
        mr."startedAt" AS opened
      FROM "MatchParticipant" p
      JOIN "MatchRound" mr ON mr."matchId"=p."matchId" AND mr."startedAt" IS NOT NULL
      JOIN "MatchQuestion" mq ON mq."roundId"=mr.id
      JOIN "Question" old ON old.id=mq."questionId"
      LEFT JOIN "QuestionCanonicalAlias" qa
        ON qa."questionId"=mq."questionId" AND qa.version=mq."questionVersion"
      WHERE p."playerId"=ANY(${ids}::uuid[]) AND p."joinedAt" IS NOT NULL
      UNION ALL
      SELECT "userId", canonical::text, "seenAt"
      FROM "QuizshowExposure" WHERE "userId"=ANY(${ids}::uuid[])
    ), personal AS (
      SELECT person, canonical, max(opened) AS seen,
        row_number() OVER (PARTITION BY person ORDER BY max(opened) DESC, canonical) AS recency
      FROM exposures GROUP BY person, canonical
    )
    SELECT canonical, max(seen) AS seen, min(recency) AS recency
    FROM personal GROUP BY canonical`;
}

// Quizshow questions are held in room JSON, not MatchRound. Record just the
// shown fact, in the same transaction as opening the question or using a swap.
export async function rememberShowFact(
  tx: Prisma.TransactionClient,
  users: string[],
  canonical: string,
  now: Date,
) {
  if (!users.length) return;
  await tx.$executeRaw`
    INSERT INTO "QuizshowExposure" ("userId", canonical, "seenAt")
    SELECT id, ${canonical}::uuid, ${now}
    FROM "User" WHERE id=ANY(${users}::uuid[]) AND status <> 'ANONYMIZED'
    ORDER BY id FOR KEY SHARE
    ON CONFLICT ("userId", canonical) DO UPDATE
    SET "seenAt"=greatest("QuizshowExposure"."seenAt", excluded."seenAt")`;
}

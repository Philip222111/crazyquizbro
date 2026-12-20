import { Prisma } from "@prisma/client";

// Only completed, personal answers can change the schedule. Use absolute UTC
// durations so a change of timezone cannot move the next practice date.
export function dueFacts(player: string, now: Date) {
  return Prisma.sql`
 WITH attempts AS (
 SELECT coalesce(qa."canonicalId"::text,mq.snapshot->>'canonicalId',q."originalId"::text,q.id::text) AS fact,
 m."endedAt" AS ended, pa."gameOutcome" AS result, pa.id
 FROM "MatchParticipant" p JOIN "Match" m ON m.id=p."matchId"
 JOIN "PlayerAnswer" pa ON pa."participantId"=p.id AND pa."matchId"=m.id
 JOIN "MatchQuestion" mq ON mq.id=pa."matchQuestionId"
 JOIN "Question" q ON q.id=mq."questionId"
 LEFT JOIN "QuestionCanonicalAlias" qa ON qa."questionId"=q.id AND qa.version=mq."questionVersion"
 WHERE p."playerId"=${player}::uuid AND pa.attempt=1 AND m."gamePhase"='COMPLETED'
 AND p."gamePhase"='FINISHED' AND m.mode IN ('TRAINING','RANKED','UNRANKED')
 AND pa."gameOutcome" IN ('CORRECT','INCORRECT','TIMEOUT') AND m."endedAt"<=${now}
 ), history AS (
 SELECT *,row_number() OVER(PARTITION BY fact ORDER BY ended DESC,id DESC) AS position
 FROM attempts
 ), schedule AS (
 SELECT fact,max(ended) AS last_seen,min(position) FILTER(WHERE result<>'CORRECT') AS last_error
 FROM history GROUP BY fact
 )
 SELECT fact FROM schedule WHERE last_error=1
 OR (last_error=2 AND last_seen+interval '24 hours'<=${now})
 OR (last_error=3 AND last_seen+interval '72 hours'<=${now})
 OR (last_error=4 AND last_seen+interval '168 hours'<=${now})`;
}

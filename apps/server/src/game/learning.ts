import { initialRating } from "@mindclash/shared/game";
import { Prisma } from "@prisma/client";
import { learningSchema, type Learning } from "@mindclash/shared/learning";
import type { Tx } from "./store.js";
import { familyGroups } from "./question-diversity.js";

const dayMs = 86400000;
export function goalPeriods(now: Date) {
  const day = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  return {
    day,
    week: new Date(+day - ((day.getUTCDay() + 6) % 7) * dayMs),
    season: new Date(
      Date.UTC(now.getUTCFullYear(), 3 * Math.floor(now.getUTCMonth() / 3), 1),
    ),
    month: new Date(+day - 29 * dayMs),
  };
}
export function mastered(w: {
  sessions: number;
  facts: number;
  correct: number;
  families: number;
}) {
  return w.sessions >= 3 && w.families >= 10 && w.correct * 5 >= w.facts * 4;
}
export function rankTrend(
  after: number | null,
  matches: number,
  delta: number,
) {
  return after === null
    ? null
    : { matches, before: after - delta, after, delta };
}

// Rebuild from final, player-scoped results only. No separate counter that can
// drift on a retry or survive the anonymisation of the underlying participant.
export async function learning(
  tx: Tx,
  user: string,
  now: Date,
): Promise<Learning> {
  const { day, week, season, month } = goalPeriods(now);
  const games = Prisma.sql`
 SELECT m.id,m.mode,jsonb_build_array(m."ruleVersion",m."scoringVersion") AS rules,m."endedAt" AS ended,m."gameConfig" AS cfg,p.id AS participant,
 p.score, p."correctCount" AS correct,p."wrongCount" AS wrong,p."timeoutCount" AS expired,
 mr."ratingDelta" AS delta,mr.outcome
 FROM "MatchParticipant" p JOIN "Match" m ON m.id=p."matchId"
 JOIN "MatchResult" mr ON mr."matchId"=m.id AND mr."participantId"=p.id
 WHERE p."playerId"=${user}::uuid AND p."gamePhase"='FINISHED' AND m."gamePhase"='COMPLETED'
 AND m.mode IN ('TRAINING','RANKED','UNRANKED') AND m."endedAt"<=${now}`;
  const [counts] = await tx.$queryRaw<
    {
      today: number;
      days: number;
      perfect: number;
      wins: number;
      rating: number | null;
      wm: number;
      wd: number;
      mm: number;
      md: number;
      sm: number;
      sd: number;
    }[]
  >`
 WITH g AS (${games})
 SELECT count(*) FILTER(WHERE ended>=${day})::int AS today,
 count(DISTINCT (ended AT TIME ZONE 'UTC')::date) FILTER(WHERE ended>=${week})::int AS days,
 count(*) FILTER(WHERE correct>=5 AND wrong+expired=0)::int AS perfect,
 count(*) FILTER(WHERE ended>=${season} AND mode='RANKED' AND outcome='WON')::int AS wins,
 (SELECT value FROM "CoreRating" WHERE "userId"=${user}::uuid AND matches>0) AS rating,
 count(*) FILTER(WHERE mode='RANKED' AND ended>=${week})::int AS wm,
 coalesce(sum(delta) FILTER(WHERE mode='RANKED' AND ended>=${week}),0)::int AS wd,
 count(*) FILTER(WHERE mode='RANKED' AND ended>=${month})::int AS mm,
 coalesce(sum(delta) FILTER(WHERE mode='RANKED' AND ended>=${month}),0)::int AS md,
 count(*) FILTER(WHERE mode='RANKED' AND ended>=${season})::int AS sm,
 coalesce(sum(delta) FILTER(WHERE mode='RANKED' AND ended>=${season}),0)::int AS sd
 FROM g`;
  if (!counts) throw new Error("Missing aggregate");
  const [show] = await tx.$queryRaw<
    { roomId: string; run: number; improved: boolean; reached: number }[]
  >`
 WITH own AS (
 SELECT qr."roomId",qr.run,qr."endedAt",entry->'rules' AS rules,(entry->>'reached')::int AS reached
 FROM "QuizshowSeat" s JOIN "QuizshowResult" qr ON qr."roomId"=s."roomId"
 CROSS JOIN LATERAL jsonb_array_elements(qr.standings) entry
 WHERE s."userId"=${user}::uuid AND entry->>'id'=s.id::text AND entry ? 'rules' AND qr."endedAt"<=${now}
 ), peers AS (
 SELECT *,max(reached) OVER(ORDER BY "endedAt","roomId",run ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS prior
 FROM own WHERE rules=(SELECT rules FROM own ORDER BY "endedAt" DESC,"roomId" DESC,run DESC LIMIT 1)
 )
 SELECT "roomId",run,reached,prior IS NOT NULL AND reached>prior AS improved
 FROM peers ORDER BY reached DESC,"endedAt","roomId",run LIMIT 1`;
  const records = await tx.$queryRaw<Learning["records"]>`
 WITH g AS (${games}), scores AS (
 SELECT *, max(score) OVER (PARTITION BY mode, rules, cfg-'language'-'autoStart'-'lobby'
 ORDER BY ended,id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) AS prior
 FROM g WHERE cfg IS NOT NULL AND cfg ? 'answerMs' AND cfg ? 'questionCount'
 ), latest AS (SELECT DISTINCT ON (mode) mode, rules, cfg FROM scores ORDER BY mode,ended DESC,id DESC)
 SELECT DISTINCT ON (s.mode) s.mode,s.id AS "matchId",s.score,(s.cfg->>'questionCount')::int AS count,
 (s.cfg->>'answerMs')::int/1000 AS seconds, s.prior IS NOT NULL AND s.score>s.prior AS improved,
 (s.cfg->>'capacity')::int/2 AS "teamSize"
 FROM scores s JOIN latest l ON s.mode=l.mode AND s.rules=l.rules AND s.cfg-'language'-'autoStart'-'lobby'=l.cfg-'language'-'autoStart'-'lobby'
 ORDER BY s.mode,s.score DESC,s.ended,s.id`;
  const answers = Prisma.sql`
 SELECT g.mode,g.cfg,g.ended,g.id AS session,pa."responseTimeMs" AS ms,pa."gameOutcome" AS outcome,
 coalesce(c."parentId",c.id) AS world,c.id AS topic,
 coalesce(qa."canonicalId"::text, mq.snapshot->>'canonicalId',q."originalId"::text,mq."questionId"::text) AS fact
 FROM (${games}) g JOIN "PlayerAnswer" pa ON pa."participantId"=g.participant AND pa."matchId"=g.id
 JOIN "MatchQuestion" mq ON mq.id=pa."matchQuestionId"
 JOIN "Question" q ON q.id=mq."questionId" JOIN "MatchRound" r ON r.id=mq."roundId"
 JOIN "Category" c ON c.id=r."categoryId"
 LEFT JOIN "QuestionCanonicalAlias" qa ON qa."questionId"=mq."questionId" AND qa.version=mq."questionVersion"
 WHERE pa.attempt=1 AND pa."gameOutcome" IN ('CORRECT','INCORRECT','TIMEOUT')`;
  const worlds = await tx.$queryRaw<
    (Omit<Learning["worlds"][number], "last" | "mastered"> & { last: Date })[]
  >`
 WITH answers AS (${answers}), ranked AS (
 SELECT *,row_number() OVER(PARTITION BY fact ORDER BY ended DESC,session DESC) AS latest FROM answers
 ), families AS (SELECT key,value FROM jsonb_each_text(${familyGroups}::jsonb))
 SELECT c.id,c.slug,c.name,count(DISTINCT session)::int AS sessions, count(DISTINCT topic)::int AS topics, max(ended) AS last,
 count(*) FILTER(WHERE latest=1)::int AS facts,
 count(*) FILTER(WHERE latest=1 AND outcome='CORRECT')::int AS correct,
 count(DISTINCT coalesce(f.value,a.fact)) FILTER(WHERE latest=1)::int AS families
 FROM ranked a JOIN "Category" c ON c.id=a.world
 LEFT JOIN families f ON f.key=left(encode(sha256(convert_to('mc-family-v1/'||a.fact,'UTF8')),'hex'),20)
 GROUP BY c.id HAVING count(*) FILTER(WHERE latest=1)>0 ORDER BY c.slug`;
  const pace = await tx.$queryRaw<Learning["pace"]>`
 WITH a AS (${answers})
 SELECT coalesce(cfg->>'trainingMode',mode) AS mode,(cfg->>'answerMs')::int/1000 AS seconds,
 count(*) FILTER(WHERE outcome<>'TIMEOUT')::int AS answered,
 count(*) FILTER(WHERE outcome='INCORRECT')::int AS incorrect,
 count(*) FILTER(WHERE outcome='TIMEOUT')::int AS timeouts,
 percentile_disc(0.5) WITHIN GROUP (ORDER BY ms) FILTER(WHERE outcome<>'TIMEOUT')::int AS median
 FROM a WHERE ended>=${month} AND cfg->>'answerMs' IS NOT NULL GROUP BY 1,2 ORDER BY 1,2`;
  return learningSchema.parse({
    schemaVersion: 1,
    asOf: now.toISOString(),
    today: counts.today,
    weekDays: counts.days,
    weekWorlds: worlds.filter((w) => w.last >= week).length,
    perfect: counts.perfect,
    seasonWins: counts.wins,
    pyramid: show?.reached ?? 0,
    pyramidBest: show ?? null,
    records,
    pace,
    trends: {
      week: rankTrend(counts.rating, counts.wm, counts.wd),
      month: rankTrend(counts.rating, counts.mm, counts.md),
      season: rankTrend(
        counts.sm ? initialRating + counts.sd : null,
        counts.sm,
        counts.sd,
      ),
    },
    worlds: worlds.map((w) => ({
      ...w,
      last: w.last.toISOString(),
      mastered: mastered(w),
    })),
  });
}

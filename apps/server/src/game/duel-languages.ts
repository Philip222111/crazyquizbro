import { Prisma } from "@prisma/client";
import type { Locale } from "@mindclash/shared";
import { ApiException } from "../common/errors.js";
import {
  categories,
  releaseFields,
  eligibleReleases,
  timedQuestion,
} from "./questions.js";
import { questionHandlers } from "./domain.js";
import type { Tx } from "./store.js";

export type DuelLanguages = Map<string, Locale>;

// Materialise only the local display data for each non-base participant.
// Positional row IDs are local. The canonical answer IDs are fixed by the
// publication guard and the shuffled order is already pinned on MatchQuestion.
export async function pinTranslations(
  tx: Tx,
  matchId: string,
  now: Date,
  base: Locale,
  choices: DuelLanguages,
  count: number,
) {
  const others = [...choices].filter(([, code]) => code !== base);
  if (!others.length) return;
  const rows = await tx.$queryRaw<
    {
      slot: string;
      participant: string;
      language: Locale;
      id: string;
      version: number;
      display: Record<string, unknown>;
      anchor: unknown;
    }[]
  >`
    ${categories}, targets AS (
      SELECT mq.id AS slot, mq.snapshot AS anchor, p.id AS participant, pref.code,
        mq.snapshot->>'canonicalId' AS fact
      FROM "MatchQuestion" mq JOIN "MatchParticipant" p ON p."matchId"=mq."matchId"
      JOIN (VALUES ${Prisma.join(others.map(([user, code]) => Prisma.sql`(${user}::uuid,${code}::text)`))})
        AS pref(uid,code) ON pref.uid=p."playerId"
      WHERE mq."matchId"=${matchId}::uuid
    )
    SELECT target.*,release.language, q.id,q."publishedVersion" AS version,
      jsonb_build_object('text',CASE WHEN q.version=q."publishedVersion" THEN q.text ELSE r.snapshot->>'text' END,
        'explanation',release.explanation,'currency',release.editorial->'currency',
        'options',(SELECT jsonb_agg(jsonb_build_object(
          'id',release.editorial->'international'->'answerIds'->(o.pos::int-1),
          'text',o.opt->>'text','isCorrect',o.opt->'correct') ORDER BY o.pos)
          FROM jsonb_array_elements(release.editorial->'solution'->'options') WITH ORDINALITY o(opt,pos))
      ) AS display
    FROM targets target
    CROSS JOIN LATERAL (
      SELECT q.id AS qid
      ${eligibleReleases(now, "MULTIPLE_CHOICE")}
        AND ${timedQuestion("duel")}
        AND q.editorial->'international'->>'canonicalId'=target.fact AND lower(q.language)=target.code
        AND release.editorial->'international'->>'canonicalId'=target.fact
        AND release.editorial->'international'->'languageSpecific'='false'::jsonb
        AND release.language=target.code AND release.category=(target.anchor->>'categoryId')::uuid
        AND release.difficulty=target.anchor->>'difficulty'
      FOR SHARE OF q
    ) locked
    JOIN "Question" q ON q.id=locked.qid
    ${releaseFields}`;
  const fail = () => new ApiException("GAME_POOL_INSUFFICIENT", 409);
  if (rows.length !== count * others.length) throw fail();
  const rules = questionHandlers.MULTIPLE_CHOICE;
  const records = rows.map((row) => {
    const anchor = rules.parse.parse(row.anchor);
    const local = rules.parse.safeParse({ ...anchor, ...row.display });
    if (
      !local.success ||
      local.data.options.length !== anchor.options.length ||
      rules.correctOption(local.data) !== rules.correctOption(anchor)
    )
      throw fail();
    const { text, explanation, currency } = local.data;
    const options = anchor.options.map(({ id }) => {
      const option = local.data.options.find((o) => o.id === id);
      if (!option) throw fail();
      return { id, text: option.text };
    });
    const display = JSON.stringify({ text, explanation, currency, options });
    return Prisma.sql`(${matchId}::uuid,${row.slot}::uuid,${row.participant}::uuid,
      ${row.id}::uuid,${row.version}::int,${row.language},${display}::jsonb)`;
  });
  await tx.$executeRaw`INSERT INTO "DuelTranslation"
    ("matchId","matchQuestionId","participantId","questionId","questionVersion",language,display)
    VALUES ${Prisma.join(records)}`;
}

export async function duelDisplay(tx: Tx, slot: string, participant: string) {
  const [row] = await tx.$queryRaw<
    {
      language: Locale;
      display: {
        text: string;
        explanation: string;
        options: { id: string; text: string }[];
      };
    }[]
  >`SELECT display, language FROM "DuelTranslation"
    WHERE "matchQuestionId"=${slot}::uuid AND "participantId"=${participant}::uuid`;
  return row && { ...row.display, language: row.language };
}

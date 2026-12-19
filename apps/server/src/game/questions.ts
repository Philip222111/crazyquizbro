import { dueFacts } from "./study-review.js";
import { Prisma } from "@prisma/client";
import {
  coreMatchRules,
  gameLimits,
  pyramidRules,
  type CoreQuestionLanguages,
} from "@mindclash/shared/game";
import { questionDifficulties } from "@mindclash/shared/questions";
import { gameConfigSchema } from "@mindclash/shared/game";
import { showLevels, type ShowSettings } from "@mindclash/shared/quizshow";
import { randomBytes, randomInt } from "node:crypto";
import { asLocale, supportedLocales, type Locale } from "@mindclash/shared";
import type { EngineConfig } from "./store.js";
import { ApiException } from "../common/errors.js";

import {
  eligibilityDay,
  questionHandlers,
  shuffle,
  withinCurrency,
} from "./domain.js";

import { readingLimits } from "./reading-time.js";
import { trainingTopics } from "./training-topics.js";
import { questionHistory } from "./question-history.js";
import { diversityOrder } from "./question-diversity.js";

const topicLinks = Prisma.sql`
  SELECT c.id AS root, key.value AS source
  FROM jsonb_each(${JSON.stringify(trainingTopics)}::jsonb) AS topic(slug, sources)
  JOIN "Category" c ON c.slug = topic.slug AND c."parentId" IS NULL
  CROSS JOIN LATERAL jsonb_array_elements_text(topic.sources) AS key(value)
  WHERE c.active AND c."archivedAt" IS NULL`;

export const categories = Prisma.sql`
 WITH RECURSIVE active_categories AS (
   SELECT id, id AS root, 1 AS depth FROM "Category"
     WHERE active AND "archivedAt" IS NULL AND "parentId" IS NULL
   UNION ALL
   SELECT c.id, a.root, a.depth + 1 FROM "Category" c
     JOIN active_categories a ON a.id = c."parentId"
     WHERE c.active AND c."archivedAt" IS NULL
 )`;
const uuidList = (ids: string[]) =>
  Prisma.join(ids.map((id) => Prisma.sql`${id}::uuid`));
const inList = (ids: string[], column: Prisma.Sql) =>
  ids.length ? Prisma.sql`AND ${column} IN (${uuidList(ids)})` : Prisma.empty;
// Keep the live row and the last published snapshot separate. Converting every
// complete question (including editorial sources) to JSON for each filter is
// prohibitively expensive for a multilingual bank.
export const releaseFields = Prisma.sql`
  LEFT JOIN "QuestionRevision" r ON r."questionId" = q.id AND r.version = q."publishedVersion"
  CROSS JOIN LATERAL (SELECT
    CASE WHEN q.version=q."publishedVersion" THEN q.language ELSE r.snapshot->>'language' END AS language,
    CASE WHEN q.version=q."publishedVersion" THEN q.difficulty::text ELSE r.snapshot->>'difficulty' END AS difficulty,
    CASE WHEN q.version=q."publishedVersion" THEN q."categoryId" ELSE (r.snapshot->>'categoryId')::uuid END AS category,
    CASE WHEN q.version=q."publishedVersion" THEN q.type::text ELSE r.snapshot->>'type' END AS type,
    CASE WHEN q.version=q."publishedVersion" THEN q.explanation ELSE r.snapshot->>'explanation' END AS explanation,
    CASE WHEN q.version=q."publishedVersion" THEN q."contentKey" ELSE r.snapshot->>'contentKey' END AS source,
    CASE WHEN q.version=q."publishedVersion" THEN q."originalId"::text ELSE r.snapshot->>'originalId' END AS original,
    CASE WHEN q.version=q."publishedVersion" THEN q.editorial ELSE r.snapshot->'editorial' END AS editorial
  ) release`;
export const gameSnapshot = Prisma.sql`CASE WHEN q.version=q."publishedVersion" THEN
  jsonb_build_object('id', q.id, 'categoryId', q."categoryId", 'difficulty', q.difficulty,
    'type', q.type, 'text', q.text, 'explanation', q.explanation,
    'options', (SELECT jsonb_agg(jsonb_build_object('id',o.id,'text',o.text,'isCorrect',o."isCorrect") ORDER BY o.position)
    FROM "QuestionOption" o WHERE o."questionId"=q.id))
  ELSE r.snapshot END`;
const canonicalRelease = Prisma.sql`coalesce(alias."canonicalId"::text,
  release.editorial->'international'->>'canonicalId',release.original,q.id::text)`;

export async function gameLanguage(
  tx: Prisma.TransactionClient,
  config: EngineConfig,
  playerId: string,
) {
  if (config.language) return config.language;
  const settings = playerId
    ? await tx.userSettings.findUnique({
        where: { userId: playerId },
        select: { language: true },
      })
    : null;
  return asLocale(settings?.language?.toLowerCase().split("-")[0]);
}

async function questionFilters(
  tx: Prisma.TransactionClient,
  config: EngineConfig,
  date: Date,
  playerId: string,
) {
  if (config.rootIds.length || config.categoryIds.length) {
    const ids = [...config.rootIds, ...config.categoryIds];
    const active = await tx.$queryRaw<{ id: string; depth: number }[]>`
      ${categories} SELECT id,depth FROM active_categories WHERE id IN (${uuidList(ids)})`;
    const depth = new Map(
      active.map((category) => [category.id, category.depth]),
    );
    if (
      config.rootIds.some((id) => depth.get(id) !== 1) ||
      config.categoryIds.some((id) => (depth.get(id) ?? 0) < 2)
    )
      throw new ApiException("GAME_CATEGORY_INVALID", 400);
  }
  const language = await gameLanguage(tx, config, playerId);
  const topics =
    config.mode === "TRAINING" && config.rootIds.length
      ? Prisma.sql`AND (a.root IN (${uuidList(config.rootIds)})
          OR release.source IN (
            SELECT source FROM (${topicLinks}) linked WHERE root IN (${uuidList(config.rootIds)})
          )
          ${config.categoryIds.length ? Prisma.sql`OR a.id IN (${uuidList(config.categoryIds)})` : Prisma.empty})`
      : Prisma.sql`${inList(config.rootIds, Prisma.sql`a.root`)} ${inList(config.categoryIds, Prisma.sql`a.id`)}`;
  const mistakes =
    config.mode === "TRAINING" && config.spacedReview
      ? Prisma.sql`AND ${canonicalRelease} IN (${dueFacts(playerId,date)})`
      : config.mode === "TRAINING" && config.reviewMistakes
      ? Prisma.sql`AND EXISTS (
        SELECT 1 FROM "MatchParticipant" p JOIN "Match" m ON m.id = p."matchId"
        JOIN "PlayerAnswer" pa ON pa."participantId" = p.id
        JOIN "MatchQuestion" mq ON mq.id = pa."matchQuestionId"
        WHERE p."playerId" = ${playerId}::uuid AND m.mode = 'TRAINING' AND NOT m.ranked
          AND m."gamePhase" = 'COMPLETED' AND mq."questionId" = q.id AND pa."gameOutcome" = 'INCORRECT'
      )`
      : Prisma.empty;
  const timing =
    config.mode === "TRAINING" && config.answerMs === 5000
      ? timedQuestion("sprint")
      : config.mode === "RANKED" || config.mode === "UNRANKED"
        ? timedQuestion("duel")
        : Prisma.sql`TRUE`;
  return Prisma.sql`${eligibleReleases(date, config.format)}
    AND ${timing}
    AND split_part(lower(release.language), '-', 1) = ${language}
    AND release.difficulty IN (${Prisma.join(config.difficulties)})
    ${topics} ${mistakes}`;
}

// The hosted catalogue also contains single-language supplements. Its signed
// trial is complete in six languages. Reject partial groups if a revision expires,
// is withdrawn or is filtered out, without changing snapshots in ongoing games.
function sharedCatalogue(day: string) {
  return Prisma.sql`(
    NOT EXISTS (SELECT 1 FROM "TrialFingerprint")
    OR (
      release.editorial->'international'->'languageSpecific' = 'false'::jsonb
      AND release.language = ANY(${[...supportedLocales]}::text[])
      AND (release.editorial->'international'->>'canonicalId',release.category,release.difficulty)
        IN (
          SELECT release.editorial->'international'->>'canonicalId',release.category,release.difficulty
          FROM "Question" q
          ${releaseFields}
          WHERE q."publishedVersion" IS NOT NULL AND q."developmentKey" IS NULL
            AND q.status NOT IN ('ARCHIVED','REJECTED')
            AND release.language = ANY(${[...supportedLocales]}::text[])
            AND release.editorial->'international'->'languageSpecific' = 'false'::jsonb
            AND ${usableRelease(day, "MULTIPLE_CHOICE")}
          GROUP BY 1,2,3
          HAVING count(*)=${supportedLocales.length}
             AND count(DISTINCT release.language)=${supportedLocales.length}
        )
    )
  )`;
}

// Use the text and all options of the actual release, never a newer draft.
// Mixed matches intersect per-language candidates after applying this limit.
export function timedQuestion(mode: keyof typeof readingLimits) {
  const limit = readingLimits[mode];
  const prompt = Prisma.sql`char_length(CASE WHEN q.version=q."publishedVersion"
    THEN q.text ELSE r.snapshot->>'text' END)`;
  return Prisma.sql`(${prompt} <= ${limit.prompt}
    AND qopts.total <= ${limit.options} AND qopts.longest <= ${limit.option}
    AND ${prompt} + qopts.characters <= ${limit.total})`;
}

const releaseRows = Prisma.sql`
    FROM "Question" q
    ${releaseFields}
    LEFT JOIN "QuestionCanonicalAlias" alias ON alias."questionId"=q.id AND alias.version=q."publishedVersion"
    JOIN active_categories a ON a.id = release.category AND a.depth > 1
    CROSS JOIN LATERAL (
      SELECT count(*) AS total, count(*) FILTER (WHERE answer.correct) AS correct,
        max(char_length(answer.text)) AS longest, sum(char_length(answer.text)) AS characters
      FROM (
        SELECT o."isCorrect" AS correct, o.text FROM "QuestionOption" o
        WHERE q.version=q."publishedVersion" AND o."questionId"=q.id
        UNION ALL
        SELECT opt->'isCorrect' = 'true', opt->>'text' FROM jsonb_array_elements(r.snapshot->'options') opt
        WHERE q.version<>q."publishedVersion"
      ) answer
    ) qopts
    WHERE q."publishedVersion" IS NOT NULL
      AND q."developmentKey" IS NULL AND q.status NOT IN ('ARCHIVED','REJECTED')`;

const validOptions = Prisma.sql`qopts.total BETWEEN 2 AND 6 AND qopts.correct = 1`;

export function eligibleReleases(date: Date, format: EngineConfig["format"]) {
  const day = eligibilityDay(date);
  return Prisma.sql`${releaseRows}
      AND ${sharedCatalogue(day)}
      AND ${validOptions}
      AND ${usableRelease(day, format)}`;
}

function usableRelease(day: string, format: EngineConfig["format"]) {
  return Prisma.sql`
      (CASE WHEN q.version=q."publishedVersion" THEN q.text ELSE r.snapshot->>'text' END)
        !~ '[■□◆⬛⬜◼◻]|[bpdq]{6}|[01]{7,}.*[01]{7,}'
      AND release.type = ${format} AND btrim(release.explanation) <> ''
      AND release.editorial->'sources' @> '[{"status":"CHECKED"}]'::jsonb
      AND coalesce(release.editorial->'currency'->>'validUntil', '9999-12-31') >= ${day}
      AND coalesce(release.editorial->'currency'->>'nextReview', '9999-12-31') >= ${day}`;
}

// Cross-language matches only use explicit translations. Aliases, originalId
// links and language-specific riddles are insufficient evidence of parity.
export async function sharedDuelPool(
  tx: Prisma.TransactionClient,
  now: Date,
  languages: Locale[],
) {
  const groups = await tx.$queryRaw<{ locales: Locale[]; facts: string[] }[]>`
    ${categories}, shared AS (
      SELECT release.editorial->'international'->>'canonicalId' AS fact,
        array_agg(DISTINCT release.language ORDER BY release.language) AS locales
      ${eligibleReleases(now, "MULTIPLE_CHOICE")}
        AND ${timedQuestion("duel")}
        AND release.language IN (${Prisma.join(languages)})
        AND release.difficulty IN (${Prisma.join(coreMatchRules.difficulties)})
        AND release.editorial->'international'->'languageSpecific' = 'false'::jsonb
      GROUP BY fact,release.category,release.difficulty
      HAVING count(DISTINCT release.language) > 1
    )
    SELECT locales,array_agg(fact) AS facts FROM shared GROUP BY locales`;
  return (required: Set<Locale>) =>
    groups
      .filter((group) =>
        [...required].every((code) => group.locales.includes(code)),
      )
      .flatMap((group) => group.facts);
}

export async function playableQuestions(
  tx: Prisma.TransactionClient,
  ids: string[],
  date: Date,
) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    ${categories} SELECT q.id ${eligibleReleases(date, "MULTIPLE_CHOICE")}
      AND q.id IN (${uuidList(ids)})`;
  return new Set(rows.map((row) => row.id));
}

export async function trainingInventory(
  tx: Prisma.TransactionClient,
  date: Date,
) {
  const rows = await tx.$queryRaw<
    { topic: string; language: Locale; count: number }[]
  >`
    ${categories}, links AS MATERIALIZED (${topicLinks}),
    -- This read already visits every locale. Retain the narrow projection for
    -- the six-language grouping instead of scanning full revisions twice.
    candidates AS MATERIALIZED (
      SELECT a.root, a.id, release.source AS source,
        release.language AS code, release.difficulty AS level,
        release.editorial->'international'->>'canonicalId' AS fact,
        release.editorial->'international'->'languageSpecific' = 'false'::jsonb AS shared,
        ${validOptions} AS playable,
        ${canonicalRelease} AS canonical
      ${releaseRows}
        AND ${usableRelease(eligibilityDay(date), "MULTIPLE_CHOICE")}
    ), pool AS (
      SELECT root, id, source, split_part(lower(code),'-',1) AS language, canonical
      FROM candidates
      WHERE playable AND (
        NOT EXISTS (SELECT 1 FROM "TrialFingerprint")
        OR (shared AND code = ANY(${[...supportedLocales]}::text[])
          AND (fact,id,level) IN (
            SELECT fact,id,level FROM candidates
            WHERE shared AND code = ANY(${[...supportedLocales]}::text[])
            GROUP BY fact,id,level
            HAVING count(*)=${supportedLocales.length}
              AND count(DISTINCT code)=${supportedLocales.length}
          )
        )
      )
    )
    SELECT topic, language, count(DISTINCT canonical)::int AS count
    FROM pool LEFT JOIN links ON links.source = pool.source
    CROSS JOIN LATERAL unnest(ARRAY[pool.root,pool.id,links.root]) AS topics(topic)
    WHERE topic IS NOT NULL AND language IN (${Prisma.join([...supportedLocales])})
    GROUP BY topic, language`;
  const totals = new Map<string, Partial<Record<Locale, number>>>();
  for (const { topic, language, count } of rows)
    totals.set(topic, { ...totals.get(topic), [language]: count });
  return totals;
}

export async function playableCoverage(
  tx: Prisma.TransactionClient,
  date: Date,
) {
  const rows = await tx.$queryRaw<{ language: string | null; count: number }[]>`
    ${categories}, pool AS (
      SELECT split_part(lower(release.language),'-',1) AS language,
        ${canonicalRelease} AS canonical
      ${eligibleReleases(date, "MULTIPLE_CHOICE")})
    SELECT language,count(DISTINCT canonical)::int AS count FROM pool
    WHERE language IN (${Prisma.join(supportedLocales.map((code) => Prisma.sql`${code}`))})
    GROUP BY GROUPING SETS ((language),())`;
  return {
    total: rows.find((r) => r.language === null)?.count ?? 0,
    languages: supportedLocales.map((language) => ({
      language,
      count: rows.find((r) => r.language === language)?.count ?? 0,
    })),
  };
}

const openTriviaRelease = Prisma.sql`coalesce(release.source, '') LIKE 'en.opentdb.%'`;

export async function coreQuestionLanguages(
  tx: Prisma.TransactionClient,
  date: Date,
): Promise<CoreQuestionLanguages> {
  const rows = await tx.$queryRaw<
    {
      language: Locale;
      online: number;
      normal: number;
      hard: number;
      showOpenTriviaHard: number | null;
      pyramid: Record<string, number>;
    }[]
  >`
    ${categories}, releases AS (
      SELECT q.id, ${canonicalRelease} AS canonical,
        split_part(lower(release.language),'-',1) AS language,
        release.difficulty AS difficulty,
        qopts.total AS options, ${openTriviaRelease} AS opentdb,
        ${timedQuestion("duel")} AS fits_duel
      ${eligibleReleases(date, "MULTIPLE_CHOICE")}
    ), pool AS (
      SELECT language,
        count(DISTINCT canonical) FILTER (WHERE fits_duel AND difficulty IN (${Prisma.join(coreMatchRules.difficulties)}))::int AS online,
        count(DISTINCT canonical) FILTER (WHERE difficulty IN ('EASY','MEDIUM'))::int AS normal,
        count(DISTINCT canonical) FILTER (WHERE difficulty IN ('HARD','EXPERT'))::int AS hard
      FROM releases GROUP BY language
    ), show_variants AS (
      SELECT DISTINCT ON (language,canonical) language, difficulty, opentdb
      FROM releases WHERE options = 4 ORDER BY language,canonical,id
    ), show_counts AS (
      SELECT language, difficulty, count(*)::int AS total,
        count(*) FILTER (WHERE opentdb AND difficulty='HARD')::int AS opentdb_hard
      FROM show_variants GROUP BY language,difficulty
    ), show_pool AS (
      SELECT language,jsonb_object_agg(difficulty,total) AS tiers, sum(opentdb_hard)::int AS "showOpenTriviaHard"
      FROM show_counts GROUP BY language
    )
    SELECT pool.*, coalesce(show_pool.tiers,'{}'::jsonb) AS pyramid, show_pool."showOpenTriviaHard"
    FROM pool LEFT JOIN show_pool USING (language)`;
  const byLanguage = new Map(rows.map((row) => [row.language, row]));
  const eligible = (test: (row: (typeof rows)[number]) => boolean) =>
    supportedLocales.filter((language) => {
      const row = byLanguage.get(language);
      return row && test(row);
    });
  return {
    training: eligible(({ normal, hard }) => Math.max(normal, hard) >= 5),
    online: eligible(({ online }) => online >= coreMatchRules.questionCount),
    pyramid: eligible(({ pyramid, showOpenTriviaHard }) => {
      const missingFinals = Math.max(0, 2 - (pyramid.EXPERT ?? 0));
      return (
        (pyramid.EASY ?? 0) >= 10 &&
        (pyramid.MEDIUM ?? 0) >= 10 &&
        (pyramid.HARD ?? 0) >= 8 + missingFinals &&
        (showOpenTriviaHard ?? 0) >= missingFinals
      );
    }),
  };
}

export async function trainingAvailability(
  tx: Prisma.TransactionClient,
  config: EngineConfig,
  now: Date,
  playerId: string,
) {
  const filters = await questionFilters(tx, config, now, playerId);
  const [row] = await tx.$queryRaw<{ count: number }[]>`
    ${categories} SELECT count(DISTINCT ${canonicalRelease})::int AS count ${filters}`;
  const available = row?.count ?? 0;
  return {
    available,
    maximum: Math.min(available, gameLimits.questions),
    canStart: available >= config.questionCount,
  };
}

export async function selectGameQuestions(
  tx: Prisma.TransactionClient,
  config: EngineConfig,
  date: Date,
  salt: string,
  pickIndex: (max: number) => number,
  playerId = "",
  members: string[] = playerId ? [playerId] : [],
  sharedFacts?: string[],
  excludeMatch?: string,
) {
  const filters = await questionFilters(tx, config, date, playerId);
  const history = questionHistory(config.mode === "REFERENCE" ? [] : members);
  const order = Prisma.sql`c.repeat_band, c.seen NULLS FIRST, c.recent_family, c.family_slot, c.world_slot, c.family_seen NULLS FIRST, c.draw, c.id`;
  const picker =
    config.mode === "PYRAMID"
      ? Prisma.sql`, selection AS (
        SELECT c.*, row_number() OVER (PARTITION BY c.difficulty ORDER BY ${order}) AS position
        FROM choices c
      ) SELECT c.id,c.version,c."categoryId",c.difficulty FROM selection c
      JOIN "Question" q ON q.id=c.id AND q."publishedVersion"=c.version
      WHERE c.position <= ${pyramidRules.questionsPerTier}`
      : Prisma.sql`, tier_draw AS (
        SELECT c.*, row_number() OVER (PARTITION BY c.difficulty ORDER BY ${order}) AS tier_slot,
          bool_or(c.has_range) OVER () AS can_balance
        FROM choices c
      ) SELECT c.id,c.version,c."categoryId",c.difficulty FROM tier_draw c
      JOIN "Question" q ON q.id=c.id AND q."publishedVersion"=c.version
      -- Interleave the centres of the BANK-02 quota slots. Missing tiers
      -- automatically redistribute to the remaining eligible questions.
      ORDER BY c.repeat_band, CASE WHEN c.repeat_band = 2 THEN c.seen END,
        CASE WHEN c.can_balance THEN (c.tier_slot - 0.5) / CASE c.difficulty
          WHEN 'EASY' THEN 25 WHEN 'MEDIUM' THEN 40 WHEN 'HARD' THEN 25 ELSE 10 END END,
        ${order} LIMIT ${config.questionCount}`;
  const rows = await tx.$queryRaw<
    {
      id: string;
      version: number;
      categoryId: string;
      difficulty: (typeof config.difficulties)[number];
    }[]
  >`
    ${categories}, history AS (${history}), versions AS (
      SELECT q.id, q."publishedVersion" AS version, a.root, a.id AS "categoryId",
             release.difficulty AS difficulty, ${canonicalRelease} AS canonical,
             alias."questionId" IS NOT NULL AS legacy_alias
      ${filters}
      ${
        excludeMatch
          ? Prisma.sql`AND ${canonicalRelease} NOT IN (
        SELECT coalesce(qa."canonicalId"::text, mq.snapshot->>'canonicalId', old."originalId"::text, mq."questionId"::text)
        FROM "MatchQuestion" mq JOIN "Question" old ON old.id=mq."questionId"
        LEFT JOIN "QuestionCanonicalAlias" qa ON qa."questionId"=mq."questionId" AND qa.version=mq."questionVersion"
        WHERE mq."matchId"=${excludeMatch}::uuid
      )`
          : Prisma.empty
      }
      ${
        sharedFacts
          ? Prisma.sql`AND (release.editorial->'international'->>'canonicalId' IN (
          SELECT unnest(${sharedFacts}::text[])
        )) IS TRUE AND release.editorial->'international'->'languageSpecific' = 'false'::jsonb`
          : Prisma.empty
      }
    ), unique_facts AS (
      SELECT DISTINCT ON (canonical) id,version,root,"categoryId",difficulty,canonical
      FROM versions ORDER BY canonical,legacy_alias,id
    ), candidates AS (
      SELECT f.*,seen,recency
      FROM unique_facts f LEFT JOIN history USING (canonical)
    ), ${diversityOrder(salt)}, topics AS (
      SELECT *,row_number() OVER (PARTITION BY "categoryId" ORDER BY repeat_band,seen NULLS FIRST,recent_family,family_slot,family_seen NULLS FIRST,draw) AS topic_slot
      FROM diversified
    ), choices AS (
      SELECT *, min(difficulty) OVER (PARTITION BY "categoryId") <> max(difficulty) OVER (PARTITION BY "categoryId") AS has_range,
        row_number() OVER (PARTITION BY root ORDER BY repeat_band,seen NULLS FIRST,recent_family,family_slot,topic_slot,family_seen NULLS FIRST,draw) AS world_slot
      FROM topics
    )
    ${picker}
    FOR SHARE OF q`;
  if (
    config.mode === "PYRAMID" ||
    (config.mode === "TRAINING" && config.ascending)
  ) {
    rows.sort(
      (a, b) =>
        questionDifficulties.indexOf(a.difficulty) -
        questionDifficulties.indexOf(b.difficulty),
    );
  }
  if (rows.length !== config.questionCount)
    throw new ApiException("GAME_POOL_INSUFFICIENT", 409);

  // Materialise answer data only for the locked sample.
  const snapshots = await tx.$queryRaw<{ id: string; snapshot: unknown }[]>`
    SELECT q.id,${gameSnapshot} AS snapshot FROM "Question" q ${releaseFields}
    WHERE q.id IN (${uuidList(rows.map((row) => row.id))})`;
  const byId = new Map(snapshots.map((row) => [row.id, row.snapshot]));
  return rows.map(({ id, version, categoryId, difficulty }) => {
    const parsed = questionHandlers.MULTIPLE_CHOICE.parse.safeParse(
      byId.get(id),
    );
    if (!parsed.success) throw new ApiException("GAME_POOL_INSUFFICIENT", 409);
    return {
      id,
      version,
      categoryId,
      difficulty,
      optionOrder: shuffle(
        parsed.data.options.map(({ id }) => id),
        pickIndex,
      ),
    };
  });
}

// SQL aliases q (translated question) and d (pinned translation).
export function validTranslation(now: Date) {
  return Prisma.sql`q."publishedVersion" IS NOT NULL AND q.status NOT IN ('ARCHIVED','REJECTED')
      AND coalesce(d.display->'currency'->>'validUntil','9999-12-31') >= ${eligibilityDay(now)}
      AND coalesce(d.display->'currency'->>'nextReview','9999-12-31') >= ${eligibilityDay(now)}`;
}

export async function canUsePinnedQuestion(
  tx: Prisma.TransactionClient,
  question: { id?: string; questionId: string; snapshot: unknown },
  now: Date,
  lock = false,
) {
  const parsed = questionHandlers.MULTIPLE_CHOICE.parse.safeParse(
    question.snapshot,
  );
  if (!parsed.success || !withinCurrency(parsed.data, eligibilityDay(now)))
    return false;
  const rows = await tx.$queryRaw<{ id: string }[]>`
    ${categories}
    SELECT q.id FROM "Question" q
    JOIN active_categories a ON a.id = ${parsed.data.categoryId}::uuid AND a.depth > 1
    WHERE q.id = ${question.questionId}::uuid
      AND q."publishedVersion" IS NOT NULL
      AND q.status NOT IN ('ARCHIVED','REJECTED')
    ${lock ? Prisma.sql`FOR SHARE OF q` : Prisma.empty}`;
  if (rows.length !== 1 || !question.id) return rows.length === 1;
  const translations = await tx.$queryRaw<{ valid: boolean }[]>`
    SELECT ${validTranslation(now)} AS valid
    FROM "DuelTranslation" d JOIN "Question" q ON q.id=d."questionId"
    WHERE d."matchQuestionId"=${question.id}::uuid
    ${lock ? Prisma.sql`FOR SHARE OF q` : Prisma.empty}`;
  return translations.every((row) => row.valid);
}

export async function quizshowQuestions(
  tx: Prisma.TransactionClient,
  settings: ShowSettings,
  language: (typeof supportedLocales)[number],
  date: Date,
  recent: string[] = [],
  members: string[] = [],
) {
  const config = gameConfigSchema.parse({ language, rootIds: settings.roots });
  const filters = await questionFilters(tx, config, date, "");
  const salt = randomBytes(16).toString("hex");
  const rows = await tx.$queryRaw<
    {
      difficulty: (typeof showLevels)[number];
      snapshot: unknown;
      canonical: string;
      opentdb: boolean;
    }[]
  >`
    ${categories}, history AS (${questionHistory(members)}), eligible AS (
      SELECT DISTINCT ON (${canonicalRelease}) q.id, ${canonicalRelease} AS canonical,
        array_position(${recent}::uuid[],q.id) AS room_position,
        release.difficulty AS difficulty, ${openTriviaRelease} AS opentdb
      ${filters} AND qopts.total = 4
      ORDER BY ${canonicalRelease}, q.id
    ), candidates AS (
      SELECT e.*, coalesce(h.seen, timestamptz 'epoch' + e.room_position * interval '1 ms') AS seen,
        coalesce(h.recency, 1) AS recency
      FROM eligible e LEFT JOIN history h USING (canonical)
    ), ${diversityOrder(salt, true)}, ordered AS (
      SELECT *,
        row_number() OVER (PARTITION BY difficulty ORDER BY repeat_band, seen NULLS FIRST, recent_family, family_slot, family_seen NULLS FIRST, draw, id) AS position,
        row_number() OVER (PARTITION BY difficulty, opentdb ORDER BY repeat_band, seen NULLS FIRST, recent_family, family_slot, family_seen NULLS FIRST, draw, id) AS source_position
      FROM diversified
    )
    SELECT ordered.difficulty, ordered.canonical, ${gameSnapshot} AS snapshot, ordered.opentdb
    FROM ordered JOIN "Question" q ON q.id=ordered.id ${releaseFields}
    WHERE position <= 10 OR (ordered.difficulty = 'HARD' AND opentdb AND source_position <= 2)
    ORDER BY ordered.difficulty, position`;
  const bank = new Map(
    questionDifficulties.map((difficulty) => [
      difficulty,
      rows
        .filter((row) => row.difficulty === difficulty)
        .flatMap(({ snapshot, opentdb, canonical }) => {
          const parsed =
            questionHandlers.MULTIPLE_CHOICE.parse.safeParse(snapshot);
          return parsed.success
            ? [
                {
                  opentdb,
                  canonical,
                  question: {
                    ...parsed.data,
                    options: shuffle(parsed.data.options, randomInt),
                  },
                },
              ]
            : [];
        }),
    ]),
  );
  // OpenTDB has three difficulty bands. Reserve its hardest four-option
  // questions for the final only when a native expert question is missing.
  const experts = bank.get("EXPERT")!;
  const hard = bank.get("HARD")!;
  const finalSize = settings.jokers ? 2 : 1;
  while (experts.length < finalSize) {
    const index = hard.findIndex(({ opentdb }) => opentdb);
    if (index < 0) break;
    experts.push(...hard.splice(index, 1));
  }
  // Reserve the best draws for visible rounds before filling optional swaps.
  const primaries = showLevels.map((level) => bank.get(level)!.shift());
  return showLevels.map((difficulty, index) => {
    const pool = bank.get(difficulty)!;
    const primary = primaries[index];
    const spare = settings.jokers ? pool.shift() : undefined;
    if (!primary || (settings.jokers && !spare))
      throw new ApiException("GAME_POOL_INSUFFICIENT", 409);
    return {
      primary: primary.question,
      primaryFact: primary.canonical,
      spare: spare?.question ?? null,
      spareFact: spare?.canonical ?? null,
    };
  });
}

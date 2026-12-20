import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { trainingInventory } from "../../apps/server/dist/game/questions.js";
import {
  catalog,
  slugify,
} from "../../apps/server/dist/database/seed-catalog.js";
import { guide2Manifest as manifestHash } from "../question-guide.mjs";

const trial = "QL2-T";
const locales = ["de", "en", "es", "fr", "it", "pt"];
const groupCount = 2936;
const rowCount = groupCount * locales.length;
const root = "df1b6a80779ef8e2fd1f30890c10a69e73bbeca2695b2c1e749003be3a8e7232";
const hash = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const topicIds = new Set(
  catalog.flatMap((w) => w.children.map((c) => w.slug + "-" + slugify(c))),
);
const shape = (v, keys) =>
  v && typeof v === "object" && Object.keys(v).sort().join(",") === keys;
const label = (v) =>
  typeof v === "string" &&
  v.trim() &&
  !v.includes("\x00") &&
  !v.includes("\x1f");

// The database verifies these same fields from the stored question and options.
// Do not take a digest, a resource ID, a URL or an approval from the input.
function digestRow(r) {
  if (
    !shape(
      r,
      "answerIds,canonicalId,category,currency,difficulty,explanation,language,languageSpecific,options,text",
    ) ||
    !topicIds.has(r.category) ||
    !locales.includes(r.language) ||
    !["EASY", "MEDIUM", "HARD", "EXPERT"].includes(r.difficulty) ||
    r.currency !== null ||
    r.languageSpecific !== false ||
    !Array.isArray(r.options) ||
    r.options.length !== 4 ||
    r.options.some(
      (o) =>
        !shape(o, "correct,text") ||
        typeof o.correct !== "boolean" ||
        !label(o.text),
    ) ||
    new Set(r.options.map((o) => o.text.normalize("NFKC").trim().toLowerCase()))
      .size !== 4 ||
    r.options.filter((o) => o.correct).length !== 1 ||
    !Array.isArray(r.answerIds) ||
    r.answerIds.length !== 4 ||
    new Set(r.answerIds).size !== 4 ||
    ![r.text, r.canonicalId, r.explanation, ...r.answerIds].every(label) ||
    [...r.text].length > 140
  )
    throw Error("Invalid QL2 trial row");
  return hash(
    [
      trial,
      r.category,
      r.language,
      r.difficulty,
      r.text,
      r.explanation,
      "-",
      "-",
      r.canonicalId,
      "false",
      ...r.answerIds,
      ...r.options.flatMap((o) => [o.text, String(o.correct)]),
    ].join("\x1f"),
  );
}

async function parse(file) {
  const samples = JSON.parse(await readFile(file, "utf8"));
  if (!Array.isArray(samples) || samples.length !== rowCount)
    throw Error("Incomplete QL2 trial");
  const groups = new Map();
  const rows = samples.map((r) => {
    const digest = digestRow(r);
    const binding = JSON.stringify([
      r.category,
      r.difficulty,
      [...r.answerIds].sort(),
      r.answerIds[r.options.findIndex((o) => o.correct)],
    ]);
    const g = groups.get(r.canonicalId) ?? { binding, languages: new Set() };
    if (binding !== g.binding || g.languages.has(r.language))
      throw Error("Broken QL2 language binding");
    g.languages.add(r.language);
    groups.set(r.canonicalId, g);
    return { ...r, digest };
  });
  const hashes = rows.map((r) => r.digest).sort();
  if (
    groups.size !== groupCount ||
    new Set(hashes).size !== rowCount ||
    hash(hashes.join("")) !== root
  )
    throw Error("Unrecognized QL2 trial");
  return { rows, hashes };
}
export async function inspectQL2Trial(file) {
  const { rows } = await parse(file);
  return { count: rows.length, root };
}

async function assertCoverage(tx, now) {
  const totals = await trainingInventory(tx, now);
  const all = await tx.category.findMany({ select: { id: true, slug: true } });
  const bySlug = new Map(all.map((c) => [c.slug, totals.get(c.id)]));
  for (const world of catalog) {
    const children = world.children.map((c) =>
      bySlug.get(world.slug + "-" + slugify(c)),
    );
    for (const lang of locales) {
      const counts = children.map((c) => c?.[lang] ?? 0).sort((a, b) => a - b);
      if (
        bySlug.get(world.slug)?.[lang] !== 1000 ||
        counts.join(",") !== "333,333,334"
      )
        throw Error("Unexpected QL2 coverage in " + world.slug);
    }
  }
}

// Server-side operator job. An exception at any point rolls back the audit,
// fingerprints, new drafts, answer choices and test publication together.
export async function provisionQL2Trial(db, file) {
  const { rows, hashes } = await parse(file);
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(98461302)`;
      if (
        await tx.adminAuditEvent.count({
          where: { resource: "trial-snapshot", resourceId: trial },
        })
      )
        throw Error("QL2 trial already imported");
      const prior = await tx.adminAuditEvent.count({
        where: {
          action: "host03-trial",
          resource: "trial-snapshot",
          resourceId: { in: ["HOST-03", "HOST-03-DE"] },
          result: "SUCCEEDED",
        },
      });
      if (prior !== 2)
        throw Error("Expected the two original HOST-03 snapshots");
      const [before] = await tx.$queryRaw`SELECT
    count(*) FILTER (WHERE "contentKey" LIKE 'host03.%' AND status='PUBLISHED')::int AS original,
    count(*) FILTER (WHERE "contentKey" LIKE 'ql2trial.%')::int AS existing
    FROM "Question"`;
      if (before.original !== 144105 || before.existing)
        throw Error("Unexpected hosted catalogue");
      await tx.adminAuditEvent.create({
        data: {
          action: "ql2-trial",
          resource: "trial-snapshot",
          resourceId: trial,
          reason:
            "Owner-authorized supplemental public playtest. Individual editorial reviews remain pending.",
          details: { manifestHash, root, locales, versions: rowCount },
        },
      });
      const signed =
        await tx.$executeRaw`INSERT INTO "QL2TrialFingerprint" SELECT decode(h,'hex') FROM unnest(${hashes}::text[]) h`;
      if (signed !== rowCount) throw Error("Incomplete QL2 fingerprint batch");
      for (let i = 0; i < rows.length; i += 1800)
        await addRows(tx, rows.slice(i, i + 1800));
      const count =
        await tx.$executeRaw`UPDATE "Question" SET status='PUBLISHED', "publishedVersion"=1
 WHERE status='DRAFT' AND "contentKey" LIKE 'ql2trial.%' AND editorial->>'trial'='QL2-T'`;
      if (count !== rowCount) throw Error("Incomplete QL2 public test");
      await assertCoverage(tx, new Date());
      return count;
    },
    { timeout: 300000, maxWait: 12000 },
  );
}

async function addRows(tx, rows) {
  // The checked source is the pinned file itself. The underlying draft and
  // its external references still await human review in the private repo.
  const records = rows.map((row) => ({ ...row, id: randomUUID() }));
  const batch = JSON.stringify(records);
  const n = await tx.$executeRaw`
    INSERT INTO "Question" (id,"categoryId",text,type,difficulty,language,explanation,origin,editorial,
       "contentKey","contentDigest","contentRevision","contentQuestionVersion","updatedAt")
    SELECT (j->>'id')::uuid,c.id,j->>'text','MULTIPLE_CHOICE',(j->>'difficulty')::"Difficulty",j->>'language',
      j->>'explanation','IMPORTED',jsonb_strip_nulls(jsonb_build_object(
        'trial','QL2-T','review','PENDING','currency',j->'currency',
        'sources',jsonb_build_array(jsonb_build_object('status','CHECKED','title','QL2-T manifest SHA-256','digest',${manifestHash}::text)),
        'international',jsonb_build_object('canonicalId',j->'canonicalId','answerIds',j->'answerIds','languageSpecific',j->'languageSpecific'),
        'solution',jsonb_build_object('format','MULTIPLE_CHOICE','options',j->'options'))),
      'ql2trial.'||(j->>'digest'),j->>'digest',1,1,now()
    FROM jsonb_array_elements(${batch}::jsonb) j JOIN "Category" c ON c.slug=j->>'category'`;
  if (n !== rows.length) throw Error("Missing trial topic");
  const answers = await tx.$executeRaw`
    INSERT INTO "QuestionOption"(id,"questionId",text,position,"isCorrect")
    SELECT gen_random_uuid(),q.id,o->>'text',pos-1,(o->>'correct')::boolean
    FROM "Question" q CROSS JOIN LATERAL jsonb_array_elements(q.editorial->'solution'->'options') WITH ORDINALITY t(o,pos)
    WHERE q.id IN (SELECT unnest(${records.map((row) => row.id)}::uuid[]))`;
  if (answers !== rows.length * 4) throw Error("Missing answer");
}

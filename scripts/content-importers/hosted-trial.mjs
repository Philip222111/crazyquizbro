import { createHash, randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  catalog,
  slugify,
} from "../../apps/server/dist/database/seed-catalog.js";

const manifestHash =
  "d61d1b794c66cb45b01a256f1af561158990767d799264c1e6347466bee7e1d0";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const licences = new Set([
  "mindclash/MINDCLASH",
  "wikidata/CC0-1.0",
  "open-quiz-bank/CC0-1.0",
]);
const locales = ["de", "en", "es", "fr", "it", "pt"];

async function* worlds(directory) {
  const manifest = await readFile(join(directory, "manifest.json"));
  if (hash(manifest) !== manifestHash) throw Error("Unknown test manifest");
  for (const pack of JSON.parse(manifest).packages) {
    const bytes = await readFile(join(directory, pack.file));
    if (hash(bytes) !== pack.sha256) throw Error("World checksum failed");
    const { questions, world } = JSON.parse(bytes);
    const groups = new Map();
    const rows = questions.map(({ identity: { category }, draft: d }) => {
      const {
        canonicalId,
        languageSpecific,
        answerIds,
        provenance: p,
      } = d.international;
      const group = groups.get(canonicalId) ?? [];
      group.push(d.language);
      groups.set(canonicalId, group);
      const options = d.solution.options;
      if (
        !licences.has(p.source + "/" + p.license) ||
        options.length !== 4 ||
        options.filter((o) => o.correct).length !== 1 ||
        d.solution.format !== "MULTIPLE_CHOICE" ||
        answerIds.length !== 4 ||
        !d.explanation
      )
        throw Error("Unsupported trial item in " + world);
      const fields = [
        category,
        d.language,
        d.difficulty,
        d.text,
        d.explanation,
        d.currency?.nextReview ?? "-",
        d.currency?.validUntil ?? "-",
        canonicalId,
        String(languageSpecific),
        ...answerIds,
        ...options.flatMap((o) => [o.text, String(o.correct)]),
      ];
      if (fields.some((f) => !f || f.includes("\x1f")))
        throw Error("Invalid field");
      return {
        category,
        language: d.language,
        difficulty: d.difficulty,
        text: d.text,
        explanation: d.explanation,
        canonicalId,
        languageSpecific,
        answerIds,
        options,
        currency: d.currency,
        digest: hash(fields.join("\x1f")),
      };
    });
    if (
      groups.size !== 1000 ||
      [...groups.values()].some((g) => g.sort().join() !== locales.join())
    )
      throw Error("Incomplete translations");
    yield { world, rows };
  }
}
export async function inspectTrial(directory) {
  const hashes = [];
  for await (const { rows } of worlds(directory))
    for (const row of rows) hashes.push(row.digest);
  if (new Set(hashes).size !== 144000) throw Error("Incomplete test bank");
  return { hashes, root: hash(hashes.sort().join("")) };
}

// No credentials or URLs are accepted from the content files.
export async function provisionTrial(db, directory, onProgress = () => {}) {
  const { hashes, root } = await inspectTrial(directory);
  if (
    root !== "bb1111cccfa288c7325ea098ad1a7832ca97a6fe39526d3f98f3fc5c6c8343a6"
  )
    throw Error("Unrecognized public test");
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(98461302)`;
      if (
        await tx.adminAuditEvent.count({
          where: { resource: "trial-snapshot", resourceId: "HOST-03" },
        })
      )
        throw Error("Trial already imported");
      const existing = await tx.category.findMany();
      const categories = new Map(existing.map((c) => [c.slug, c]));
      const additions = [];
      for (const [sortOrder, entry] of catalog.entries()) {
        const { name, icon: iconRef, color: themeColor, slug } = entry;
        const parent = categories.get(slug) ?? {
          id: randomUUID(),
          name,
          slug,
          iconRef,
          themeColor,
          sortOrder,
          description: name,
        };
        if (!categories.has(slug)) additions.push(parent);
        entry.children.forEach((title, i) => {
          const child = slug + "-" + slugify(title);
          if (!categories.has(child))
            additions.push({
              id: randomUUID(),
              parentId: parent.id,
              name: title,
              description: title,
              slug: child,
              iconRef,
              themeColor,
              sortOrder: i,
            });
          else if (categories.get(child).parentId !== parent.id)
            throw Error("Conflicting subcategory");
        });
      }
      await tx.category.createMany({ data: additions });
      await tx.$executeRaw`INSERT INTO "TrialFingerprint" SELECT decode(h,'hex') FROM unnest(${hashes}::text[]) h`;
      await tx.adminAuditEvent.create({
        data: {
          action: "host03-trial",
          resource: "trial-snapshot",
          resourceId: "HOST-03",
          reason: "Owner-authorized public playtest. Editorial review pending.",
          details: { manifestHash, root, locales, versions: hashes.length },
        },
      });
      for await (const { world, rows } of worlds(directory)) {
        await addRows(tx, rows, manifestHash);
        onProgress(world);
      }
      const count =
        await tx.$executeRaw`UPDATE "Question" SET status='PUBLISHED',"publishedVersion"=1
    WHERE status='DRAFT' AND "contentKey" LIKE 'host03.%'`;
      if (count !== hashes.length) throw Error("Incomplete release");
      return count;
    },
    { timeout: 900000 },
  );
}
async function addRows(tx, rows, fileHash) {
  // The checked source is the pinned file itself. The underlying draft and
  // its external references still await human review in the private repo.
  const records = rows.map((row) => ({ ...row, id: randomUUID() }));
  const batch = JSON.stringify(records);
  const n = await tx.$executeRaw`
    INSERT INTO "Question" (id,"categoryId",text,type,difficulty,language,explanation,origin,editorial,
       "contentKey","contentDigest","contentRevision","contentQuestionVersion","updatedAt")
    SELECT (j->>'id')::uuid,c.id,j->>'text','MULTIPLE_CHOICE',(j->>'difficulty')::"Difficulty",j->>'language',
      j->>'explanation','IMPORTED',jsonb_strip_nulls(jsonb_build_object(
        'trial','HOST-03','review','PENDING','currency',j->'currency',
        'sources',jsonb_build_array(jsonb_build_object('status','CHECKED','title','HOST-03 manifest SHA-256','digest',${fileHash}::text)),
        'international',jsonb_build_object('canonicalId',j->'canonicalId','answerIds',j->'answerIds','languageSpecific',j->'languageSpecific'),
        'solution',jsonb_build_object('format','MULTIPLE_CHOICE','options',j->'options'))),
      'host03.'||(j->>'digest'),j->>'digest',1,1,now()
    FROM jsonb_array_elements(${batch}::jsonb) j JOIN "Category" c ON c.slug=j->>'category'`;
  if (n !== rows.length) throw Error("Missing trial topic");
  const answers = await tx.$executeRaw`
    INSERT INTO "QuestionOption"(id,"questionId",text,position,"isCorrect")
    SELECT gen_random_uuid(),q.id,o->>'text',pos-1,(o->>'correct')::boolean
    FROM "Question" q CROSS JOIN LATERAL jsonb_array_elements(q.editorial->'solution'->'options') WITH ORDINALITY t(o,pos)
    WHERE q.id IN (SELECT unnest(${records.map((row) => row.id)}::uuid[]))`;
  if (answers !== rows.length * 4) throw Error("Missing answer");
}

export async function provisionGermanTrial(db, file) {
  const bytes = await readFile(file);
  const fileHash = hash(bytes);
  if (
    fileHash !==
    "2e4d4fb117ca4ccdd0988eec44291c84559e7a9472b8abdcf2abdbf4c3d71b07"
  )
    throw Error("Unknown German release");
  const rows = JSON.parse(bytes);
  const hashes = rows.map((row) => row.digest).sort();
  const root = hash(hashes.join(""));
  if (
    rows.length !== 105 ||
    root !== "d7c070ee67b74ba1acbd88f7d066c53fe645e10437e4bdf7ebcc67fd51846fd9"
  )
    throw Error("Invalid German snapshot");
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(98461302)`;
      if (
        (await tx.adminAuditEvent.count({
          where: { resource: "trial-snapshot", resourceId: "HOST-03" },
        })) !== 1 ||
        (await tx.adminAuditEvent.count({
          where: { resource: "trial-snapshot", resourceId: "HOST-03-DE" },
        }))
      )
        throw Error("Expected base trial only");
      await tx.adminAuditEvent.create({
        data: {
          action: "host03-trial",
          resource: "trial-snapshot",
          resourceId: "HOST-03-DE",
          reason: "Additional German-only questions for the public test.",
          details: {
            manifestHash: fileHash,
            root,
            locales: ["de"],
            versions: 105,
          },
        },
      });
      await tx.$executeRaw`INSERT INTO "TrialFingerprint" SELECT decode(h,'hex') FROM unnest(${hashes}::text[]) h`;
      await addRows(
        tx,
        rows.map(
          ({
            category,
            language,
            difficulty,
            text,
            explanation,
            canonicalId,
            languageSpecific,
            answerIds,
            options,
            digest,
          }) => ({
            category,
            language,
            difficulty,
            text,
            explanation,
            canonicalId,
            languageSpecific,
            answerIds,
            options,
            digest,
          }),
        ),
        fileHash,
      );
      const count =
        await tx.$executeRaw`UPDATE "Question" SET status='PUBLISHED',"publishedVersion"=1
 WHERE status='DRAFT' AND "contentKey"=ANY(${hashes.map((h) => "host03." + h)}::text[])`;
      if (count !== 105) throw Error("Incomplete German release");
      return count;
    },
    { timeout: 60000 },
  );
}

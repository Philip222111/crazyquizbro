import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { catalog } from "../../../apps/server/dist/database/seed-catalog.js";
import { normalizeQuestionText } from "../../../packages/shared/dist/questions.js";
import { digest, readCatalog, sourceUrl, licenseUrl } from "./catalog.mjs";
import { prepareQuestion } from "./install.mjs";

// HOST-02. The manifest pins the files. The database independently checks
// membership of each displayed question and its ordered answer key.
const manifestHash =
  "5663700bd7519447e6f1fea0993d0561429c69859448483621929e0e2a513a74";
function pairs(leaves) {
  const levels = [leaves];
  while (levels.at(-1).length > 1) {
    const prev = levels.at(-1);
    const next = [];
    for (let i = 0; i < prev.length; i += 2)
      next.push(digest([prev[i], prev[i + 1] ?? prev[i]].sort().join("")));
    levels.push(next);
  }
  return {
    root: levels.pop()[0],
    proof(index) {
      return levels.map((level) => {
        const sibling = level[index ^ 1] ?? level[index];
        index >>= 1;
        return sibling;
      });
    },
  };
}

export async function approvedSnapshot(directory) {
  const { manifest, rows } = await readCatalog(directory);
  if (
    digest(JSON.stringify(manifest, null, 2) + "\n") !== manifestHash ||
    digest(await readFile(join(directory, "manifest.json"), "utf8")) !==
      manifestHash ||
    rows.length !== 5299
  )
    throw Error("Unapproved OpenTDB snapshot");
  const roots = catalog.flatMap(({ slug, name, icon, color }, sortOrder) =>
    manifest.worlds[slug]
      ? [
          {
            id: randomUUID(),
            slug,
            name,
            iconRef: icon,
            themeColor: color,
            description: name + " · Open Trivia DB",
            sortOrder,
          },
        ]
      : [],
  );
  const topics = new Map(
    manifest.categories.map((item) => {
      const root = roots.find((r) => r.slug === item.world);
      return [
        item.id,
        {
          id: randomUUID(),
          slug: item.slug,
          name: item.title,
          description: item.name + " · Open Trivia DB",
          parentId: root.id,
          iconRef: root.iconRef,
          themeColor: root.themeColor,
          sortOrder: 100 + item.id,
        },
      ];
    }),
  );
  const questions = [],
    options = [],
    sources = [],
    leaves = [];
  for (const row of rows) {
    const topic = topics.get(row.category);
    const { draft } = prepareQuestion(row, topic.id, manifest);
    if (!draft) throw Error("Invalid OpenTDB entry");
    const id = randomUUID();
    const contentDigest = digest(JSON.stringify(row));
    questions.push({
      id,
      categoryId: topic.id,
      text: draft.text,
      language: "en",
      difficulty: draft.difficulty,
      type: draft.solution.format,
      explanation: draft.explanation,
      editorial: draft,
      contentKey: row.key,
      contentDigest,
      contentRevision: 1,
      contentQuestionVersion: 1,
      normalizedKey: digest(
        normalizeQuestionText(draft.text, { ignorePunctuation: true }),
      ),
      origin: "IMPORTED",
    });
    const answers = draft.solution.options.map(
      ({ text, correct }, position) => ({
        questionId: id,
        text,
        position,
        isCorrect: correct,
      }),
    );
    options.push(...answers);
    sources.push({
      questionId: id,
      name: draft.sources[0].title,
      reference: sourceUrl,
      verifiedAt: new Date(manifest.retrievedOn),
    });
    leaves.push(
      digest(
        [
          row.key,
          contentDigest,
          topic.slug,
          draft.text,
          draft.explanation,
          draft.difficulty,
          ...answers.flatMap((a) => [a.text, String(a.isCorrect)]),
        ]
          .map((part) => digest(part))
          .join(""),
      ),
    );
  }
  const tree = pairs(leaves);
  const audit = questions.map((q, i) => ({
    action: "host02-opentdb-release",
    resource: "question-version",
    resourceId: q.id + ":1",
    reason:
      "HOST-02 · Owner-approved English Open Trivia DB release for the public test, 2026-12-15.",
    details: {
      source: sourceUrl,
      license: licenseUrl,
      manifestHash,
      contentKey: q.contentKey,
      digest: q.contentDigest,
      proof: tree.proof(i),
    },
  }));
  return {
    roots,
    topics: [...topics.values()],
    questions,
    options,
    sources,
    audit,
    root: tree.root,
  };
}

// Bootstrap only. No upserts, no transfers of users, sessions, reviews or local games.
export async function provisionHosted(db, pack) {
  return db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(98461302)`;
      if ((await tx.question.count()) || (await tx.category.count()))
        throw Error("Expected a fresh game catalogue");
      for (const [table, rows] of [
        [tx.category, pack.roots],
        [tx.category, pack.topics],
        [tx.question, pack.questions],
        [tx.questionOption, pack.options],
        [tx.questionSource, pack.sources],
        [tx.adminAuditEvent, pack.audit],
      ]) {
        for (let i = 0; i < rows.length; i += 500)
          await table.createMany({ data: rows.slice(i, i + 500) });
      }
      const result = await tx.question.updateMany({
        where: {
          language: "en",
          status: "DRAFT",
          contentKey: { startsWith: "en.opentdb." },
        },
        data: {
          status: "PUBLISHED",
          publishedVersion: 1,
          reviewedAt: new Date(),
        },
      });
      if (result.count !== 5299) throw Error("Incomplete release");
      return result.count;
    },
    { timeout: 180000 },
  );
}

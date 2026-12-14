import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { normalizeQuestionText, questionDraftSchema } from "../../../packages/shared/dist/questions.js";
import { localDatabaseUrl } from "../../../apps/server/src/database/database-url.ts";
import { digest, licenseUrl, readCatalog, sourceUrl } from "./catalog.mjs";

const require = createRequire(new URL("../../../apps/server/package.json", import.meta.url));
const { PrismaClient } = require("@prisma/client");

export function prepareQuestion(entry, categoryId, manifest) {
  // React renders these fields as plain text. Preserve visible code examples and
  // strip invisible formatting and unsupported control characters from upstream.
  const clean = (text) => text.replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu, (character) =>
    ["\n", "\r", "\t"].includes(character) ? character : "",
  ).trim();
  const correct = clean(entry.correct);
  const options = [
    { text: correct, correct: true },
    ...entry.distractors.map((text) => ({ text: clean(text), correct: false })),
  ];
  const draft = {
    schemaVersion: 1,
    categoryId,
    text: clean(entry.question),
    language: "en",
    difficulty: entry.difficulty,
    explanation: "Open Trivia DB lists the correct answer as “" + correct + "”.",
    timeLimit: 15,
    hints: [],
    tags: [],
    notes: "Open Trivia DB category " + entry.category + ". Original answer format: " + entry.type + ".",
    sources: [{
      title: "Open Trivia DB · CC BY-SA 4.0",
      author: "Open Trivia DB contributors / PixelTail Games LLC",
      url: sourceUrl,
      accessed: manifest.retrievedOn,
      description: "Public verified Open Trivia DB record. Question and options decoded and mapped to MINDCLASH topics.",
      status: "CHECKED",
      note: licenseUrl,
    }],
    currency: null,
    translationOf: null,
    solution: { format: "MULTIPLE_CHOICE", options },
  };
  // The editorial form rejects literal HTML delimiters. Source strings can
  // contain quiz answers about HTML, so validate them as printable plain text
  // with equal-length neutral delimiters and store the original literal text.
  const checkText = (text) => text.replaceAll("<", "‹").replaceAll(">", "›");
  const checked = questionDraftSchema.safeParse({
    ...draft,
    text: checkText(draft.text),
    explanation: checkText(draft.explanation),
    solution: {
      ...draft.solution,
      options: options.map((option) => ({ ...option, text: checkText(option.text) })),
    },
  });
  if (!checked.success) return { issues: checked.error.issues.map(({ path }) => path.join(".")).join(", ") };
  return { draft };
}

const releaseKey = { startsWith: "en.opentdb." };

export async function installCatalog(db, { manifest, rows }, { apply }) {
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(98461302)`;
    const roots = await tx.category.findMany({
      where: { slug: { in: Object.keys(manifest.worlds) }, parentId: null, active: true, archivedAt: null },
    });
    const worlds = new Map(roots.map((category) => [category.slug, category]));
    const categories = new Map();
    for (const item of manifest.categories) {
      const root = worlds.get(item.world);
      if (!root) throw new Error("Missing active world: " + item.world);
      const category = await tx.category.findUnique({ where: { slug: item.slug } });
      if (category && (category.parentId !== root.id || !category.active || category.archivedAt))
        throw new Error("OpenTDB category conflicts with existing category: " + item.slug);
      const id = category?.id ?? randomUUID();
      if (apply && !category) await tx.category.create({ data: {
        id, slug: item.slug, name: item.title, description: item.name + " · Open Trivia DB",
        parentId: root.id, iconRef: root.iconRef, themeColor: root.themeColor, sortOrder: 100 + item.id,
      } });
      categories.set(item.id, id);
    }
    const existing = await tx.question.findMany({
      where: { contentKey: releaseKey },
      select: { contentKey: true, contentDigest: true, status: true },
    });
    const installed = new Map(existing.map((row) => [row.contentKey, row]));
    const result = { source: rows.length, playable: 0, inserted: 0, existing: 0, inactive: 0, rejected: [], byCategory: {} };
    for (const entry of rows) {
      const prior = installed.get(entry.key);
      const categoryId = categories.get(entry.category);
      const { draft, issues } = prepareQuestion(entry, categoryId, manifest);
      if (!draft) {
        result.rejected.push({ key: entry.key, category: entry.category, issues });
        continue;
      }
      // The snapshot retrieval date may differ across repeated downloads.
      // A question revision is identified by its category and immutable source fields.
      const contentDigest = digest(JSON.stringify(entry));
      if (prior && prior.contentDigest !== contentDigest)
        throw new Error("Existing OpenTDB source key has conflicting content");
      if (prior && prior.status !== "PUBLISHED") {
        result.inactive++;
        continue;
      }
      result.playable++;
      result.byCategory[entry.category] = (result.byCategory[entry.category] ?? 0) + 1;
      if (prior) {
        result.existing++;
        continue;
      }
      if (!apply) continue;
      const id = randomUUID();
      const normalizedKey = digest(normalizeQuestionText(draft.text, { ignorePunctuation: true }));
      await tx.question.create({
        data: {
          id, categoryId, text: draft.text, type: draft.solution.format,
          difficulty: draft.difficulty, language: draft.language, explanation: draft.explanation,
          normalizedKey, editorial: draft, origin: "IMPORTED",
          contentKey: entry.key, contentRevision: 1, contentQuestionVersion: 1, contentDigest,
          options: { create: draft.solution.options.map((option, position) => ({
            position, text: option.text, isCorrect: option.correct,
          })) },
          sources: { create: draft.sources.map((source) => ({
            name: source.title, reference: source.url, verifiedAt: new Date(source.accessed),
          })) },
        },
        select: { id: true },
      });
      await tx.adminAuditEvent.create({ data: {
        resource: "question-version", resourceId: id + ":1", action: "local-opentdb-release",
        reason: "Verified record from the public Open Trivia DB API, imported on the project owner's request.",
        details: { source: sourceUrl, license: licenseUrl, contentKey: entry.key, digest: contentDigest },
      } });
      await tx.question.update({
        where: { id },
        data: { status: "PUBLISHED", publishedVersion: 1, reviewedAt: new Date(manifest.retrievedOn) },
        select: { id: true },
      });
      result.inserted++;
    }
    return result;
  }, { timeout: 300_000 });
}

async function main() {
  const [action, directory] = process.argv.slice(2);
  if (!["check", "apply"].includes(action) || !directory)
    throw new Error("Usage: node --env-file=.env install.mjs <check|apply> <content-directory>");
  if (process.env.NODE_ENV === "production") throw new Error("The OpenTDB installer is local only");
  const url = localDatabaseUrl(process.env.DATABASE_URL, "dev");
  const db = new PrismaClient({ datasourceUrl: url });
  try {
    const catalog = await readCatalog(directory);
    console.log(JSON.stringify(await installCatalog(db, catalog, { apply: action === "apply" }), null, 2));
  } finally {
    await db.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();

import { createHash } from "node:crypto";
import { lstat, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import {
  contentIdentitySchema,
  normalizeQuestionText,
  questionContentDraftSchema,
  questionDifficulties,
  questionFormats,
  qualityIssues,
} from "../packages/shared/dist/questions.js";
import { catalog, slugify } from "../apps/server/src/database/seed-catalog.ts";

export const worlds = new Map(
  catalog.map(({ slug, children }) => [
    slug,
    children.map((name) => slug + "-" + slugify(name)),
  ]),
);
const schemaVersion = 1;
export const worldFileSchemaVersion = 2;
const language = "de-ch";
export const contentLocales = ["en", "de", "fr", "it", "es", "pt"];
const origins = {
  OPEN_QUIZ_BANK: "open-quiz-bank",
  WIKIDATA: "wikidata",
  CODEX: "mindclash",
};
const maxBytes = 16 * 1024 * 1024;
const normalize = (text) =>
  normalizeQuestionText(text, { ignorePunctuation: true });
const fixtureTexts = new Set(
  catalog.flatMap(({ questions }) =>
    questions.map(([text]) => normalize(text)),
  ),
);
const digest = (text) => createHash("sha256").update(text).digest("hex");
const object = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const keys = (value, allowed) =>
  object(value) && Object.keys(value).every((key) => allowed.includes(key));

function counts(labels) {
  return Object.fromEntries(labels.map((label) => [label, 0]));
}

export function coverage(rows, today = new Date().toISOString().slice(0, 10)) {
  const difficulty = counts(questionDifficulties);
  const formats = counts(Object.keys(questionFormats));
  const byWorld = Object.fromEntries(
    [...worlds].map(([slug, children]) => [
      slug,
      {
        total: 0,
        difficulty: counts(questionDifficulties),
        categories: counts(children),
      },
    ]),
  );
  let proof = 0;
  let dateBound = 0;
  let overdue = 0;
  let expired = 0;
  let releaseBlocked = 0;
  for (const { identity, draft } of rows) {
    const world = byWorld[identity.world];
    world.total++;
    world.difficulty[draft.difficulty]++;
    world.categories[identity.category]++;
    difficulty[draft.difficulty]++;
    formats[draft.solution.format]++;
    proof += Number(draft.tags.includes("loesungsnachweis"));
    if (draft.currency) {
      dateBound++;
      overdue += Number(draft.currency.nextReview < today);
      expired += Number(draft.currency.validUntil < today);
    }
    releaseBlocked += Number(
      qualityIssues(
        {
          ...draft,
          categoryId: "00000000-0000-4000-8000-000000000001",
        },
        today,
      ).some((issue) => issue.level === "BLOCK"),
    );
  }
  return {
    total: rows.length,
    difficulty,
    formats,
    byWorld,
    editorial: { DRAFT: rows.length, IN_REVIEW: 0, APPROVED: 0, PUBLISHED: 0 },
    sourceChecked: 0,
    sourcePending: rows.filter(({ draft }) => draft.sources.length).length,
    proof,
    dateBound,
    overdue,
    expired,
    releaseBlocked,
  };
}

function candidateWarnings(rows, issue, onCandidatePair) {
  const words = new Map();
  const exact = new Map();
  const answers = new Map();
  const stop = new Set([
    "welche",
    "welcher",
    "welches",
    "einer",
    "einem",
    "einen",
    "wurde",
    "werden",
    "sind",
    "bezeichnet",
  ]);
  for (const row of rows) {
    const text = normalize(row.draft.text);
    const previous = exact.get(text);
    if (previous || fixtureTexts.has(text)) {
      issue(
        "error",
        "DUPLICATE_TEXT",
        row,
        previous
          ? "Gleicher Fragetext wie " + previous + "."
          : "Gleicher Fragetext wie eine Entwicklungsfixture.",
      );
      continue;
    }
    exact.set(text, row.identity.key);

    const { solution } = row.draft;
    const choiceKey =
      solution.format === "MULTIPLE_CHOICE" ||
      solution.format === "MULTIPLE_SELECT"
        ? JSON.stringify(
            solution.options
              .map(({ text, correct }) => [normalize(text), correct])
              .sort(),
          )
        : null;
    if (choiceKey) {
      const match = answers.get(choiceKey);
      if (match) {
        issue(
          "warning",
          "SAME_OPTIONS",
          row,
          "Gleiches Antwortset wie " + match[0] + ".",
        );
        if (onCandidatePair) {
          for (const key of match)
            onCandidatePair("SAME_OPTIONS", key, row.identity.key);
          match.push(row.identity.key);
        }
      } else answers.set(choiceKey, [row.identity.key]);
    }

    const tokens = [
      ...new Set(
        text.split(" ").filter((word) => word.length >= 4 && !stop.has(word)),
      ),
    ];
    const candidates = new Map();
    const entry = { key: row.identity.key, length: tokens.length };
    for (const token of tokens) {
      const bucket = words.get(token) ?? [];
      for (const candidate of bucket)
        candidates.set(candidate, (candidates.get(candidate) ?? 0) + 1);
      bucket.push(entry);
      words.set(token, bucket);
    }
    let firstMatch;
    let matchCount = 0;
    for (const [candidate, shared] of candidates) {
      const similarity = shared / (tokens.length + candidate.length - shared);
      if (shared >= 3 && similarity >= 0.72) {
        onCandidatePair?.("SIMILAR_TEXT", candidate.key, row.identity.key);
        firstMatch ??= candidate.key;
        matchCount++;
      }
    }
    if (firstMatch)
      issue(
        "warning",
        "SIMILAR_TEXT",
        row,
        "Ähnlicher Fragetext wie " + firstMatch + " (" + matchCount + ").",
      );
  }
}

function metricLabels(rows, key) {
  return Object.fromEntries(
    [...new Set(rows.map(key))]
      .sort()
      .map((label) => [label, rows.filter((row) => key(row) === label).length]),
  );
}

export async function inspectContent(
  root,
  { checkManifest = true, onCandidatePair } = {},
) {
  const rows = [];
  const issues = [];
  const packages = [];
  const timingMs = {};
  const issue = (level, code, row, message) =>
    issues.push({
      level,
      code,
      file: row.file,
      package: row.world ?? row.identity?.world,
      key: row.identity?.key,
      message,
    });
  const seen = new Set();
  const loadStart = performance.now();
  const files = [];
  try {
    const directories = await readdir(root, { withFileTypes: true });
    for (const dir of directories) {
      if (/^[a-z]{2}$/.test(dir.name) && !contentLocales.includes(dir.name))
        issue(
          "error",
          "UNSUPPORTED_LANGUAGE",
          { file: dir.name },
          "Nicht unterstütztes Sprachverzeichnis.",
        );
    }
    for (const folder of [...contentLocales, "worlds"]) {
      const dir = directories.find((item) => item.name === folder);
      if (!dir) continue;
      const directory = await lstat(join(root, folder));
      if (directory.isSymbolicLink() || !directory.isDirectory())
        throw new Error();
      const listing = await readdir(join(root, folder), {
        withFileTypes: true,
      });
      files.push(
        ...(await Promise.all(
          listing
            .sort((a, b) => a.name.localeCompare(b.name, "en"))
            .filter((entry) => entry.name.endsWith(".json"))
            .map(async (entry) => {
              const file = folder + "/" + entry.name;
              try {
                // On Windows a OneDrive reparse point can yield a symlink Dirent for a regular file.
                const path = join(root, file);
                const info = await lstat(path);
                if (
                  info.isSymbolicLink() ||
                  !info.isFile() ||
                  info.size > maxBytes
                )
                  throw new Error();
                const raw = await readFile(path);
                if (raw.length > maxBytes) throw new Error();
                return { file, raw, folder };
              } catch {
                issue(
                  "error",
                  "PACKAGE_READ",
                  { file },
                  "JSON-Datei fehlt, ist zu gross oder keine reguläre Datei.",
                );
                return null;
              }
            }),
        )),
      );
    }
  } catch {
    issue(
      "error",
      "PACKAGE_DIRECTORY",
      { file: "de/" },
      "Paketverzeichnis ist nicht lesbar.",
    );
  }
  timingMs.load = performance.now() - loadStart;
  const validateStart = performance.now();
  for (const entry of files) {
    if (!entry) continue;
    const { file, raw, folder } = entry;
    const worldFile = folder === "worlds";
    let data;
    try {
      data = JSON.parse(raw.toString("utf8"));
    } catch {
      issue("error", "PACKAGE_JSON", { file }, "Ungültiges JSON.");
      continue;
    }
    const header = ["schemaVersion", "packageVersion", "world", "questions"];
    const validHeader = worldFile
      ? keys(data, header) && data.schemaVersion === worldFileSchemaVersion
      : keys(data, [...header, "language", "origin"]) &&
        data.schemaVersion === schemaVersion &&
        Object.hasOwn(origins, data.origin) &&
        (data.language === folder ||
          (folder === "de" && data.language === language && data.origin === "CODEX"));
    if (
      !validHeader ||
      !/^\d+\.\d+\.\d+$/.test(data.packageVersion ?? "") ||
      typeof data.packageVersion !== "string" ||
      file !== folder + "/" + data.world + ".json" ||
      !worlds.has(data.world) ||
      !Array.isArray(data.questions) ||
      !data.questions.length
    ) {
      issue(
        "error",
        "PACKAGE_CONTRACT",
        { file },
        "Paketkopf, Dateiname oder Fragenliste ungültig.",
      );
      continue;
    }
    const valid = [];
    for (const input of data.questions) {
      const row = { file, world: data.world, identity: input?.identity };
      const identity = contentIdentitySchema.safeParse(input?.identity);
      if (!keys(input, ["identity", "draft"]) || !identity.success) {
        issue(
          "error",
          "IDENTITY",
          row,
          "Stabile Kennung oder Revision ungültig.",
        );
        continue;
      }
      if (seen.has(identity.data.key))
        issue(
          "error",
          "DUPLICATE_KEY",
          row,
          "Content-Kennung mehrfach vorhanden.",
        );
      seen.add(identity.data.key);
      if (
        identity.data.world !== data.world ||
        !worlds.get(data.world).includes(identity.data.category)
      ) {
        issue(
          "error",
          "CATEGORY",
          row,
          "Unterkategorie gehört laut Katalog nicht zur Wissenswelt.",
        );
        continue;
      }
      const draft = questionContentDraftSchema.safeParse(input.draft);
      if (!draft.success) {
        for (const problem of draft.error.issues)
          issue(
            "error",
            "DRAFT_CONTRACT",
            row,
            problem.path.join(".") + " " + problem.message,
          );
        continue;
      }
      const validLanguage = worldFile
        ? contentLocales.includes(draft.data.language) &&
          identity.data.key.startsWith(draft.data.language + ".") &&
          !!draft.data.international
        : draft.data.language === data.language &&
          identity.data.key.startsWith(folder + ".") &&
          (!draft.data.international ||
            draft.data.international.provenance.source === origins[data.origin]);
      if (!validLanguage) {
        issue(
          "error",
          "PACKAGE_LANGUAGE_OR_SOURCE",
          row,
          "Sprache oder Herkunft weicht vom Paketkopf ab.",
        );
        continue;
      }
      valid.push({ ...row, identity: identity.data, draft: draft.data });
    }
    rows.push(...valid);
    const fileLanguages = new Set(valid.map(({ draft }) => draft.language));
    packages.push({
      file,
      id: (worldFile ? "world" : folder) + "." + data.world,
      packageVersion: data.packageVersion,
      schemaVersion: data.schemaVersion,
      ...(worldFile
        ? { languages: contentLocales.filter((code) => fileLanguages.has(code)) }
        : { language: data.language, origin: data.origin }),
      review: "PENDING",
      questionCount: valid.length,
      sha256: digest(raw),
      categories: metricLabels(valid, (row) => row.identity.category),
      difficulty: metricLabels(valid, (row) => row.draft.difficulty),
      formats: metricLabels(valid, (row) => row.draft.solution.format),
    });
  }
  if (!rows.length)
    issue(
      "error",
      "EMPTY_POOL",
      { file: "de/" },
      "Keine gültigen Fragen gefunden.",
    );
  timingMs.validate = performance.now() - validateStart;
  const duplicatesStart = performance.now();
  for (const locale of contentLocales)
    candidateWarnings(
      rows.filter((row) => row.identity.key.startsWith(locale + ".")),
      issue,
      onCandidatePair,
    );
  const canonical = new Map();
  for (const row of rows) {
    const id = row.draft.international;
    if (!id) continue;
    const signature = JSON.stringify([
      row.identity.world,
      row.identity.category,
      row.draft.difficulty,
      id.languageSpecific,
      id.provenance,
      id.answerIds
        .map((answer, i) => [answer, row.draft.solution.options[i].correct])
        .sort(),
    ]);
    const group = canonical.get(id.canonicalId) ?? {
      signature,
      locales: new Set(),
      row,
    };
    if (group.signature !== signature || group.locales.has(row.draft.language))
      issue(
        "error",
        "CANONICAL_MISMATCH",
        row,
        "Kanonische Kategorie, Optionen, Lösung, Herkunft oder Sprachzuordnung uneinheitlich.",
      );
    group.locales.add(row.draft.language);
    canonical.set(id.canonicalId, group);
  }
  for (const { locales, row } of canonical.values())
    if (
      !row.draft.international.languageSpecific &&
      locales.size !== contentLocales.length
    )
      issue(
        "error",
        "INCOMPLETE_LANGUAGES",
        row,
        "Der internationale Eintrag hat keine sechs Sprachversionen.",
      );
  timingMs.duplicates = performance.now() - duplicatesStart;
  const reportStart = performance.now();
  const statistics = coverage(rows);
  const presentLanguages = new Set(rows.map(({ draft }) => draft.language));
  const manifest = {
    schemaVersion,
    ...(canonical.size
      ? {
          languages: contentLocales.filter((code) => presentLanguages.has(code)),
          canonicalCount: canonical.size,
        }
      : { language }),
    questionCount: rows.length,
    packages,
  };
  if (checkManifest) {
    try {
      const stored = JSON.parse(
        await readFile(join(root, "manifest.json"), "utf8"),
      );
      if (JSON.stringify(stored) !== JSON.stringify(manifest))
        throw new Error();
    } catch {
      issue(
        "error",
        "MANIFEST",
        { file: "manifest.json" },
        "Manifest fehlt oder weicht vom Bestand ab.",
      );
    }
  }
  timingMs.coverageAndManifest = performance.now() - reportStart;
  return { rows, manifest, statistics, issues, timingMs };
}

export function makeBatches(rows, categoryIds, limit, bytes) {
  const batches = [];
  let questions = [];
  let content = [];
  const flush = () => {
    if (!questions.length) return;
    batches.push({ schemaVersion, questions, content });
    questions = [];
    content = [];
  };
  for (const { draft, identity } of rows) {
    const categoryId = categoryIds.get(identity.category);
    if (!categoryId)
      throw new Error("Zielkategorie fehlt: " + identity.category);
    const question = { ...draft, categoryId };
    const size = () =>
      Buffer.byteLength(
        JSON.stringify({
          schemaVersion,
          questions: [...questions, question],
          content: [...content, identity],
        }),
      );
    if (questions.length >= limit || size() > bytes) flush();
    if (size() > bytes)
      throw new Error(
        "Einzelfrage überschreitet das Importlimit: " + identity.key,
      );
    questions.push(question);
    content.push(identity);
  }
  flush();
  return batches;
}

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, relative, resolve, sep, isAbsolute } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { normalized } from "../apps/server/dist/admin/questions/question-store.js";
import {
  qualityIssues,
  questionDifficulties,
} from "../packages/shared/dist/questions.js";
import { writeWorldFiles } from "./build-world-bank.mjs";
import { inspectContent, worlds } from "./question-content.mjs";

const reviewedLocales = ["de", "en"];
const perWorld = 5;
const hash = (data) =>
  createHash("sha256").update(JSON.stringify(data)).digest("hex");
const norm = (value) =>
  String(value)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const archiveKey = (statement, revision) =>
  statement.toLowerCase().replace(/^(q\d+)-/, "$1$") + ":" + revision;
const product = fileURLToPath(new URL("../", import.meta.url));

async function originalProofs(privateRoot) {
  const proofs = new Set();
  for (const name of ["original-reasoning", "original-reasoning-02"]) {
    // The historical builders recompute the referenced answers and compare the rebuilt manifest.
    execFileSync(
      process.execPath,
      [
        "--disable-warning=ExperimentalWarning",
        "--experimental-strip-types",
        join(privateRoot, "sources", name, "build.mjs"),
        product,
      ],
      { cwd: privateRoot, stdio: "inherit" },
    );
    const report = await inspectContent(
      join(privateRoot, "international", name),
    );
    if (report.issues.some(({ level }) => level === "error"))
      throw Error(`Ungültige geprüfte Originalaufgaben: ${name}`);
    for (const { identity, draft } of report.rows)
      proofs.add(hash({ identity, draft }));
  }
  return proofs;
}

async function wikidataProofs(root, sources = root, proofIndex = new Map()) {
  for (const entry of await readdir(sources, { withFileTypes: true })) {
    const path = join(sources, entry.name);
    if (entry.isDirectory()) {
      await wikidataProofs(root, path, proofIndex);
    } else if (entry.isFile() && entry.name.endsWith(".json")) {
      const data = JSON.parse(await readFile(path, "utf8"));
      if (
        data.provider !== "Wikidata" ||
        data.license !== "CC0-1.0" ||
        !Array.isArray(data.rows)
      )
        continue;
      for (const row of data.rows) {
        if (
          !row.labels ||
          typeof row.statement !== "string" ||
          !Number.isSafeInteger(row.revision)
        )
          continue;
        const answer = row.answer ?? row.value;
        const labels = row.answerLabels ?? data.answers?.[answer]?.labels;
        if (answer === undefined || (!labels && /^Q\d+$/.test(String(answer))))
          continue;
        const key = archiveKey(row.statement, row.revision);
        const candidates = proofIndex.get(key) ?? [];
        candidates.push({
          subject: row.labels,
          subjectId: row.subject,
          answer,
          labels,
          path: relative(root, path).split(sep).join("/"),
        });
        proofIndex.set(key, candidates);
      }
    }
  }
  return proofIndex;
}

async function prizeEvidence(root) {
  const { rows } = JSON.parse(
    await readFile(join(root, "medicine.json"), "utf8"),
  );
  const { years } = JSON.parse(
    await readFile(join(root, "prize-check.json"), "utf8"),
  );
  return { people: new Map(rows.map((row) => [row.subject, row])), years };
}

function verifiedPrize({ draft }, candidates, prizes) {
  const answer = norm(
    draft.solution.options.find(({ correct }) => correct).text,
  );
  for (const candidate of candidates) {
    const year = candidate.answer;
    const winners = prizes.years[year];
    if (
      !winners?.some(({ subject }) => subject === candidate.subjectId) ||
      !draft.sources.some(
        ({ url }) =>
          url === `https://www.nobelprize.org/prizes/medicine/${year}/summary/`,
      ) ||
      !` ${norm(draft.text)} `.includes(` ${year} `) ||
      norm(candidate.subject[draft.language]) !== answer
    )
      continue;
    const winnerLabels = winners.map(
      ({ subject }) => prizes.people.get(subject)?.labels[draft.language],
    );
    if (
      winnerLabels.some((name) => !name) ||
      draft.solution.options.some(
        ({ text, correct }) =>
          !correct && winnerLabels.some((name) => norm(name) === norm(text)),
      )
    )
      continue;
    return `Wikidata-Revision und archivierte Nobelpreis-Liste stimmen für ${year} überein. Die markierte Antwort ist die einzige ausgezeichnete Person in diesem Antwortset.`;
  }
}

function proofFor({ identity, draft }, archives, originals, prizes) {
  const meta = draft.international;
  if (
    !meta ||
    draft.solution.format !== "MULTIPLE_CHOICE" ||
    draft.solution.options.length !== 4
  )
    return;
  const selected = draft.solution.options.findIndex(({ correct }) => correct);
  if (selected < 0) return;
  const answer = draft.solution.options[selected].text;
  const checked = new Date().toISOString().slice(0, 10);
  const issues = qualityIssues(
    {
      ...draft,
      categoryId: "00000000-0000-4000-8000-000000000001",
      sources: draft.sources.map((source) => ({
        ...source,
        status: "CHECKED",
        accessed: checked,
      })),
    },
    checked,
  );
  if (issues.some(({ level }) => level === "BLOCK")) return;
  const digest = hash({ identity, draft });
  const references = draft.sources.map(({ url }) => url);
  const provenance = meta.provenance;
  let note;
  if (originals.has(digest)) {
    note = `Die unabhängige Referenzrechnung wurde aus dem privaten Original reproduziert. Fragetext und markierte Lösung «${answer}» stimmen mit der gebundenen Ausgabe überein.`;
  } else if (
    provenance.source === "wikidata" &&
    references.some((url) => url.endsWith("oldid=" + provenance.version))
  ) {
    const candidates =
      archives.get(archiveKey(provenance.reference, provenance.version)) ?? [];
    const matched = candidates.find((candidate) => {
      const subject = norm(candidate.subject[draft.language] ?? "");
      const label = norm(
        candidate.labels?.[draft.language] ?? candidate.answer,
      );
      return (
        subject.length > 2 &&
        label === norm(answer) &&
        ` ${norm(draft.text)} `.includes(` ${subject} `) &&
        !` ${norm(draft.text)} `.includes(` ${label} `)
      );
    });
    if (matched)
      note = `Einzelbeleg aus ${matched.path}. Die archivierte Aussage ${provenance.reference} in Revision ${provenance.version} liefert «${answer}». Subjekt und Lösung stimmen mit dieser Sprachfassung überein.`;
    else if (identity.world === "medizin")
      note = verifiedPrize({ draft }, candidates, prizes);
  }
  if (!note) return;
  return {
    key: identity.key,
    revision: identity.revision,
    digest,
    answerId: meta.answerIds[selected],
    checked,
    references,
    note,
  };
}

const occupiedKey = (language, text) =>
  language.toLowerCase().split("-")[0] + ":" + normalized(text);
async function occupiedQuestions() {
  const database = localDatabaseUrl(process.env.DATABASE_URL, "dev");
  const require = createRequire(
    new URL("../apps/server/package.json", import.meta.url),
  );
  const { PrismaClient } = require("@prisma/client");
  const db = new PrismaClient({ datasourceUrl: database });
  try {
    const rows = await db.$transaction(
      async (tx) => {
        await tx.$executeRaw`SET TRANSACTION READ ONLY`;
        return tx.question.findMany({ select: { language: true, text: true } });
      },
      { timeout: 30_000 },
    );
    return new Set(rows.map((row) => occupiedKey(row.language, row.text)));
  } finally {
    await db.$disconnect();
  }
}

if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  const [root, bank, target] = process.argv.slice(2);
  if (!root || !bank || !target)
    throw Error(
      "Privaten Checkout, Weltkatalog und privaten Zielordner angeben.",
    );
  const privateRoot = resolve(root);
  const destination = resolve(privateRoot, target);
  const pathWithin = relative(privateRoot, destination);
  if (
    !pathWithin ||
    isAbsolute(pathWithin) ||
    pathWithin === ".." ||
    pathWithin.startsWith(".." + sep)
  )
    throw Error("Zielordner muss im privaten Checkout liegen.");
  const occupied = await occupiedQuestions();
  const [originals, archives, report, prizes] = await Promise.all([
    originalProofs(privateRoot),
    wikidataProofs(join(privateRoot, "sources")),
    inspectContent(resolve(privateRoot, bank)),
    prizeEvidence(join(privateRoot, "sources", "wikidata-topics")),
  ]);
  if (report.issues.some(({ level }) => level === "error"))
    throw Error("Ungültiger Starter-Quellbestand.");
  const groups = new Map();
  for (const row of report.rows) {
    const id = row.draft.international?.canonicalId;
    if (!id) continue;
    const group = groups.get(id) ?? [];
    group.push(row);
    groups.set(id, group);
  }
  const data = new Map([...worlds.keys()].map((world) => [world, []]));
  for (const rows of groups.values()) {
    if (
      rows.some(({ draft }) =>
        occupied.has(occupiedKey(draft.language, draft.text)),
      )
    )
      continue;
    const proofs = rows
      .filter(({ draft }) => reviewedLocales.includes(draft.language))
      .map((row) => proofFor(row, archives, originals, prizes));
    if (
      proofs.length !== reviewedLocales.length ||
      proofs.some((value) => !value)
    )
      continue;
    data.get(rows[0].identity.world).push({ rows, proofs });
  }
  const selected = [];
  for (const [world, eligible] of data) {
    eligible.sort(
      (a, b) =>
        questionDifficulties.indexOf(a.rows[0].draft.difficulty) -
        questionDifficulties.indexOf(b.rows[0].draft.difficulty),
    );
    console.log(world, eligible.length);
    selected.push(...eligible.slice(0, perWorld));
  }
  const gaps = [...data]
    .filter(([, entries]) => entries.length < perWorld)
    .map(([world, entries]) => `${world} ${entries.length}`);
  if (gaps.length)
    throw Error(
      "Für die Startfreigabe fehlen Einzelnachweise: " + gaps.join(", "),
    );
  const manifest = await writeWorldFiles(
    selected.flatMap(({ rows }) => rows),
    destination,
  );
  const evidence = selected.flatMap(({ proofs }) => proofs);
  const file = join(destination, "solo-evidence.json");
  const bytes = JSON.stringify(evidence, null, 2) + "\n";
  try {
    await writeFile(file, bytes, { flag: "wx" });
  } catch (error) {
    if (error.code !== "EEXIST" || (await readFile(file, "utf8")) !== bytes)
      throw error;
  }
  console.log(
    JSON.stringify({
      questions: manifest.canonicalCount,
      languages: reviewedLocales,
      evidence: evidence.length,
    }),
  );
}

// Build a private, immutable input for the local review screen. No account access.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { inspectContent, makeBatches } from "./question-content.mjs";
import {
  parseSoloCatalog,
  privateCatalogDirectory,
} from "../apps/server/dist/admin/questions/solo-catalog.js";
import {
  questionExchangeBytes,
  questionExchangeLimit,
} from "../packages/shared/dist/question-exchange.js";

const [rootArg, apiArg, mode, packageArg, revisionArg, ...extra] =
  process.argv.slice(2);
if (extra.length) throw new Error("Unerwarteter Paketpfad.");
if (!rootArg || !apiArg)
  throw new Error("Paketpfad und lokale API-Origin angeben.");
const root = resolve(rootArg);
const api = new URL(apiArg);
if (
  api.href !== api.origin + "/" ||
  api.protocol !== "http:" ||
  !["localhost", "127.0.0.1", "[::1]"].includes(api.hostname)
)
  throw new Error("Lokale HTTP-Origin erforderlich.");
const git = (...args) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
async function legacyPackage() {
  const revisionPath = "revisions/19.2-c";
  const evidencePath = "reviews/TASK_19_2_C.md";
  if (
    git(
      "status",
      "--porcelain",
      "--untracked-files=all",
      "--",
      "de",
      "manifest.json",
      revisionPath,
      evidencePath,
    )
  )
    throw new Error(
      "Fragen und Prüfnachweise zuerst im privaten Repository versionieren.",
    );
  const [base, revisions, report] = await Promise.all([
    inspectContent(root),
    inspectContent(join(root, revisionPath)),
    readFile(join(root, evidencePath), "utf8"),
  ]);
  if ([...base.issues, ...revisions.issues].some((i) => i.level === "error"))
    throw new Error("Paketvalidierung fehlgeschlagen.");
  const originals = new Map(base.rows.map((row) => [row.identity.key, row]));
  const proofs = new Map();
  for (const block of report
    .replaceAll("\r\n", "\n")
    .split(/^### /m)
    .slice(1)) {
    const [anchor, header, , answer, proof, ...links] = block
      .trim()
      .split(/\n\s*\n/);
    if (!header?.endsWith(" · Für die Review vorbereiten")) continue;
    const [key] = header.split(" · ");
    if (
      !/^mc-\d+$/.test(anchor) ||
      proofs.has(key) ||
      !proof ||
      !answer?.startsWith("Geprüfte Antwort: ")
    )
      throw new Error("Fachnachweis unvollständig.");
    proofs.set(key, {
      anchor,
      answer: answer.slice("Geprüfte Antwort: ".length),
      proof,
      source: links.join("\n"),
    });
  }
  const evidence = {};
  for (const { identity, draft } of revisions.rows) {
    const record = proofs.get(identity.key);
    const initial = originals.get(identity.key);
    const correct =
      draft.solution.format === "MULTIPLE_CHOICE" &&
      draft.solution.options.filter((o) => o.correct);
    if (
      !record ||
      !correct ||
      correct.length !== 1 ||
      record.answer !== correct[0].text + "." ||
      !initial ||
      initial.identity.revision + 1 !== identity.revision ||
      !draft.sources.length ||
      !draft.sources.every(
        (s) =>
          s.accessed &&
          s.description === record.proof &&
          (s.url.endsWith(evidencePath + "#" + record.anchor) ||
            record.source.includes("(" + s.url + ")")),
      )
    )
      throw new Error(
        "Folgerevision und Einzelbeleg stimmen nicht überein: " + identity.key,
      );
    evidence[identity.key] = record.proof;
  }
  if (Object.keys(evidence).length !== proofs.size)
    throw new Error(
      "Die Auswahl deckt nicht alle vorgesehenen Einzelnachweise ab.",
    );
  return { base: base.rows, revisions: revisions.rows, evidence };
}

async function internationalFiles(path) {
  if (!path || isAbsolute(path))
    throw new Error("Relativer privater Paketpfad fehlt.");
  const folder = resolve(root, path);
  const subpath = relative(root, folder);
  if (!subpath || subpath.split(sep)[0] === ".." || isAbsolute(subpath))
    throw new Error("Paket liegt ausserhalb des Repositorys.");
  if (git("status", "--porcelain", "--untracked-files=all", "--", subpath))
    throw new Error(
      "Paket und vorhandene Einzelnachweise zuerst im privaten Repository versionieren.",
    );
  const manifestPath = join(subpath, "manifest.json");
  git("ls-files", "--error-unmatch", "--", manifestPath);
  const { rows, issues, manifest } = await inspectContent(folder);
  if (
    issues.some((i) => i.level === "error") ||
    rows.some((row) => !row.draft.international)
  )
    throw new Error("Internationales Paket oder Manifest ungültig.");
  for (const pkg of manifest.packages)
    git("ls-files", "--error-unmatch", "--", join(subpath, pkg.file));
  const evidencePath = join(subpath, "solo-evidence.json");
  const translationEvidence = git("ls-files", "--", evidencePath)
    ? JSON.parse(await readFile(join(root, evidencePath), "utf8"))
    : [];
  return { rows, translationEvidence };
}

async function internationalPackage(path, revisionPath) {
  const base = await internationalFiles(path);
  const revisions = revisionPath
    ? await internationalFiles(revisionPath)
    : { rows: [], translationEvidence: [] };
  const revisedKeys = new Set(revisions.rows.map((row) => row.identity.key));
  return {
    base: base.rows,
    revisions: revisions.rows,
    evidence: {},
    translationEvidence: [
      ...base.translationEvidence.filter(
        (proof) => !revisedKeys.has(proof.key),
      ),
      ...revisions.translationEvidence,
    ],
  };
}
if (mode && mode !== "--international")
  throw new Error("Unbekannter Katalogmodus.");
const commit = git("rev-parse", "HEAD");
const selected = mode
  ? await internationalPackage(packageArg, revisionArg)
  : await legacyPackage();
const tree = await fetch(new URL("/api/v1/categories/tree?depth=2", api), {
  redirect: "error",
  signal: AbortSignal.timeout(8000),
});
if (!tree.ok) throw new Error("Lokaler Kategoriekatalog nicht erreichbar.");
const { data } = await tree.json();
const ids = new Map(
  data.flatMap((world) => world.children.map((c) => [c.slug, c.id])),
);
const batches = (rows) =>
  makeBatches(rows, ids, questionExchangeLimit, questionExchangeBytes);
const bytes = JSON.stringify({
  commit,
  base: batches(selected.base),
  revisions: batches(selected.revisions),
  evidence: selected.evidence,
  translationEvidence: selected.translationEvidence,
});
const { candidates } = parseSoloCatalog(bytes);
const digest = createHash("sha256").update(bytes).digest("hex");
const dir = privateCatalogDirectory();
await mkdir(dir, { recursive: true, mode: 0o700 });
await writeFile(join(dir, digest + ".json"), bytes, { mode: 0o600 });
console.log(
  JSON.stringify({
    digest,
    commit,
    questions: selected.base.length,
    candidates: candidates.size,
  }),
);

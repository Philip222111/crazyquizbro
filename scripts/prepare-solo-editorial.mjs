// Build a private, immutable input for the local review screen. No account access.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { inspectContent, makeBatches } from "./question-content.mjs";
import {
  questionExchangeBytes,
  questionExchangeLimit,
} from "../packages/shared/dist/question-exchange.js";

const [rootArg, apiArg] = process.argv.slice(2);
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
const revisionPath = "revisions/19.2-c";
const evidencePath = "reviews/TASK_19_2_C.md";
const git = (...args) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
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
const commit = git("rev-parse", "HEAD");
const [base, revisions, report] = await Promise.all([
  inspectContent(root),
  inspectContent(join(root, revisionPath)),
  readFile(join(root, evidencePath), "utf8"),
]);
if ([...base.issues, ...revisions.issues].some((i) => i.level === "error"))
  throw new Error("Paketvalidierung fehlgeschlagen.");
const originals = new Map(base.rows.map((row) => [row.identity.key, row]));
const proofs = new Map();
for (const block of report.replaceAll("\r\n", "\n").split(/^### /m).slice(1)) {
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
  base: batches(base.rows),
  revisions: batches(revisions.rows),
  evidence,
});
const digest = createHash("sha256").update(bytes).digest("hex");
const dir = join(homedir(), ".mindclash", "private");
await mkdir(dir, { recursive: true, mode: 0o700 });
await writeFile(join(dir, digest + ".json"), bytes, { mode: 0o600 });
console.log(
  JSON.stringify({
    digest,
    commit,
    questions: base.rows.length,
    candidates: revisions.rows.length,
  }),
);

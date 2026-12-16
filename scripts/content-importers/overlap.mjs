import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inspectContent } from "../question-content.mjs";
import { json } from "./packages.mjs";

const norm = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
function single(row) {
  return row.draft.solution.format === "MULTIPLE_CHOICE"
    ? row.draft.solution.options.find((o) => o.correct)?.text
    : "";
}
const wordSet = (s) =>
  new Set(
    norm(s)
      .split(" ")
      .filter((t) => t.length > 2),
  );
const sort = (a, b) => a.localeCompare(b, "en");
export function compare(corpora) {
  const rows = corpora.flatMap(({ name, rows }) =>
    rows.map((r) => ({
      pkg: name,
      key: r.identity.key,
      loc: r.identity.key.split(".")[0],
      canonical: r.draft.international?.canonicalId ?? r.identity.key,
      source: r.draft.international?.provenance,
      text: norm(r.draft.text),
      answer: norm(single(r) ?? ""),
      tokens: wordSet(r.draft.text),
    })),
  );
  const findings = [],
    dedupe = new Set();
  const add = (code, a, b) => {
    if (a.pkg === b.pkg || a.loc !== b.loc) return;
    const pair = [a.pkg + "/" + a.key, b.pkg + "/" + b.key].sort(sort);
    const id = code + "|" + pair.join("|");
    if (dedupe.has(id)) return;
    dedupe.add(id);
    findings.push({ code, locale: a.loc, pair });
  };
  const index = new Map();
  for (const row of rows) {
    const keys = [
      "canonical|" + row.canonical,
      "key|" + row.key,
      "text|" + row.text,
    ];
    if (row.source)
      keys.push("source|" + row.source.source + "|" + row.source.reference);
    for (const field of keys) {
      const id = row.loc + "|" + field,
        other = index.get(id) ?? [];
      for (const prev of other) add(field.split("|")[0], prev, row);
      other.push(row);
      index.set(id, other);
    }
  }
  for (const loc of ["de", "en", "fr", "it", "es", "pt"]) {
    const group = rows.filter((r) => r.loc === loc),
      postings = new Map();
    for (const r of group)
      for (const token of r.tokens) {
        const list = postings.get(token) ?? [];
        list.push(r);
        postings.set(token, list);
      }
    const weight = (t) =>
      Math.log(1 + (group.length + 1) / (1 + (postings.get(t)?.length ?? 0)));
    const mass = (r) => [...r.tokens].reduce((n, t) => n + weight(t), 0);
    const ord = new Map(group.map((r, i) => [r, i]));
    for (const r of group) {
      const shared = new Map();
      for (const t of r.tokens) {
        const bucket = postings.get(t);
        // Ubiquitous template terms provide negligible evidence for one underlying fact.
        if (bucket.length > Math.max(20, group.length / 7)) continue;
        for (const p of bucket)
          if (p.pkg !== r.pkg && ord.get(p) < ord.get(r))
            shared.set(p, (shared.get(p) ?? 0) + weight(t));
      }
      for (const [p, score] of shared) {
        const j = score / (mass(p) + mass(r) - score);
        if (j >= 0.57 || (r.answer && r.answer === p.answer && j >= 0.26))
          add("semanticCandidate", p, r);
      }
    }
  }
  findings.sort(
    (a, b) =>
      sort(a.code, b.code) ||
      sort(a.pair[0], b.pair[0]) ||
      sort(a.pair[1], b.pair[1]),
  );
  return {
    methodVersion: 1,
    packages: corpora.map((c) => ({
      name: c.name,
      versions: c.rows.length,
      identities: new Set(
        c.rows.map((r) => r.draft.international?.canonicalId ?? r.identity.key),
      ).size,
    })),
    counts: Object.fromEntries(
      ["canonical", "key", "source", "text", "semanticCandidate"].map(
        (code) => [code, findings.filter((f) => f.code === code).length],
      ),
    ),
    findings,
  };
}
export async function audit(root, target) {
  const load = async (dir) => {
    const r = await inspectContent(dir);
    if (r.issues.some((i) => i.level === "error"))
      throw Error("Invalid content at " + dir);
    return r.rows;
  };
  const legacy = new Map((await load(root)).map((r) => [r.identity.key, r]));
  for (const row of await load(join(root, "revisions/19.2-c"))) {
    if (!legacy.has(row.identity.key)) throw Error("Unexpected revision key");
    legacy.set(row.identity.key, row);
  }
  const corpora = [{ name: "legacy-352", rows: [...legacy.values()] }];
  for (const name of (await readdir(join(root, "international"))).sort(sort)) {
    if (name.startsWith(".")) continue;
    const dir = join(root, "international", name);
    try {
      await readFile(join(dir, "manifest.json"));
    } catch (e) {
      if (e.code === "ENOENT" || e.code === "ENOTDIR") continue;
      throw e;
    }
    corpora.push({ name, rows: await load(dir) });
  }
  const report = compare(corpora);
  const registered = JSON.parse(
    await readFile(join(root, "reviews/19.2-d-legacy-aliases.json"), "utf8"),
  );
  const keys = new Set(
    corpora.slice(1).flatMap((c) => c.rows.map((r) => r.identity.key)),
  );
  if (
    registered.some((a) => !legacy.has(a.legacy) || !keys.has(a.equivalent)) ||
    new Set(registered.map((a) => a.legacy)).size !== registered.length
  )
    throw Error("Invalid legacy alias");
  report.registeredLegacyAliases = registered;
  report.counts.registeredLegacyAliases = registered.length;
  report.distinctWithLegacy =
    report.packages.reduce((n, c) => n + c.identities, 0) - registered.length;
  await writeFile(target, json(report));
  console.log(json({ packages: report.packages, counts: report.counts }));
  return report;
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  if (process.argv.length !== 4)
    throw Error("Usage: overlap.mjs <private tree> <private report path>");
  await audit(resolve(process.argv[2]), resolve(process.argv[3]));
}

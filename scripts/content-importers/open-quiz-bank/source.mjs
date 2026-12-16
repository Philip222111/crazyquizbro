import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import ts from "typescript";

export const repo = "https://github.com/tamino-martinius/node-open-quiz-bank";
export const revision = "39cebcf62f5685ee4baf7a92698e6d14f0e52d73";
const historical = "24cf99a6d4799ea3977ef16f84c8e62f45c24594";
export const licenses = {
  "src/data/LICENSE":
    "3a4c31dbc0fbf3282a7d356657ffadb816ada0feb8223136fbd992778c0a32ad",
  LICENSE: "47066e43e0fbd40c398881a4efa68e6ea7f346000de910c1c45d05e38c23de24",
};
const git = (dir, ...args) =>
  execFileSync("git", ["-C", dir, ...args], { maxBuffer: 16 * 1024 * 1024 });
export const sha = (data) => createHash("sha256").update(data).digest("hex");

function literal(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) {
    const obj = Object.create(null);
    for (const prop of node.properties) {
      if (
        !ts.isPropertyAssignment(prop) ||
        !(ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) ||
        Object.hasOwn(obj, prop.name.text)
      )
        throw Error("Invalid data property");
      obj[prop.name.text] = literal(prop.initializer);
    }
    return obj;
  }
  throw Error("Non-literal upstream data");
}
export function readLiteralRows(source) {
  const file = ts.createSourceFile(
    "questions.ts",
    source,
    ts.ScriptTarget.Latest,
    true,
  );
  const declarations = file.statements
    .filter(ts.isVariableStatement)
    .flatMap((s) => Array.from(s.declarationList.declarations))
    .filter((d) => ts.isIdentifier(d.name) && d.name.text === "QUESTIONS");
  if (
    file.parseDiagnostics.length ||
    declarations.length !== 1 ||
    !declarations[0].initializer ||
    !ts.isArrayLiteralExpression(declarations[0].initializer)
  )
    throw Error("Unknown question file structure");
  return literal(declarations[0].initializer);
}

export function loadSnapshot(dir) {
  for (const [path, hash] of Object.entries(licenses))
    if (sha(git(dir, "show", revision + ":" + path)) !== hash)
      throw Error("License mismatch: " + path);
  const list = (rev, prefix) =>
    git(dir, "ls-tree", "-r", "--name-only", rev, prefix)
      .toString("utf8")
      .trim()
      .split(/\r?\n/);
  const generated = new Map();
  for (const path of list(historical, "data").filter(
    (p) =>
      /^data\/(en|de)\/generated\/[\w-]+\.ts$/.test(p) &&
      !p.endsWith("/index.ts"),
  )) {
    for (const record of readLiteralRows(
      git(dir, "show", historical + ":" + path).toString("utf8"),
    )) {
      generated.set(record.id.replace("-generated-", "-"), { record, path });
    }
  }
  const inventory = {};
  const rows = [];
  for (const path of list(revision, "src/data").filter(
    (p) =>
      /^src\/data\/(en|de)\/[\w-]+\.ts$/.test(p) && !p.endsWith("/index.ts"),
  )) {
    const [, , language, filename] = path.split("/");
    const category = filename.slice(0, -3);
    const bytes = git(dir, "show", revision + ":" + path);
    const records = readLiteralRows(bytes.toString("utf8"));
    inventory[path] = { sha256: sha(bytes), rows: records.length };
    for (const record of records) {
      const old = generated.get(record.id);
      // An ID match alone does not prove that the content remained identical.
      const generatedPath =
        old &&
        ["prompt", "answer", "distractors"].every(
          (key) =>
            JSON.stringify(old.record[key]) === JSON.stringify(record[key]),
        )
          ? old.path
          : null;
      rows.push({ record, language, category, path, generatedPath });
    }
  }
  rows.sort(
    (a, b) =>
      Number(a.language !== "en") - Number(b.language !== "en") ||
      a.record.id.localeCompare(b.record.id, "en"),
  );
  return {
    rows,
    inventory,
    historical,
    version: JSON.parse(git(dir, "show", revision + ":package.json")).version,
  };
}

import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const web = join(root, "apps/web/src");
const locales = ["en", "de", "fr", "it", "es", "pt"];
const props = new Set([
  "title",
  "aria-label",
  "aria-valuetext",
  "placeholder",
  "label",
  "description",
  "alt",
  "empty",
  "unavailable",
  "message",
]);
const labelHelpers = new Set(["field", "flag", "lines"]);
const localized = new Set([
  "editorialLabel",
  "t",
  "label",
  "localized",
  "localizedMessage",
  "translate",
  "translateLabel",
  "botLabel",
]);
const formatters = new Set(["points", "format", "toLocaleString", "percent"]);
const rows = [];
function parse(file, source) {
  return ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}
function visit(node, check) {
  check(node);
  ts.forEachChild(node, (child) => visit(child, check));
}
function propertyValue(node) {
  return ts.isPropertyAssignment(node) && ts.isStringLiteral(node.initializer)
    ? node.initializer.text
    : undefined;
}
const catalogs = {};
for (const locale of locales) {
  const file = join(web, "i18n/locales", locale + ".ts");
  const catalog = new Map();
  visit(parse(file, await readFile(file, "utf8")), (node) => {
    const value = propertyValue(node);
    if (value !== undefined) {
      const key = node.name.text;
      if (catalog.has(key))
        throw Error("Duplicate message in " + locale + ": " + key);
      catalog.set(key, value);
    }
  });
  catalogs[locale] = catalog;
}
const keys = new Set(
  Object.values(catalogs).flatMap((catalog) => [...catalog.keys()]),
);
const markers = (text) =>
  [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort()
    .join(",");
for (const key of keys) {
  for (const locale of locales) {
    const value = catalogs[locale].get(key);
    if (!value?.trim() || markers(value) !== markers(key))
      throw Error(
        "Missing message or inconsistent interpolation in " +
          locale +
          ": " +
          key,
      );
  }
}

function record(file, tree, node, kind, expression) {
  const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
  rows.push({
    file: relative(root, file).replaceAll("\\", "/"),
    line,
    kind,
    expression: expression.replace(/\s+/g, " ").trim(),
  });
}
function checkLiteral(file, tree, node, value) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (!/\p{L}/u.test(clean) || ["MINDCLASH", "404", "Ø"].includes(clean))
    return;
  record(
    file,
    tree,
    node,
    keys.has(value) || keys.has(clean)
      ? "literal-bypasses-catalog"
      : "literal-without-key",
    clean,
  );
}
function inspect(file, tree, node) {
  if (ts.isParenthesizedExpression(node))
    return inspect(file, tree, node.expression);
  if (ts.isStringLiteralLike(node))
    return checkLiteral(file, tree, node, node.text);
  if (ts.isConditionalExpression(node)) {
    inspect(file, tree, node.whenTrue);
    inspect(file, tree, node.whenFalse);
    return;
  }
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
  )
    return inspect(file, tree, node.right);
  if (
    ts.isJsxElement(node) ||
    ts.isJsxSelfClosingElement(node) ||
    ts.isJsxFragment(node) ||
    ts.isNumericLiteral(node) ||
    [
      ts.SyntaxKind.NullKeyword,
      ts.SyntaxKind.TrueKeyword,
      ts.SyntaxKind.FalseKeyword,
    ].includes(node.kind)
  )
    return;
  if (ts.isCallExpression(node)) {
    const name = ts.isIdentifier(node.expression)
      ? node.expression.text
      : ts.isPropertyAccessExpression(node.expression)
        ? node.expression.name.text
        : "";
    if (name === "map" || formatters.has(name)) return;
    if (
      localized.has(name) &&
      node.arguments[0] &&
      ts.isStringLiteralLike(node.arguments[0]) &&
      keys.has(node.arguments[0].text)
    )
      return;
    if (localized.has(name))
      return record(
        file,
        tree,
        node,
        "runtime-label-lookup",
        node.getText(tree),
      );
  }
  record(
    file,
    tree,
    node,
    ts.isTemplateExpression(node) ||
      (ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.PlusToken)
      ? "composed-expression"
      : "runtime-expression",
    node.getText(tree),
  );
}
// A heuristic inventory of possible copy in module-level maps, setters, and error constructors.
// It intentionally includes some technical strings and never treats its results as a proof of coverage.
function looksLikeCopy(value) {
  return (
    /[äöüßÄÖÜ]|[A-Za-zÀ-ÿ] [A-Za-zÀ-ÿ]|^[A-Z][a-z]{2,}$/u.test(value) &&
    !/^(?:https?:|[.#/:]|(?:ds|app|match|admin|training|profile|dash|ku)-)|[<>\n]/.test(
      value,
    )
  );
}
for (const name of (await readdir(web, { recursive: true })).sort()) {
  const portable = name.replaceAll("\\", "/");
  if (
    !/\.tsx?$/.test(name) ||
    /^(dev|realtime|i18n)\//.test(portable) ||
    portable.endsWith("Lab.tsx")
  )
    continue;
  const file = join(web, name);
  const tree = parse(file, await readFile(file, "utf8"));
  visit(tree, (node) => {
    if (
      ts.isStringLiteralLike(node) &&
      !ts.isJsxAttribute(node.parent) &&
      !ts.isImportDeclaration(node.parent) &&
      !keys.has(node.text) &&
      looksLikeCopy(node.text)
    )
      record(file, tree, node, "uncatalogued-source-candidate", node.text);
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      labelHelpers.has(node.expression.text) &&
      node.arguments[0]
    ) {
      const first = node.arguments[0];
      if (ts.isStringLiteralLike(first) && !keys.has(first.text))
        record(file, tree, first, "missing-form-field-label", first.text);
    }
    if (
      ts.isTemplateExpression(node) &&
      [node.head, ...node.templateSpans.map((span) => span.literal)].some(
        (part) => looksLikeCopy(part.text.trim()),
      )
    ) {
      record(
        file,
        tree,
        node,
        "interpolated-source-candidate",
        node.getText(tree),
      );
    }
    if (ts.isJsxText(node))
      checkLiteral(file, tree, node, node.getFullText(tree));
    if (
      ts.isJsxAttribute(node) &&
      props.has(node.name.getText(tree)) &&
      node.initializer
    ) {
      if (ts.isStringLiteral(node.initializer))
        checkLiteral(file, tree, node, node.initializer.text);
      else if (
        ts.isJsxExpression(node.initializer) &&
        node.initializer.expression
      )
        inspect(file, tree, node.initializer.expression);
    }
    if (
      ts.isJsxExpression(node) &&
      !ts.isJsxAttribute(node.parent) &&
      node.expression
    )
      inspect(file, tree, node.expression);
  });
}
const apiFile = join(root, "packages/shared/src/api.ts");
const apiTree = parse(apiFile, await readFile(apiFile, "utf8"));
const apiMessages = [];
visit(apiTree, (node) => {
  if (
    !ts.isVariableDeclaration(node) ||
    node.name.getText(apiTree) !== "API_ERROR_MESSAGES" ||
    !node.initializer
  )
    return;
  visit(node.initializer, (prop) => {
    const value = propertyValue(prop);
    if (value !== undefined)
      apiMessages.push({ code: prop.name.text, catalogued: keys.has(value) });
  });
});
const counts = {};
for (const row of rows) counts[row.kind] = (counts[row.kind] ?? 0) + 1;
const summary = {
  messagesPerLocale: keys.size,
  locales,
  apiCodes: apiMessages.length,
  apiCodesWithoutKey: apiMessages
    .filter((item) => !item.catalogued)
    .map((item) => item.code),
  jsx: counts,
};
if (process.argv.includes("--json"))
  console.log(JSON.stringify({ summary, rows, apiMessages }, null, 2));
else {
  console.log(JSON.stringify(summary, null, 2));
  if (!process.argv.includes("--summary"))
    for (const { file, line, kind, expression } of rows)
      console.log(file + ":" + line + "\t" + kind + "\t" + expression);
}
if (summary.apiCodesWithoutKey.length) process.exitCode = 1;

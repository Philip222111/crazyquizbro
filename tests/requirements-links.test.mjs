import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";

test("local file links in requirements still resolve after archive and route changes", () => {
  const dir = resolve("docs/requirements"),
    failures = [];
  for (const rel of readdirSync(dir, { recursive: true })) {
    if (!/\.(md|txt)$/.test(rel)) continue;
    const filename = join(dir, rel);
    for (const [, href] of readFileSync(filename, "utf8").matchAll(
      /\]\(([^)#\n]+)(?:#[^)]*)?\)/g,
    )) {
      if (/^[a-z]+:/i.test(href)) continue;
      if (!existsSync(resolve(dirname(filename), href.split("?")[0])))
        failures.push([rel, href]);
    }
  }
  assert.deepEqual(failures, []);
});

test("the audit links all 33 unfinished Q3 entries to durable evidence", () => {
  const status = readFileSync("docs/acceptance/QUALITY_STATUS.md", "utf8");
  const matrix = readFileSync(
    "docs/requirements/REQUIREMENTS_MATRIX.md",
    "utf8",
  );
  const expected = [
    ...status.matchAll(/^\| (Q3-\d+) \| [^|]+ \| (?:Teilweise|Offen) \|/gm),
  ].map((m) => m[1]);
  const actual = [
    ...matrix.matchAll(
      /^\| (Q3-\d+) \| \[AUD19-\w+\]\(\.\.\/acceptance\/AUDIT_\w+\.md\)/gm,
    ),
  ].map((m) => m[1]);
  assert.equal(expected.length, 33);
  assert.deepEqual(actual, expected);
});

test("AUD19 keeps all 90 decisions and their evidence independent of the temporary worklist", () => {
  const statuses = readFileSync("docs/acceptance/AUDIT_STATUS.md", "utf8");
  const expected = Object.entries({
    A: 6,
    B: 14,
    C: 10,
    D: 5,
    E: 5,
    F: 6,
    G: 6,
    H: 8,
    I: 6,
    K: 19,
    Z: 5,
  }).flatMap(([prefix, count]) =>
    Array.from(
      { length: count },
      (_, i) => prefix + String(i + 1).padStart(2, "0"),
    ),
  );
  const entries = [
    ...statuses.matchAll(
      /^### ([A-Z]\d{2})\r?\n\r?\n\*\*.+?\*\* · \[(?:Lokal geprüft|Offen)\]\((AUDIT_\w+\.md)\)\r?\n\r?\n([^\r\n]+)/gm,
    ),
  ];
  assert.deepEqual(
    entries.map(([, id]) => id),
    expected,
  );
  for (const [, id, filename, detail] of entries) {
    assert.ok(existsSync(resolve("docs/acceptance", filename)), id);
    assert.ok(detail.trim(), id);
  }
  assert.match(
    readFileSync("docs/requirements/REQUIREMENTS_MATRIX.md", "utf8"),
    /\]\(\.\.\/acceptance\/AUDIT_STATUS\.md\)/,
  );
});

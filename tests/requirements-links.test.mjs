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

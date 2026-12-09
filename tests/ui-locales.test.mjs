import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("all six interface catalogs cover the same messages, interpolation markers, visible static labels and API error codes", () => {
  const script = fileURLToPath(
    new URL("../scripts/report-ui-locales.mjs", import.meta.url),
  );
  const report = JSON.parse(
    execFileSync(process.execPath, [script, "--summary"], { encoding: "utf8" }),
  );
  assert.deepEqual(report.locales, ["en", "de", "fr", "it", "es", "pt"]);
  assert.ok(report.messagesPerLocale > 0);
  assert.ok(report.apiCodes > 0);
  assert.deepEqual(report.apiCodesWithoutKey, []);
  assert.equal(report.jsx["literal-without-key"] ?? 0, 0);
  assert.equal(report.jsx["literal-bypasses-catalog"] ?? 0, 0);
  assert.equal(report.jsx["missing-form-field-label"] ?? 0, 0);
});

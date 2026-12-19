import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { unitReport } from "../scripts/quality-release.mjs";

test("TAP reports retain only test names and lines for escaped Windows paths", () => {
  const stdout = [
    "  location: 'C:\\\\Local files\\\\tests\\\\one.test.mjs:3:7'",
    "  location: 'D:\\work dir\\tests\\two.test.mjs:8:1'",
    "  location: '/local folder/tests/three.test.mjs:4:2'",
    "  error: 'private value'",
  ].join("\r\n");
  assert.deepEqual(unitReport("quick", { status: 1, stdout }).failures, [
    "one.test.mjs:3:7",
    "two.test.mjs:8:1",
    "three.test.mjs:4:2",
  ]);
});

test("quick and full distinguish skipped, failed, incomplete and interrupted suites", () => {
  const result = {
    status: 0,
    stdout:
      "# tests 3\n# pass 2\n# fail 0\n# cancelled 0\n# skipped 1\n# todo 0\n",
  };
  assert.equal(unitReport("quick", result).ok, true);
  assert.equal(unitReport("full", result).ok, false);
  const failure = unitReport("full", {
    status: 1,
    stdout:
      "  location: '/private/tests/demo.test.mjs:7:2'\n  error: 'do-not-print'",
  });
  assert.deepEqual(failure.failures, ["demo.test.mjs:7:2"]);
  assert.doesNotMatch(JSON.stringify(failure), /private|do-not-print/);
  const pass = result.stdout
    .replace("pass 2", "pass 3")
    .replace("skipped 1", "skipped 0");
  assert.equal(unitReport("full", { status: 0, stdout: pass }).ok, true);
  assert.equal(unitReport("full", { status: 1, stdout: pass }).ok, false);
  assert.equal(
    unitReport("full", { status: 0, stdout: pass.replace("fail 0", "") })
      .complete,
    false,
  );
  assert.equal(
    unitReport("quick", {
      status: 0,
      stdout: result.stdout
        .replace("skipped 1", "skipped 0")
        .replace("fail 0", "fail 1"),
    }).ok,
    false,
  );
});

test("missing private bank explicitly blocks the full run before executing tests", () => {
  const result = spawnSync(
    process.execPath,
    ["scripts/quality-release.mjs", "full"],
    {
      encoding: "utf8",
      env: { ...process.env, BALANCED_BANK_TEST_ROOT: "" },
    },
  );
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.match(report.blocked, /BALANCED_BANK_TEST_ROOT/);
  assert.equal(report.ok, false);
  assert.equal(report.counts, null);
});

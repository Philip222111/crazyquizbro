// Count the actual Node TAP summary. Never forward private assertions or paths.
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

function git(cwd, ...args) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

export function checkout(cwd) {
  const revision = git(cwd, "rev-parse", "--verify", "HEAD");
  const dirty = git(cwd, "status", "--porcelain", "--", ".").length !== 0;
  return { revision, dirty };
}

// The private review preview is generated outside Git. Its exact bytes are
// verified against the server index by quality-content-index.test.mjs.
export function bankRevision(bank, source) {
  if (!bank) throw new Error("BALANCED_BANK_TEST_ROOT");
  const manifest = readFileSync(resolve(bank, "manifest.json"));
  const files = readdirSync(resolve(bank, "worlds"), { withFileTypes: true })
    .filter((file) => file.isFile() && file.name.endsWith(".json"))
    .map((file) => "worlds/" + file.name);
  const expected = new Set(
    JSON.parse(manifest).packages.map((pack) => pack.file),
  );
  if (
    !files.length ||
    expected.size !== files.length ||
    files.some((file) => !expected.has(file))
  )
    throw new Error("Incomplete preview");
  return {
    sha256: createHash("sha256").update(manifest).digest("hex"),
    source:
      source && existsSync(resolve(source, ".git")) ? checkout(source) : null,
  };
}

export function unitReport(profile, { status, stdout }) {
  const counts = Object.fromEntries(
    [
      ...(stdout ?? "").matchAll(
        /^# (tests|pass|fail|skipped|cancelled|todo) (\d+)$/gm,
      ),
    ].map(([, key, value]) => [key, Number(value)]),
  );
  const { tests, pass, fail, skipped, cancelled, todo } = counts;
  const complete =
    tests > 0 && tests === pass + fail + skipped + cancelled + todo;
  const ok =
    complete &&
    status === 0 &&
    pass > 0 &&
    fail === 0 &&
    cancelled === 0 &&
    todo === 0 &&
    (profile === "quick" || skipped === 0);
  // Retain only public test filenames and positions, never failure details.
  const failures = [
    ...(stdout ?? "").matchAll(
      /^ +location: .*[/\\](?:tests[/\\])([a-zA-Z0-9_.-]+\.test\.mjs:\d+:\d+)/gm,
    ),
  ].map((match) => match[1]);
  return { counts, complete, ok, failures };
}

function runUnits(profile) {
  const report = {
    profile,
    node: process.version,
    app: existsSync(resolve(root, ".git"))
      ? checkout(root)
      : { revision: null, dirty: null },
    bank: null,
  };
  if (profile === "full") {
    try {
      report.bank = bankRevision(
        process.env.BALANCED_BANK_TEST_ROOT,
        process.env.CONTENT_TEST_ROOT,
      );
    } catch {
      return {
        ...report,
        ok: false,
        blocked:
          "BALANCED_BANK_TEST_ROOT requires a complete private review preview with manifest.json",
        counts: null,
      };
    }
  } else if (profile === "quick") {
    delete process.env.BALANCED_BANK_TEST_ROOT;
  } else {
    throw new Error("Use quick or full");
  }
  const result = spawnSync(
    process.execPath,
    [
      "--disable-warning=ExperimentalWarning",
      "--experimental-strip-types",
      "--test",
      "--test-reporter=tap",
      "tests/*.test.mjs",
    ],
    { cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
  return { ...report, ...unitReport(profile, result) };
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const report = runUnits(process.argv[2]);
  console.log(JSON.stringify(report));
  if (!report.ok) process.exitCode = 1;
}

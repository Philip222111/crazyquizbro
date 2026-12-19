import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseEnv } from "node:util";

function workspace(t) {
  const root = mkdtempSync(join(tmpdir(), "mc-laptop-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "scripts"));
  for (const file of [
    ".env.example",
    "scripts/local-env.mjs",
    "scripts/laptop.mjs",
    "scripts/laptop-catalog.mjs",
  ])
    copyFileSync(new URL("../" + file, import.meta.url), join(root, file));
  return {
    file: join(root, ".env"),
    run: (...args) =>
      spawnSync(process.execPath, args, {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          NODE_ENV: "development",
          npm_execpath: "test-no-pnpm",
        },
      }),
  };
}

test("catalog preflight distinguishes stale, offline and modified copies without updating them", async () => {
  const { catalogStatus } = await import("../scripts/laptop-catalog.mjs");
  const head = "a".repeat(40),
    branch = "feat/world-question-bank";
  const check = (changes) =>
    catalogStatus({ branch, head, remote: head, dirty: false, ...changes });
  assert.deepEqual(check({}), []);
  assert.match(check({ remote: null }).join(" "), /offline/i);
  assert.match(check({ remote: "b".repeat(40) })[0], /aaaaaaaa.*bbbbbbbb/);
  assert.equal(check({ remote: null, dirty: true }).length, 2);
  assert.throws(() => check({ branch: "main" }), /Branch/);
});

test("laptop defaults isolate local data, keep secrets out of output and never overwrite an env", (t) => {
  const { file, run } = workspace(t);
  const created = run("scripts/local-env.mjs", "--laptop");
  assert.equal(created.status, 0);
  assert.equal(created.stdout, "");
  const raw = readFileSync(file, "utf8");
  const env = parseEnv(raw);
  assert.match(env.COMPOSE_PROJECT_NAME, /^mindclash-laptop-[a-f0-9]{12}$/);
  assert.equal(env.TRAINING_ENABLED, "true");
  assert.equal(env.CORE_MULTIPLAYER_ENABLED, "true");
  assert.equal(env.VITE_PUBLIC_TRIAL, "true");
  assert.equal(env.VITE_API_TIMEOUT_MS, "60000");
  assert.equal(new URL(env.DATABASE_URL).hostname, "127.0.0.1");
  assert.notEqual(env.MINDCLASH_DB_PASSWORD, env.MINDCLASH_TEST_DB_PASSWORD);
  assert.notEqual(run("scripts/local-env.mjs", "--laptop").status, 0);
  assert.equal(readFileSync(file, "utf8"), raw);
});

test("a regular checkout stays unchanged and a pre-existing env stops automated setup", (t) => {
  const { file, run } = workspace(t);
  assert.equal(run("scripts/local-env.mjs").status, 0);
  const normal = parseEnv(readFileSync(file, "utf8"));
  assert.equal(normal.TRAINING_ENABLED, "false");
  assert.equal(normal.COMPOSE_PROJECT_NAME, undefined);
  const existing = "DATABASE_URL=local-test-placeholder";
  writeFileSync(file, existing);
  const result = run("scripts/laptop.mjs");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Vorhandene .env/);
  assert.ok(!result.stderr.includes("local-test-placeholder"));
  assert.equal(readFileSync(file, "utf8"), existing);
});

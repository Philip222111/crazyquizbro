import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildRevision, schemaId } from "../scripts/quality-release-build.mjs";

test("API and web builds must match the same pinned production SHA", () => {
  const sha = "a".repeat(40);
  const other = "b".repeat(40);
  for (const [service, provider, key] of [
    ["web", { VERCEL_ENV: "production" }, "VERCEL_GIT_COMMIT_SHA"],
    ["api", { RENDER: "true" }, "RENDER_GIT_COMMIT"],
  ]) {
    assert.throws(() => buildRevision(service, provider, { revision: sha }));
    const env = { ...provider, [key]: sha };
    assert.throws(() => buildRevision(service, env));
    assert.throws(() =>
      buildRevision(service, { ...env, MINDCLASH_RELEASE_SHA: other }),
    );
    env.MINDCLASH_RELEASE_SHA = sha;
    assert.throws(() =>
      buildRevision(service, env, { revision: sha, dirty: true }),
    );
    assert.throws(() =>
      buildRevision(service, env, { revision: other, dirty: false }),
    );
    assert.deepEqual(buildRevision(service, env), {
      service,
      revision: sha,
      pinned: true,
      dirty: null,
    });
    assert.deepEqual(buildRevision(service, {}), {
      service,
      revision: null,
      pinned: false,
      dirty: null,
    });
  }
  const schema = schemaId();
  assert.ok(schema.migrations >= 36);
  assert.match(schema.sha256, /^[a-f0-9]{64}$/);
});

test("manual free Render blueprint keeps game flags off and builds from main", () => {
  const render = readFileSync(
    new URL("../render.yaml", import.meta.url),
    "utf8",
  );
  assert.match(render, /branch: main\s+autoDeployTrigger: off/);
  assert.match(render, /plan: free/);
  assert.match(render, /quality-release-build\.mjs api/);
  const disabled = (text, key) => {
    const lines = text.split(/\r?\n/);
    const name = "      - key: " + key;
    const index = lines.indexOf(name);
    return (
      index >= 0 &&
      index === lines.lastIndexOf(name) &&
      lines[index + 1] === '        value: "false"'
    );
  };
  for (const key of ["TRAINING_ENABLED", "CORE_MULTIPLAYER_ENABLED"]) {
    for (const newline of ["\n", "\r\n"]) {
      const source = render.trimEnd().replace(/\r?\n/g, newline) + newline;
      assert.ok(disabled(source, key));
      assert.ok(!disabled(source, key + "_MISSING"));
      assert.ok(
        !disabled(
          source.replace(
            key + newline + '        value: "false"',
            key + newline + '        value: "true"',
          ),
          key,
        ),
      );
    }
  }
});

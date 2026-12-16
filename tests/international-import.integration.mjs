import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { inspectContent } from "../scripts/question-content.mjs";
import { internationalCoverage } from "../scripts/international-coverage.mjs";
import { runImport } from "../scripts/content.mjs";

const collection = process.env.CONTENT_TEST_COLLECTION;
const selectedPackage = process.env.CONTENT_TEST_PACKAGE;

async function manifests() {
  const entries = await readdir(collection, { withFileTypes: true });
  const snapshots = [];
  for (const entry of entries.sort((a, b) =>
    a.name.localeCompare(b.name, "en"),
  )) {
    if (entry.name.startsWith(".") || !entry.isDirectory()) continue;
    if (selectedPackage && entry.name !== selectedPackage) continue;
    const root = join(collection, entry.name);
    const bytes = await readFile(join(root, "manifest.json"));
    snapshots.push({
      root,
      name: entry.name,
      digest: createHash("sha256").update(bytes).digest("hex"),
    });
  }
  assert.ok(snapshots.length > 0, "No matching private package was found");
  return snapshots;
}

test(
  "selected international packages import through the audited HTTP workflow and replay without changes",
  {
    skip: !collection,
    timeout: 24 * 60 * 60_000,
  },
  async (t) => {
    const env = await authEnvironment(t);
    await seedDevelopmentData(env.database.db);
    const { admin } = await editorialFixture(env);
    const config = {
      api: env.server.base,
      origin: env.origin,
      cookie: admin.cookie,
      confirm: true,
    };
    const db = env.database.db;
    const fixtures = await db.question.count({
      where: { developmentKey: { not: null } },
    });
    const completed = new Map();
    let versions = 0;
    for (;;) {
      const files = await manifests();
      for (const [name, hash] of completed)
        assert.equal(
          files.find((f) => f.name === name)?.digest,
          hash,
          "A previously tested manifest changed",
        );
      const next = files.find((f) => !completed.has(f.name));
      if (!next) break;
      const report = await inspectContent(next.root);
      assert.deepEqual(
        report.issues.filter((i) => i.level === "error").map((i) => i.code),
        [],
      );
      assert.equal(report.rows.length, report.manifest.canonicalCount * 6);
      const applied = await runImport(report.rows, config);
      assert.ok(
        applied.confirmed,
        JSON.stringify(
          applied.results
            .filter((r) => !r.valid)
            .slice(0, 3)
            .map((r) => ({ key: r.key, issues: r.issues })),
        ),
      );
      assert.equal(applied.itemCount, report.rows.length);
      versions += applied.itemCount;
      completed.set(next.name, next.digest);
      console.info(
        "Imported",
        next.name,
        "versions",
        applied.itemCount,
        "total",
        versions,
      );
    }
    const roots = [...completed.keys()].map((name) => join(collection, name));
    const combined = await internationalCoverage(roots);
    assert.equal(combined.versions, versions);
    assert.equal(combined.canonical, combined.allSix);
    assert.equal(
      await db.question.count({
        where: { contentKey: { not: null }, status: "DRAFT" },
      }),
      versions,
    );
    assert.equal(
      await db.question.count({ where: { developmentKey: { not: null } } }),
      fixtures,
    );
    assert.equal(
      await db.question.count({
        where: { contentKey: { not: null }, publishedVersion: { not: null } },
      }),
      0,
    );
    const beforeReplays = await db.questionImportBatch.count();
    for (const root of roots) {
      const report = await inspectContent(root);
      const repeat = await runImport(report.rows, config);
      assert.ok(repeat.confirmed);
      assert.equal(repeat.itemCount, 0);
      assert.ok(repeat.results.every((r) => r.valid && r.action === "skip"));
    }
    assert.equal(await db.questionImportBatch.count(), beforeReplays);
    console.info(
      "Verified complete isolated import",
      JSON.stringify({
        canonical: combined.canonical,
        versions,
        fixtures,
        packages: completed.size,
        repeatWrites: 0,
        confirmedBatches: beforeReplays,
      }),
    );
  },
);

import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseEnv, promisify } from "node:util";
import { testCatalogDirectory } from "./test-catalog-directory.mjs";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { runImport } from "../scripts/content.mjs";
import {
  readyForTraining,
  writeTrainingFlag,
} from "../scripts/enable-training-after-publication.mjs";
import { inspectContent } from "../scripts/question-content.mjs";
import { soloDecisionLimit } from "../packages/shared/dist/question-exchange.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";

test("training flag activation preserves adjacent settings and detects concurrent configuration edits", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "mindclash-flag-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, ".env");
  for (const middle of ["TRAINING_ENABLED=false\r\n", ""]) {
    const start = "# Schräge Zeichen\r\n";
    const end = "ANOTHER_SETTING=example\r\n";
    const contents = start + middle + end;
    await writeFile(file, contents);
    await assert.rejects(writeTrainingFlag(file, contents + "changed"));
    assert.equal(await readFile(file, "utf8"), contents);
    await writeTrainingFlag(file, contents);
    const updated = await readFile(file, "utf8");
    assert.equal(parseEnv(updated).TRAINING_ENABLED, "true");
    assert.ok(updated.includes(start) && updated.includes(end));
  }
});

test(
  "private package selection remains playable after complete isolated batches",
  { skip: !process.env.CONTENT_TEST_ROOT, timeout: 180000 },
  async (t) => {
    const env = await authEnvironment(t);
    const root = process.env.CONTENT_TEST_ROOT;
    await seedDevelopmentData(env.database.db);
    const { admin, player } = await editorialFixture(env);
    const dir = await testCatalogDirectory(t);
    const { stdout } = await promisify(execFile)(
      process.execPath,
      ["scripts/prepare-solo-editorial.mjs", root, env.server.base],
      { env: { ...process.env, MINDCLASH_PRIVATE_CATALOG_DIR: dir } },
    );
    const { digest: pin, candidates, questions } = JSON.parse(stdout);
    assert.notEqual(pin, process.env.LOCAL_SOLO_CATALOG);

    const server = await env.node({
      NODE_ENV: "development",
      MINDCLASH_PRIVATE_CATALOG_DIR: dir,
      LOCAL_SOLO_EDITORIAL: "true",
      LOCAL_SOLO_CATALOG: pin,
      TRAINING_ENABLED: "true",
    });
    const config = {
      api: server.base,
      origin: env.origin,
      cookie: admin.cookie,
      confirm: true,
    };
    for (const dir of [root, join(root, "revisions", "19.2-c")]) {
      const { rows } = await inspectContent(dir);
      assert.equal((await runImport(rows, config)).itemCount, rows.length);
      assert.equal((await runImport(rows, config)).itemCount, 0);
    }
    const endpoint = "/api/v1/admin/local-editorial";
    const later = () => new Date(Date.now() + 61000);
    assert.equal(await readyForTraining(env.database.db, pin, later()), false);
    for (const action of ["approve", "publish"]) {
      const workspace = await editorialRequest(server, endpoint, {
        cookie: admin.cookie,
      });
      assert.equal(workspace.status, 200);
      const selected = workspace.data.rows.filter(
        (row) => row.action === action,
      );
      assert.equal(selected.length, candidates);
      for (let start = 0; start < selected.length; start += soloDecisionLimit) {
        const entries = selected
          .slice(start, start + soloDecisionLimit)
          .map(({ id, version }) => ({ id, version }));
        const reply = await editorialRequest(server, endpoint + "/decision", {
          cookie: admin.cookie,
          body: {
            entries,
            action,
            batchId: randomUUID(),
            confirmed: true,
            catalog: pin,
            reason: "Isolierte technische Abnahme auf dem Teststack",
          },
        });
        assert.equal(reply.status, 201, reply.code);
        assert.ok(
          reply.data.results.every(
            (r) =>
              r.status === (action === "approve" ? "APPROVED" : "PUBLISHED"),
          ),
        );
      }
    }
    assert.equal(
      await env.database.db.question.count({
        where: { contentKey: { not: null } },
      }),
      questions,
    );
    assert.equal(
      await env.database.db.question.count({
        where: { developmentKey: { not: null }, status: "DRAFT" },
      }),
      120,
    );
    assert.equal(
      await env.database.db.question.count({ where: { status: "PUBLISHED" } }),
      candidates,
    );
    const { rows: originals } = await inspectContent(
      join(root, "revisions", "19.2-c"),
    );
    const releases = await env.database.db.question.findMany({
      where: { status: "PUBLISHED" },
      select: {
        contentKey: true,
        text: true,
        options: {
          select: { text: true, isCorrect: true },
          orderBy: { position: "asc" },
        },
      },
    });
    const byKey = new Map(releases.map((q) => [q.contentKey, q]));
    for (const { identity, draft } of originals) {
      const release = byKey.get(identity.key);
      assert.ok(
        release && release.text === draft.text,
        "Veröffentlichter Fragetext weicht vom Original ab",
      );
      assert.equal(release.options.length, draft.solution.options.length);
      assert.ok(
        release.options.every(
          (option, index) =>
            option.text === draft.solution.options[index].text &&
            option.isCorrect === draft.solution.options[index].correct,
        ),
        "Veröffentlichte Antworten weichen vom privaten Original ab",
      );
    }
    const availability = await editorialRequest(
      server,
      "/api/v1/training/availability",
      { cookie: player.cookie, body: { trainingMode: "SOLO_STANDARD" } },
    );
    assert.equal(availability.status, 201);
    assert.equal(availability.data.available, candidates);
    assert.equal(
      await readyForTraining(env.database.db, pin, new Date()),
      false,
    );
    assert.equal(await readyForTraining(env.database.db, pin, later()), true);
    assert.equal(
      await readyForTraining(env.database.db, "0".repeat(64), later()),
      false,
    );
    console.log(
      JSON.stringify({
        isolated: true,
        questions,
        candidates,
        available: availability.data.available,
      }),
    );
  },
);

test(
  "reviewed private translations become playable only after a decision for their own revision",
  { skip: !process.env.CONTENT_SOLO_TRANSLATIONS, timeout: 180000 },
  async (t) => {
    const root = process.env.CONTENT_TEST_ROOT;
    assert.ok(root);
    const basePath = "international/open-quiz-bank";
    const revisionPath = "revisions/final-green-training-capital";
    const env = await authEnvironment(t);
    await seedDevelopmentData(env.database.db);
    const { admin, player } = await editorialFixture(env);
    const dir = await testCatalogDirectory(t);
    const { stdout } = await promisify(execFile)(
      process.execPath,
      [
        "scripts/prepare-solo-editorial.mjs",
        root,
        env.server.base,
        "--international",
        basePath,
        revisionPath,
      ],
      { env: { ...process.env, MINDCLASH_PRIVATE_CATALOG_DIR: dir } },
    );
    const { digest, candidates } = JSON.parse(stdout);
    assert.equal(candidates, 60);
    const server = await env.node({
      NODE_ENV: "development",
      MINDCLASH_PRIVATE_CATALOG_DIR: dir,
      LOCAL_SOLO_EDITORIAL: "true",
      LOCAL_SOLO_CATALOG: digest,
      TRAINING_ENABLED: "true",
    });
    const endpoint = "/api/v1/admin/local-editorial";
    const workspace = async () => {
      const response = await editorialRequest(server, endpoint, {
        cookie: admin.cookie,
      });
      assert.equal(response.status, 200);
      return response.data;
    };
    const initial = await workspace();
    const selected = new Set(
      initial.rows.filter((row) => row.proof).map((row) => row.key),
    );
    assert.equal(selected.size, candidates);
    const config = {
      api: server.base,
      origin: env.origin,
      cookie: admin.cookie,
      confirm: true,
    };
    const originals = await inspectContent(join(root, basePath));
    const revisions = await inspectContent(join(root, revisionPath));
    const chosen = originals.rows.filter((row) =>
      selected.has(row.identity.key),
    );
    const revisedKeys = new Set(revisions.rows.map((row) => row.identity.key));
    assert.equal(revisedKeys.size, 6);
    assert.equal((await runImport(chosen, config)).itemCount, 60);
    const afterBase = await workspace();
    assert.ok(
      afterBase.rows
        .filter((row) => revisedKeys.has(row.key))
        .every((row) => row.action === "blocked"),
    );
    assert.equal(
      afterBase.rows.filter((row) => row.action === "approve").length,
      54,
    );
    assert.equal((await runImport(revisions.rows, config)).itemCount, 6);
    assert.equal((await runImport(revisions.rows, config)).itemCount, 0);
    const corrected = await workspace();
    assert.equal(
      corrected.rows.filter((row) => row.action === "approve").length,
      60,
    );
    assert.ok(
      corrected.base
        .flatMap((batch) => batch.content)
        .every((row) => !revisedKeys.has(row.key)),
    );

    for (const action of ["approve", "publish"]) {
      const entries = (await workspace()).rows
        .filter((row) => row.action === action)
        .map(({ id, version }) => ({ id, version }));
      assert.equal(entries.length, candidates);
      for (
        let offset = 0;
        offset < entries.length;
        offset += soloDecisionLimit
      ) {
        const started = performance.now();
        const response = await editorialRequest(
          server,
          endpoint + "/decision",
          {
            cookie: admin.cookie,
            body: {
              action,
              entries: entries.slice(offset, offset + soloDecisionLimit),
              catalog: digest,
              confirmed: true,
              batchId: randomUUID(),
              reason:
                "Isolierte sprach- und revisionsgebundene technische Prüfung",
            },
          },
        );
        assert.equal(
          response.status,
          201,
          JSON.stringify({
            action,
            offset,
            code: response.code,
            ms: Math.round(performance.now() - started),
          }),
        );
        assert.ok(
          response.data.results.every(
            (row) =>
              row.status === (action === "approve" ? "APPROVED" : "PUBLISHED"),
          ),
        );
      }
      if (action === "approve")
        assert.equal(
          await env.database.db.question.count({
            where: { status: "PUBLISHED" },
          }),
          0,
        );
    }
    for (const language of ["en", "de", "fr", "it", "es", "pt"]) {
      const result = await editorialRequest(
        server,
        "/api/v1/training/availability",
        {
          cookie: player.cookie,
          body: { trainingMode: "SOLO_STANDARD", language },
        },
      );
      assert.equal(result.status, 201);
      assert.equal(result.data.available, 10, language);
    }
    assert.equal(
      await env.database.db.question.count({ where: { status: "PUBLISHED" } }),
      candidates,
    );
  },
);

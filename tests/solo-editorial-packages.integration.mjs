import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { seedDevelopmentData } from "../apps/server/dist/database/seed.js";
import { runImport } from "../scripts/content.mjs";
import { inspectContent } from "../scripts/question-content.mjs";
import { soloDecisionLimit } from "../packages/shared/dist/question-exchange.js";
import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture, editorialRequest } from "./question-fixture.mjs";

test(
  "private package selection remains playable after complete isolated batches",
  { skip: !process.env.CONTENT_TEST_ROOT, timeout: 180000 },
  async (t) => {
    const env = await authEnvironment(t);
    const root = process.env.CONTENT_TEST_ROOT;
    await seedDevelopmentData(env.database.db);
    const { admin, player } = await editorialFixture(env);
    const { stdout } = await promisify(execFile)(process.execPath, [
      "scripts/prepare-solo-editorial.mjs",
      root,
      env.server.base,
    ]);
    const { digest: pin, candidates, questions } = JSON.parse(stdout);
    assert.notEqual(pin, process.env.LOCAL_SOLO_CATALOG);
    t.after(() =>
      unlink(join(homedir(), ".mindclash", "private", pin + ".json")),
    );
    const server = await env.node({
      NODE_ENV: "development",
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
    const availability = await editorialRequest(
      server,
      "/api/v1/training/availability",
      { cookie: player.cookie, body: { trainingMode: "SOLO_STANDARD" } },
    );
    assert.equal(availability.status, 201);
    assert.equal(availability.data.available, candidates);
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

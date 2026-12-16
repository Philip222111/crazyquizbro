import test from "node:test";
import assert from "node:assert/strict";
import { scratchDatabase } from "./database-fixture.mjs";
import {
  approvedSnapshot,
  provisionHosted,
} from "../scripts/content-importers/opentdb/hosted.mjs";

test(
  "HOST-02 only accepts the exact OpenTDB release and rolls back edits",
  {
    skip: !process.env.OPENTDB_HOST_TEST_ROOT,
    timeout: 180000,
  },
  async (t) => {
    const fixture = scratchDatabase();
    t.after(() => fixture.cleanup());
    fixture.migrate();
    const db = fixture.db;
    const p = await approvedSnapshot(process.env.OPENTDB_HOST_TEST_ROOT);
    assert.equal(p.questions.length, 5299);
    assert.equal(
      p.root,
      "65bc51ea0ab8d59630cf5d0d144a57923145e55c9fc23b9b05424f13765c8040",
    );
    const original = p.options[0].text;
    p.options[0].text = "altered option";
    await assert.rejects(provisionHosted(db, p), /Publication requires/);
    assert.equal(await db.adminAuditEvent.count(), 0);
    assert.equal(await db.question.count(), 0);
    p.options[0].text = original;
    assert.equal(await provisionHosted(db, p), 5299);
    assert.equal(
      await db.question.count({
        where: { language: "en", status: "PUBLISHED" },
      }),
      5299,
    );
    assert.equal(
      await db.adminAuditEvent.count({
        where: { action: "host02-opentdb-release" },
      }),
      5299,
    );
    assert.equal(await db.user.count(), 0);
    await assert.rejects(provisionHosted(db, p), /fresh game catalogue/);
  },
);

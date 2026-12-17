import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { scratchDatabase } from "./database-fixture.mjs";
import { neutral } from "../apps/server/dist/names/store.js";

test(
  "private, throttled name scan previews, verifies and safely resumes a plan",
  { timeout: 120_000 },
  async (t) => {
    const scratch = scratchDatabase();
    scratch.migrate();
    t.after(scratch.cleanup);
    const dir = await mkdtemp(join(tmpdir(), "mc-name-scan-"));
    t.after(() => rm(dir, { recursive: true, force: true }));
    const { db } = scratch;
    async function add(username, displayName, data = {}) {
      return db.user.create({
        data: {
          username,
          email: username + "@example.invalid",
          profile: { create: { displayName, level: 7, experience: 42 } },
          settings: { create: {} },
          ...data,
        },
      });
    }
    // A former login remains protected even after its owner moved on.
    const owner = await add("spieler482", "Spieler7391");
    await db.user.update({
      where: { id: owner.id },
      data: { username: "spieler123" },
    });
    const wide = await add("wideclaim", "Ｓｐｉｅｌｅｒ２２２");
    const draws = [482, 7391, 123, 222, 58294];
    const reserved = await db.$transaction((tx) =>
      neutral(tx, () => draws.shift()),
    );
    assert.equal(reserved, "Spieler58294");
    assert.equal(draws.length, 0);
    await db.user.update({
      where: { id: wide.id },
      data: { status: "ANONYMIZED" },
    });
    const flagged = await add("hitler77", "Hitler77", { status: "SUSPENDED" });
    const pending = await add("sundial", "H.i.t.l.e.r", {
      status: "PENDING_VERIFICATION",
    });
    const stale = await add("hitler78", "Hitler78");
    const promoted = await add("silverrider", "Administrator");
    const suspicious = await add("snowflake", "1488");
    const accepted = await add("mountaineer", "Wintermorgen");
    await add("anon_fixture", "Hitler", { status: "ANONYMIZED" });
    await add("guest_fixture", "Hitler", { guest: true });
    await add("admin123", "Moderator", { role: "ADMIN" });

    const cli = async (...args) => {
      const { stdout } = await promisify(execFile)(
        process.execPath,
        [
          "scripts/scan-names.mjs",
          "--batch-size",
          "2",
          "--pause-ms",
          "25",
          ...args,
        ],
        {
          env: {
            ...process.env,
            NODE_ENV: "test",
            DATABASE_URL: scratch.databaseUrl,
          },
        },
      );
      return JSON.parse(stdout);
    };
    const file = join(dir, "plan.ndjson");
    const preview = await cli("--dry-run", file);
    assert.equal(preview.scanned, 8);
    assert.equal(preview.RENAME, 4);
    assert.equal(preview.REVIEW, 1);
    assert.equal(preview.SKIP, 3);
    const plan = await readFile(file, "utf8");
    assert.equal(
      preview.sha256,
      createHash("sha256").update(plan).digest("hex"),
    );
    if (process.platform !== "win32")
      assert.equal((await stat(file)).mode & 0o077, 0);
    assert.ok(plan.includes("H.i.t.l.e.r"));
    assert.ok(
      !plan.includes("@example.invalid") && !plan.includes("Wintermorgen"),
    );
    assert.ok(!JSON.stringify(preview).includes("hitler"));
    const apply = (...args) => cli("--apply", file, ...args);
    await assert.rejects(cli("--dry-run", file));
    await assert.rejects(apply());
    await assert.rejects(apply("--confirm", "0".repeat(64)));
    const confirmed = () => apply("--confirm", preview.sha256);
    const rule = { kind: "EXACT", term: "wintermorgen", enabled: true };
    await db.nameRuleOverride.create({ data: rule });
    await assert.rejects(confirmed(), /Regeln/);
    assert.equal(await db.nameHistory.count(), 0);
    assert.equal(await db.nameCase.count(), 0);
    const second = await cli("--dry-run", join(dir, "updated.ndjson"));
    assert.equal(second.RENAME, preview.RENAME + 1);
    await db.nameRuleOverride.deleteMany({ where: rule });

    // Both a new name and a promotion supersede the preview. A new hit after
    // creating the plan is intentionally deferred to the next scan.
    const change = (user, data) =>
      db.user.update({ where: { id: user.id }, data });
    await change(stale, {
      username: "beachwalker",
      profile: { update: { displayName: "Beachwalker" } },
      nameVersion: { increment: 1 },
    });
    await change(promoted, { role: "MODERATOR" });
    await change(accepted, { profile: { update: { displayName: "Hitler" } } });
    const [left, right] = await Promise.all([confirmed(), confirmed()]);
    assert.equal(left.RENAME + right.RENAME, 2);
    assert.equal(left.REVIEW + right.REVIEW, 1);
    assert.equal(left.SKIP + right.SKIP, 7);
    assert.deepEqual(await confirmed(), {
      mode: "apply",
      scanned: 5,
      RENAME: 0,
      REVIEW: 0,
      SKIP: 5,
    });
    const get = (user) =>
      db.user.findUniqueOrThrow({
        where: { id: user.id },
        include: { profile: true },
      });
    const renamed = await get(flagged);
    assert.match(renamed.username, /^spieler\d+$/);
    assert.equal(renamed.status, "SUSPENDED");
    assert.equal(renamed.profile.experience, 42);
    assert.equal(renamed.profile.level, 7);
    assert.equal(renamed.nameChange, "BOTH");
    const displayOnly = await get(pending);
    assert.equal(displayOnly.username, pending.username);
    assert.equal(displayOnly.nameChange, "DISPLAY");
    assert.match(displayOnly.profile.displayName, /^Spieler\d+$/);
    assert.equal((await get(promoted)).profile.displayName, "Administrator");
    assert.equal((await get(stale)).username, "beachwalker");
    assert.equal((await get(accepted)).profile.displayName, "Hitler");
    assert.equal((await get(suspicious)).profile.displayName, "1488");
    assert.equal(
      await db.nameCase.count({
        where: { targetId: suspicious.id, status: "OPEN" },
      }),
      1,
    );
    assert.equal(await db.nameCase.count(), 3);
    assert.equal(
      await db.nameHistory.count({
        where: { kind: "AUTO", reason: "POLICY_SCAN" },
      }),
      2,
    );
  },
);

test("expiry removes old history, cleartext aliases and closed cases while retaining current names and open reviews", async (t) => {
  const scratch = scratchDatabase();
  scratch.migrate();
  t.after(scratch.cleanup);
  const { db } = scratch;
  const { pruneNames } = await import("../apps/server/dist/names/retention.js");
  const { current, selfChange, openCase } =
    await import("../apps/server/dist/names/store.js");
  const { retentionDays } = await import("../apps/server/dist/names/policy.js");
  const user = await db.user.create({
    data: {
      email: "expiry@example.invalid",
      username: "oldalias",
      profile: { create: { displayName: "OldAlias" } },
    },
  });
  await db.$transaction(async (tx) => {
    const before = await current(tx, user.id);
    await openCase(tx, before, "REPORT");
    await selfChange(tx, before, "newalias", "NewAlias");
    await openCase(tx, await current(tx, user.id), "REVIEW");
    await pruneNames(tx, new Date());
  });
  const audit = await db.adminAuditEvent.create({
    data: {
      actorId: user.id,
      action: "name-rule-add",
      resource: "name-policy",
      resourceId: "PART",
      reason: "Private comment",
      details: { term: "sample" },
    },
  });
  assert.equal(await db.nameHistory.count(), 1);
  assert.equal(await db.nameCase.count(), 2);
  await db.$transaction((tx) =>
    pruneNames(tx, new Date(Date.now() + (retentionDays + 1) * 86400000)),
  );
  const expired = await db.adminAuditEvent.findUniqueOrThrow({
    where: { id: audit.id },
  });
  assert.equal(expired.reason, "REDACTED");
  assert.equal(expired.details, null);
  assert.equal(await db.nameHistory.count(), 0);
  assert.deepEqual(
    (await db.nameCase.findMany()).map((c) => c.status),
    ["OPEN"],
  );
  const claims = await db.usernameClaim.findMany({
    where: { userId: user.id },
  });
  assert.equal(claims.length, 2);
  assert.deepEqual(claims.map((c) => c.name).sort(), ["newalias", null]);
});

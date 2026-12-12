import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { scratchDatabase } from "./database-fixture.mjs";
import { prisma } from "../scripts/database.mjs";
for (const last of [
  "202612090006_second_factor",
  "202612090007_account_changes",
])
  test(
    last +
      ": upgrade preserves an existing admin, profile, match and password session, requiring new factor proof",
    async (t) => {
      const database = scratchDatabase();
      t.after(() => database.cleanup());
      const root = await mkdtemp(join(tmpdir(), "mindclash-mfa-upgrade-"));
      t.after(() => rm(root, { recursive: true, force: true }));
      const from = new URL("../apps/server/prisma/", import.meta.url);
      await cp(new URL("schema.prisma", from), join(root, "schema.prisma"));
      await mkdir(join(root, "migrations"));
      const hasFactor = last.endsWith("account_changes");
      for (const item of await readdir(new URL("migrations/", from))) {
        if (item !== "migration_lock.toml" && item >= last) continue;
        await cp(
          new URL("migrations/" + item, from),
          join(root, "migrations", item),
          { recursive: true },
        );
      }
      assert.equal(
        prisma(["migrate", "deploy", "--schema", join(root, "schema.prisma")], {
          ...process.env,
          DATABASE_URL: database.databaseUrl,
        }),
        0,
      );
      const db = database.db;
      const { id } = await db.user.create({
        data: {
          username: "migration_admin",
          email: "fixture@example.test",
          role: "ADMIN",
          emailVerified: true,
          profile: { create: { displayName: "Migration" } },
        },
        select: { id: true },
      });
      const hash = "a".repeat(64);
      const saved = await db.authenticationSession.create({
        data: {
          userId: id,
          tokenHash: hash,
          expiresAt: new Date(Date.now() + 3600000),
          remembered: false,
        },
        select: { id: true },
      });
      const match = await db.match.create({
        data: { mode: "migration", ruleVersion: "fixture", creatorId: id },
      });
      if (hasFactor)
        await db.secondFactor.create({
          data: {
            userId: id,
            secret: "opaque-test-ciphertext",
            recoveryHashes: ["opaque-test-hash"],
          },
        });
      database.migrate();
      assert.equal(
        await db.usernameClaim.count({
          where: { userId: id, name: "migration_admin" },
        }),
        1,
      );
      assert.equal(
        (
          await db.user.findUniqueOrThrow({
            where: { id },
            include: { profile: true },
          })
        ).profile.displayName,
        "Migration",
      );
      const session = await db.authenticationSession.findUniqueOrThrow({
        where: { id: saved.id },
      });
      assert.equal(session.verifiedRole, null);
      assert.ok(session.tokenHash === hash);
      assert.equal(await db.secondFactor.count(), hasFactor ? 1 : 0);
      if (hasFactor) {
        const factor = await db.secondFactor.findUniqueOrThrow({
          where: { userId: id },
        });
        assert.deepEqual(factor.recoveryHashes, ["opaque-test-hash"]);
        assert.equal(factor.secret, "opaque-test-ciphertext");
      }
      assert.equal(
        (await db.match.findUniqueOrThrow({ where: { id: match.id } }))
          .creatorId,
        id,
      );
    },
  );

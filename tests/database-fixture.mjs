import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { prisma } from "../scripts/database.mjs";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
require("reflect-metadata");

export function scratchDatabase(value = process.env.TEST_DATABASE_URL) {
  if (process.env.NODE_ENV === "production")
    throw new Error("Database tests are disabled in production");
  const url = new URL(localDatabaseUrl(value, "test"));
  const schema = "test_" + randomUUID().replaceAll("-", "");
  url.searchParams.set("schema", schema);
  const databaseUrl = url.toString();
  let client;
  function getDb() {
    if (!client) {
      const { PrismaClient } = require("@prisma/client");
      client = new PrismaClient({ datasourceUrl: databaseUrl });
    }
    return client;
  }
  function migrate() {
    const env = { ...process.env, DATABASE_URL: databaseUrl };
    assert.equal(prisma(["migrate", "deploy"], env), 0);
    assert.equal(prisma(["migrate", "status"], env), 0);
  }
  async function cleanup() {
    const db = getDb();
    try {
      // Only this generated schema in the designated test database is removed.
      await db.$executeRawUnsafe(
        'DROP SCHEMA IF EXISTS "' + schema + '" CASCADE',
      );
    } finally {
      await db.$disconnect();
    }
  }
  return {
    get db() {
      return getDb();
    },
    schema,
    databaseUrl,
    migrate,
    cleanup,
  };
}

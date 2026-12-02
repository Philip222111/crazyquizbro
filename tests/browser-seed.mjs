import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
require("reflect-metadata");
const { PrismaClient } = require("@prisma/client");
const { seedDevelopmentData } =
  await import("../apps/server/dist/database/seed.js");

assert.notEqual(process.env.NODE_ENV, "production");
const schema = process.env.BROWSER_TEST_SCHEMA;
assert.match(schema ?? "", /^test_[0-9a-f]{32}$/);
const url = new URL(localDatabaseUrl(process.env.TEST_DATABASE_URL, "test"));
url.searchParams.set("schema", schema);
const db = new PrismaClient({ datasourceUrl: url.toString() });
try {
  await seedDevelopmentData(db);
} finally {
  await db.$disconnect();
}

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { GameEngine } from "../apps/server/dist/game/engine.js";

// Only invoked by the isolated settlement test. Never accept a live URL.
assert.equal(process.env.NODE_ENV, "test");
assert.ok(process.connected);
const [schema, due] = process.argv.slice(2);
assert.match(schema, /^test_[a-f0-9]{32}$/);
const url = new URL(localDatabaseUrl(process.env.TEST_DATABASE_URL, "test"));
url.searchParams.set("schema", schema);
const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
const db = new PrismaClient({ datasourceUrl: url.toString() });
try {
  const engine = new GameEngine(
    { db },
    async () => new Date(due),
    undefined,
    undefined,
    ["RANKED"],
  );
  await engine.advanceDue();
} finally {
  await db.$disconnect();
}

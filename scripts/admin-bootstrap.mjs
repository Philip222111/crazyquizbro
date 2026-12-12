import { bootstrapFirstAdmin } from "./first-admin.mjs";
import { createRequire } from "node:module";
import { localDatabaseUrl } from "../apps/server/src/database/database-url.ts";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
const [username, confirmation, accountId] = process.argv.slice(2);
const dev = confirmation === "--confirm-first-local-admin";
const test = confirmation === "--confirm-first-test-admin";
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
if (
  process.env.NODE_ENV === "production" ||
  (!test && !dev) ||
  (dev && !uuid.test(accountId ?? "")) ||
  !/^[a-z0-9_-]{3,24}$/.test(username ?? "")
) {
  throw new Error(
    "Bestehendes Konto und explizite Zielbestätigung erforderlich. Für die Entwicklungsdatenbank zusätzlich die zuvor geprüfte Konto-ID angeben.",
  );
}
const url = localDatabaseUrl(
  dev ? process.env.DATABASE_URL : process.env.TEST_DATABASE_URL,
  dev ? "dev" : "test",
);
const db = new PrismaClient({ datasourceUrl: url });
try {
  await bootstrapFirstAdmin(
    db,
    username,
    dev ? accountId : undefined,
    dev
      ? "Erstzugang in lokaler Entwicklungsdatenbank"
      : "Initialer Bootstrap in isolierter Testdatenbank",
  );
  console.log(
    "Lokaler Administrator eingerichtet. Bestehende Sitzungen wurden widerrufen.",
  );
} finally {
  await db.$disconnect();
}

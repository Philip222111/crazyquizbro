// Seed only a new local development database. Never copy sessions or accounts.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import {
  approvedSnapshot,
  provisionHosted,
} from "./content-importers/opentdb/hosted.mjs";
import {
  provisionGermanTrial,
  provisionTrial,
} from "./content-importers/hosted-trial.mjs";

const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
const url = new URL(process.env.DATABASE_URL);
if (
  !["localhost", "127.0.0.1"].includes(url.hostname) ||
  url.pathname !== "/mindclash_dev" ||
  url.search ||
  process.env.NODE_ENV === "production"
)
  throw Error("Expected a local development database");
const db = new PrismaClient();
const root = fileURLToPath(
  new URL("../../mindclash-content/", import.meta.url),
);
try {
  const [target] =
    await db.$queryRaw`SELECT current_database() AS db, current_schema() AS schema`;
  if (target.db !== "mindclash_dev" || target.schema !== "public")
    throw Error("Expected empty local setup");
  const n = await db.question.count();
  // Returning players can verify the catalogue without running an import.
  if (n !== 149404 && (await db.user.count()))
    throw Error("Refusing to seed a development database with accounts");
  if (!n)
    await provisionHosted(
      db,
      await approvedSnapshot(join(root, "opentdb-verified")),
    );
  if (
    (await db.question.count({
      where: { contentKey: { startsWith: "en.opentdb." }, status: "PUBLISHED" },
    })) !== 5299
  )
    throw Error("Expected the public test catalogue");
  if ((await db.question.count()) === 5299)
    await provisionTrial(
      db,
      join(root, "world-bank-balanced-2026-12-14"),
      console.log,
    );
  if ((await db.question.count()) === 149299)
    await provisionGermanTrial(db, join(root, "reviews/host-03-de-ch.json"));
  if ((await db.question.count({ where: { status: "PUBLISHED" } })) !== 149404)
    throw Error("Unexpected catalogue");
  console.log("HOST-03 · 149404");
} finally {
  await db.$disconnect();
}

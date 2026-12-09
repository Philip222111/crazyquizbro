// One-shot companion for an already running local pnpm dev server.
import { readFile, open, utimes } from "node:fs/promises";
import { createRequire } from "node:module";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

import { localDatabaseUrl } from "../apps/server/dist/database/database-url.js";
import { localEditorialCatalog } from "../apps/server/dist/config/local-editorial.js";
import { trainingAvailability } from "../apps/server/dist/game/questions.js";
import { quickTraining } from "../packages/shared/dist/training.js";

const settings = new URL("../.env", import.meta.url);
const main = new URL("../apps/server/dist/main.js", import.meta.url);
const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const { PrismaClient } = require("@prisma/client");
async function config() {
  const raw = await readFile(settings, "utf8");
  const env = parseEnv(raw);
  const db = localDatabaseUrl(env.DATABASE_URL, "dev");
  const origins = (
    env.CORS_ORIGINS ??
    env.WEB_ORIGIN ??
    "http://localhost:5173"
  )
    .split(",")
    .map((s) => s.trim());
  const pin = localEditorialCatalog(env, env.BIND_HOST ?? "127.0.0.1", origins);
  if (!pin) throw new Error("Lokale Solo-Redaktion ist deaktiviert.");
  return { raw, env, db, pin };
}
export async function readyForTraining(db, pin, now) {
  const published = await db.adminAuditEvent.findFirst({
    where: {
      action: "local-solo-publish",
      details: { path: ["catalog"], equals: pin },
    },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, actorId: true },
  });
  // Let a sequence of confirmed batches finish before restarting the API.
  if (!published?.actorId || +now - +published.createdAt < 60000) return false;
  if (!(await trainingAvailability(db, quickTraining, now, published.actorId)).canStart)
    return false;
  const roots = await db.category.findMany({
    where: { active: true, archivedAt: null, parentId: null },
    select: { id: true },
  });
  for (const { id } of roots) {
    if (
      (
        await trainingAvailability(
          db,
          {
            ...quickTraining,
            rootIds: [id],
            difficulties: ["EASY", "MEDIUM", "HARD", "EXPERT"],
            questionCount: 5,
          },
          now,
          published.actorId,
        )
      ).canStart
    )
      return true;
  }
  return false;
}
export async function writeTrainingFlag(settingsFile, raw) {
  // Modify only the flag bytes (or append a new line), preserving the private file and its permissions.
  const handle = await open(settingsFile, "r+");
  try {
    if ((await handle.readFile("utf8")) !== raw)
      throw new Error("Lokale Konfiguration wurde zwischenzeitlich geändert.");
    const flags = [...raw.matchAll(/^TRAINING_ENABLED=([^\r\n]*)/gm)];
    if (!flags.length)
      await handle.write(
        "\nTRAINING_ENABLED=true\n",
        Buffer.byteLength(raw),
        "utf8",
      );
    else if (flags.length === 1 && flags[0][1] === "false") {
      const pos = Buffer.byteLength(
        raw.slice(0, flags[0].index) + "TRAINING_ENABLED=",
      );
      await handle.write(Buffer.from("true "), 0, 5, pos);
    } else throw new Error("Vorhandenen TRAINING_ENABLED-Eintrag prüfen.");
    await handle.sync();
  } finally {
    await handle.close();
  }
}
async function monitor() {
  const initial = await config();
  const db = new PrismaClient({ datasourceUrl: initial.db });
  try {
    for (;;) {
      const state = await config();
      if (state.db !== initial.db || state.pin !== initial.pin)
        throw new Error("Zielinstanz oder Paket hat gewechselt.");
      if (state.env.TRAINING_ENABLED === "true") {
        console.log("Training bereits aktiviert.");
        break;
      }
      const eligible = await readyForTraining(db, initial.pin, new Date());
      if (process.argv.includes("--check")) {
        console.log(
          eligible
            ? "Freigegebener Pool ist bereit."
            : "Wartet auf veröffentlichte, ausreichend grosse Fragenpools.",
        );
        break;
      }
      if (eligible) {
        await writeTrainingFlag(settings, state.raw);
        const now = new Date();
        await utimes(main, now, now);
        const api = "http://127.0.0.1:" + (state.env.PORT ?? "3000");
        const origin = (
          state.env.CORS_ORIGINS ??
          state.env.WEB_ORIGIN ??
          "http://localhost:5173"
        )
          .split(",")[0]
          .trim();
        let active = false;
        for (let attempt = 0; attempt < 30 && !active; attempt++) {
          await delay(1000);
          try {
            const response = await fetch(api + "/api/v1/training/catalog", {
              method: "OPTIONS",
              headers: {
                Origin: origin,
                "Access-Control-Request-Method": "POST",
              },
              signal: AbortSignal.timeout(2000),
            });
            const health = await fetch(api + "/api/health/ready", {
              signal: AbortSignal.timeout(2000),
            });
            active =
              health.ok &&
              response.ok &&
              response.headers.get("access-control-allow-credentials") ===
                "true";
          } catch {
            /* The watch process briefly closes its listener on restart. */
          }
        }
        if (!active)
          throw new Error(
            "Training konfiguriert. Neustart des lokalen Backends noch ausstehend.",
          );
        console.log(
          "Training aktiviert und Neustart der lokalen API bestätigt.",
        );
        break;
      }
      await delay(15000);
    }
  } finally {
    await db.$disconnect();
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  await monitor();

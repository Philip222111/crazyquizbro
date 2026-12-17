import { createHash } from "node:crypto";
import { open } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { databaseUrl } from "../database/database-url.js";
import { inspectNames, policy } from "./policy.js";
import { checkExisting } from "./store.js";

// A preview belongs to one operator-controlled database, policy and finite set
// of exact names. The CLI never accepts client-supplied moderation decisions.
const planHeader = z.strictObject({
  format: z.literal(1),
  target: z.hash("sha256"),
  policy: z.string().min(1),
  created: z.number().int(),
});
const hit = z.strictObject({
  id: z.uuid(),
  version: z.number().int().positive(),
  username: z.string().max(32),
  displayName: z.string().max(80).nullable(),
  role: z.string(),
  action: z.enum(["REVIEW", "RENAME"]),
  rule: z.string().max(256),
});
const eligible = { guest: false, status: { not: "ANONYMIZED" } } as const;
const select = {
  id: true,
  nameVersion: true,
  username: true,
  role: true,
  profile: { select: { displayName: true } },
} as const;
const counts = () => ({ scanned: 0, RENAME: 0, REVIEW: 0, SKIP: 0 });

export class ScanError extends Error {}

async function preview(
  db: PrismaClient,
  file: string,
  target: string,
  size: number,
  delay: number,
) {
  const rules = await policy(db);
  const stats = counts();
  const handle = await open(file, "wx", 0o600);
  const hash = createHash("sha256");
  const write = async (value: unknown) => {
    const line = JSON.stringify(value) + "\n";
    await handle.writeFile(line);
    hash.update(line);
  };
  try {
    await write({ format: 1, target, policy: rules.hash, created: Date.now() });
    let after: string | undefined;
    for (;;) {
      // UUID keyset pagination avoids an ever growing OFFSET. Clear accounts
      // need no extra queries, row locks or persisted scan metadata.
      const users = await db.user.findMany({
        where: { ...eligible, id: { gt: after } },
        orderBy: { id: "asc" },
        select,
        take: size,
      });
      for (const user of users) {
        after = user.id;
        stats.scanned++;
        if (inspectNames(rules, user, true).verdict === "allow") {
          stats.SKIP++;
          continue;
        }
        const result = await db.$transaction((tx) =>
          checkExisting(tx, user.id, user.nameVersion, false, rules.hash),
        );
        stats[result.action]++;
        if (result.action !== "SKIP") {
          await write(
            hit.parse({
              id: user.id,
              version: user.nameVersion,
              username: user.username,
              displayName: user.profile?.displayName ?? null,
              role: user.role,
              action: result.action,
              rule: result.rule,
            }),
          );
        }
      }
      if (users.length < size) break;
      await pause(delay);
    }
    if ((await policy(db)).hash !== rules.hash)
      throw new ScanError("Regeln geändert. Neue Vorschau erstellen.");
    await write({ end: stats });
    return { ...stats, sha256: hash.digest("hex") };
  } finally {
    await handle.close();
  }
}

async function apply(
  db: PrismaClient,
  file: string,
  target: string,
  confirm: string,
  size: number,
  delay: number,
) {
  const handle = await open(file, "r");
  const stats = counts();
  try {
    const meta = await handle.stat();
    if (
      !meta.isFile() ||
      (process.platform !== "win32" && (meta.mode & 0o077) !== 0)
    ) {
      throw new ScanError("Private Vorschaudatei erforderlich.");
    }
    // Verify the entire plan before starting the first transaction. Reuse
    // the same open descriptor so a path swap cannot replace the preview.
    const hash = createHash("sha256");
    for await (const bytes of handle.createReadStream({
      start: 0,
      autoClose: false,
    }))
      hash.update(bytes);
    if (hash.digest("hex") !== confirm)
      throw new ScanError("Prüfsumme stimmt nicht überein.");
    const rules = await policy(db);
    let header = false;
    for await (const line of handle.readLines({ start: 0, autoClose: false })) {
      const record = JSON.parse(line);
      if (!header) {
        const plan = planHeader.parse(record);
        const age = Date.now() - plan.created;
        if (
          target !== plan.target ||
          plan.policy !== rules.hash ||
          age < 0 ||
          age > 86_400_000
        )
          throw new ScanError(
            "Ziel, Regeln oder Gültigkeitszeitraum abweichend. Neue Vorschau erstellen.",
          );
        header = true;
        continue;
      }
      if (record.end) return stats;
      const item = hit.parse(record);
      // No global transaction. Replay after interruption is safe because the
      // first successful rename changed the version. No fresh hits are added.
      const action = await db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM "User" WHERE id=${item.id}::uuid FOR UPDATE`;
        const current = await tx.user.findFirst({
          where: { ...eligible, id: item.id },
          select,
        });
        if (
          !current ||
          current.nameVersion !== item.version ||
          current.role !== item.role ||
          current.username !== item.username ||
          (current.profile?.displayName ?? null) !== item.displayName
        )
          return "SKIP" as const;
        const result = await checkExisting(
          tx,
          item.id,
          item.version,
          true,
          rules.hash,
        );
        if (
          result.action !== "SKIP" &&
          (result.action !== item.action || result.rule !== item.rule)
        )
          throw new ScanError(
            "Entscheidung abweichend. Neue Vorschau erstellen.",
          );
        return result.action;
      });
      stats[action]++;
      if (++stats.scanned % size === 0) await pause(delay);
    }
    throw new ScanError("Unvollständige Vorschau.");
  } finally {
    await handle.close();
  }
}

export async function scanNames(options: {
  file: string;
  confirm?: string;
  batchSize: number;
  pauseMs: number;
}) {
  const url = databaseUrl(process.env.DATABASE_URL);
  if (!url) throw new ScanError("DATABASE_URL fehlt.");
  const target = createHash("sha256")
    .update(
      JSON.stringify([
        url.host,
        url.pathname,
        url.searchParams.get("schema") ?? "public",
      ]),
    )
    .digest("hex");
  url.searchParams.set("connection_limit", "1");
  const db = new PrismaClient({ datasourceUrl: url.toString() });
  const { file, confirm, batchSize, pauseMs } = options;
  try {
    return confirm === undefined
      ? await preview(db, file, target, batchSize, pauseMs)
      : await apply(db, file, target, confirm, batchSize, pauseMs);
  } finally {
    await db.$disconnect();
  }
}

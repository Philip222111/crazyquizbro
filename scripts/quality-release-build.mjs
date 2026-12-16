import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkout } from "./quality-release.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));

export function buildRevision(service, env, git) {
  if (!["web", "api"].includes(service)) throw new Error("Expected web or api");
  const web = service === "web";
  const release = web ? env.VERCEL_ENV === "production" : env.RENDER === "true";
  const source = web ? env.VERCEL_GIT_COMMIT_SHA : env.RENDER_GIT_COMMIT;
  const expected = env.MINDCLASH_RELEASE_SHA;
  const revision = source ?? git?.revision ?? null;
  if (revision !== null && !/^[a-f0-9]{40}$/.test(revision))
    throw new Error("Invalid build revision");
  if (release && (!source || !expected))
    throw new Error("Missing provider revision or MINDCLASH_RELEASE_SHA");
  if (
    expected &&
    (expected !== revision || git?.dirty || (git && git.revision !== revision))
  )
    throw new Error("Release revision mismatch or local changes");
  return { service, revision, dirty: git?.dirty ?? null, pinned: !!expected };
}

export function schemaId() {
  const dir = resolve(root, "apps/server/prisma");
  const migrations = readdirSync(resolve(dir, "migrations"), {
    withFileTypes: true,
  })
    .filter((item) => item.isDirectory())
    .map((item) => item.name)
    .sort();
  const hash = createHash("sha256");
  for (const file of [
    "schema.prisma",
    "migrations/migration_lock.toml",
    ...migrations.map((name) => "migrations/" + name + "/migration.sql"),
  ]) {
    hash.update(file + "\0");
    hash.update(
      readFileSync(resolve(dir, file), "utf8").replaceAll("\r\n", "\n"),
    );
    hash.update("\0");
  }
  return {
    migrations: migrations.length,
    latest: migrations.at(-1),
    sha256: hash.digest("hex"),
  };
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const git = existsSync(resolve(root, ".git")) ? checkout(root) : null;
  const build = buildRevision(process.argv[2], process.env, git);
  const entry =
    build.service === "web"
      ? "apps/web/dist/index.html"
      : "apps/server/dist/main.js";
  if (!existsSync(resolve(root, entry)))
    throw new Error("Missing build output");
  console.log(JSON.stringify({ ...build, schema: schemaId() }));
}

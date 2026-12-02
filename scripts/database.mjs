import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { loadEnvFile } from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

try {
  loadEnvFile(new URL("../.env", import.meta.url));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const server = fileURLToPath(new URL("../apps/server/", import.meta.url));
const require = createRequire(
  new URL("../apps/server/package.json", import.meta.url),
);
const manifest = require("prisma/package.json");
const prismaCli = join(
  dirname(require.resolve("prisma/package.json")),
  manifest.bin.prisma,
);

export function prisma(command, env = process.env) {
  return (
    spawnSync(process.execPath, [prismaCli, ...command], {
      cwd: server,
      env,
      stdio: "inherit",
    }).status ?? 1
  );
}

async function main() {
  const task = process.argv[2];
  if (task === "generate") return prisma(["generate"]);
  const commands = {
    migrate: ["migrate", "deploy"],
    status: ["migrate", "status"],
    studio: ["studio", "--browser", "none"],
  };
  if (!Object.hasOwn(commands, task))
    throw new Error("Unsupported database command");
  if (process.env.NODE_ENV === "production")
    throw new Error("Local database commands are disabled in production");
  // Source is syntax-compatible with Node 22 type stripping; no decorators in this module.
  const { localDatabaseUrl } =
    await import("../apps/server/src/database/database-url.ts");
  const DATABASE_URL = localDatabaseUrl(process.env.DATABASE_URL, "dev");
  return prisma(commands[task], { ...process.env, DATABASE_URL });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      console.error(error.message);
      process.exitCode = 1;
    },
  );
}

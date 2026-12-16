// Run via Corepack so pnpm is pinned by the workspace even on a fresh machine.
import { setTimeout as wait } from "node:timers/promises";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const content = resolve(root, "../mindclash-content");
const branch = "feat/world-question-bank";
const envPath = resolve(root, ".env");
const pnpm = process.env.npm_execpath;

function run(command, args, capture = false) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  });
  if (result.status !== 0)
    throw new Error("Fehler beim Start von " + command + " " + args[0]);
  return result.stdout?.trim();
}

function setup() {
  if (!pnpm || process.env.NODE_ENV === "production")
    throw new Error("Im lokalen Projekt mit corepack pnpm laptop starten.");
  const pm = (...args) => run(process.execPath, [pnpm, ...args]);
  if (existsSync(envPath)) {
    const settings = parseEnv(readFileSync(envPath, "utf8"));
    if (
      !/^mindclash-laptop-[a-f0-9]{12}$/.test(
        settings.COMPOSE_PROJECT_NAME ?? "",
      )
    )
      throw new Error(
        "Vorhandene .env bleibt unverändert. Für die Ersteinrichtung bitte einen frischen Klon verwenden.",
      );
  }
  const endpoint =
    process.env.DOCKER_HOST ||
    run(
      "docker",
      ["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"],
      true,
    );
  if (!/^(npipe|unix):/.test(endpoint))
    throw new Error("Bitte einen lokalen Docker-Kontext verwenden.");
  if (run("docker", ["info", "--format", "{{.OSType}}"], true) !== "linux")
    throw new Error("Bitte Docker Desktop mit Linux-Containern starten.");
  if (!existsSync(content)) {
    run("git", [
      "clone",
      "--single-branch",
      "--branch",
      branch,
      "https://github.com/Philip222111/mindclash-content.git",
      content,
    ]);
  }
  if (
    !existsSync(resolve(content, ".git")) ||
    run("git", ["-C", content, "branch", "--show-current"], true) !== branch
  )
    throw new Error(
      "Privaten Nachbarordner mindclash-content und Branch " +
        branch +
        " prüfen.",
    );
  for (const file of [
    "opentdb-verified",
    "world-bank-balanced-2026-12-14/manifest.json",
    "reviews/host-03-de-ch.json",
  ]) {
    if (!existsSync(resolve(content, file)))
      throw new Error(
        "Privater Testbestand unvollständig. Siehe docs/DEVICE_HANDOFF.md.",
      );
  }

  // Use a checkout-local store on Windows to avoid locks on shared pnpm files.
  pm(
    "install",
    "--frozen-lockfile",
    ...(process.platform === "win32" ? ["--store-dir=.pnpm-store"] : []),
  );
  if (!existsSync(envPath))
    run(process.execPath, ["scripts/local-env.mjs", "--laptop"]);
  const settings = parseEnv(readFileSync(envPath, "utf8"));
  // The launcher must not inherit deployment URLs, service credentials or port overrides.
  for (const name of Object.keys(process.env)) {
    if (
      /^(AUTH_|BREVO_|VITE_|COMPOSE_|MINDCLASH_|DATABASE_URL$|REDIS_URL$|CORS_ORIGINS$|BIND_HOST$)/i.test(
        name,
      )
    )
      delete process.env[name];
  }
  Object.assign(process.env, settings, { NODE_ENV: "development" });
  if (
    !/^postgresql:\/\/mindclash:[a-f0-9]{64}@127\.0\.0\.1:5432\/mindclash_dev$/.test(
      settings.DATABASE_URL,
    ) ||
    !/^redis:\/\/:[a-f0-9]{64}@127\.0\.0\.1:6379\/0$/.test(settings.REDIS_URL)
  )
    throw new Error(
      "Nur die lokal erzeugte Datenbank und Redis-Verbindung werden unterstützt.",
    );
  pm("infra:up");
  pm("build:base");
  pm("db:migrate");
  console.log(
    "Prüfe den Testkatalog. Der erste Import kann mehrere Minuten dauern.",
  );
  run(process.execPath, [
    "--experimental-strip-types",
    "scripts/local-playtest.mjs",
  ]);
  if (process.argv.includes("--setup")) {
    console.log(
      "Einrichtung abgeschlossen. Zum Spielen corepack pnpm laptop ausführen.",
    );
    return;
  }
  console.log("Bitte auf die Meldung „MINDCLASH bereit“ warten.");
  return startDevelopment();
}

async function startDevelopment() {
  const dev = spawn(
    process.execPath,
    [pnpm, "--parallel", "-r", "run", "/^dev:(watch|compile)$/"],
    {
      cwd: root,
      stdio: "inherit",
    },
  );
  const stopped = new AbortController();
  dev.once("exit", (code) => {
    stopped.abort();
    process.exitCode = code ?? 1;
  });
  dev.once("error", (error) => {
    stopped.abort();
    console.error(error.message);
    process.exitCode = 1;
  });
  // TypeScript's first watch build can restart the API after Vite reports ready.
  let since;
  const endpoints = [
    "http://localhost:5173/",
    "http://localhost:3000/api/health/ready",
  ];
  while (!stopped.signal.aborted) {
    await wait(1000);
    const ready = await Promise.all(
      endpoints.map(async (url) => {
        try {
          const response = await fetch(url, {
            redirect: "error",
            signal: AbortSignal.any([
              stopped.signal,
              AbortSignal.timeout(2500),
            ]),
          });
          await response.body?.cancel();
          return response.ok;
        } catch {
          return false;
        }
      }),
    );
    since = ready.every(Boolean) ? (since ?? Date.now()) : undefined;
    if (since && Date.now() - since >= 8000) {
      console.log(
        "MINDCLASH bereit · http://localhost:5173 · Testpostfach http://localhost:8025",
      );
      return;
    }
  }
}

try {
  await setup();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

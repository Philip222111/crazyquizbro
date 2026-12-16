import { localDatabaseUrl } from "../database/database-url.js";

const loopback = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
export function localEditorialCatalog(
  env: NodeJS.ProcessEnv,
  host: string,
  origins: readonly string[],
) {
  if (env.LOCAL_SOLO_EDITORIAL !== "true") return undefined;
  if (
    env.NODE_ENV !== "development" ||
    !loopback.has(host) ||
    !origins.length ||
    origins.some((origin) => !loopback.has(new URL(origin).hostname))
  )
    throw new Error(
      "Solo-Redaktion benötigt expliziten Entwicklungsbetrieb mit lokalen Origins und Bind-Adresse.",
    );
  const url = new URL(env.DATABASE_URL ?? "about:blank");
  // The integration stack uses an isolated scratch schema on its own loopback database.
  if (
    url.pathname === "/mindclash_test" &&
    /^test_[0-9a-f]{32}$/.test(url.searchParams.get("schema") ?? "")
  ) {
    url.searchParams.delete("schema");
    localDatabaseUrl(url.href, "test");
  } else {
    localDatabaseUrl(env.DATABASE_URL, "dev");
  }
  if (!env.LOCAL_SOLO_CATALOG || !/^[a-f0-9]{64}$/.test(env.LOCAL_SOLO_CATALOG))
    throw new Error(
      "Privates, versioniertes Solo-Paket vorbereiten und dessen SHA-256 konfigurieren.",
    );
  return env.LOCAL_SOLO_CATALOG;
}

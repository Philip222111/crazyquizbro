export function databaseUrl(value: string | undefined): URL | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (
      ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname &&
      url.username &&
      /^\/[^/]+$/.test(url.pathname) &&
      !url.hash &&
      Number(url.port || 5432) > 0
    ) {
      decodeURIComponent(url.username);
      decodeURIComponent(url.password);
      decodeURIComponent(url.pathname);
      return url;
    }
  } catch {
    // Never include the original URL or parser error in logs.
  }
  throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL");
}

export function localDatabaseUrl(
  value: string | undefined,
  target: "dev" | "test",
): string {
  const url = databaseUrl(value);
  if (
    !url ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.pathname !== "/mindclash_" + target ||
    [...url.searchParams.keys()].some(
      (key) =>
        ![
          "schema",
          "sslmode",
          "connect_timeout",
          "pool_timeout",
          "socket_timeout",
          "connection_limit",
        ].includes(key),
    ) ||
    (url.searchParams.get("schema") ?? "public") !== "public"
  )
    throw new Error(
      "Expected an isolated loopback database named mindclash_" +
        target +
        " in the public schema",
    );
  return url.toString();
}

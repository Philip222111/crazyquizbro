export function integer(
  env: NodeJS.ProcessEnv,
  key: string,
  fallback: number,
  min: number,
  max: number,
) {
  const raw = env[key];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (
    !/^\d+$/.test(raw) ||
    !Number.isSafeInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new Error(key + " must be an integer between " + min + " and " + max);
  }
  return value;
}
export function parseOrigins(raw: string, production: boolean, key: string) {
  try {
    const origins = [...new Set(raw.split(",").map((origin) => origin.trim()))];
    if (
      origins.some((origin) => {
        const url = new URL(origin);
        return (
          !["http:", "https:"].includes(url.protocol) ||
          url.origin !== origin ||
          (production && url.protocol !== "https:")
        );
      })
    )
      throw new Error();
    return origins;
  } catch {
    throw new Error(
      key + " must contain exact HTTP(S) origins (HTTPS in production)",
    );
  }
}

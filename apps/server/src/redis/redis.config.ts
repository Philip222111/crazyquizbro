import { integer } from "../config/environment.js";

export function readRedisConfig(env: NodeJS.ProcessEnv, environment: string) {
  const url = env.REDIS_URL || undefined;
  if (url) {
    try {
      const address = new URL(url);
      if (
        !["redis:", "rediss:"].includes(address.protocol) ||
        !address.hostname ||
        !address.password ||
        address.search ||
        address.hash ||
        address.port === "0" ||
        !/^(?:\/?|\/(?:[0-9]|1[0-5]))$/.test(address.pathname) ||
        (environment === "production" && address.protocol !== "rediss:")
      )
        throw new Error();
      decodeURIComponent(address.password);
      decodeURIComponent(address.username);
    } catch {
      throw new Error(
        "REDIS_URL must be an authenticated Redis URL (TLS in production)",
      );
    }
  }
  const prefix = env.REDIS_KEY_PREFIX ?? "mindclash";
  if (!/^[a-z][a-z0-9_-]{0,31}$/.test(prefix))
    throw new Error("REDIS_KEY_PREFIX is invalid");
  return {
    url,
    prefix: prefix + ":" + environment,
    connectTimeout: integer(env, "REDIS_CONNECT_TIMEOUT", 1500, 100, 10000),
    commandTimeout: integer(env, "REDIS_COMMAND_TIMEOUT", 1500, 100, 10000),
    reconnectAttempts: integer(env, "REDIS_RECONNECT_ATTEMPTS", 12, 1, 30),
  };
}

import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

let config = readFileSync(new URL("../.env.example", import.meta.url), "utf8");
for (const [name, urlName, url] of [
  [
    "MINDCLASH_DB_PASSWORD",
    "DATABASE_URL",
    "postgresql://mindclash:P@127.0.0.1:5432/mindclash_dev",
  ],
  [
    "MINDCLASH_TEST_DB_PASSWORD",
    "TEST_DATABASE_URL",
    "postgresql://mindclash_test:P@127.0.0.1:55432/mindclash_test",
  ],
  ["MINDCLASH_REDIS_PASSWORD", "REDIS_URL", "redis://:P@127.0.0.1:6379/0"],
  [
    "MINDCLASH_TEST_REDIS_PASSWORD",
    "TEST_REDIS_URL",
    "redis://:P@127.0.0.1:56379/15",
  ],
]) {
  const password = randomBytes(32).toString("hex");
  config = config
    .replace(new RegExp("^" + name + "=$", "m"), name + "=" + password)
    .replace(
      new RegExp("^" + urlName + "=$", "m"),
      urlName + "=" + url.replace(":P@", ":" + password + "@"),
    );
}
config += "\nAUTH_TOTP_KEY=" + randomBytes(32).toString("base64") + "\n";
if (process.argv.includes("--laptop")) {
  config = config
    .replace(/^TRAINING_ENABLED=false/m, "TRAINING_ENABLED=true")
    .replace(
      /^CORE_MULTIPLAYER_ENABLED=false/m,
      "CORE_MULTIPLAYER_ENABLED=true",
    )
    .replace(/^VITE_API_TIMEOUT_MS=5000/m, "VITE_API_TIMEOUT_MS=60000");
  config +=
    "VITE_PUBLIC_TRIAL=true\nCOMPOSE_PROJECT_NAME=mindclash-laptop-" +
    randomBytes(6).toString("hex") +
    "\n";
}
writeFileSync(new URL("../.env", import.meta.url), config, {
  flag: "wx",
  mode: 0o600,
});

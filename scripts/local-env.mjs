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
writeFileSync(new URL("../.env", import.meta.url), config, {
  flag: "wx",
  mode: 0o600,
});

import "reflect-metadata";
import { readConfig } from "./config/runtime-config.js";
import { startApplication } from "./application.js";
import { JsonLogger } from "./common/logger.js";

async function main() {
  const config = readConfig(process.env);
  const logger = new JsonLogger(config.logLevel);
  const running = await startApplication(config, logger);
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      void running.shutdown().catch(() => {
        logger.event("ERROR", "server.shutdown_failed");
        process.exitCode = 1;
      });
    });
  }
}

void main().catch(() => {
  new JsonLogger("ERROR").event("ERROR", "server.start_failed");
  process.exitCode = 1;
});

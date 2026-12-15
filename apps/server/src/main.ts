import "reflect-metadata";
import { MailConfigError, readConfig } from "./config/runtime-config.js";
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

void main().catch((error: unknown) => {
  // Never pass exception text, connection URLs or stack traces to service logs.
  new JsonLogger("ERROR").event("ERROR", "server.start_failed", {
    field: error instanceof MailConfigError ? error.field : undefined,
  });
  process.exitCode = 1;
});

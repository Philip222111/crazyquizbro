
import { startApplication } from "../apps/server/dist/application.js";
import { readConfig } from "../apps/server/dist/config.js";

const app = await startApplication(readConfig(process.env));
process.on("message", async message => {
  if (message === "metrics") process.send?.({cpu:process.cpuUsage(),rss:process.memoryUsage().rss});
  if (message === "shutdown") {
    await app.shutdown();
    process.disconnect?.();
  }
});

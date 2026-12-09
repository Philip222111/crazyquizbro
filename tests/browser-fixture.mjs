import { chromium, firefox, webkit } from "playwright-core";

export function launchBrowser({ bundledChromium = false } = {}) {
  const engine = process.env.TEST_BROWSER ?? "chromium";
  if (engine === "firefox") return firefox.launch();
  if (engine === "webkit") return webkit.launch();
  if (engine !== "chromium") throw new Error("Unsupported TEST_BROWSER");
  return chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined,
    channel:
      process.env.BROWSER_EXECUTABLE || bundledChromium
        ? undefined
        : process.env.BROWSER_CHANNEL || "chrome",
  });
}

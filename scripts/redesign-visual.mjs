// Compare production previews under the same guest and degraded-service fixture.
import { createRequire } from "node:module";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdir, writeFile } from "node:fs/promises";
import { launchBrowser } from "../tests/browser-fixture.mjs";

const [checkout, destination] = process.argv.slice(2);
if (!checkout || !destination)
  throw new Error("Provide a checkout and an evidence directory");
const root = resolve(checkout, "apps/web");
const require = createRequire(join(root, "package.json"));
const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
const server = await preview({ root, preview: { host: "127.0.0.1", port: 0 } });
const origin = "http://127.0.0.1:" + server.httpServer.address().port;
const report = [];
let browser;
try {
  await mkdir(destination, { recursive: true });
  browser = await launchBrowser();
  const page = await browser.newPage({ reducedMotion: "reduce", locale: "en" });
  await page.route("**/api/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith("/categories"))
      return route.fulfill({
        json: { success: true, data: [], meta: { totalPages: 1 } },
      });
    return route.fulfill({
      status: path.endsWith("/auth/me") ? 401 : 503,
      json: { success: false },
    });
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    window.visualMetrics = { lcp: null, cls: null };
    if (
      PerformanceObserver.supportedEntryTypes.includes(
        "largest-contentful-paint",
      )
    ) {
      new PerformanceObserver((list) => {
        window.visualMetrics.lcp = Math.round(
          list.getEntries().at(-1).startTime,
        );
      }).observe({ type: "largest-contentful-paint", buffered: true });
    }
    if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) {
      window.visualMetrics.cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.visualMetrics.cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    }
  });
  const destinations = [
    "/",
    "/play",
    "/universe",
    "/register",
    "/login",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/settings",
    "/profile",
    "/training",
    "/play/bots",
    "/admin",
    "/offline",
    "/system",
    "/maintenance",
    "/error",
    "/leaderboards",
    "/statistics",
    "/achievements",
    "/friends",
    "/clans",
    "/messages",
    "/events",
    "/laboratory",
    "/shop",
    "/inventory",
    "/play/duel",
    "/play/casual",
    "/play/conquest",
    "/play/royale",
    "/play/team",
    "/play/speedrun",
    "/play/boss-raid",
    "/play/private",
    "/profile/design-fixture",
    "/universe/geografie",
    "/missing-route",
    ...[
      "Allgemein",
      "Sprache",
      "Profil",
      "Darstellung",
      "Audio",
      "Gameplay",
      "Datenschutz",
      "Konto",
      "Barrierefreiheit",
    ].map((section) => "/settings?bereich=" + encodeURIComponent(section)),
  ];
  for (const path of destinations) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origin + path, { waitUntil: "networkidle" });
    await page.locator("h1").first().waitFor();
    const metrics = await page.evaluate(() => window.visualMetrics);
    if (path === "/") {
      await page.getByRole("button", { name: "More", exact: true }).click();
      await page.locator("dialog[open]").waitFor();
      await page.screenshot({
        path: join(destination, "mobile-navigation-390.png"),
      });
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({ state: "hidden" });
    }
    const overflows = [];
    for (const width of [
      320, 360, 390, 430, 768, 1024, 1280, 1440, 1920, 2560, 3440,
    ]) {
      await page.setViewportSize({
        width,
        height: width === 768 ? 390 : width < 768 ? 844 : 900,
      });
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        overflows.push(width);
      if (
        [390, 1440].includes(width) &&
        [
          "/",
          "/play",
          "/register",
          "/login",
          "/settings",
          "/universe",
          "/training",
        ].includes(path)
      ) {
        await page.screenshot({
          path: join(
            destination,
            (path.slice(1) || "dashboard") + "-guest-" + width + ".png",
          ),
        });
      }
    }
    report.push({
      path,
      errors: errors.splice(0),
      title: await page.locator("h1").first().innerText(),
      metrics,
      overflows,
    });
  }
  await writeFile(
    join(destination, "guest-layout.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
} finally {
  await browser?.close();
  await new Promise((done) => server.httpServer.close(done));
}

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);

test(
  "guest tasks remain readable in light and dark presentation",
  { timeout: 180000 },
  async (t) => {
    const { preview } = await import(
      pathToFileURL(require.resolve("vite")).href
    );
    const port = await freePort();
    const server = await preview({
      root,
      preview: { host: "127.0.0.1", port, strictPort: true },
    });
    t.after(() => new Promise((done) => server.httpServer.close(done)));
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const findings = [];
    for (const colorScheme of ["light", "dark"]) {
      const context = await browser.newContext({
        colorScheme,
        reducedMotion: "reduce",
        viewport: { width: 390, height: 844 },
      });
      const page = await context.newPage();
      await page.route("**/api/**", (route) =>
        route.fulfill({ status: 503, json: { success: false } }),
      );
      for (const path of [
        "/",
        "/login",
        "/play",
        "/settings?bereich=Darstellung",
        "/universe",
        "/training",
      ]) {
        await page.goto("http://127.0.0.1:" + port + path, {
          waitUntil: "networkidle",
        });
        await page.locator("h1").first().waitFor();
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        for (const violation of result.violations) {
          findings.push({
            colorScheme,
            path,
            rule: violation.id,
            targets: violation.nodes.map((node) => [
              node.target,
              node.failureSummary,
            ]),
          });
        }
      }
      await context.close();
    }
    assert.deepEqual(findings, []);
  },
);

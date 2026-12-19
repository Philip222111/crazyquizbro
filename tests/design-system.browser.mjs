import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const require = createRequire(
  new URL("../apps/web/package.json", import.meta.url),
);
const { createServer, preview } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const root = fileURLToPath(new URL("../apps/web/", import.meta.url));
const screenshots = process.env.DESIGN_SCREENSHOT_DIR;

test("React fields associate validation feedback and loading buttons prevent submission", async (t) => {
  const server = await createServer({
    root,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { TextInput, Textarea, Select, Slider, Button } =
    await server.ssrLoadModule("/src/components/ui.tsx");
  for (const control of [TextInput, Textarea, Select]) {
    for (const feedback of [
      {},
      { hint: "Optional" },
      { error: "Required", hint: "Optional" },
    ]) {
      const input = renderToStaticMarkup(
        createElement(control, { label: "Name", ...feedback }),
      );
      const id = input.match(
        /<(?:input|textarea|select)[^>]* id="([^"]+)"/,
      )?.[1];
      assert.ok(id);
      assert.ok(input.includes('for="' + id + '"'));
      assert.ok(input.includes('class="ds-input"'));
      assert.equal(input.includes('aria-invalid="true"'), !!feedback.error);
      assert.equal(
        input.includes('aria-describedby="' + id + '-hint"'),
        !!feedback.hint,
      );
      assert.equal(input.includes('id="' + id + '-hint"'), !!feedback.hint);
      assert.equal(
        input.includes("Optional"),
        !!feedback.hint && !feedback.error,
      );
    }
  }
  const range = renderToStaticMarkup(
    createElement(Slider, { label: "Level", className: "custom" }),
  );
  assert.match(range, /class="custom"/);
  assert.match(range, /type="range"/);
  const busy = renderToStaticMarkup(
    createElement(Button, { loading: true }, "Save"),
  );
  assert.match(busy, /disabled=""/);
  assert.match(busy, /aria-busy="true"/);
});
test("category themes have stable coverage, icons and a neutral fallback", async (t) => {
  const server = await createServer({
    root,
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  t.after(() => server.close());
  const { worlds, worldStyle, worldTheme } = await server.ssrLoadModule(
    "/src/design-system/themes.ts",
  );
  const { worldLabels } = await server.ssrLoadModule(
    "/src/dev/design-fixtures.ts",
  );
  assert.equal(Object.keys(worlds).length, 24);
  assert.deepEqual(Object.keys(worlds).sort(), Object.keys(worldLabels).sort());
  for (const [slug, theme] of Object.entries(worlds)) {
    assert.equal(worldTheme(slug), theme);
    assert.match(theme.accent, /^#[0-9a-f]{6}$/i);
    assert.match(theme.primary, /^#[0-9a-f]{6}$/i);
    assert.ok(theme.icon);
    assert.equal(worldStyle(slug)["--world-primary"], theme.primary);
  }
  assert.equal(worldTheme("new-slug"), worldTheme("__proto__"));
  assert.notEqual(worldTheme("new-slug"), worlds.geografie);
});

test(
  "design showcase renders, responds to inputs, maintains focus and stays out of production",
  { timeout: 50000 },
  async (t) => {
    const port = await freePort();
    const server = await createServer({
      root,
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await server.listen();
    t.after(() => server.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await germanContext(browser, { reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    const apiRequests = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (new URL(request.url()).pathname.startsWith("/api/"))
        apiRequests.push(request.url());
    });
    await page.goto(`http://127.0.0.1:${port}/dev/design-system`);
    await page
      .getByRole("heading", { name: "MINDCLASH Designsystem" })
      .waitFor();
    assert.equal(await page.locator("#welten .ds-world").count(), 25);
    const emblems = page.locator("#raenge .ds-card > svg");
    assert.equal(await emblems.count(), 10);
    assert.equal(await emblems.last().getAttribute("aria-label"), "Mindmaster");
    const silhouettes = await emblems.evaluateAll((nodes) =>
      nodes.map((node) =>
        Array.from(node.querySelectorAll("path"), (path) =>
          path.getAttribute("d"),
        ).join("|"),
      ),
    );
    assert.equal(new Set(silhouettes).size, 10);
    assert.equal(await page.locator("#arena .ds-player").count(), 2);
    assert.equal(await page.getByRole("timer").textContent(), "00:26");
    assert.equal(
      await page.getByRole("button", { name: "Deaktiviert" }).isDisabled(),
      true,
    );
    for (const name of [
      "primary",
      "secondary",
      "action",
      "outline",
      "ghost",
      "danger",
    ]) {
      assert.ok(await page.locator("#komponenten .ds-button--" + name).count());
    }
    await page.getByRole("button", { name: "Laden zeigen" }).click();
    assert.equal(
      await page
        .getByRole("button", { name: "Lädt", exact: true })
        .isDisabled(),
      true,
    );
    await page.getByRole("button", { name: "Laden zeigen" }).waitFor();
    await page.getByLabel("Spielername").fill("Orbit");
    assert.equal(await page.getByLabel("Spielername").inputValue(), "Orbit");
    await page.getByLabel("Region").selectOption("na");
    assert.equal(await page.getByLabel("Region").inputValue(), "na");
    await page.getByLabel("Benachrichtigungen").uncheck();
    assert.equal(
      await page.getByLabel("Benachrichtigungen").isChecked(),
      false,
    );
    const slider = page.getByRole("slider", { name: "Intensität" });
    await slider.focus();
    await page.keyboard.press("End");
    assert.equal(
      await page
        .getByRole("progressbar", { name: "Fortschritt", exact: true })
        .getAttribute("aria-valuenow"),
      "100",
    );

    const help = page.getByRole("button", { name: "Hinweis zum Fokus" });
    await help.focus();
    await page.getByRole("tooltip").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("tooltip").waitFor({ state: "hidden" });

    const dialogButton = page.getByRole("button", { name: "Dialog öffnen" });
    await dialogButton.click();
    const dialog = page.getByRole("dialog", { name: "Dialogbeispiel" });
    await dialog.waitFor();
    assert.equal(
      await dialog.evaluate((node) => node.contains(document.activeElement)),
      true,
    );
    await page.keyboard.press("Tab");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      await dialogButton.evaluate((node) => node === document.activeElement),
      true,
    );

    await page.getByRole("tab", { name: "Übersicht" }).focus();
    await page.keyboard.press("ArrowRight");
    assert.equal(
      await page
        .getByRole("tab", { name: "Details" })
        .getAttribute("aria-selected"),
      "true",
    );
    await page.getByText("Technische Details der Beispielansicht.").waitFor();
    await page.getByText("Aktionen", { exact: true }).click();
    await page.getByRole("button", { name: "Toast auslösen" }).click();
    await page.getByText("Aus dem Dropdown ausgelöst.").waitFor();
    await page.getByRole("button", { name: "Meldung schliessen" }).click();
    await page.getByRole("radio", { name: /Asien/ }).check();
    assert.equal(
      await page.getByRole("radio", { name: /Asien/ }).isChecked(),
      true,
    );
    await page.getByRole("heading", { name: "Abruf fehlgeschlagen" }).waitFor();
    const spinner = page.locator(".ds-spinner").first();
    assert.equal(
      await spinner.evaluate((node) => getComputedStyle(node).animationName),
      "none",
    );

    if (screenshots) await mkdir(screenshots, { recursive: true });
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.reload();
      await page
        .getByRole("heading", { name: "MINDCLASH Designsystem" })
        .waitFor();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
        "Width " + width,
      );
      const contrast = await page
        .locator(".showcase-hero .ds-button")
        .evaluate((node) => {
          function luminance(colors) {
            const [r, g, b] = colors.map((color) => {
              const linear = color / 255;
              return linear <= 0.04045
                ? linear / 12.92
                : ((linear + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          }
          const styles = getComputedStyle(node);
          const values = [styles.color, styles.backgroundColor]
            .map((color) =>
              luminance(color.match(/\d+/g).slice(0, 3).map(Number)),
            )
            .sort((a, b) => b - a);
          return (values[0] + 0.05) / (values[1] + 0.05);
        });
      assert.ok(contrast >= 4.5, "CTA contrast " + contrast);
      if (screenshots)
        await page.screenshot({
          path: join(screenshots, `design-system-${width}x${height}.png`),
        });
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(apiRequests, []);

    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    );
    const prodPort = await freePort();
    const deployed = await preview({
      root,
      preview: { host: "127.0.0.1", port: prodPort, strictPort: true },
    });
    t.after(() => new Promise((resolve) => deployed.httpServer.close(resolve)));
    await page.goto(`http://127.0.0.1:${prodPort}/dev/design-system`);
    await page.getByRole("heading", { name: "Seite nicht gefunden" }).waitFor();
    assert.equal(await page.locator(".showcase").count(), 0);
  },
);

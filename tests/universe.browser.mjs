import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { launchBrowser, germanContext } from "./browser-fixture.mjs";
import { scratchDatabase } from "./database-fixture.mjs";
import { startBackend } from "./realtime-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const root = fileURLToPath(web);
const snapshots = process.env.UNIVERSE_SCREENSHOT_DIR;

async function capture(page, name) {
  const dimensions = page.viewportSize();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  assert.ok(
    overflow <= 0,
    `${name} overflow ${overflow}px at ${dimensions.width}px`,
  );
  if (!snapshots) return;
  await mkdir(snapshots, { recursive: true });
  await page.screenshot({
    path: join(
      snapshots,
      `${name}-${dimensions.width}x${dimensions.height}.png`,
    ),
  });
}

test(
  "live category tree, galaxy, discovery tools, dashboard and mobile navigation",
  { timeout: 105000 },
  async (t) => {
    const db = scratchDatabase();
    db.migrate();
    t.after(() => db.cleanup());
    const port = await freePort();
    const origin = "http://127.0.0.1:" + port;
    const api = await startBackend(t, undefined, undefined, {
      CORS_ORIGINS: origin,
      DATABASE_URL: db.databaseUrl,
      WEBSOCKET_TEST_MODE: "false",
    });
    const originalApi = process.env.VITE_API_URL;
    process.env.VITE_API_URL = api.base;
    t.after(() => {
      if (originalApi === undefined) delete process.env.VITE_API_URL;
      else process.env.VITE_API_URL = originalApi;
    });
    const server = await createServer({
      root,
      server: { host: "127.0.0.1", port, strictPort: true },
    });
    await server.listen();
    t.after(() => server.close());
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const context = await germanContext(browser, {
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const treeUrl = api.base + "/api/v1/categories/tree";
    let treeReads = 0;
    page.on("request", (request) => {
      if (request.url() === treeUrl) treeReads++;
    });
    const unexpected = [];
    page.on("pageerror", (error) => unexpected.push(error.message));
    await page.goto(origin + "/universe");
    await page
      .getByRole("heading", { name: "Der Kategorienkatalog ist leer" })
      .waitFor();

    assert.equal(
      spawnSync(process.execPath, ["tests/browser-seed.mjs"], {
        env: { ...process.env, BROWSER_TEST_SCHEMA: db.schema },
        stdio: "inherit",
      }).status,
      0,
    );
    const payload = await (await fetch(treeUrl)).json();
    const seeded = payload.data;
    assert.equal(seeded.length, 24);
    assert.equal(seeded.flatMap((world) => world.children).length, 72);
    await page.getByRole("button", { name: "Erneut prüfen" }).click();
    const planets = page.locator(".ku-planet");
    await planets.first().waitFor();
    assert.equal(await planets.count(), 24);
    const initialTreeReads = treeReads;
    if (browser.browserType().name() === "chromium") {
      const devtools = await context.newCDPSession(page);
      const heap = await devtools.send("Runtime.getHeapUsage");
      const dom = await devtools.send("Memory.getDOMCounters");
      t.diagnostic(
        `Chrome desktop mit 24 Planeten: ${(heap.usedSize / 1024 ** 2).toFixed(2)} MiB JS-Heap, ${dom.nodes} DOM-Knoten`,
      );
      await devtools.detach();
    }
    await page.locator(".ku-atlas").scrollIntoViewIfNeeded();
    await capture(page, "galaxie");
    const geometry = await planets.evaluateAll((nodes) =>
      nodes.map(({ style }) => [style.left, style.top]),
    );
    assert.equal(new Set(geometry.map(String)).size, 24);
    await page.reload();
    await planets.first().waitFor();
    assert.equal(treeReads, initialTreeReads + 1);
    assert.deepEqual(
      await planets.evaluateAll((nodes) =>
        nodes.map(({ style }) => [style.left, style.top]),
      ),
      geometry,
    );
    const camera = page.locator(".ku-map");
    const original = await camera.evaluate((node) => node.style.transform);
    await page.getByRole("button", { name: "Vergrössern" }).click();
    assert.match(await page.getByLabel("Zoom").innerText(), /125/);
    const zoomed = await camera.evaluate((node) => node.style.transform);
    const plot = page.locator(".ku-viewport");
    await plot.scrollIntoViewIfNeeded();
    const point = await plot.evaluate((node) => {
      const bounds = node.getBoundingClientRect();
      const x = Math.round(bounds.left + bounds.width / 2);
      for (const fraction of [0.5, 0.45, 0.55, 0.35, 0.65]) {
        const y = Math.round(bounds.top + bounds.height * fraction);
        const target = document.elementFromPoint(x, y);
        if (target && node.contains(target) && !target.closest("button"))
          return { x, y };
      }
      return null;
    });
    assert.ok(point, "Drag starts on the map background");
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.locator('.ku-viewport[data-dragging="true"]').waitFor();
    await page.mouse.move(point.x + 80, point.y + 30, { steps: 4 });
    await page.mouse.up();
    await page.waitForFunction(
      (before) => document.querySelector(".ku-map").style.transform !== before,
      zoomed,
    );
    await page.getByRole("button", { name: "Karte zurücksetzen" }).click();
    assert.equal(
      await camera.evaluate((node) => node.style.transform),
      original,
    );

    const planet = planets.filter({ hasText: "Geografie" });
    await planet.focus();
    await page.keyboard.press("Enter");
    const panel = page.locator(".ku-inspector");
    await panel.getByRole("heading", { name: "Geografie" }).waitFor();
    assert.equal(await planet.getAttribute("aria-pressed"), "true");
    await capture(page, "ausgewaehlte-welt");
    await panel.getByRole("button", { name: "Als Favorit merken" }).click();
    await panel.getByRole("button", { name: "Zur Themenauswahl" }).click();
    await panel
      .getByRole("button", { name: "Zum Vergleich", exact: true })
      .click();
    await page.getByRole("button", { name: "Karten", exact: true }).click();
    assert.equal(
      await page
        .locator(".ku-result-grid button")
        .filter({ hasText: "Geografie" })
        .getAttribute("aria-pressed"),
      "true",
    );
    await page
      .getByRole("button", { name: "Kategorie-Panel schliessen" })
      .click();
    await capture(page, "kartenansicht");
    await page.getByRole("button", { name: "Liste", exact: true }).click();
    assert.equal(await page.locator(".ku-result-list button").count(), 24);
    await capture(page, "listenansicht");

    const search = page.getByRole("searchbox");
    for (const query of ["LÄNDER", "laender"]) {
      await search.fill(query);
      await page
        .locator(".ku-result-list mark")
        .filter({ hasText: /^Länder$/ })
        .first()
        .waitFor();
    }
    await capture(page, "suche");
    await search.fill("xy-keine-welt");
    await page
      .getByText("Keine passenden Kategorien", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "Suche zurücksetzen" }).click();
    await page
      .getByRole("button", { name: "Erde und Kosmos", exact: true })
      .click();
    assert.equal(await page.locator(".ku-result-list button").count(), 4);
    await capture(page, "sektorfilter");
    await page.getByLabel("Ebene").selectOption("child");
    assert.equal(await page.locator(".ku-result-list button").count(), 12);
    await page.getByLabel("Sortierung").selectOption("name");
    const names = await page
      .locator(".ku-result-list strong")
      .allTextContents();
    assert.deepEqual(
      names,
      [...names].sort(new Intl.Collator("de-CH").compare),
    );
    await page.getByLabel("Ebene").selectOption("auto");
    await page.getByRole("button", { name: "Favoriten", exact: true }).click();
    assert.equal(await page.locator(".ku-result-list button").count(), 1);
    await capture(page, "favoriten");

    await page.getByLabel("Auswahlpool").selectOption("filtered");
    await page.getByRole("button", { name: "Überrasche mich" }).click();
    await page.getByRole("link", { name: "Geografie entdecken" }).waitFor();
    assert.equal(
      await page
        .locator(".ku-roulette-result")
        .evaluate((node) => getComputedStyle(node).animationName),
      "none",
    );
    await page.locator(".ku-roulette").scrollIntoViewIfNeeded();
    await capture(page, "roulette-loadout-vergleich");
    await page.getByRole("link", { name: "Geografie entdecken" }).click();
    await page.getByRole("heading", { name: "Geografie", level: 1 }).waitFor();
    assert.equal(
      treeReads,
      initialTreeReads + 1,
      "Zoom, pan, views, filters and detail use the same tree",
    );
    const geography = seeded.find((world) => world.slug === "geografie");
    assert.equal(
      await page.locator(".ku-sub-grid li").count(),
      geography.children.length,
    );
    await capture(page, "kategorie-und-unterkategorien");
    await page.getByRole("link", { name: /Länder/ }).click();
    await page.getByRole("heading", { name: "Länder", level: 1 }).waitFor();
    await page
      .getByRole("link", { name: "Geografie", exact: true })
      .first()
      .click();
    await page.getByRole("heading", { name: "Geografie", level: 1 }).waitFor();
    for (const entry of seeded
      .filter(({ id }) => id !== geography.id)
      .slice(0, 5)) {
      await page.goto(origin + "/universe/" + entry.slug);
      await page.getByRole("heading", { name: entry.name, level: 1 }).waitFor();
      const action = page.getByRole("button", {
        name: "Zur Themenauswahl",
        exact: true,
      });
      if (await action.isEnabled()) await action.click();
    }
    assert.ok(
      await page
        .getByRole("button", { name: "Zur Themenauswahl", exact: true })
        .isDisabled(),
    );
    await page.getByText("5 von 5 Plätzen belegt", { exact: true }).waitFor();
    assert.equal(await page.locator(".ku-selection-items li").count(), 5);
    await page
      .getByRole("button", { name: "Themenauswahl zurücksetzen" })
      .click();
    await page.getByText("0 von 5 Plätzen belegt", { exact: true }).waitFor();
    await page.goto(origin + "/universe/fehlende-welt");
    await page
      .getByRole("heading", { name: "Kategorie nicht gefunden" })
      .waitFor();

    await page.goto(origin);
    const featured = page.locator(".dash-worlds a").first();
    await featured.waitFor();
    assert.equal(await featured.getAttribute("href"), "/universe/geografie");
    await featured.click();
    await page.getByRole("heading", { name: "Geografie", level: 1 }).waitFor();
    await page
      .getByRole("button", { name: "Favorit entfernen", exact: true })
      .click();
    await page.goto(origin + "/universe");
    await page.locator(".ku-result-list").waitFor();
    await page.getByRole("button", { name: "Favoriten", exact: true }).click();
    await page
      .getByText("Keine verfügbaren Favoriten", { exact: true })
      .waitFor();
    await page.getByLabel("Auswahlpool").selectOption("favorites");
    assert.ok(
      await page.getByRole("button", { name: "Überrasche mich" }).isDisabled(),
    );
    await page.getByRole("button", { name: "Filter zurücksetzen" }).click();

    for (const [width, height] of [
      [320, 740],
      [390, 844],
      [768, 1024],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await capture(page, "responsive");
    }
    await page.getByRole("button", { name: "Galaxie", exact: true }).click();
    await capture(page, "galaxie");
    await page.setViewportSize({ width: 390, height: 844 });
    await capture(page, "mobile-galaxie");
    await page.getByRole("button", { name: "Karten", exact: true }).click();
    await page
      .locator(".ku-result-grid button")
      .filter({ hasText: "Geografie" })
      .click();
    await page.getByRole("heading", { name: "Geografie", level: 1 }).waitFor();
    await capture(page, "mobile-details");
    await page.goto(origin + "/universe");
    await page.locator(".ku-result-grid").waitFor();
    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map(({ id, nodes }) => [
        id,
        nodes.map(({ target }) => target),
      ]),
      [],
    );
    await page.route(treeUrl, (route) => route.abort());
    await page.reload();
    await page
      .getByRole("heading", { name: "Kategorien konnten nicht geladen werden" })
      .waitFor();
    await page.unroute(treeUrl);
    await page.getByRole("button", { name: "Kategorien erneut laden" }).click();
    await page.locator(".ku-result-grid").waitFor();
    const fixture = (slug, name, parentId = null) => ({
      slug,
      name,
      parentId,
      description: "Isolierter Testdatensatz",
      iconRef: "test",
      themeColor: "#123ABC",
    });
    const extra = await db.db.category.create({
      data: fixture("fixture-zusatzwelt", "Test-Zusatzwelt"),
    });
    const inactive = await db.db.category.create({
      data: {
        ...fixture("fixture-inaktiv", "Test-inaktiv", extra.id),
        active: false,
      },
    });
    const country = geography.children.find(({ name }) => name === "Länder");
    await db.db.category.create({
      data: fixture("fixture-dritte-ebene", "Test-Tiefenthema", country.id),
    });
    await page.reload();
    const fallback = page
      .locator(".ku-result-grid button")
      .filter({ hasText: "Test-Zusatzwelt" });
    await fallback.waitFor();
    assert.equal(
      await fallback.locator(".ku-orb").getAttribute("data-sector"),
      "weitere",
    );
    assert.equal(
      await fallback
        .locator(".ku-orb")
        .evaluate((node) => node.style.getPropertyValue("--world-accent")),
      "#c2cddd",
    );
    assert.equal(await page.locator(".ku-result-grid button").count(), 25);
    await page.getByRole("button", { name: "Galaxie", exact: true }).click();
    assert.equal(await planets.count(), 25);
    await page.goto(
      origin +
        `/universe/${geography.slug}/${country.slug}/fixture-dritte-ebene`,
    );
    await page
      .getByRole("heading", { name: "Test-Tiefenthema", level: 1 })
      .waitFor();
    await page.goto(origin + `/universe/${extra.slug}/${inactive.slug}`);
    await page
      .getByRole("heading", { name: "Kategorie nicht gefunden" })
      .waitFor();
    await page.evaluate((id) => {
      localStorage.setItem(
        "mindclash.universe.favorites",
        JSON.stringify([id]),
      );
      localStorage.setItem(
        "mindclash.universe.loadout",
        JSON.stringify([id, id]),
      );
    }, inactive.id);
    await page.goto(origin + "/universe");
    await planets.first().waitFor();
    await page.getByText("1 von 5 Plätzen belegt", { exact: true }).waitFor();
    await page.getByText("Nicht mehr verfügbar", { exact: true }).waitFor();
    await page
      .getByRole("button", {
        name: "Nicht mehr verfügbaren Favoriten entfernen (1)",
      })
      .click();
    await page
      .getByRole("button", {
        name: "Nicht verfügbare Kategorie aus Themenauswahl entfernen",
      })
      .click();
    await page.getByText("0 von 5 Plätzen belegt", { exact: true }).waitFor();
    assert.deepEqual(unexpected, []);
  },
);

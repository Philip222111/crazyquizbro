import test from "node:test";
import assert from "node:assert/strict";
import { launchBrowser } from "./browser-fixture.mjs";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const port = Number(process.env.WORLD_PREVIEW_PORT);
const base = "http://127.0.0.1:" + port;
const options = { skip: !port, timeout: 120000 };
const names = [
  "home",
  "ranked",
  "training",
  "pyramid",
  "unranked",
  "worlds",
  "leaderboard",
  "friends",
  "shop",
  "profile",
];

test("Ten original environments and their compact versions are packaged locally", () => {
  const originals = new Set();
  for (const name of names) {
    for (const suffix of ["", "-compact"]) {
      const data = readFileSync(
        new URL(
          "../apps/web/public/environments/" + name + suffix + ".webp",
          import.meta.url,
        ),
      );
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
      assert.ok(data.length < (suffix ? 150000 : 400000));
      const fingerprint = createHash("sha256").update(data).digest("hex");
      assert.ok(!originals.has(fingerprint));
      originals.add(fingerprint);
    }
  }
});

async function scene(page, id) {
  await page
    .locator('.env-plate[data-scene="' + id + '"][data-incoming="false"]')
    .waitFor();
  const state = await page.locator(".environment").evaluate((el) => {
    const layer = el.querySelector(".env-framing").getBoundingClientRect();
    const css = getComputedStyle(el);
    return [
      css.pointerEvents,
      css.position,
      el.getAttribute("aria-hidden"),
      layer.left <= 1 &&
        layer.top <= 1 &&
        layer.right >= document.documentElement.clientWidth - 1 &&
        layer.bottom >= innerHeight - 1,
      document.documentElement.scrollWidth <= innerWidth,
    ];
  });
  assert.deepEqual(state, ["none", "fixed", "true", true, true], id);
}
test(
  "Scenes follow real navigation, fade on decode, and leave controls fixed",
  options,
  async (t) => {
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "no-preference",
    });
    const assets = new Set(),
      errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (response) => {
      if (new URL(response.url()).pathname.endsWith("/categories/tree"))
        t.diagnostic("World catalogue HTTP " + response.status());
    });
    page.on("request", (r) => {
      if (r.url().includes("/environments/") && r.resourceType() === "image")
        assets.add(new URL(r.url()).pathname);
    });
    page.setDefaultTimeout(12000);
    await page.goto(base + "/");
    await scene(page, "home");
    await page.locator(".flight .pilot").waitFor();
    assert.equal(
      await page.locator(".core-home :is(.core-modes, .dash-worlds)").count(),
      0,
    );
    assert.deepEqual([...assets], ["/environments/home.webp"]);
    assert.ok((await page.locator(".env-water").count()) >= 2);
    const mark = page.locator(".app-mark");
    const start = await mark.boundingBox();
    await page.locator('.app-nav a[href="/play"]').click();
    await scene(page, "home");
    const ranked = page.locator('a.play-choice[href="/play?modus=ranked"]');
    await ranked.focus();
    await ranked.press("Enter");
    await page.waitForFunction(() => {
      const el = document.querySelector(
        '[data-scene="ranked"][data-incoming="true"]',
      );
      return (
        el &&
        Number(getComputedStyle(el).opacity) > 0 &&
        Number(getComputedStyle(el).opacity) < 1
      );
    });
    assert.equal(await page.locator(".env-plate").count(), 2);
    await scene(page, "ranked");
    assert.equal(await page.locator(".env-plate").count(), 1);
    assert.deepEqual(await mark.boundingBox(), start);
    assert.ok((await page.locator(".env-beam").count()) >= 2);
    const box = page.locator(".core-configuration");
    const first = await box.boundingBox();
    await page.waitForTimeout(300);
    assert.deepEqual(await box.boundingBox(), first);
    await page
      .locator(".app-frame")
      .evaluate((el) => (el.dataset.hidden = "true"));
    await page.waitForFunction(() =>
      document
        .querySelector(".environment")
        .getAnimations({ subtree: true })
        .every((a) => a.playState === "paused"),
    );
    await page
      .locator(".app-frame")
      .evaluate((el) => (el.dataset.hidden = "false"));
    await page.waitForFunction(() =>
      document
        .querySelector(".environment")
        .getAnimations({ subtree: true })
        .some((a) => a.playState === "running"),
    );
    for (const mode of ["pyramid", "training", "unranked"]) {
      await page
        .locator('a.play-choice[href="/play?modus=' + mode + '"]')
        .click();
      await scene(page, mode);
    }
    await page.locator('.app-nav a[href="/universe"]').click();
    await scene(page, "worlds");
    await page.locator('.core-world a[href="/universe/geografie"]').click();
    await page.waitForFunction(
      () =>
        getComputedStyle(
          document.querySelector(".env-framing"),
        ).getPropertyValue("--zoom") === "1.18",
    );
    for (const [url, id] of [
      ["leaderboards", "leaderboard"],
      ["friends", "friends"],
      ["shop", "shop"],
    ]) {
      await page.locator('.app-top a[href="/' + url + '"]').click();
      await scene(page, id);
    }
    await page.locator(".guest summary").click();
    await page.locator('a[href="/profile"]').first().click();
    await scene(page, "profile");
    assert.equal(assets.size, 10);
    await page.locator('.app-nav a[href="/"]').click();
    await page.locator('.app-nav a[href="/friends"]').click();
    await page.locator(".shop-tab").click();
    await scene(page, "shop");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator('.environment[data-animated="false"]').waitFor();
    assert.equal(
      await page
        .locator(".environment")
        .evaluate((e) => e.getAnimations({ subtree: true }).length),
      0,
    );
    assert.deepEqual(errors, []);
  },
);
test(
  "Compact artwork, saved settings, reduced motion, errors and localized mobile layouts",
  options,
  async (t) => {
    const browser = await launchBrowser();
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(10000);
    await page.goto(base + "/");
    await scene(page, "home");
    assert.match(
      await page
        .locator(".env-image")
        .evaluate((el) => getComputedStyle(el).backgroundImage),
      /home-compact.webp/,
    );
    assert.equal(await page.locator(".environment i").count(), 0);
    for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
      await page.locator(".top-language select").selectOption(locale);
      await page.waitForFunction(
        (code) => document.documentElement.lang.startsWith(code),
        locale,
      );
      await scene(page, "home");
    }
    await page.locator('.app-nav a[href="/universe"]').click();
    await scene(page, "worlds");
    await page.locator('.core-world a[href="/universe/geografie"]').click();
    await page.locator(".core-world-actions").waitFor();
    await scene(page, "worlds");
    await page.locator('.app-nav a[href="/"]').click();
    await scene(page, "home");
    await page.locator('.app-nav a[href="/play"]').click();
    await page.locator('a.play-choice[href="/play?modus=ranked"]').click();
    await scene(page, "ranked");
    assert.match(
      await page
        .locator(".env-image")
        .evaluate((el) => getComputedStyle(el).backgroundImage),
      /ranked-compact\.webp/,
    );
    await page.setViewportSize({ width: 320, height: 676 });
    await scene(page, "ranked");
    const change = async (prefs) => {
      await page.evaluate(
        (p) => localStorage.setItem("mindclash.display", JSON.stringify(p)),
        prefs,
      );
      await page.reload();
      await page.locator(".core-configuration").waitFor();
    };
    await change({ quality: "low" });
    assert.equal(await page.locator(".environment").count(), 0);
    await change({ background: "off" });
    assert.equal(await page.locator(".environment").count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await change({ background: "reduced", theme: "light" });
    await scene(page, "ranked");
    assert.equal(await page.locator(".environment i").count(), 0);
    await change({ particles: false, glow: false });
    await scene(page, "ranked");
    assert.equal(
      await page.locator(".env-glow,.env-mote,.env-beam").count(),
      0,
    );
    await page.route("**/environments/training-compact.webp", (route) =>
      route.abort(),
    );
    await page.locator('a.play-choice[href="/play?modus=training"]').click();
    await scene(page, "training");
    assert.match(
      await page
        .locator(".env-image")
        .evaluate((el) => getComputedStyle(el).backgroundImage),
      /training.webp/,
    );
    await page.route("**/environments/pyramid*.webp", (route) => route.abort());
    await page.locator('a.play-choice[href="/play?modus=pyramid"]').click();
    await page.locator(".environment").waitFor({ state: "detached" });
    await page.locator('.app-nav a[href="/friends"]').click();
    await scene(page, "friends");
  },
);

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer, normalizePath } = await import(
  pathToFileURL(require.resolve("vite")).href
);

test("Q3-066/067 responsive, keyboard-operable outcome details in all six locales", async (t) => {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 },
    reducedMotion: "reduce",
    baseURL: origin,
  });
  page.setDefaultTimeout(25000);
  let malformed = false;
  await page.route("**/api/**", (route) => {
    const path = route.request().url();
    const ok = (data) => route.fulfill({ json: { data } });
    if (path.endsWith("/play/features"))
      return ok({ training: true, online: true });
    if (path.endsWith("/leaderboard"))
      return ok(
        malformed
          ? [{}]
          : [
              {
                id: "00000000-0000-4000-8000-000000000001",
                username: "test_player_name_123456789",
                displayName: "TestspieleintragFuerEinenLangenNamen",
                value: 1460,
                matches: 3,
                position: 100,
                winRate: 2 / 3,
                outcomes: { wins: 2, draws: 1, losses: 0 },
              },
            ],
      );
    return route.fulfill({ status: 401, json: {} });
  });
  await page.goto("/leaderboards");
  for (const language of ["de", "en", "fr", "it", "es", "pt"]) {
    await page.evaluate(
      (lang) => localStorage.setItem("mindclash.locale", lang),
      language,
    );
    await page.reload();
    const rate = page.locator(".ranking-rate");
    await rate.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const expected = new Intl.NumberFormat(language, {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(2 / 3);
    assert.equal(await rate.textContent(), expected);
    const summary = page.locator(".ranking-matches summary");
    await summary.focus();
    await summary.press("Enter");
    assert.equal(
      await page.locator(".ranking-matches details[open] div").count(),
      3,
    );
    for (const width of [320, 430, 860, 1440]) {
      await page.setViewportSize({ width, height: 740 });
      const sizes = await page.evaluate(() =>
        ["html", ".core-table", ".ranking-rate"].map((selector) => {
          const el = document.querySelector(selector);
          return [selector, el.scrollWidth, el.clientWidth];
        }),
      );
      for (const [selector, scroll, client] of sizes)
        assert.ok(
          scroll <= client,
          JSON.stringify({ language, width, selector, scroll, client }),
        );
    }
  }
  malformed = true;
  await page.reload();
  const retry = page.locator(".core-table [role=alert] button");
  await retry.waitFor();
  malformed = false;
  await retry.click();
  await page.locator(".ranking-rate").waitFor();
});

test("Q3-083/095 only the current read key can publish, hidden tabs suspend polling", async (t) => {
  const port = await freePort();
  const origin = "http://127.0.0.1:" + port;
  const module = normalizePath(
    fileURLToPath(new URL("src/quality-ranking-probe.js", web)),
  );
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
    plugins: [
      {
        name: "quality-ranking-probe",
        resolveId(id) {
          if (id === "/src/quality-ranking-probe.js") return module;
        },
        load(id) {
          if (id !== module) return;
          return `
          import {createRoot} from "react-dom/client";
          import {createElement} from "react";
          import {useRead} from "./app/useRead";
          const root=createRoot(document.querySelector("main"));
          window.pending=[];
          function Probe({resource}){
            const result=useRead((signal)=>new Promise((resolve,reject)=>{
              window.pending.push({resolve,reject,signal,resource});
            }),resource,60000);
            return createElement("output",null,result.value??"empty");
          }
          window.select=resource=>root.render(createElement(Probe,{resource}));
          window.select("account-a:friends");
        `;
        },
      },
    ],
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL: origin });
  page.setDefaultTimeout(25000);
  await page.route("**/probe", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<main></main><script type="module" src="/src/quality-ranking-probe.js"></script>',
    }),
  );
  await page.clock.install();
  await page.goto("/probe");
  const calls = (n) =>
    page.waitForFunction((n) => window.pending?.length === n, n);
  const output = page.locator("output");
  await calls(1);
  await page.evaluate(() => window.pending[0].resolve("first"));
  await page.getByText("first").waitFor();
  await page.evaluate(() => window.select("account-b:friends"));
  await calls(2);
  assert.equal(await output.innerText(), "empty");
  await page.evaluate(() => window.select("account-b:ranking"));
  await calls(3);
  assert.equal(
    await page.evaluate(() => window.pending[1].signal.aborted),
    true,
  );
  await page.evaluate(() => window.pending[1].resolve("late response"));
  assert.equal(await output.innerText(), "empty");
  await page.evaluate(() => window.pending[2].resolve("current"));
  await page.getByText("current").waitFor();
  const hidden = (value) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", { value, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, value);
  await hidden(true);
  await page.clock.fastForward(120000);
  assert.equal(await page.evaluate(() => window.pending.length), 3);
  await hidden(false);
  await calls(4);
  await page.evaluate(() => window.select("account-a:friends"));
  await calls(5);
  assert.equal(await output.innerText(), "empty");
});

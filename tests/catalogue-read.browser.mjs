import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchBrowser } from "./browser-fixture.mjs";
import { freePort } from "./system-fixture.mjs";

test("D02 simultaneous readers, tab changes, rate limits and interrupted category responses", async (t) => {
  const web = new URL("../apps/web/", import.meta.url);
  const require = createRequire(new URL("package.json", web));
  const { createServer } = await import(
    pathToFileURL(require.resolve("vite")).href
  );
  const port = await freePort();
  const vite = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": '"same-origin"' },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  await vite.listen();
  t.after(() => vite.close());
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage();
  // Load only the real web API modules in a fresh, isolated browser context.
  await page.route("**/catalogue-fixture", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Test</title>" }),
  );
  await page.goto("http://127.0.0.1:" + port + "/catalogue-fixture");
  const results = await page.evaluate(async () => {
    const { getCategoryRoots } = await import("/src/system-data.ts");
    const { api } = await import("/src/api-client.ts");
    const node = {
      id: "topic",
      slug: "test",
      parentId: null,
      sortOrder: 0,
      name: "Test",
      description: "",
      iconRef: "",
      themeColor: "",
      children: [],
      trainingCounts: { de: 25 },
    };
    const read = (controller = new AbortController(), reuse = true) =>
      getCategoryRoots(controller.signal, reuse);
    const response = (data) => Response.json({ success: true, data });
    let calls = 0;
    const first = Promise.withResolvers();
    let wire;
    window.fetch = (_url, init) => {
      calls++;
      wire = init.signal;
      return first.promise;
    };
    const slow = new AbortController();
    const leaving = read(slow).catch((e) => e.name);
    const staying = read();
    slow.abort();
    first.resolve(response([node]));
    const joined = [
      await leaving,
      (await staying)[0].trainingCounts.de,
      wire.aborted,
      calls,
    ];
    await read();
    const cached = calls;
    const old = Promise.withResolvers();
    window.fetch = (_url, init) => {
      wire = init.signal;
      return old.promise;
    };
    const close = new AbortController();
    const stale = read(close, false).catch((e) => e.name);
    close.abort();
    const cancelled = wire.aborted;
    window.fetch = async () => response([{ ...node, name: "fresh" }]);
    await read(undefined, false);
    old.resolve(response([node]));
    const replacement = [await stale, (await read())[0].name];
    const failures = [];
    for (const status of [429, 502, 503, 504, "offline"]) {
      calls = 0;
      window.fetch = async () => {
        calls++;
        if (status === "offline") throw new TypeError("Offline");
        return new Response(null, { status, headers: { "Retry-After": "7" } });
      };
      const error = await read(undefined, false).catch((e) => e);
      failures.push([
        error.status ?? error.kind,
        calls,
        error.retryAfterMs ?? null,
      ]);
      window.fetch = async () => response([node]);
      await read(undefined, false);
    }
    window.fetch = async () => response([]);
    await read(undefined, false);
    window.fetch = async () => response([node]);
    const repopulated = (await read()).length;
    calls = 0;
    window.fetch = async () => {
      calls++;
      return new Response(null, { status: 503 });
    };
    await api.post("/write-fixture", {}, () => undefined).catch(() => {});
    return {
      joined,
      cached,
      cancelled,
      replacement,
      failures,
      repopulated,
      writes: calls,
    };
  });
  assert.deepEqual(results, {
    joined: ["AbortError", 25, false, 1],
    cached: 1,
    cancelled: true,
    replacement: ["AbortError", "fresh"],
    failures: [
      [429, 1, 7000],
      [502, 2, null],
      [503, 2, null],
      [504, 2, null],
      ["network", 2, null],
    ],
    repopulated: 1,
    writes: 1,
  });
});

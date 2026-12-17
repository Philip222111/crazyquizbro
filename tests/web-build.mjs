import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  symlink,
  unlink,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const { config: deployment } = await import("../vercel.ts");
const apiOrigin = "https://api.mindclash.example";

test("hosting config loads in isolation before workspace installation", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "mindclash-vercel-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const configPath = join(dir, "vercel.ts");
  await writeFile(configPath, await readFile(new URL("vercel.ts", root)));
  const { config } = await import(pathToFileURL(configPath).href);
  assert.deepEqual(JSON.parse(JSON.stringify(config)), deployment);
});

test("Hosting routes proxy API and Socket.IO requests to the configured Render origin", async (t) => {
  const previous = process.env.MINDCLASH_RENDER_ORIGIN;
  t.after(() => {
    if (previous === undefined) delete process.env.MINDCLASH_RENDER_ORIGIN;
    else process.env.MINDCLASH_RENDER_ORIGIN = previous;
  });
  process.env.MINDCLASH_RENDER_ORIGIN = "https://example.onrender.com";
  const { config } = await import("../vercel.ts?render");
  assert.deepEqual(config.rewrites[0], {
    source: "/api/:path*",
    destination: "https://example.onrender.com/api/:path*",
  });
  assert.deepEqual(config.rewrites[1], {
    source: "/realtime/socket.io/:path*",
    destination: "https://example.onrender.com/realtime/socket.io/:path*",
  });
  process.env.MINDCLASH_RENDER_ORIGIN =
    "https://example.onrender.com.bad.invalid";
  await assert.rejects(import("../vercel.ts?invalid"), /HTTPS Render origin/);
});

test("the Vercel build command builds the Shared dependency and an SPA bundle", async (t) => {
  const packages = new URL("content/questions/", root);
  const fixture = new URL("web-build-" + process.pid + ".json", packages);
  await mkdir(packages, { recursive: true });
  await writeFile(fixture, '"mindclash-editorial-private-sentinel"', {
    flag: "wx",
  });
  t.after(() => unlink(fixture));

  const pnpm = process.env.npm_execpath;
  assert.ok(pnpm, "Run this test through pnpm test:web-build");
  assert.ok(
    deployment.rewrites.some(
      ({ source, destination }) =>
        source === "/((?!api/).*)" && destination === "/index.html",
    ),
  );
  const [, ...buildArgs] = deployment.buildCommand.split(" ");
  const result = spawnSync(process.execPath, [pnpm, ...buildArgs], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, VERCEL: "1", VITE_API_URL: apiOrigin },
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);

  const output = new URL(deployment.outputDirectory + "/", root);
  const page = await readFile(new URL("index.html", output), "utf8");
  assert.match(page, /id="root"/);
  const assets = new URL("assets/", output);
  const scripts = (await readdir(assets)).filter((name) =>
    name.endsWith(".js"),
  );
  const bundles = await Promise.all(
    scripts.map((name) => readFile(new URL(name, assets), "utf8")),
  );
  assert.ok(bundles.some((chunk) => chunk.includes(apiOrigin)));
  assert.ok(
    bundles.every(
      (chunk) => !chunk.includes("mindclash-editorial-private-sentinel"),
    ),
  );

  const web = new URL("apps/web/", root);
  const require = createRequire(new URL("package.json", web));
  const { preview } = await import(pathToFileURL(require.resolve("vite")).href);
  const server = await preview({
    root: fileURLToPath(web),
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  });
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.httpServer.address().port;
  for (const path of ["/training", "/profile/example", "/universe/geografie"]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.equal(await response.text(), page, path);
  }
  const asset = await fetch(base + "/assets/" + scripts[0]);
  assert.equal(asset.status, 200);
  assert.equal(await asset.text(), bundles[0]);
  const privatePath = await fetch(
    base + "/content/questions/" + fixture.pathname.split("/").at(-1),
  );
  assert.doesNotMatch(
    await privatePath.text(),
    /mindclash-editorial-private-sentinel/,
  );
});

test("hosted browser policy restricts scripts, framing and API destinations", async () => {
  const { webHeaders } = await import("../vercel.ts");
  const headers = (origin) =>
    Object.fromEntries(
      webHeaders(origin).map(({ key, value }) => [key, value]),
    );
  assert.equal(deployment.headers[0].source, "/(.*)");
  assert.deepEqual(
    deployment.headers[0].headers,
    webHeaders(process.env.VITE_API_URL ?? "same-origin"),
  );
  const local = headers("same-origin");
  assert.equal(local["Referrer-Policy"], "no-referrer");
  assert.equal(local["X-Frame-Options"], "DENY");
  assert.equal(local["X-Content-Type-Options"], "nosniff");
  const directives = local["Content-Security-Policy"].split("; ");
  for (const rule of [
    "default-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "script-src 'self'",
    "form-action 'self'",
    "connect-src 'self'",
  ])
    assert.ok(directives.includes(rule), rule);
  const external = headers(apiOrigin + ":8443")["Content-Security-Policy"];
  assert.ok(
    external
      .split("; ")
      .includes(
        "connect-src 'self' https://api.mindclash.example:8443 wss://api.mindclash.example:8443",
      ),
  );
  for (const invalid of [
    "http://localhost",
    "https://*.example",
    apiOrigin + "/v1",
    "https://account@api.example",
  ])
    assert.throws(() => webHeaders(invalid), /public HTTPS origin/);
});

test("Vite checks public assets before dev and build, including nested files and links", async (t) => {
  const fixture = await mkdtemp(join(tmpdir(), "mindclash-public-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  const web = new URL("apps/web/", root);
  const require = createRequire(new URL("package.json", web));
  const { resolveConfig } = await import(
    pathToFileURL(require.resolve("vite")).href
  );
  const nested = join(fixture, "media");
  await mkdir(nested);
  await writeFile(join(nested, "cover.webp"), "fixture");
  const options = { root: fileURLToPath(web), publicDir: fixture };
  await resolveConfig(options, "build");
  for (const file of [
    ".env",
    ".hidden.png",
    "credentials.key",
    "questions.json",
    "script.js",
  ]) {
    const path = join(nested, file);
    await writeFile(path, "fixture");
    for (const command of ["serve", "build"])
      await assert.rejects(
        resolveConfig(options, command),
        /Unexpected public asset/,
      );
    await unlink(path);
  }
  await symlink(nested, join(fixture, "linked"), "junction");
  await assert.rejects(
    resolveConfig(options, "build"),
    /Unexpected public asset/,
  );
});

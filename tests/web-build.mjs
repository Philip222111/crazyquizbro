import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { test } from "node:test";

const root = new URL("../", import.meta.url);
const deployment = JSON.parse(
  await readFile(new URL("vercel.json", root), "utf8"),
);
const apiOrigin = "https://api.mindclash.example";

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
        source === "/(.*)" && destination === "/index.html",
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
  const bundles = await Promise.all(
    (await readdir(assets))
      .filter((name) => name.endsWith(".js"))
      .map((name) => readFile(new URL(name, assets), "utf8")),
  );
  assert.ok(bundles.some((chunk) => chunk.includes(apiOrigin)));
  assert.ok(
    bundles.every(
      (chunk) => !chunk.includes("mindclash-editorial-private-sentinel"),
    ),
  );
});

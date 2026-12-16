import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { worldBankTestFixture } from "./world-bank-fixture.mjs";
import { contentLocales, worlds } from "../scripts/question-content.mjs";

const web = new URL("../apps/web/", import.meta.url);
const require = createRequire(new URL("package.json", web));
const { createServer } = await import(
  pathToFileURL(require.resolve("vite")).href
);
const port = Number(process.env.WORLD_PREVIEW_PORT ?? 5175);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535);
const origin = "http://127.0.0.1:" + port;
const teardown = [];
const lifecycle = {
  after(work) {
    teardown.push(work);
  },
};
const root = process.env.ORDERED_BANK_TEST_ROOT;
assert.ok(root, "Set ORDERED_BANK_TEST_ROOT to the private world bank");
const stopped = new Promise((resolve) => {
  process.once("SIGINT", resolve);
  process.once("SIGTERM", resolve);
});
try {
  const full = process.env.WORLD_PREVIEW_FULL === "1";
  const { env, localizedQuestions, publishTestQuestion, seedPreview } =
    await worldBankTestFixture(lifecycle, root, "en", origin, {
      TRAINING_ENABLED: "true",
      CORE_MULTIPLAYER_ENABLED: process.env.WORLD_PREVIEW_ONLINE === "1" ? "true" : "false",
      RATE_LIMIT_MAX: "1200",
    });
  // The editorial fixture creates this empty category for unrelated authoring tests.
  await env.database.db.category.delete({ where: { slug: "editorial-test" } });
  for (const language of contentLocales) {
    const candidates = localizedQuestions(language);
    for (const world of worlds.keys()) {
      const pool = candidates.filter(
        ({ identity }) => identity.world === world,
      );
      assert.ok(pool.length >= 5, world);
      if (full) {
        for (let i = 0; i < pool.length; i += 500)
          await seedPreview(pool.slice(i, i + 500));
        console.log(language, world, pool.length);
        continue;
      }
      for (let i = 0; i < 5; i++)
        await publishTestQuestion(
          pool[Math.floor(((pool.length - 1) * i) / 4)],
        );
    }
    console.log(language, "ready");
  }
  process.env.VITE_API_URL = env.server.base;
  const server = await createServer({
    root: fileURLToPath(web),
    server: { host: "127.0.0.1", port, strictPort: true },
    plugins: [
      {
        name: "isolated-preview",
        transformIndexHtml() {
          return [
            {
              tag: "div",
              attrs: {
                role: "status",
                style:
                  "background:#462766;color:#fff;padding:.4rem;text-align:center;font:600 14px system-ui",
              },
              children:
                "TEST · Drafts / Entwürfe / Brouillons / Bozze / Borradores / Rascunhos · " +
                (full ? "24 × 6" : "5 × 24 × 6"),
              injectTo: "body-prepend",
            },
          ];
        },
      },
    ],
  });
  lifecycle.after(() => server.close());
  await server.listen();
  console.log(origin + "/universe");
  await stopped;
} finally {
  for (const cleanup of teardown.reverse()) await cleanup();
}

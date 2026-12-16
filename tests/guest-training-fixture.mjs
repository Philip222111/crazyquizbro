import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { authEnvironment } from "./auth-fixture.mjs";
import { editorialFixture } from "./question-fixture.mjs";
import { publishFixture, subcategory } from "./game-engine-fixture.mjs";

export async function guestTraining(t, port, origin, languages = ["en"]) {
  const env = await authEnvironment(t, origin, {
    TRAINING_ENABLED: "true",
    RATE_LIMIT_MAX: "600",
  });
  const { editor, admin, category } = await editorialFixture(env, origin, "en");
  const db = env.database.db;
  const topic = await subcategory(db, category.id);
  for (const language of languages)
    for (let i = 1; i <= 6; i++)
      await publishFixture(db, editor, admin, topic.id, {
        language,
        text: "Isolated test " + language + " " + i + "?",
      });
  const web = new URL("../apps/web/", import.meta.url);
  const require = createRequire(new URL("package.json", web));
  const { createServer } = await import(
    pathToFileURL(require.resolve("vite")).href
  );
  const server = await createServer({
    root: fileURLToPath(web),
    define: { "import.meta.env.VITE_API_URL": JSON.stringify(env.server.base) },
    server: { host: "127.0.0.1", port, strictPort: true },
  });
  t.after(() => server.close());
  await server.listen();
}

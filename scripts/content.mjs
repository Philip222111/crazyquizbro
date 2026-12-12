import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import {
  questionExchangeBytes,
  questionExchangeLimit,
} from "../packages/shared/dist/question-exchange.js";
import { inspectContent, makeBatches } from "./question-content.mjs";

function localOrigin(value) {
  const url = new URL(value);
  if (
    url.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.href !== url.origin + "/"
  )
    throw new Error(
      "Content-Import erwartet einen lokalen HTTP-Origin ohne Pfad.",
    );
  return url.origin;
}

export async function runImport(
  rows,
  { api, origin, cookie, confirm = false },
) {
  const target = localOrigin(api);
  const web = localOrigin(origin);
  if (!cookie) throw new Error("CONTENT_ADMIN_COOKIE fehlt.");
  let itemCount = 0;
  async function request(path, body) {
    for (let attempt = 0; ; attempt++) {
      const response = await fetch(target + path, {
        method: body ? "POST" : "GET",
        redirect: "error",
        signal: AbortSignal.timeout(20000),
        headers: body
          ? {
              Origin: web,
              Cookie: cookie,
              "X-Mindclash-Auth": "1",
              "Content-Type": "application/json",
            }
          : {},
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      // A confirm body carries its original batchId through every retry. The
      // server reconciles a previously committed batch before writing again.
      if (response.status === 503 && attempt < 3) {
        await response.arrayBuffer();
        await delay(500 * 2 ** attempt);
        continue;
      }
      if (response.status === 429 && attempt < 3) {
        const header = response.headers.get("retry-after");
        const seconds = header && /^\d+$/.test(header) ? Number(header) : 900;
        if (seconds > 3600)
          throw Error("Import rate limit requires a later retry.");
        await response.arrayBuffer();
        console.info("Import rate limit; retrying in %d seconds.", seconds + 1);
        await delay((seconds + 1) * 1000);
        continue;
      }
      if (!response.ok)
        throw new Error("Import-API " + response.status + " bei " + path + ".");
      return (await response.json()).data;
    }
  }
  const tree = await request("/api/v1/categories/tree?depth=2");
  const ids = new Map(
    tree.flatMap((world) =>
      world.children.map((category) => [category.slug, category.id]),
    ),
  );
  const batches = makeBatches(
    rows,
    ids,
    questionExchangeLimit,
    questionExchangeBytes,
  );
  const results = [];
  const base = "/api/v1/admin/questions/import/";
  const start = performance.now();
  for (const batch of batches) {
    const preview = await request(base + "preview", batch);
    if (
      !Array.isArray(preview?.rows) ||
      preview.rows.length !== batch.content.length ||
      !preview.rows.every(
        (row, index) =>
          row?.index === index &&
          typeof row.valid === "boolean" &&
          (!row.valid ||
            (row.key === batch.content[index].key &&
              ["create", "revise", "skip"].includes(row.action))),
      )
    ) {
      throw new Error("Unvollständige oder widersprüchliche Importvorschau.");
    }
    results.push(
      ...preview.rows.map(({ key, action, issues, valid }) => ({
        key,
        action,
        issues,
        valid,
      })),
    );
  }
  const previewMs = performance.now() - start;
  if (!results.every((row) => row.valid) || !confirm)
    return {
      target,
      confirmed: false,
      itemCount,
      batches: batches.length,
      results,
      previewMs,
    };
  const confirmStart = performance.now();
  // Repeated clean imports use preview only. The server repeats the checks
  // transactionally for every batch that actually needs a write.
  let committedBatches = 0;
  let cursor = 0;
  try {
    for (const batch of batches) {
      const planned = results.slice(cursor, cursor + batch.questions.length);
      cursor += batch.questions.length;
      if (planned.every((row) => row.action === "skip")) continue;
      const result = await request(base + "confirm", {
        ...batch,
        batchId: randomUUID(),
        reason: "Versioniertes Content-Paket",
      });
      itemCount += result.items.filter((item) => item.action !== "skip").length;
      committedBatches++;
    }
  } catch (error) {
    throw new Error(
      "Import nach " +
        committedBatches +
        " bestätigten Batches unterbrochen. " +
        "Eine Wiederholung prüft den Zielbestand erneut. " +
        error.message,
    );
  }
  return {
    target,
    confirmed: true,
    itemCount,
    batches: batches.length,
    results,
    previewMs,
    confirmMs: performance.now() - confirmStart,
  };
}

async function main() {
  const [command, root, world] = process.argv.slice(2);
  if (
    !root ||
    ![
      "validate",
      "manifest",
      "report",
      "duplicates",
      "dry-run",
      "import",
    ].includes(command)
  )
    throw new Error(
      "Aufruf: node scripts/content.mjs <Befehl> <Paketordner> [Wissenswelt]",
    );
  const { rows, ...report } = await inspectContent(root, {
    checkManifest: command !== "manifest",
  });
  const errors = report.issues.filter((issue) => issue.level === "error");
  if (command === "manifest" && !errors.length)
    await writeFile(
      join(root, "manifest.json"),
      JSON.stringify(report.manifest, null, 2) + "\n",
    );
  if (command === "duplicates")
    report.issues = report.issues.filter(({ code }) =>
      /DUPLICATE|SAME_OPTIONS|SIMILAR_TEXT/.test(code),
    );
  console.log(JSON.stringify(report, null, 2));
  if (errors.length) {
    process.exitCode = 1;
    return;
  }
  if (command === "dry-run" || command === "import") {
    if (process.env.NODE_ENV === "production")
      throw new Error(
        "Der lokale CLI-Import ist im Produktionsmodus deaktiviert.",
      );
    const selection = world
      ? rows.filter((row) => row.identity.world === world)
      : rows;
    if (!selection.length)
      throw new Error("Keine Fragen für die gewählte Wissenswelt.");
    const result = await runImport(selection, {
      api: process.env.CONTENT_API_URL,
      origin: process.env.CONTENT_WEB_ORIGIN,
      cookie: process.env.CONTENT_ADMIN_COOKIE,
      confirm: command === "import",
    });
    console.log(JSON.stringify(result, null, 2));
    if (result.results.some((row) => !row.valid)) process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });

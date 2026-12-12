import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { inspectContent, makeBatches } from "../scripts/question-content.mjs";
import { runImport } from "../scripts/content.mjs";
import { draftFor } from "./question-draft-fixture.mjs";

function sample() {
  const draft = draftFor(
    undefined,
    "Welche markierte Testoption dient der Paketprüfung?",
  );
  delete draft.categoryId;
  return {
    schemaVersion: 1,
    packageVersion: "1.0.0",
    world: "geografie",
    language: "de-ch",
    origin: "CODEX",
    questions: [
      {
        identity: {
          key: "de.geografie.pakettest",
          revision: 1,
          world: "geografie",
          category: "geografie-laender",
        },
        draft: {
          ...draft,
          language: "de-ch",
          sources: draft.sources.map((source) => ({
            ...source,
            status: "TO_CHECK",
          })),
          solution: {
            ...draft.solution,
            options: [
              ...draft.solution.options,
              { text: "Dritte Option", correct: false },
              { text: "Vierte Option", correct: false },
            ],
          },
        },
      },
    ],
  };
}

async function workspace(t) {
  const root = await mkdtemp(join(tmpdir(), "mindclash-content-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, "de"));
  return {
    root,
    save: (value) =>
      writeFile(
        join(root, "de", "geografie.json"),
        typeof value === "string" ? value : JSON.stringify(value),
      ),
  };
}

test("content validates offline, checks manifest and reports measured coverage", async (t) => {
  const { root, save } = await workspace(t);
  await save(sample());
  const report = await inspectContent(root, { checkManifest: false });
  assert.deepEqual(report.issues, []);
  assert.equal(
    report.statistics.byWorld.geografie.categories["geografie-laender"],
    1,
  );
  assert.equal(
    report.statistics.byWorld.geografie.categories["geografie-staedte"],
    0,
  );
  assert.equal(report.statistics.difficulty.EASY, 1);
  assert.equal(report.statistics.editorial.PUBLISHED, 0);
  assert.equal(report.statistics.releaseBlocked, 1);
  assert.equal((await inspectContent(root)).issues[0].code, "MANIFEST");
  await writeFile(join(root, "manifest.json"), JSON.stringify(report.manifest));
  assert.deepEqual((await inspectContent(root)).issues, []);
  const batches = makeBatches(
    report.rows,
    new Map([["geografie-laender", "test-id"]]),
    20,
    28000,
  );
  assert.equal(batches[0].questions[0].categoryId, "test-id");
  assert.equal(batches[0].content[0].revision, 1);
  assert.throws(() => makeBatches(report.rows, new Map(), 20, 28000));
  assert.throws(() =>
    makeBatches(
      report.rows,
      new Map([["geografie-laender", "test-id"]]),
      20,
      30,
    ),
  );
});

test("content rejects malformed packages, identity, answer definitions and currency", async (t) => {
  const { root, save } = await workspace(t);
  await save("[");
  assert.ok(
    (await inspectContent(root)).issues.some(
      (issue) => issue.code === "PACKAGE_JSON",
    ),
  );
  const bad = [
    ["explanation", ""],
    ["difficulty", "IMPOSSIBLE"],
    ["solution", { format: "UNKNOWN" }],
    ["solution", { format: "NUMBER", value: "1" }],
    ["solution", { format: "ORDER", items: ["A", "A"] }],
    ["solution", { format: "MATCHING", left: [], right: [], pairs: [] }],
    ["currency", { nextReview: "2026-02-30", validUntil: "2027-01-01" }],
    ["currency", { nextReview: "2026-04-30" }],
  ];
  for (const [field, value] of bad) {
    const file = sample();
    file.questions[0].draft[field] = value;
    await save(file);
    assert.ok(
      (await inspectContent(root)).issues.some(
        (issue) => issue.code === "DRAFT_CONTRACT",
      ),
      field,
    );
  }
  for (const category of ["unknown-category", "geschichte-antike"]) {
    const file = sample();
    file.questions[0].identity.category = category;
    await save(file);
    assert.ok(
      (await inspectContent(root)).issues.some(
        (issue) => issue.code === "CATEGORY",
      ),
    );
  }
  for (const variant of ["duplicated", "missing", "multiple"]) {
    const file = sample();
    const options = file.questions[0].draft.solution.options;
    if (variant === "duplicated") options[1].text = options[0].text;
    if (variant === "missing") options[0].correct = false;
    if (variant === "multiple") options[1].correct = true;
    await save(file);
    assert.ok(
      (await inspectContent(root)).issues.some(
        (issue) => issue.code === "DRAFT_CONTRACT",
      ),
    );
  }
});

test("content detects duplicate IDs and exact text with shuffled options", async (t) => {
  const { root, save } = await workspace(t);
  const file = sample();
  const repeat = structuredClone(file.questions[0]);
  repeat.draft.text = repeat.draft.text.replace("?", "!");
  repeat.draft.solution.options.reverse();
  file.questions.push(repeat);
  await save(file);
  const { issues } = await inspectContent(root, { checkManifest: false });
  assert.ok(issues.some((issue) => issue.code === "DUPLICATE_KEY"));
  assert.ok(issues.some((issue) => issue.code === "DUPLICATE_TEXT"));
  await assert.rejects(
    runImport([], {
      api: "https://example.org",
      origin: "http://localhost:5173",
      cookie: "test",
    }),
    /lokalen HTTP-Origin/,
  );
});

test("offline audit streams every similar-text and equal-option pair", async (t) => {
  const { root, save } = await workspace(t);
  const file = sample();
  const template = file.questions[0];
  file.questions = ["eins", "zwei", "drei"].map((word) => {
    const item = structuredClone(template);
    item.identity.key += "-" + word;
    item.draft.text =
      "Woran erkennt man beim wiederholten Vergleich dieser isolierten künstlichen Redaktionstexte die Variante " +
      word +
      "?";
    return item;
  });
  await save(file);
  const pairs = { SIMILAR_TEXT: [], SAME_OPTIONS: [] };
  const audited = await inspectContent(root, {
    checkManifest: false,
    onCandidatePair: (type, left, right) => pairs[type].push([left, right]),
  });
  const normal = await inspectContent(root, { checkManifest: false });
  assert.deepEqual(audited.issues, normal.issues);
  const [a, b, c] = file.questions.map((item) => item.identity.key);
  for (const entries of Object.values(pairs))
    assert.deepEqual(entries, [
      [a, b],
      [a, c],
      [b, c],
    ]);
});

test("import refuses incomplete previews before confirming any batch", async (t) => {
  const [row] = sample().questions;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    calls.push(url);
    const data = url.includes("/categories/tree")
      ? [{ children: [{ slug: row.identity.category, id: "test" }] }]
      : { rows: [] };
    return Response.json({ data });
  });
  await assert.rejects(
    runImport([row], {
      api: "http://localhost:3000",
      origin: "http://localhost:5173",
      cookie: "fixture",
      confirm: true,
    }),
    /Importvorschau/,
  );
  assert.equal(calls.length, 2);
  assert.ok(calls.at(-1).endsWith("/preview"));
});

test("transient import confirmation retries reuse the same batch identity", async (t) => {
  const [row] = sample().questions;
  const confirmations = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("depth=2"))
      return Response.json({
        data: [{ children: [{ slug: row.identity.category, id: "test" }] }],
      });
    if (url.endsWith("/preview"))
      return Response.json({
        data: {
          rows: [
            {
              index: 0,
              key: row.identity.key,
              valid: true,
              action: "create",
              issues: [],
            },
          ],
        },
      });
    assert.ok(url.endsWith("/confirm"));
    confirmations.push(JSON.parse(options.body));
    return confirmations.length === 1
      ? new Response(null, { status: 503 })
      : Response.json({
          data: { items: [{ action: "create" }], replayed: true },
        });
  });
  const result = await runImport([row], {
    api: "http://localhost:3000",
    origin: "http://localhost:5173",
    cookie: "fixture",
    confirm: true,
  });
  assert.equal(result.itemCount, 1);
  assert.equal(confirmations.length, 2);
  assert.match(confirmations[0].batchId, /^[0-9a-f-]{36}$/);
  assert.deepEqual(confirmations[0], confirmations[1]);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { readLiteralRows } from "../scripts/content-importers/open-quiz-bank/source.mjs";
import {
  adapt,
  mathFact,
} from "../scripts/content-importers/open-quiz-bank/adapt.mjs";
import { groupCapitals } from "../scripts/content-importers/open-quiz-bank/capitals.mjs";
import { writePackages } from "../scripts/content-importers/packages.mjs";
import {
  factQuery,
  readSnapshotRow,
} from "../scripts/content-importers/wikidata/qlever-snapshot.mjs";
import { localizedDrafts } from "../scripts/content-importers/wikidata/qlever-build.mjs";
import { families } from "../scripts/content-importers/wikidata/world-families.mjs";
import {
  contentLocales,
  inspectContent,
  worldFileSchemaVersion,
} from "../scripts/question-content.mjs";

test("Wikidata imports bind type filters and attribute each answer to its exact source revision", () => {
  const country = factQuery(families.tennisPlayer, 100);
  assert.ok(country.includes("?subject wdt:P106 wd:Q10833314."));
  assert.match(country, /FILTER\(\?subject != \?value\)/);
  const dates = factQuery(families.novelYear, 100);
  assert.ok(dates.includes("?subject wdt:P7937 wd:Q8261."));
  assert.ok(dates.includes("FILTER(?precision >= 9"));
  assert.doesNotMatch(dates, /FILTER\(\?subject != \?value\)/);

  const bindings = {
    subject: { value: "http://www.wikidata.org/entity/Q900001" },
    statement: {
      value:
        "http://www.wikidata.org/entity/statement/Q900001-00000000-0000-4000-8000-000000000123",
    },
    revision: { value: "101" },
    links: { value: "70" },
    year: { value: "1834" },
    ...Object.fromEntries(
      contentLocales.map((locale) => [
        "s" + locale,
        { value: "Test Novel " + locale },
      ]),
    ),
  };
  const fact = readSnapshotRow(bindings, families.novelYear);
  assert.ok(fact);
  const mismatched = {
    ...bindings,
    subject: { value: "http://www.wikidata.org/entity/Q900002" },
  };
  assert.equal(readSnapshotRow(mismatched, families.novelYear), undefined);
  const drafts = localizedDrafts(fact, [], families.novelYear, "2026-12-14");
  assert.deepEqual(
    drafts.map(({ draft }) => draft.language),
    contentLocales,
  );
  const { canonicalId, answerIds } = drafts[0].draft.international;
  for (const { draft } of drafts) {
    assert.equal(draft.international.canonicalId, canonicalId);
    assert.deepEqual(draft.international.answerIds, answerIds);
    assert.equal(draft.international.provenance.version, "101");
    assert.equal(draft.international.provenance.reference, fact.statement);
    assert.deepEqual(
      draft.solution.options
        .filter(({ correct }) => correct)
        .map(({ text }) => text),
      ["1834"],
    );
    assert.equal(
      new Set(draft.solution.options.map(({ text }) => text)).size,
      4,
    );
    assert.ok(!draft.text.includes("1834"));
  }
});

// Synthetic data only. The package fixtures explicitly differ from the private selection.
const sample = (fields = {}) => ({
  path: "src/data/en/math.ts",
  language: "en",
  category: "math",
  generatedPath: "data/en/generated/math.ts",
  record: {
    id: "en-math-synthetic-63",
    lang: "en",
    prompt: "What is 17 × 21?",
    answer: "357",
    distractors: ["317", "375", "407"],
    difficulty: 4,
    ...fields,
  },
});
const data = () => adapt({ rows: [sample()] }, {}, "2026-12-09").rows;

test("upstream literal parser never runs imported code", () => {
  assert.equal(
    readLiteralRows(
      "import type {T} from './x'; export const QUESTIONS: T[]=[{ id:'fixture', n:2, list:['label'] }];",
    )[0].list[0],
    "label",
  );
  for (const source of [
    "export const QUESTIONS = fetch('x')",
    "export const QUESTIONS = [{id: sideEffect()}]",
    "export const QUESTIONS = [ {...other} ]",
    "export const QUESTIONS = [{id:'a',id:'b'}]",
  ])
    assert.throws(() => readLiteralRows(source));
});
test("predicate conversion verifies answers, deduplicates inverses, rejects unsupported source categories and lineage", () => {
  const unknown = { ...sample(), generatedPath: null };
  const wrong = sample({ id: "en-math-synthetic-bad", answer: "99" });
  const duplicate = sample({
    id: "en-math-synthetic-dupe",
    prompt: "What is 21 × 17?",
  });
  const result = adapt(
    {
      rows: [
        { ...unknown, record: { ...unknown.record, id: "en-math-old" } },
        wrong,
        sample(),
        duplicate,
      ],
    },
    {},
    "2026-12-09",
  );
  assert.equal(result.accepted.length, 1);
  assert.equal(result.rows.length, 6);
  assert.deepEqual(result.excluded, {
    outsideVerifiedGeneratedLineage: 1,
    outsideVerifiedTemplates: 1,
    duplicateCanonicalFact: 1,
  });
  assert.deepEqual(data(), result.rows);
  assert.equal(
    new Set(result.rows.map((r) => r.draft.international.canonicalId)).size,
    1,
  );
  assert.equal(result.rows[0].draft.difficulty, "HARD");
  assert.ok(
    result.rows.every((r) =>
      r.draft.sources.every((s) => s.status === "TO_CHECK"),
    ),
  );
  assert.equal(mathFact("What is 900 × 900?"), undefined);
  assert.equal(
    mathFact("Which number does the Roman numeral IL represent?"),
    undefined,
  );
});
test("Wikidata enrichment excludes ambiguous capitals and incomplete language labels", () => {
  const row = (lang, city = "Q9000002") => ({
    country: { value: "http://www.wikidata.org/entity/Q9000001" },
    iso: { value: "AG" },
    rev: { value: "1" },
    capital: { value: "http://www.wikidata.org/entity/" + city },
    cityrev: { value: "2" },
    city: { value: "Synthetic fixture " + lang },
    lang: { value: lang },
  });
  const all = ["en", "de", "fr", "it", "es", "pt"].map((l) => row(l));
  assert.equal(groupCapitals(all).length, 1);
  assert.equal(groupCapitals(all.slice(1)).length, 0);
  assert.equal(groupCapitals([...all, row("en", "Q9000003")]).length, 0);
});
test("international package validator detects divergent correct identities, missing versions and a changed manifest", async (t) => {
  const temp = await mkdtemp(join(tmpdir(), "mindclash-content-fixture-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const path = join(temp, "generated");
  const first = await writePackages(path, data(), "OPEN_QUIZ_BANK");
  assert.equal(first.manifest.canonicalCount, 1);
  assert.equal(first.manifest.questionCount, 6);
  assert.deepEqual(
    first.manifest,
    (await writePackages(path, data(), "OPEN_QUIZ_BANK")).manifest,
  );
  const file = join(path, "fr", "mathematik.json");
  const pkg = JSON.parse(await readFile(file, "utf8"));
  const options = pkg.questions[0].draft.solution.options;
  const yes = options.find((o) => o.correct);
  const no = options.find((o) => !o.correct);
  yes.correct = false;
  no.correct = true;
  await writeFile(file, JSON.stringify(pkg));
  const report = await inspectContent(path);
  assert.ok(report.issues.some((i) => i.code === "CANONICAL_MISMATCH"));
  assert.ok(report.issues.some((i) => i.code === "MANIFEST"));
  await assert.rejects(
    writePackages(path, data(), "OPEN_QUIZ_BANK"),
    /different content/,
  );
  await rm(file);
  assert.ok(
    (await inspectContent(path)).issues.some(
      (i) => i.code === "INCOMPLETE_LANGUAGES",
    ),
  );
});

test("one world file preserves language identities and is bound to its manifest", async (t) => {
  const temp = await mkdtemp(join(tmpdir(), "mindclash-world-file-"));
  t.after(() => rm(temp, { recursive: true, force: true }));
  await mkdir(join(temp, "worlds"));
  const filename = join(temp, "worlds", "mathematik.json");
  const pkg = {
    schemaVersion: worldFileSchemaVersion,
    packageVersion: "1.0.0",
    world: "mathematik",
    questions: data(),
  };
  await writeFile(filename, JSON.stringify(pkg));
  const original = await inspectContent(temp, { checkManifest: false });
  assert.deepEqual(original.issues, []);
  assert.equal(original.manifest.canonicalCount, 1);
  assert.equal(original.manifest.questionCount, 6);
  assert.deepEqual(original.manifest.languages, [
    "en",
    "de",
    "fr",
    "it",
    "es",
    "pt",
  ]);
  assert.equal(original.manifest.packages[0].file, "worlds/mathematik.json");
  await writeFile(
    join(temp, "manifest.json"),
    JSON.stringify(original.manifest),
  );
  assert.deepEqual((await inspectContent(temp)).issues, []);
  pkg.questions.pop();
  await writeFile(filename, JSON.stringify(pkg));
  const modified = await inspectContent(temp);
  assert.ok(modified.issues.some((issue) => issue.code === "MANIFEST"));
  assert.ok(
    modified.issues.some((issue) => issue.code === "INCOMPLETE_LANGUAGES"),
  );
});

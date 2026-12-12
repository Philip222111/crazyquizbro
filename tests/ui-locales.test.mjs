import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

test("all six interface catalogs cover the same messages, interpolation markers, visible static labels and API error codes", () => {
  const script = fileURLToPath(
    new URL("../scripts/report-ui-locales.mjs", import.meta.url),
  );
  const report = JSON.parse(
    execFileSync(process.execPath, [script, "--summary"], { encoding: "utf8" }),
  );
  assert.deepEqual(report.locales, ["en", "de", "fr", "it", "es", "pt"]);
  assert.ok(report.messagesPerLocale > 0);
  assert.ok(report.apiCodes > 0);
  assert.deepEqual(report.apiCodesWithoutKey, []);
  assert.equal(report.jsx["literal-without-key"] ?? 0, 0);
  assert.equal(report.jsx["literal-bypasses-catalog"] ?? 0, 0);
  assert.equal(report.jsx["missing-form-field-label"] ?? 0, 0);
});

test("universe search, highlighting and sort order follow the active language", async () => {
  const { filterCatalog, highlight, indexCatalog, initialFilter } =
    await import("../apps/web/src/universe/catalog.ts");
  const nodes = (names) =>
    names.map((name) => ({
      id: name,
      name,
      slug: "fixture",
      description: "",
      parentId: null,
      children: [],
    }));
  const filter = (names, locale, query) =>
    filterCatalog(
      indexCatalog(nodes(names), locale).entries,
      { ...initialFilter, sort: "name", query },
      new Set(),
      locale,
    ).map((row) => row.node.name);
  assert.deepEqual(filter(["ñoño", "nube"], "es", ""), ["nube", "ñoño"]);
  assert.deepEqual(filter(["pingüino"], "es", "pinguino"), ["pingüino"]);
  assert.deepEqual(highlight("pingüino", "pinguino", "es"), [
    { text: "pingüino", marked: true },
  ]);
  assert.deepEqual(filter(["Küche"], "de", "kueche"), ["Küche"]);
  assert.deepEqual(highlight("Küche", "kue", "de"), [
    { text: "Kü", marked: true },
    { text: "che", marked: false },
  ]);
});

test("question drafts accept six supported primary languages and preserve regional releases", async () => {
  const { draftFor } = await import("./question-draft-fixture.mjs");
  const { validateQuestionDraft } =
    await import("../packages/shared/dist/question-validation.js");
  const draft = draftFor();
  for (const language of ["en", "de-CH", "fr", "it", "es", "pt-BR"]) {
    const parsed = validateQuestionDraft({ ...draft, language }, "en");
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.language, language.toLowerCase());
  }
  assert.equal(
    validateQuestionDraft({ ...draft, language: "nl" }, "de").success,
    false,
  );
  const messages = ["en", "de", "fr", "it", "es", "pt"].map(
    (locale) =>
      validateQuestionDraft({ ...draft, text: "" }, locale).error.issues[0]
        .message,
  );
  assert.equal(new Set(messages).size, 6);
});

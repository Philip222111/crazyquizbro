import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { briefExplanation as brief } from "../apps/web/src/match/briefExplanation.ts";

test("SHOW85 keeps supporting evidence when a short sentence only repeats the answer", () => {
  for (const locale of ["en", "de", "fr", "it", "es", "pt"]) {
    const title = "«Bravo!» → Mira. «Encore» → Leo.";
    assert.equal(brief(title, "Bravo!", locale, "?"), title);
    const route = "Pairs. Total outcomes from two independent draws. 3/9.";
    assert.equal(brief(route, "3/9", locale, "?"), route);
    assert.equal(
      brief("Alpha → Beta. Gamma → Delta.", "Beta", locale, "?"),
      "Alpha → Beta.",
    );
  }
});

test("Authored reasons retain dates, decimals and the relevant sentence", () => {
  assert.equal(
    brief(
      "Die Stadt wurde im 19. Jahrhundert gegründet. Mehr dazu im Archiv.",
      "19. Jahrhundert",
      "de",
      "Wann?",
    ),
    "Die Stadt wurde im 19. Jahrhundert gegründet.",
  );
  assert.equal(
    brief("0.75 × 4 = 3.", "3", "de", "Rechne."),
    "Der Rechenweg ergibt 0.75 × 4 = 3.",
  );
  assert.equal(brief("", "3", "de", "Rechne."), "");
});
test("A fact is explained in the language of the released question", () => {
  for (const [lang, relation, expected] of [
    ["de", "Hauptstadt", "ist die Hauptstadt"],
    ["en", "Capital", "is the capital"],
    ["fr", "Capitale", "est la capitale"],
    ["es", "Capital", "es la capital"],
    ["it", "Capitale", "è la capitale"],
    ["pt", "Capital", "é a capital"],
  ]) {
    const text = brief(
      "Testland · " + relation + ": Teststadt.",
      "Teststadt",
      lang,
      "?",
    );
    assert.ok(
      text.includes(expected) &&
        text.includes("Testland") &&
        text.includes("Teststadt"),
      text,
    );
  }
});
test("The mask explanation uses one-based positions for this solution", () => {
  const question = "■■□□□□□□ + □□□■■■■□";
  assert.match(brief("Masken · ■■□■■■■□.", "■■□■■■■□", "de", question), /3, 8/);
  assert.match(
    brief("Masks · ■■■■■■■■.", "■■■■■■■■", "en", "■■■■■■■■ + □□□□□□□□"),
    /blocks the light/,
  );
});
test("The explanation includes both operations and the actual intermediate strip", () => {
  const reason = brief(
    "□■■□ → ■□□■ → □□■■.",
    "□□■■",
    "en",
    "Start □■■□. First swap colours, then rotate left. Result?",
  );
  assert.equal(
    reason,
    "First swap colours to get ■□□■, then rotate left to get □□■■.",
  );
});
const product = "12 × 34 = 12 × (30 + 4) = 360 + 48 = 408.";
test("A released distributive expansion explains both partial products in all languages", () => {
  for (const [language, verb] of Object.entries({
    de: "Zerlege",
    en: "Split",
    fr: "Décompose",
    it: "Scomponi",
    es: "Descompón",
    pt: "Decompõe",
  })) {
    const result = brief(product, "408", language, "Synthetic example");
    assert.ok(result.startsWith(verb + " 34 "));
    assert.ok(result.includes("30 + 4"));
    assert.ok(result.endsWith("12 × 30 = 360, 12 × 4 = 48, 360 + 48 = 408."));
    assert.ok(result.length <= 180);
  }
});

test("Incomplete or contradictory products keep their source and never use prompt operands", () => {
  for (const [raw, answer] of [
    ["", "408"],
    [product, ""],
    [product, "409"],
    [product.replace("12 × (", "13 × ("), "408"],
    [product.replace("30 + 4", "29 + 4"), "408"],
    [product.replace("360 + 48", "359 + 49"), "408"],
    [product.replace("408.", "409."), "409"],
    [product.slice(0, -5), "408"],
    [product + " Keep the note.", "408"],
    ["1000 × 2 = 1000 × (1 + 1) = 1000 + 1000 = 2000.", "2000"],
  ])
    assert.equal(brief(raw, answer, "en", product), raw);
});

const root = process.env.BALANCED_BANK_TEST_ROOT;
test(
  "Each of six draft languages has 24000 nonempty concise reveals",
  { skip: !root },
  () => {
    const totals = { de: 0, en: 0, es: 0, fr: 0, it: 0, pt: 0 };
    const worlds = join(root, "worlds");
    const products = new Map();
    for (const file of readdirSync(worlds).filter((name) =>
      name.endsWith(".json"),
    )) {
      for (const { draft } of JSON.parse(
        readFileSync(join(worlds, file), "utf8"),
      ).questions) {
        const correct = draft.solution.options.find((option) => option.correct);
        const reason = brief(
          draft.explanation,
          correct.text,
          draft.language,
          draft.text,
        );
        const expansion = draft.explanation.match(
          /^(\d+) × \d+ = \d+ × \((\d+) \+ (\d+)\) = (\d+) \+ (\d+) = (\d+)\.$/u,
        );
        if (expansion) {
          const [, a, left, right, x, y, total] = expansion;
          assert.ok(
            reason.endsWith(
              `${a} × ${left} = ${x}, ${a} × ${right} = ${y}, ${x} + ${y} = ${total}.`,
            ),
          );
          const key = draft.international.canonicalId;
          if (!products.has(key))
            products.set(key, { languages: new Set(), equations: new Set() });
          products.get(key).languages.add(draft.language);
          products.get(key).equations.add(draft.explanation);
        }
        // Avoid printing private solution content in test logs.
        assert.ok(
          reason.trim().length > 0 &&
            reason.length <= 180 &&
            !reason.includes("undefined"),
        );
        totals[draft.language]++;
      }
    }
    assert.deepEqual(Object.values(totals), Array(6).fill(24000));
    assert.equal(products.size, 19);
    for (const { languages, equations } of products.values()) {
      assert.equal(languages.size, 6);
      assert.equal(equations.size, 1);
    }
  },
);

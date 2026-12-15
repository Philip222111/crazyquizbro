import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { briefExplanation as brief } from "../apps/web/src/match/briefExplanation.ts";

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
const root = process.env.BALANCED_BANK_TEST_ROOT;
test(
  "Each of six draft languages has 24000 nonempty concise reveals",
  { skip: !root },
  () => {
    const totals = { de: 0, en: 0, es: 0, fr: 0, it: 0, pt: 0 };
    const worlds = join(root, "worlds");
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
  },
);

import assert from "node:assert/strict";
import test from "node:test";
import { verifiedSteps, equation } from "../apps/web/src/match/calculation.ts";

test("Q3-050/096 Verified calculation steps survive edits in all six languages", () => {
  for (const prefix of [
    "Gesamtkosten",
    "Updated: revised sum",
    "Total corrigé",
    "Totale",
    "Importe revisado",
    "Valor total",
  ]) {
    const steps = verifiedSteps(prefix + ": 8 + 3 × 4 = 20.", "20");
    assert.deepEqual(
      steps.map((s) => s.kind),
      ["multiply", "add"],
    );
    assert.deepEqual(steps.map(equation), ["3 × 4 = 12", "8 + 12 = 20"]);
  }
  assert.deepEqual(verifiedSteps("(18 − 6) ÷ 4 + 2 = 5", "5").map(equation), [
    "18 − 6 = 12",
    "12 ÷ 4 = 3",
    "3 + 2 = 5",
  ]);
  assert.deepEqual(verifiedSteps("4 × (7 + 2 + 1) = 40", "40").map(equation), [
    "7 + 2 = 9",
    "9 + 1 = 10",
    "4 × 10 = 40",
  ]);
});
test("Wrong answers, malformed arithmetic, dates, partial evidence and fractional steps stay verbatim", () => {
  for (const raw of [
    "4 ÷ 0 + 1 = 5",
    "2 + 2 + 2 = 5",
    "1 ÷ 2 × 10 = 5",
    "1) + 2 + 2 = 5",
    "(1 + 2 + 2 = 5",
    "1 2 − 7 = 5",
    "1 + 4 = 5",
    "01.01.2026",
    "1+2+2=5. Extra",
    "1+2+2=05 kg",
    "2 + + 3 = 5",
    "3×(1+2)=9",
  ]) {
    assert.deepEqual(verifiedSteps(raw, "5"), [], raw);
  }
});

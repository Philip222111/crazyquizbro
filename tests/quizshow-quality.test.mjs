import assert from "node:assert/strict";
import test from "node:test";
import { blankPanel, panelResults } from "../scripts/quizshow-quality.mjs";

function sample() {
  const sheet = blankPanel();
  for (const p of sheet.panels) {
    p.samples = 2;
    p.chaptersAndLevelsCovered = true;
    for (const axis of Object.keys(p.scores)) p.scores[axis] = 8.5;
  }
  return sheet;
}
test("SHOW85 requires measured results per world, language and axis", () => {
  const empty = panelResults(blankPanel());
  assert.equal(empty.required, 144);
  assert.equal(empty.complete, 0);
  assert.equal(empty.met, false);
  assert.equal(empty.minima.fun, null);
  const sheet = sample();
  assert.equal(panelResults(sheet).met, true);
  for (const axis of Object.keys(sheet.panels[0].scores)) {
    const p = sheet.panels[0];
    p.scores[axis] = 8.499;
    const report = panelResults(sheet);
    assert.equal(report.met, false);
    assert.equal(report.below[0].axis, axis);
    p.scores[axis] = null;
    assert.equal(panelResults(sheet).complete, 143);
    p.scores[axis] = 10;
  }
  sheet.panels.at(-1).chaptersAndLevelsCovered = false;
  assert.equal(panelResults(sheet).met, false);
});
test("SHOW85 rejects stale, duplicate, malformed and identifying input", () => {
  for (const change of [
    (s) => (s.manifest = "other"),
    (s) => s.panels.pop(),
    (s) => (s.panels[0] = s.panels[1]),
    (s) => (s.panels[0].language = "xx"),
    (s) => (s.panels[0].samples = 0),
    (s) => (s.panels[0].account = "synthetic"),
    ...[NaN, 11, -1, "9", false].map(
      (value) => (s) => (s.panels[0].scores.fun = value),
    ),
  ]) {
    const s = sample();
    change(s);
    assert.throws(() => panelResults(s));
  }
});

import assert from "node:assert/strict";
import { showFrameSchema } from "../packages/shared/dist/quizshow.js";
import { publishFixture } from "./game-engine-fixture.mjs";

export async function publishQuizshowQuestions(db, editor, admin, categoryId) {
  for (const [difficulty, count] of [
    ["EASY", 10],
    ["MEDIUM", 10],
    ["HARD", 8],
    ["EXPERT", 2],
  ]) {
    for (let i = 0; i < count; i++)
      await publishFixture(db, editor, admin, categoryId, {
        difficulty,
        solution: {
          format: "MULTIPLE_CHOICE",
          options: [
            "Erste Option",
            "Zweite Option",
            "Dritte Option",
            "Vierte Option",
          ].map((text, index) => ({ text, correct: index === 0 })),
        },
      });
  }
}

// Advance the same persisted deadline as the scheduler. Inspect the public
// projection before the transition, including on untimed rounds.
export async function finishShowDraw(service, frame) {
  showFrameSchema.parse(frame);
  assert.equal(frame.phase, "QUESTION");
  assert.ok(frame.preparation);
  assert.equal(frame.question, null);
  assert.equal(frame.timer, null);
  assert.equal(frame.reveal, null);
  await service.advanceDue(new Date(frame.preparation.opensAt));
}

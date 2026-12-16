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

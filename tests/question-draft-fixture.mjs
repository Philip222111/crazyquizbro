import { randomUUID } from "node:crypto";

export function draftFor(
  categoryId = randomUUID(),
  text = "Welche Testantwort ist korrekt?",
) {
  return {
    schemaVersion: 1,
    text,
    categoryId,
    language: "de",
    difficulty: "EASY",
    explanation:
      "Die markierte Option wurde für die isolierte Prüfung definiert.",
    timeLimit: 25,
    hints: [],
    tags: ["Test"],
    notes: "Testdaten",
    currency: null,
    translationOf: null,
    sources: [
      {
        title: "Testreferenz",
        url: "https://example.org/reference",
        author: "Test",
        accessed: "2026-12-05",
        description: "Isolierter Testverweis",
        status: "CHECKED",
        note: "",
      },
    ],
    solution: {
      format: "MULTIPLE_CHOICE",
      options: [
        { text: "Erste Option", correct: true },
        { text: "Zweite Option", correct: false },
      ],
    },
  };
}

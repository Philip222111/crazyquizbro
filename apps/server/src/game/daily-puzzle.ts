import { createHash } from "node:crypto";
import type { DailyPuzzle, DailyReveal } from "@mindclash/shared/game";

// A practice question independent of rated content, wallets and accounts.
export function dailyPuzzle(now = Date.now()): {
  question: DailyPuzzle;
  reveal: DailyReveal;
} {
  const day = Math.floor(now / 86400000);
  const seed = createHash("sha256")
    .update("nova/" + day)
    .digest();
  const kind = (["collect", "share", "laps"] as const)[day % 3]!;
  const x = 4 + (seed[0]! % 12);
  const b = 3 + (seed[1]! % 7);
  const a = kind === "share" ? x * b : x;
  const value = kind === "share" ? x : kind === "laps" ? a * b + 5 : a * b;
  const equation = [
    a,
    kind === "share" ? "÷" : "×",
    b,
    kind === "laps" ? "+ 5 =" : "=",
    value,
  ].join(" ");
  const options = [
    value - 2,
    value + 3,
    kind === "laps" ? value - 5 : value + 1,
  ];
  const correct = seed[2]! % 4;
  options.splice(correct, 0, value);
  return {
    question: { day, kind, a, b, options },
    reveal: { correct, equation },
  };
}

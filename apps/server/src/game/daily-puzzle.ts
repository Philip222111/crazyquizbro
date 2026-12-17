import { createHash } from "node:crypto";
import type { DailyPuzzle, DailyReveal } from "@mindclash/shared/game";

// Sunday through Saturday, in UTC. Keep past puzzles stable, including the release day.
const weekly = [
  "doubling",
  "collect",
  "calendar",
  "queue",
  "share",
  "triangle",
  "laps",
] as const;
const startsAt = Date.UTC(2026, 11, 17);

function challenge(kind: DailyPuzzle["kind"], x: number, y: number) {
  switch (kind) {
    case "share":
      return { a: x * y, b: y, value: x, expression: x * y + " ÷ " + y };
    case "collect":
      return { a: x, b: y, value: x * y, expression: x + " × " + y };
    case "laps":
      return {
        a: x,
        b: y,
        value: x * y + 5,
        expression: x + " × " + y + " + 5",
      };
    case "calendar":
      return { a: x, b: y, value: x * 12 + y, expression: x + " × 12 + " + y };
    case "queue":
      return { a: x, b: y, value: x + 1 + y, expression: x + " + 1 + " + y };
    case "triangle": {
      const a = x * 5,
        b = y * 10;
      return { a, b, value: 180 - a - b, expression: "180 − " + a + " − " + b };
    }
    case "doubling": {
      const a = x * y;
      return { a, b: y, value: a - y, expression: a + " − " + y };
    }
  }
}

// A practice question independent of rated content, wallets and accounts.
export function dailyPuzzle(now = Date.now()): {
  question: DailyPuzzle;
  reveal: DailyReveal;
} {
  const day = Math.floor(now / 86400000);
  const seed = createHash("sha256")
    .update("nova/" + day)
    .digest();
  const legacy = now < startsAt;
  const kind = legacy
    ? (["collect", "share", "laps"] as const)[day % 3]!
    : weekly[new Date(now).getUTCDay()]!;
  const { a, b, value, expression } = challenge(
    kind,
    4 + (seed[0]! % 12),
    3 + (seed[1]! % 7),
  );
  const equation = expression + " = " + value;
  const scale = kind === "triangle" ? 5 : 1;
  const offsets = legacy
    ? [-2, 3, kind === "laps" ? -5 : 1]
    : [-2, 3, 1, -1, 2];
  if (!legacy) {
    for (let i = offsets.length - 1; i > 0; i--) {
      const j = seed[3 + i]! % (i + 1);
      [offsets[i], offsets[j]] = [offsets[j]!, offsets[i]!];
    }
  }
  const options = offsets.slice(0, 3).map((delta) => value + delta * scale);
  const correct = seed[2]! % 4;
  options.splice(correct, 0, value);
  return {
    question: { day, kind, a, b, options },
    reveal: { correct, equation },
  };
}

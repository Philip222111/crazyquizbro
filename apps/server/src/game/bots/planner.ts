import { createHmac } from "node:crypto";
import { questionDifficulties } from "@mindclash/shared/questions";
import type { BotSpec } from "./rules.js";

type Input = {
  key: string;
  root: string;
  difficulty: (typeof questionDifficulties)[number];
  answerMs: number;
  options: readonly { id: string; isCorrect: boolean }[];
};
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function planBot(bot: BotSpec, question: Input) {
  const bytes = createHmac("sha256", bot.seed).update(question.key).digest();
  const random = (index: number) => bytes.readUInt32BE(index * 4) / 2 ** 32;
  const level = questionDifficulties.indexOf(question.difficulty);
  const specialty = bot.behavior === "SPECIALIST" ? 1.25 : 1;
  const knowledge =
    (bot.strengths.includes(question.root)
      ? 0.09
      : bot.weaknesses.includes(question.root)
        ? -0.08
        : 0) * specialty;
  const base = bot.knowledge[level]!;
  const risk =
    bot.behavior === "SPEED_FOCUSED"
      ? -0.035
      : bot.behavior === "METHODICAL"
        ? 0.015
        : 0;
  const accuracy = clamp(
    base + knowledge + risk + (1 / question.options.length - 0.25) * (1 - base),
    0.12,
    0.993,
  );
  const tempo =
    bot.behavior === "SPEED_FOCUSED"
      ? -0.07
      : bot.behavior === "METHODICAL"
        ? 0.07
        : 0;
  const variation = (random(1) + random(2)) / 2;
  const ratio = clamp(
    bot.low +
      (bot.high - bot.low) * variation +
      level * 0.023 -
      knowledge * 0.55 +
      tempo,
    0.06,
    0.97,
  );
  const delay = Math.max(550, Math.floor(question.answerMs * ratio));
  const timeout =
    bot.timeout *
    (1 + level * 0.22 - knowledge * 2) *
    (question.answerMs <= 5000 ? 1.55 : 1);
  if (random(0) < timeout || delay >= question.answerMs) return null;
  const correct = random(3) < accuracy;
  const options = question.options.filter(
    (option) => option.isCorrect === correct,
  );
  return {
    delay,
    optionId: options[Math.floor(random(4) * options.length)]!.id,
  };
}

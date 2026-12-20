import type { Locale } from "@mindclash/shared";
import { gameCoins } from "@mindclash/shared/game";

const labels = {
  en: ["game", "games", "4–8 correct in 10 answers"],
  de: ["Partie", "Partien", "4–8 von 10 Antworten richtig"],
  fr: ["partie", "parties", "4 à 8 bonnes réponses sur 10"],
  it: ["partita", "partite", "4–8 risposte corrette su 10"],
  es: ["partida", "partidas", "4–8 aciertos en 10 respuestas"],
  pt: ["partida", "partidas", "4–8 respostas certas em 10"],
} satisfies Record<Locale, [string, string, string]>;

// Two full ten-answer rounds, as in the shop economy simulation. The upper
// score includes the mastery bonus. No personal performance data is needed.
const low = gameCoins(4, 6);
const high = gameCoins(8, 2);

export function shopEstimate(locale: Locale, missing: number) {
  const [one, many, assumption] = labels[locale];
  const min = Math.ceil(missing / high);
  const max = Math.ceil(missing / low);
  const format = new Intl.NumberFormat(locale);
  const range = (start: number, end: number) =>
    start === end
      ? format.format(start)
      : format.format(start) + "–" + format.format(end);
  return {
    games: "≈ " + range(min, max) + " " + (max === 1 ? one : many),
    coins: range(low, high),
    assumption,
  };
}

import type { Locale } from "@mindclash/shared";
import de from "./bots/de";
import en from "./bots/en";
import fr from "./bots/fr";
import it from "./bots/it";
import es from "./bots/es";
import pt from "./bots/pt";

type BotPhrase = keyof typeof de;
const catalogs: Record<Locale, Record<BotPhrase, string>> = {
  de,
  en,
  fr,
  it,
  es,
  pt,
};
export function botLabel(locale: Locale, source: string) {
  return Object.hasOwn(de, source)
    ? catalogs[locale][source as BotPhrase]
    : undefined;
}

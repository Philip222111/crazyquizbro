import { type Locale } from "@mindclash/shared";
import { botLabel } from "./bots";
import en from "./locales/en";
import de from "./locales/de";
import fr from "./locales/fr";
import it from "./locales/it";
import es from "./locales/es";
import pt from "./locales/pt";

export type Message = keyof typeof en;
const catalogs: Record<Locale, Record<Message, string>> = {
  en,
  de,
  fr,
  it,
  es,
  pt,
};
export const nativeNames: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  es: "Español",
  pt: "Português",
};
export function translate(
  locale: Locale,
  id: Message,
  values: Record<string, string | number> = {},
) {
  return catalogs[locale][id].replace(/\{(\w+)\}/g, (marker, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : marker,
  );
}

/** Resolve labels supplied by the platform's existing navigation and mode catalogs. */
export function translateLabel(locale: Locale, source: string) {
  return (
    botLabel(locale, source) ??
    (Object.hasOwn(en, source) ? translate(locale, source as Message) : source)
  );
}

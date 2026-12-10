import { type Locale } from "@mindclash/shared";
import { botLabel } from "./bots";
import en from "./locales/en";
export type Message = keyof typeof en;
type Catalog = Record<Message, string>;
const catalogs: Partial<Record<Locale, Catalog>> = { en };
const listeners = new Set<() => void>();
export function onCatalogLoaded(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
const pending = new Map<Locale, Promise<void>>();
const loaders = {
  de: () => import("./locales/de"),
  fr: () => import("./locales/fr"),
  it: () => import("./locales/it"),
  es: () => import("./locales/es"),
  pt: () => import("./locales/pt"),
};

export function hasCatalog(locale: Locale) {
  return !!catalogs[locale];
}

export async function loadCatalog(locale: Locale) {
  if (locale === "en" || catalogs[locale]) return;
  let request = pending.get(locale);
  if (!request) {
    request = loaders[locale]()
      .then((module) => {
        catalogs[locale] = module.default;
        for (const listener of listeners) listener();
      })
      .finally(() => pending.delete(locale));
    pending.set(locale, request);
  }
  await request;
}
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
  return (catalogs[locale] ?? en)[id].replace(
    /\{(\w+)\}/g,
    (marker, name: string) =>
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

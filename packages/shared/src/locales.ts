export const supportedLocales = ["en", "de", "fr", "it", "es", "pt"] as const;
export type Locale = (typeof supportedLocales)[number];
export const defaultLocale: Locale = "en";
export function isLocale(value: unknown): value is Locale {
  return supportedLocales.some((locale) => locale === value);
}
export function asLocale(value: unknown): Locale {
  const primary =
    typeof value === "string" ? value.toLowerCase().split("-")[0] : value;
  return isLocale(primary) ? primary : defaultLocale;
}

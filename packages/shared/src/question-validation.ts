// Per-parse errors keep one editor's language independent of other requests.
import { locales } from "zod";
import type { Locale } from "./locales.js";
import { questionDraftSchema } from "./questions.js";

const errorMaps = {
  en: locales.en().localeError,
  de: locales.de().localeError,
  fr: locales.fr().localeError,
  it: locales.it().localeError,
  es: locales.es().localeError,
  pt: locales.pt().localeError,
};

export function validateQuestionDraft(input: unknown, language: Locale) {
  return questionDraftSchema.safeParse(input, { error: errorMaps[language] });
}

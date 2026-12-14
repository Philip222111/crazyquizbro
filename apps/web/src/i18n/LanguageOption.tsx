import type { Locale } from "@mindclash/shared";
import { nativeNames } from "./messages";
import "./language-flags.css";

const fallback = { en: "🇬🇧", de: "🇩🇪", fr: "🇫🇷", it: "🇮🇹", es: "🇪🇸", pt: "🇵🇹" };
const styledPicker =
  typeof CSS !== "undefined" && CSS.supports("appearance", "base-select");

export function LanguageOption({
  code,
  count,
}: {
  code: Locale;
  count?: number;
}) {
  const name = (styledPicker ? "" : fallback[code] + " ") + nativeNames[code];
  return (
    <option lang={code} value={code} data-flag={code}>
      {count === undefined ? name : name + " · " + count}
    </option>
  );
}

import { ChevronDown, Globe } from "lucide-react";
import { isLocale, supportedLocales } from "@mindclash/shared";
import { nativeNames } from "./messages";
import { useI18n } from "./LanguageProvider";

export function LanguageSelect({ compact = false }: { compact?: boolean }) {
  const { locale, t, busy, error, changeLanguage } = useI18n();
  return (
    <div className={compact ? "top-language" : "locale-control"}>
      <label className={compact ? "language-trigger" : "locale-select"}>
        <Globe size={17} aria-hidden="true" />
        {compact && (
          <>
            <strong aria-hidden="true">{locale.toUpperCase()}</strong>
            <ChevronDown size={14} aria-hidden="true" />
          </>
        )}
        <select
          aria-label={t("Sprachauswahl")}
          value={locale}
          disabled={busy}
          onChange={(event) => {
            const next = event.target.value;
            if (isLocale(next)) void changeLanguage(next);
          }}
        >
          {supportedLocales.map((code) => (
            <option key={code} value={code} lang={code}>
              {nativeNames[code]}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <span role="alert">
          {t("Die Sprache konnte nicht gespeichert werden.")}
        </span>
      )}
    </div>
  );
}

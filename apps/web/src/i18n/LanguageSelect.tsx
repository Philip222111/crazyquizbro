import { ChevronDown, Globe } from "lucide-react";
import { isLocale, supportedLocales } from "@mindclash/shared";
import { LanguageOption } from "./LanguageOption";
import { useI18n } from "./LanguageProvider";

export function LanguageSelect({ compact = false }: { compact?: boolean }) {
  const { locale, t, busy, error, changeLanguage } = useI18n();
  return (
    <div className={compact ? "top-language" : "locale-control"}>
      <label className={compact ? "language-trigger" : "locale-select"}>
        {!compact && <Globe size={17} aria-hidden="true" />}
        {compact && (
          <>
            <span
              className="language-flag"
              data-flag={locale}
              aria-hidden="true"
            />
            <strong aria-hidden="true">{locale.toUpperCase()}</strong>
            <ChevronDown size={14} aria-hidden="true" />
          </>
        )}
        <select
          className="language-picker"
          data-flag={locale}
          aria-label={t("Sprachauswahl")}
          value={locale}
          disabled={busy}
          onKeyDown={(event) => {
            if (event.key !== "Home" && event.key !== "End") return;
            if (
              event.target !== event.currentTarget ||
              !CSS.supports("appearance", "base-select")
            )
              return;
            event.preventDefault();
            const code =
              event.key === "Home"
                ? supportedLocales[0]
                : supportedLocales.at(-1);
            if (code && code !== locale) void changeLanguage(code);
          }}
          onChange={(event) => {
            const next = event.target.value;
            if (isLocale(next)) void changeLanguage(next);
          }}
        >
          {supportedLocales.map((code) => (
            <LanguageOption code={code} key={code} />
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

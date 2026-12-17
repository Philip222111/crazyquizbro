import { QRCodeSVG } from "qrcode.react";
import { useEffect, useRef } from "react";
import { useI18n } from "../i18n/LanguageProvider";
import { Button } from "../components/ui";

export function SetupKey({
  secret,
  username,
}: {
  secret: string;
  username: string;
}) {
  const { t } = useI18n();
  const uri =
    "otpauth://totp/MINDCLASH:" +
    encodeURIComponent(username) +
    "?secret=" +
    secret +
    "&issuer=MINDCLASH&algorithm=SHA1&digits=6&period=30";
  return (
    <section className="setup-key">
      <p>
        {t(
          "Scanne den QR-Code oder gib den Schlüssel in deiner Authenticator-App ein.",
        )}
      </p>
      <QRCodeSVG
        value={uri}
        size={192}
        marginSize={4}
        level="M"
        title={t("Authenticator einrichten")}
      />
      <p>
        {t("Einrichtungsschlüssel:")} <code data-factor-secret>{secret}</code>
      </p>
      <small>
        {t(
          "Im Authenticator ein zeitbasiertes Konto für MINDCLASH hinzufügen. SHA-1, sechs Ziffern, 30 Sekunden.",
        )}
      </small>
    </section>
  );
}

export function SavedCodes({
  codes,
  done,
}: {
  codes: string[];
  done: () => void;
}) {
  const { t } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <section className="factor-panel auth-fields">
      <h3 ref={heading} tabIndex={-1}>
        {t("Wiederherstellungscodes sichern")}
      </h3>
      <p>
        {t(
          "Bewahre diese zehn Einmalcodes getrennt vom Authenticator auf. Nach dem Schliessen kannst du sie nicht erneut anzeigen.",
        )}
      </p>
      <ul className="auth-backups">
        {codes.map((code) => (
          <li key={code}>
            <code>{code}</code>
          </li>
        ))}
      </ul>
      <Button onClick={done}>{t("Codes gesichert")}</Button>
    </section>
  );
}

export function CodeField({
  label,
  recovery = false,
  focus = true,
}: {
  label: string;
  recovery?: boolean;
  focus?: boolean;
}) {
  return (
    <label>
      {label}
      <input
        name="code"
        autoComplete="one-time-code"
        autoCapitalize="none"
        spellCheck={false}
        required
        autoFocus={focus}
        inputMode={recovery ? "text" : "numeric"}
        pattern={recovery ? "[0-9A-Fa-f]{32}" : "[0-9]{6}"}
        className={recovery ? "" : "auth-digits"}
        minLength={recovery ? 32 : 6}
        maxLength={recovery ? 32 : 6}
        onPaste={(event) => {
          const input = event.currentTarget;
          const code = event.clipboardData.getData("text").replace(/\s/g, "");
          if (new RegExp("^(?:" + input.pattern + ")$").test(code)) {
            event.preventDefault();
            input.value = code;
          }
        }}
      />
    </label>
  );
}

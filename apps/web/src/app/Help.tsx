import { Activity, Gamepad2, ShieldCheck } from "lucide-react";
import "./support.css";
import { operatorText } from "../i18n/operator";
import { Link, useParams } from "react-router-dom";
import { Card } from "../components/ui";
import { useI18n } from "../i18n/LanguageProvider";
import { PageLayout } from "./PageLayout";

function publicPage(value: string | undefined) {
  if (!value || !URL.canParse(value)) return;
  const url = new URL(value);
  if (url.protocol === "https:" && !url.username && !url.password)
    return url.href;
}

export default function Help() {
  const { t, locale } = useI18n();
  const { section } = useParams();
  const notice = operatorText[locale];
  const pages = [
    [
      t("Datenschutzerklärung"),
      publicPage(import.meta.env.VITE_PRIVACY_URL),
      "privacy",
    ],
    [
      t("Nutzungsbedingungen"),
      publicPage(import.meta.env.VITE_TERMS_URL),
      "terms",
    ],
    [t("Kontakt"), publicPage(import.meta.env.VITE_CONTACT_URL), "contact"],
  ] as const;
  const active = pages.find(([, , slug]) => slug === section);
  const date = t("Stand vom {date}", {
    date: new Intl.DateTimeFormat(locale, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date("2026-12-20")),
  });
  if (active) {
    const [title, , slug] = active;
    return (
      <PageLayout variant="help" title={title}>
        <Card>
          <h2>{notice.scope}</h2>
          {notice[slug].map((line) => (
            <p key={line}>{line}</p>
          ))}
          {slug === "contact" && (
            <a
              href="https://github.com/Philip222111/crazyquizbro/issues"
              rel="noreferrer"
            >
              {notice.issues}
            </a>
          )}
          <p>
            <small>{date}</small>
          </p>
          <div className="ds-actions">
            <Link className="ds-button ds-button--outline" to="/help">
              {t("Hilfe und Datenschutz")}
            </Link>
            {slug !== "contact" && (
              <Link className="ds-button ds-button--outline" to="/help/contact">
                {t("Kontakt")}
              </Link>
            )}
            {slug === "privacy" && (
              <Link
                className="ds-button ds-button--outline"
                to="/settings?bereich=Datenschutz"
              >
                {t("Datenschutz")}
              </Link>
            )}
          </div>
        </Card>
      </PageLayout>
    );
  }
  return (
    <PageLayout
      variant="help"
      title={t("Hilfe und Datenschutz")}
      actions={
        <Link className="ds-button ds-button--outline" to="/system">
          <Activity size={18} aria-hidden />
          {t("Systemstatus")}
        </Link>
      }
    >
      <Card>
        <h2>
          <Gamepad2 size={26} aria-hidden />
          {t("Spielen")}
        </h2>
        <p>
          {t(
            "Der Link zur letzten Gastrunde bleibt beim Neuladen in diesem Tab erhalten. Mit einem Konto sammelst du ab der Anmeldung deine eigene Statistik.",
          )}
        </p>
        <p>
          {t(
            "Im Rückblick kannst du Fragen melden. Auf der Freundeseite kannst du Kontakte melden oder blockieren.",
          )}
        </p>
        <div className="ds-actions">
          <Link className="ds-button ds-button--primary" to="/play">
            {t("Spielmodi")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/forgot-password">
            {t("Passwort vergessen")}
          </Link>
        </div>
      </Card>
      <Card>
        <h2>
          <ShieldCheck size={26} aria-hidden />
          {t("Datenschutz")}
        </h2>
        <p>
          {t(
            "Wir verwenden deine E-Mail-Adresse zur Kontoverifizierung und Wiederherstellung.",
          )}
        </p>
        <p>
          {t(
            "Dein Konto speichert dein Profil, deine Einstellungen und Spielergebnisse. Unter Datenschutz kannst du deine Daten herunterladen und dein Konto löschen.",
          )}
        </p>
        <p>
          {t(
            "Mit einem privaten Profil kannst du über deinen vollständigen Benutzernamen gefunden werden. Für Ranked ist ein öffentliches Profil erforderlich.",
          )}
        </p>
        <Link
          className="ds-button ds-button--outline"
          to="/settings?bereich=Datenschutz"
        >
          {t("Datenschutz")}
        </Link>
      </Card>
      <Card>
        <h2>{notice.scope}</h2>
        <div className="ds-actions">
          {pages.map(([title, url, slug]) =>
            url ? (
              <a
                key={slug}
                className="ds-button ds-button--outline"
                href={url}
                rel="noreferrer"
              >
                {title}
              </a>
            ) : (
              <Link
                key={slug}
                className="ds-button ds-button--outline"
                to={"/help/" + slug}
              >
                {title}
              </Link>
            ),
          )}
        </div>
      </Card>
      <small>{date}</small>
    </PageLayout>
  );
}

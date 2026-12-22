import {
  ArrowUp,
  Gamepad2,
  Globe,
  ShieldCheck,
  UserRound,
  Volume2,
} from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { sections } from "../app/catalog";
import type { AudioSettings } from "../audio/audio-settings";
import { useAuth } from "../auth/AuthProvider";
import { Button } from "../components/ui";
import { SlidingIndicator } from "../design-system/SlidingIndicator";
import { useI18n } from "../i18n/LanguageProvider";
import { nativeNames } from "../i18n/messages";
import { usePlayer } from "../profiles/PlayerProvider";
import type { DisplaySettings } from "./display";
import "./overview.css";

const icons = {
  Allgemein: Globe,
  Gameplay: Gamepad2,
  Audio: Volume2,
  Konto: UserRound,
  Datenschutz: ShieldCheck,
} as const;
const qualityLabels = {
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch",
} as const;

export function SettingsOverview({
  section,
  sound,
  display,
}: {
  section: string;
  sound: AudioSettings;
  display: DisplaySettings;
}) {
  const { t, label, locale } = useI18n();
  const { state } = useAuth();
  const { profile } = usePlayer();
  const nav = useRef<HTMLElement>(null);
  const guest = state.status === "guest";
  const values = {
    Allgemein: nativeNames[locale],
    Gameplay: t("Grafikqualität") + " · " + t(qualityLabels[display.quality]),
    Audio: sound.muted
      ? t("Stummgeschaltet")
      : !sound.enabled
        ? t("Deaktiviert")
        : new Intl.NumberFormat(locale, { style: "percent" }).format(
            sound.master / 100,
          ),
    Konto: profile ? "@" + profile.username : guest ? t("Gast") : "—",
    Datenschutz: profile
      ? t(
          profile.privacy.publicProfile
            ? "Öffentliches Profil"
            : "Privates Profil",
        )
      : guest
        ? t("Anmelden")
        : "—",
  };
  return (
    <>
      <nav ref={nav} className="settings-nav" aria-label={t("Einstellungen")}>
        <SlidingIndicator selector='[aria-current="page"]' watch={section} />
        {sections.map((key) => {
          const Icon = icons[key];
          return (
            <Link
              key={key}
              to={{ search: "?bereich=" + encodeURIComponent(key) }}
              aria-current={section === key ? "page" : undefined}
              aria-description={values[key]}
              onClick={(event) => {
                if (
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey ||
                  !matchMedia("(max-width: 42rem)").matches
                )
                  return;
                requestAnimationFrame(() => {
                  const heading = document.getElementById("settings-detail");
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({ block: "nearest" });
                });
              }}
            >
              <Icon size={19} aria-hidden />
              {label(key)}
              <span aria-hidden data-value={values[key]} />
            </Link>
          );
        })}
      </nav>
      <div className="settings-heading">
        <h2 id="settings-detail" tabIndex={-1}>
          {label(section)}
        </h2>
        <Button
          variant="ghost"
          data-sound="back"
          className="settings-return"
          onClick={() => {
            nav.current
              ?.querySelector<HTMLElement>('[aria-current="page"]')
              ?.focus({ preventScroll: true });
            nav.current?.scrollIntoView({ block: "start" });
          }}
        >
          <ArrowUp size={18} aria-hidden /> {t("Zur Übersicht")}
        </Button>
      </div>
    </>
  );
}

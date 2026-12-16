import { useI18n } from "../i18n/LanguageProvider";
import {
  Link,
  useLocation,
  useMatches,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Card,
  ComingSoonState,
  OfflineState,
  ErrorState,
  MaintenanceState,
} from "../components/ui";
import { ConnectionPanel } from "../ConnectionPanel";
import { PageLayout, type PageVariant } from "./PageLayout";
import { FeatureBadge, GameModeShowcase } from "../dashboard/ModeCards";
import { modes, sections } from "./catalog";
import type { ShellContext } from "./Shell";
import { AudioOptions, DisplayOptions } from "../settings/SettingsOptions";
import { AccountPanel } from "../auth/AccountPanel";
import { ProfileSettingsPanel } from "../profiles/ProfileSettings";
import { SlidingIndicator } from "../design-system/SlidingIndicator";
export default function Page() {
  const { t, label } = useI18n();
  const { pathname } = useLocation();
  const matches = useMatches();
  const title = String(matches.at(-1)?.handle);
  const { username } = useParams();
  const [params] = useSearchParams();
  const context = useOutletContext<ShellContext>();
  const path = pathname.replace(/\/$/, "") || "/";
  const mode = modes.find(({ slug }) => path === "/play/" + slug);
  const section =
    sections.find((s) => s === params.get("bereich")) || "Allgemein";
  const variants: Record<string, PageVariant> = {
    "/settings": "settings",
    "/play": "full",
    "/login": "auth",
    "/register": "auth",
    "/forgot-password": "auth",
    "/reset-password": "auth",
  };
  return (
    <PageLayout
      variant={mode || username ? "detail" : variants[path]}
      title={username ? label(title) + " · " + username : label(title)}
    >
      {path === "/play" ? (
        <GameModeShowcase />
      ) : path === "/settings" ? (
        <>
          <nav className="settings-nav">
            <SlidingIndicator
              selector='[aria-current="page"]'
              watch={section}
            />
            {sections.map((s) => (
              <Link
                aria-current={s === section ? "page" : undefined}
                to={{ search: "?bereich=" + encodeURIComponent(s) }}
                key={label(s)}
              >
                {label(s)}
              </Link>
            ))}
          </nav>
          <Card>
            <h2>{label(section)}</h2>
            {["Allgemein", "Darstellung", "Barrierefreiheit"].includes(
              section,
            ) ? (
              <DisplayOptions value={context.prefs} change={context.update} />
            ) : section === "Audio" ? (
              <AudioOptions />
            ) : section === "Konto" ? (
              <AccountPanel />
            ) : ["Profil", "Sprache", "Datenschutz", "Gameplay"].includes(
                section,
              ) ? (
              <ProfileSettingsPanel section={section} />
            ) : (
              <p>{t("Dieser Einstellungsbereich ist geplant.")}</p>
            )}
          </Card>
          {section === "Allgemein" && (
            <Card>
              <h2>{t("Kontopräferenzen")}</h2>
              <ProfileSettingsPanel section={section} />
            </Card>
          )}
        </>
      ) : path === "/system" ? (
        <>
          <ConnectionPanel />
          {import.meta.env.DEV && (
            <nav>
              <Link to="/dev/design-system">{t("Designsystem")}</Link>
              <Link to="/dev/motion-audio">{t("Animation und Audio")}</Link>
              {import.meta.env.VITE_REALTIME_LAB === "true" && (
                <Link to="/dev/realtime">{t("Echtzeit-Testlabor")}</Link>
              )}
            </nav>
          )}
        </>
      ) : path === "/offline" ? (
        <OfflineState title={t("Keine Internetverbindung")}>
          {t("Die Navigation bleibt erreichbar.")}
        </OfflineState>
      ) : path === "/maintenance" ? (
        <MaintenanceState title={t("Wartungsansicht")}>
          {t("Informationen zu laufenden Wartungsarbeiten erscheinen hier.")}
        </MaintenanceState>
      ) : path === "/error" || title === "Seite nicht gefunden" ? (
        <ErrorState
          title={path === "/error" ? t("Ansicht fehlgeschlagen") : "404"}
          action={<Link to="/">{t("Zur Startseite")}</Link>}
        >
          {t("Diese Seite ist nicht verfügbar.")}
        </ErrorState>
      ) : (
        <Card>
          <ComingSoonState
            title={mode ? t("Modusinformationen") : t("In Planung")}
            action={
              <Link to={mode ? "/play" : "/"}>
                {mode ? t("Alle Spielmodi") : t("Zur Startseite")}
              </Link>
            }
          >
            {mode ? (
              <>
                <FeatureBadge status={mode.availability} />{" "}
                {label(mode.description)} {label(mode.format)}.
              </>
            ) : (
              t("{title} wird in einem späteren Arbeitspaket verfügbar.", {
                title: label(title),
              })
            )}
          </ComingSoonState>
        </Card>
      )}
    </PageLayout>
  );
}

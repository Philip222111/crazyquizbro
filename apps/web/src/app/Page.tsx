import { useAuth } from "../auth/AuthProvider";
import { usePanelFade } from "../design-system/usePageFeedback";
import { SettingsOverview } from "../settings/SettingsOverview";
import { readAudio } from "../audio/audio-settings";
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
  OfflineState,
  ErrorState,
  MaintenanceState,
} from "../components/ui";
import { ConnectionPanel } from "../ConnectionPanel";
import { PageLayout, type PageVariant } from "./PageLayout";
import { sections } from "./catalog";
import type { ShellContext } from "./Shell";
import { AudioOptions, DisplayOptions } from "../settings/SettingsOptions";
import { AccountPanel } from "../auth/AccountPanel";
import { ProfileSettingsPanel } from "../profiles/ProfileSettings";
import { LanguageSelect } from "../i18n/LanguageSelect";
import { Switch } from "../components/ui";
import { useState } from "react";
import { readShortcuts, saveShortcuts } from "../settings/shortcuts";
export default function Page() {
  const { t, label } = useI18n();
  const { state } = useAuth();
  const { pathname } = useLocation();
  const matches = useMatches();
  const title = String(matches.at(-1)?.handle);
  const { username } = useParams();
  const [params] = useSearchParams();
  const context = useOutletContext<ShellContext>();
  const path = pathname.replace(/\/$/, "") || "/";
  const [sound, setSound] = useState(readAudio);
  const [shortcuts, setShortcuts] = useState(readShortcuts);
  const section =
    sections.find((s) => s === params.get("bereich")) || "Allgemein";
  const fadePanel = usePanelFade(section);
  const variants: Record<string, PageVariant> = {
    "/settings": "settings",
    "/login": "auth",
    "/register": "auth",
    "/forgot-password": "auth",
    "/reset-password": "auth",
  };
  return (
    <PageLayout
      variant={username ? "detail" : variants[path]}
      title={username ? label(title) + " · " + username : label(title)}
    >
      {path === "/settings" ? (
        <>
          <SettingsOverview
            section={section}
            sound={sound}
            display={context.prefs}
          />
          <Card ref={fadePanel}>
            <h2 id="settings-detail" tabIndex={-1}>
              {label(section)}
            </h2>
            {section === "Allgemein" ? (
              <div className="settings-options">
                <LanguageSelect />
                {state.status === "authenticated" && (
                  <ProfileSettingsPanel section="Allgemein" />
                )}
              </div>
            ) : section === "Gameplay" ? (
              <>
                <DisplayOptions value={context.prefs} change={context.update} />
                <Switch
                  label={t("Tastaturhinweise und Zifferntasten")}
                  checked={shortcuts}
                  onChange={(event) => {
                    setShortcuts(event.target.checked);
                    saveShortcuts(event.target.checked);
                  }}
                />
                {state.status === "authenticated" && (
                  <ProfileSettingsPanel section="Gameplay" />
                )}
              </>
            ) : section === "Audio" ? (
              <AudioOptions compact onSettingsChange={setSound} />
            ) : section === "Konto" ? (
              <AccountPanel />
            ) : (
              <ProfileSettingsPanel section="Datenschutz" />
            )}
          </Card>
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
      ) : (
        <ErrorState
          title={path === "/error" ? t("Ansicht fehlgeschlagen") : "404"}
          action={<Link to="/">{t("Zur Startseite")}</Link>}
        >
          {t("Diese Seite ist nicht verfügbar.")}
        </ErrorState>
      )}
    </PageLayout>
  );
}

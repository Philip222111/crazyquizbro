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
import { PreferenceSwitch, type ShellContext } from "./Shell";
export default function Page() {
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
      title={username ? title + " · " + username : title}
    >
      {path === "/play" ? (
        <GameModeShowcase standalone />
      ) : path === "/settings" ? (
        <>
          <nav className="settings-nav">
            {sections.map((s) => (
              <Link
                aria-current={s === section ? "page" : undefined}
                to={{ search: "?bereich=" + encodeURIComponent(s) }}
                key={s}
              >
                {s}
              </Link>
            ))}
          </nav>
          <Card>
            <h2>{section}</h2>
            {["Allgemein", "Darstellung", "Barrierefreiheit"].includes(
              section,
            ) ? (
              <div className="switches">
                <PreferenceSwitch
                  label="Sidebar einklappen"
                  name="collapsed"
                  context={context}
                />
                <PreferenceSwitch
                  label="Animationen reduzieren"
                  name="motion"
                  context={context}
                />
                <PreferenceSwitch
                  label="Lichteffekte reduzieren"
                  name="effects"
                  context={context}
                />
              </div>
            ) : (
              <p>Dieser Einstellungsbereich ist geplant.</p>
            )}
          </Card>
        </>
      ) : path === "/system" ? (
        <>
          <ConnectionPanel />
          {import.meta.env.DEV && (
            <nav>
              <Link to="/dev/design-system">Designsystem</Link>
              {import.meta.env.VITE_REALTIME_LAB === "true" && (
                <Link to="/dev/realtime">Echtzeit-Testlabor</Link>
              )}
            </nav>
          )}
        </>
      ) : path === "/offline" ? (
        <OfflineState title="Keine Internetverbindung">
          Die Navigation bleibt erreichbar.
        </OfflineState>
      ) : path === "/maintenance" ? (
        <MaintenanceState title="Wartungsansicht">
          Informationen zu laufenden Wartungsarbeiten erscheinen hier.
        </MaintenanceState>
      ) : path === "/error" || title === "Seite nicht gefunden" ? (
        <ErrorState
          title={path === "/error" ? "Ansicht fehlgeschlagen" : "404"}
          action={<Link to="/">Zur Startseite</Link>}
        >
          Diese Seite ist nicht verfügbar.
        </ErrorState>
      ) : (
        <Card>
          <ComingSoonState
            title={mode ? "Modusinformationen" : "In Planung"}
            action={
              <Link to={mode ? "/play" : "/"}>
                {mode ? "Alle Spielmodi" : "Zur Startseite"}
              </Link>
            }
          >
            {mode ? (
              <>
                <FeatureBadge status={mode.availability} /> {mode.description}{" "}
                {mode.format}.
              </>
            ) : [
                "/login",
                "/register",
                "/forgot-password",
                "/reset-password",
              ].includes(path) ? (
              "Die Kontofunktionen folgen mit Task 11."
            ) : (
              title + " wird in einem späteren Arbeitspaket verfügbar."
            )}
          </ComingSoonState>
        </Card>
      )}
    </PageLayout>
  );
}

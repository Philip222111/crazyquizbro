import { useI18n } from "../i18n/LanguageProvider";
import { LanguageSelect } from "../i18n/LanguageSelect";
import { LanguageProvider } from "../i18n/LanguageProvider";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useMatches,
  useNavigation,
} from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  House,
  Swords,
  Globe,
  Target,
  Wifi,
} from "lucide-react";
import { Drawer, Toast } from "../components/ui";
import { getHealth } from "../system-data";
import { allowed } from "@mindclash/shared";
import { PlatformNotice, usePlatform } from "./PlatformNotice";
import { groups } from "./catalog";
import { audio } from "../audio/AudioService";
import { AuthProvider, useAuth } from "../auth/AuthProvider";
import { PlayerProvider, usePlayer } from "../profiles/PlayerProvider";
import { useAuthAction } from "../auth/AuthFields";
import {
  displayKey,
  readDisplay,
  type DisplaySettings,
} from "../settings/display";
import {
  playControl,
  revealRailAfterMotion,
  useAudioPage,
  usePageMotion,
  useVisualViewport,
} from "../design-system/usePageFeedback";
import { SlidingIndicator } from "../design-system/SlidingIndicator";
const ProfileAvatar = lazy(() =>
  import("../profiles/ProfileArt").then((module) => ({
    default: module.ProfileAvatar,
  })),
);
export type NetworkStatus =
  "checking" | "ready" | "degraded" | "unreachable" | "offline";
export const networkLabels: Record<NetworkStatus, string> = {
  checking: "Prüfung läuft",
  ready: "Backend bereit",
  degraded: "Backend eingeschränkt",
  unreachable: "Backend nicht erreichbar",
  offline: "Browser offline",
};
export type ShellContext = {
  prefs: DisplaySettings;
  update: (patch: Partial<DisplaySettings>) => void;
  network: NetworkStatus;
};
const destinations = new Set([
  "/",
  "/play",
  "/training",
  "/universe",
  "/profile",
  "/settings",
]);

function Links({
  compact = false,
  done,
}: {
  compact?: boolean;
  done?: () => void;
}) {
  const { label } = useI18n();
  return (
    <>
      {groups
        .filter(([, items]) => items.some(([url]) => destinations.has(url)))
        .map(([group, items]) => (
          <section key={group}>
            <h2>{label(group)}</h2>
            {items
              .filter(([url]) => destinations.has(url))
              .map(([url, title, Icon]) => (
                <NavLink
                  key={url}
                  to={url}
                  end={url === "/"}
                  title={compact ? label(title) : undefined}
                  aria-label={label(title)}
                  onClick={done}
                >
                  <Icon size={17} />
                  <span>{label(title)}</span>
                </NavLink>
              ))}
          </section>
        ))}
    </>
  );
}
function useNetwork() {
  const [status, setStatus] = useState<NetworkStatus>("checking");
  useEffect(() => {
    let controller: AbortController;
    function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      if (!navigator.onLine) {
        setStatus("offline");
        return;
      }
      void getHealth(signal).then(
        (v) => {
          if (!signal.aborted)
            setStatus(v.status === "ok" ? "ready" : "degraded");
        },
        () => {
          if (!signal.aborted) setStatus("unreachable");
        },
      );
    }
    refresh();
    const interval = setInterval(refresh, 30000);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      clearInterval(interval);
      controller.abort();
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);
  return status;
}
export function MatchLayout({
  title,
  status,
  children,
}: {
  title: string;
  status: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <header>
        {title}
        {status}
      </header>
      <main>{children}</main>
    </div>
  );
}
export default function Shell() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <LanguageProvider>
          <ApplicationShell />
        </LanguageProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}

function ApplicationShell() {
  const { t, label } = useI18n();
  const { profile } = usePlayer();
  const auth = useAuth();
  const logout = useAuthAction();
  const [prefs, setPrefs] = useState(readDisplay);
  const network = useNetwork();
  const [more, setMore] = useState(false);
  const [toast, setToast] = useState<string>();
  const { pathname } = useLocation();
  const platform = usePlatform();
  const busy = useNavigation().state === "loading";
  const matches = useMatches();
  const title = label(String(matches.at(-1)?.handle || "Seite nicht gefunden"));
  const content = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const moreTrigger = useRef<HTMLButtonElement>(null);
  const restoreMoreFocus = useRef(false);
  useAudioPage(pathname, frame);
  usePageMotion(content, pathname, prefs.motion);
  useVisualViewport(frame);
  useEffect(() => {
    document.title = title + " | MINDCLASH";
  }, [title]);
  useEffect(() => {
    content.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    const media = matchMedia(
      "(max-width: 800px), (max-width: 1024px) and (max-height: 510px) and (orientation: landscape)",
    );
    const closeOnDesktop = () => {
      if (!media.matches) setMore(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);
  function update(patch: Partial<DisplaySettings>) {
    const next = { ...prefs, ...patch };
    if (prefs.collapsed && next.collapsed === false)
      revealRailAfterMotion(frame.current, next.motion);
    setPrefs(next);
    void audio.play("success");
    try {
      localStorage.setItem(displayKey, JSON.stringify(next));
      setToast("Darstellung gespeichert.");
    } catch {
      setToast("Darstellung für diese Sitzung übernommen.");
    }
  }
  function closeMore() {
    void audio.play("menuClose");
    restoreMoreFocus.current = true;
    setMore(false);
  }
  return (
    <div
      ref={frame}
      className="app-frame"
      data-compact={prefs.collapsed}
      data-motion={prefs.motion === "off"}
      data-motion-level={prefs.motion}
      data-effects={prefs.background === "off"}
      data-background={prefs.background}
      data-quality={prefs.quality}
      data-particles={prefs.particles}
      data-glow={prefs.glow}
      onClick={playControl}
    >
      <a className="skip" href="#page">
        {t("Zum Inhalt")}
      </a>
      <aside className="rail">
        <Link to="/" aria-label={t("MINDCLASH Start")}>
          <img
            src={
              prefs.collapsed
                ? "/branding/mindclash-symbol.svg"
                : "/branding/mindclash-horizontal.svg"
            }
            alt="MINDCLASH"
          />
        </Link>
        <button
          onClick={() => update({ collapsed: !prefs.collapsed })}
          aria-label={t("Sidebar umschalten")}
          aria-expanded={!prefs.collapsed}
        >
          {prefs.collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        <nav aria-label={t("Hauptnavigation")}>
          <SlidingIndicator selector='[aria-current="page"]' watch={pathname} />
          <Links compact={prefs.collapsed} />
        </nav>
      </aside>
      <div className="app-body">
        <header className="app-top">
          <Link className="mobile-mark" to="/">
            <img src="/favicon.svg" alt={t("MINDCLASH Start")} />
          </Link>
          <span>
            {pathname.startsWith("/play/") && (
              <>
                <Link to="/play">{t("Spielen")}</Link> /{" "}
              </>
            )}
            {title}
          </span>
          <Link className="network" to="/system">
            <Wifi size={15} aria-hidden="true" />
            <span role="status">{label(networkLabels[network])}</span>
          </Link>
          <LanguageSelect />
          <details key={pathname} className="guest">
            <summary>
              {profile ? (
                <Suspense fallback={<UserRound size={15} />}>
                  <ProfileAvatar avatar={profile.avatar} size={24} />
                </Suspense>
              ) : (
                <UserRound size={15} />
              )}{" "}
              <span className="account-name">
                {auth.state.status === "authenticated"
                  ? (profile?.displayName ?? auth.state.user.displayName)
                  : t("Gast")}
              </span>
            </summary>
            <div>
              {(
                [
                  ["/profile", "Profil"],
                  ["/inventory", "Inventar"],
                  ["/settings", "Einstellungen"],
                  ...(auth.state.status === "authenticated"
                    ? ([
                        ["/settings?bereich=Konto", "Kontoeinstellungen"],
                        ["/profile?bearbeiten=1", "Profil bearbeiten"],
                      ] as const)
                    : ([
                        ["/login", "Anmelden"],
                        ["/register", "Registrieren"],
                      ] as const)),
                ] as const
              ).map(([url, name]) => (
                <Link key={url} to={url}>
                  {label(name)}
                </Link>
              ))}
              {auth.state.status === "authenticated" &&
                allowed(auth.state.user.role, "admin.dashboard.read") && (
                  <Link to="/admin">{t("Administration")}</Link>
                )}
              {auth.state.status === "authenticated" && (
                <button
                  type="button"
                  className="ds-button ds-button--outline"
                  disabled={logout.pending}
                  onClick={() => void logout.run(auth.logout)}
                >
                  {t("Abmelden")}
                </button>
              )}
              {logout.error && <p role="alert">{label(logout.error)}</p>}
            </div>
          </details>
        </header>
        <div className="route-progress" role="status">
          {busy && (
            <span className="sr-only">{t("Ansicht wird geladen …")}</span>
          )}
        </div>
        <main id="page" tabIndex={-1} ref={content} aria-busy={busy}>
          {platform?.maintenance &&
          !["/system", "/login", "/maintenance"].includes(pathname) ? (
            <PlatformNotice platform={platform} />
          ) : (
            <>
              {platform &&
                (pathname === "/" ||
                  (pathname === "/maintenance" && platform.maintenance)) &&
                (platform.maintenance || platform.announcements.length > 0) && (
                  <PlatformNotice platform={platform} />
                )}
              <Outlet
                context={{ prefs, update, network } satisfies ShellContext}
              />
            </>
          )}
        </main>
      </div>
      <nav className="bottom" aria-label={t("Mobile Navigation")}>
        <SlidingIndicator selector='[aria-current="page"]' watch={pathname} />
        {(
          [
            ["/", "Start", House],
            ["/play", "Spielen", Swords],
            ["/universe", "Wissen", Globe],
            ["/training", "Üben", Target],
          ] as const
        ).map(([url, name, Icon]) => (
          <NavLink key={url} to={url} end={url === "/"}>
            <Icon size={18} />
            {label(name)}
          </NavLink>
        ))}
        <button
          ref={moreTrigger}
          data-sound="menuOpen"
          aria-expanded={more}
          onClick={(event) => {
            event.currentTarget.focus();
            setMore(true);
          }}
        >
          <Menu size={18} />
          {t("Mehr")}
        </button>
      </nav>
      <Drawer
        open={more}
        close={closeMore}
        onClosed={() => {
          if (restoreMoreFocus.current)
            moreTrigger.current?.focus({ preventScroll: true });
          restoreMoreFocus.current = false;
        }}
        title={t("Mehr")}
      >
        <LanguageSelect />
        <nav className="drawer-links">
          <Links done={() => setMore(false)} />
        </nav>
      </Drawer>
      <Toast
        message={toast && label(toast)}
        dismiss={() => setToast(undefined)}
      />
    </div>
  );
}

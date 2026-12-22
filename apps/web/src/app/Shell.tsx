import { SlidingIndicator } from "../design-system/SlidingIndicator";
import { LanguageProvider, useI18n } from "../i18n/LanguageProvider";
import { Environment } from "../environments/Environment";
import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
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
import { LanguageSelect } from "../i18n/LanguageSelect";
import {
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  UserRound,
  Settings,
  ShieldCheck,
  CircleHelp,
  Pencil,
  LogOut,
  LogIn,
  UserPlus,
} from "lucide-react";
import { Toast } from "../components/ui";
import { getHealth } from "../system-data";
import { PlatformNotice, usePlatform } from "./PlatformNotice";
import { modeNames, playMode } from "./playMode";
import { coreNavigation } from "./catalog";
import { CoreFeatureProvider, useCoreFeatures } from "./CoreFeatures";
import { audio } from "../audio/AudioService";
import { AuthProvider, useAuth } from "../auth/AuthProvider";
import { PlayStatus } from "./PlayStatus";
import { RankingVisibility } from "./RankingVisibility";
import { PlayerProvider, usePlayer } from "../profiles/PlayerProvider";
import { useAuthAction } from "../auth/AuthFields";
import {
  displayKey,
  readDisplay,
  type DisplaySettings,
} from "../settings/display";
import {
  playControl,
  useAudioPage,
  usePageMotion,
  useVisualViewport,
} from "../design-system/usePageFeedback";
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
function MainNavigation() {
  const { pathname } = useLocation();
  const { label, t } = useI18n();
  const features = useCoreFeatures();
  const { home, worlds, play, ranking, friends } = coreNavigation;
  const items = features.online
    ? [home, worlds, play, ranking, friends]
    : [home, worlds, play];
  return (
    <nav className="app-nav" aria-label={t("Hauptnavigation")}>
      <SlidingIndicator
        selector='[aria-current="page"]'
        watch={pathname + items.length}
      />
      {items.map(([url, title, Icon]) => (
        <NavLink
          className={url === play[0] ? "app-nav-play" : undefined}
          data-short-label={url === worlds[0] ? t("Welten") : undefined}
          key={url}
          to={url}
          end={url === "/"}
          aria-label={label(title)}
        >
          <Icon size={19} aria-hidden="true" />
          <span>{label(title)}</span>
        </NavLink>
      ))}
    </nav>
  );
}
function useNetwork() {
  const [status, setStatus] = useState<NetworkStatus>("checking");
  useEffect(() => {
    let controller: AbortController | undefined;
    function refresh() {
      if (!navigator.onLine) {
        controller?.abort();
        controller = undefined;
        setStatus("offline");
        return;
      }
      if (controller || document.hidden) return;
      controller = new AbortController();
      const { signal } = controller;
      void getHealth(signal)
        .then(
          (v) => {
            if (!signal.aborted)
              setStatus(v.status === "ok" ? "ready" : "degraded");
          },
          () => {
            if (!signal.aborted) setStatus("unreachable");
          },
        )
        .finally(() => {
          if (controller?.signal === signal) controller = undefined;
        });
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    const interval = setInterval(refresh, 30000);
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      clearInterval(interval);
      controller?.abort();
      document.removeEventListener("visibilitychange", refresh);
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
          <CoreFeatureProvider>
            <ApplicationShell />
          </CoreFeatureProvider>
        </LanguageProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}

function NameChangeNotice() {
  const { state } = useAuth();
  const { t } = useI18n();
  const change = state.status === "authenticated" && state.user.nameChange;
  if (!change) return null;
  const display = change === "DISPLAY";
  return (
    <aside className="ds-card ds-actions name-change-notice">
      <p role="status">
        {t(
          "Dein Spielername wurde automatisch geändert, da er gegen unsere Namensrichtlinien verstossen hat. Du kannst kostenlos einen neuen, zulässigen Namen auswählen.",
        )}
      </p>
      <Link
        className="ds-button ds-button--outline"
        to={
          display ? "/profile?bearbeiten=1" : "/settings?bereich=Konto&name=1"
        }
      >
        {display ? t("Anzeigename ändern") : t("Benutzername ändern")}
      </Link>
    </aside>
  );
}

function ApplicationShell() {
  const { t, label, locale } = useI18n();
  const { profile } = usePlayer();
  const auth = useAuth();
  const features = useCoreFeatures();
  const logout = useAuthAction();
  const [prefs, setPrefs] = useState(readDisplay);
  const network = useNetwork();
  const [toast, setToast] = useState<string>();
  const { pathname, search } = useLocation();
  const platform = usePlatform();
  const busy = useNavigation().state === "loading";
  const matches = useMatches();
  const mode =
    pathname === "/play" &&
    playMode(
      new URLSearchParams(search),
      auth.state.status === "guest" && features.training && !features.online,
    );
  const title = mode
    ? t(modeNames[mode])
    : label(String(matches.at(-1)?.handle || "Seite nicht gefunden"));
  const content = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);
  const frame = useRef<HTMLDivElement>(null);
  const accountMenu = useRef<HTMLDetailsElement>(null);
  const accountTrigger = useRef<HTMLElement>(null);
  useAudioPage(pathname, frame);
  usePageMotion(content, pathname, prefs.motion, locale);
  useVisualViewport(frame);
  useEffect(() => {
    document.title = title + " | MINDCLASH";
  }, [title]);
  useLayoutEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (content.current?.querySelector(".core-configuration:focus")) return;
    content.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const menu = accountMenu.current;
      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      ) {
        menu.open = false;
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  function update(patch: Partial<DisplaySettings>) {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    document.documentElement.dataset.colorScheme = next.theme;
    void audio.play("success");
    try {
      localStorage.setItem(displayKey, JSON.stringify(next));
      setToast("Darstellung gespeichert.");
    } catch {
      setToast("Darstellung für diese Sitzung übernommen.");
    }
  }
  return (
    <div
      ref={frame}
      className="app-frame"
      data-motion={prefs.motion === "off"}
      data-motion-level={prefs.motion}
      data-effects={prefs.background === "off"}
      data-background={prefs.background}
      data-quality={prefs.quality}
      data-particles={prefs.particles}
      data-glow={prefs.glow}
      onClick={playControl}
    >
      <Environment
        prefs={prefs}
        guestTraining={
          auth.state.status === "guest" && features.training && !features.online
        }
      />
      <a className="skip" href="#page">
        {t("Zum Inhalt")}
      </a>
      <header className="app-top">
        <div className="app-top-inner">
          <Link className="app-mark" to="/" aria-label={t("MINDCLASH Start")}>
            <picture>
              <source
                media="(min-width: 1131px)"
                srcSet="/branding/mindclash-symbol.svg"
              />
              <img
                src="/branding/mindclash-horizontal.svg"
                alt=""
                width={148}
                height={33}
              />
            </picture>
            <span>MINDCLASH</span>
          </Link>
          <MainNavigation />
          <div className="top-actions">
            <NavLink className="shop-tab" to="/shop" aria-label={t("Itemshop")}>
              <ShoppingBag size={18} aria-hidden="true" />
              <span>{t("Itemshop")}</span>
            </NavLink>
            <LanguageSelect compact />
            <details
              className="guest"
              key={pathname}
              ref={accountMenu}
              onBlur={(event) => {
                if (
                  event.relatedTarget &&
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  event.currentTarget.open = false;
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape" && event.currentTarget.open) {
                  event.preventDefault();
                  event.currentTarget.open = false;
                  accountTrigger.current?.focus();
                }
              }}
            >
              <summary ref={accountTrigger}>
                {profile ? (
                  <Suspense
                    fallback={<UserRound size={16} aria-hidden="true" />}
                  >
                    <ProfileAvatar avatar={profile.avatar} size={24} />
                  </Suspense>
                ) : (
                  <UserRound size={16} aria-hidden="true" />
                )}{" "}
                <span className="account-name">
                  {auth.state.status === "authenticated"
                    ? (profile?.displayName ?? auth.state.user.displayName)
                    : t("Gast")}
                </span>
                <ChevronDown
                  className="account-chevron"
                  size={15}
                  aria-hidden="true"
                />
              </summary>
              <div>
                {(
                  [
                    ["/profile", "Profil", UserRound],
                    ...(auth.state.status === "authenticated"
                      ? ([
                          [
                            "/profile?bearbeiten=1",
                            "Profil bearbeiten",
                            Pencil,
                          ],
                          ["/settings", "Einstellungen", Settings],
                          [
                            "/settings?bereich=Konto",
                            "Kontoeinstellungen",
                            ShieldCheck,
                          ],
                          ["/help", "Hilfe und Datenschutz", CircleHelp],
                        ] as const)
                      : ([
                          ["/settings", "Einstellungen", Settings],
                          ["/help", "Hilfe und Datenschutz", CircleHelp],
                          ["/login", "Anmelden", LogIn],
                          ["/register", "Registrieren", UserPlus],
                        ] as const)),
                  ] as const
                ).map(([url, name, Icon]) => (
                  <Link
                    key={url}
                    to={url}
                    onClick={() => {
                      if (accountMenu.current) accountMenu.current.open = false;
                    }}
                  >
                    <Icon size={20} aria-hidden="true" />
                    {label(name)}
                    <ChevronRight size={17} aria-hidden="true" />
                  </Link>
                ))}
                {auth.state.status === "authenticated" && (
                  <button
                    type="button"
                    className="ds-button ds-button--outline"
                    disabled={logout.pending}
                    onClick={() => void logout.run(auth.logout)}
                  >
                    <LogOut size={19} aria-hidden="true" />
                    {t("Abmelden")}
                  </button>
                )}
                {logout.error && <p role="alert">{label(logout.error)}</p>}
              </div>
            </details>
          </div>
        </div>
        <div className="route-progress" role="status">
          {busy && (
            <span className="sr-only">{t("Ansicht wird geladen …")}</span>
          )}
        </div>
      </header>
      <div className="app-body">
        {import.meta.env.VITE_PUBLIC_TRIAL === "true" && (
          <div className="trial-notice" role="status">
            {t("Öffentlicher Test · Fragen noch in Prüfung")}
          </div>
        )}
        <main id="page" tabIndex={-1} ref={content} aria-busy={busy}>
          {platform?.maintenance &&
          !["/system", "/login", "/maintenance"].includes(pathname) ? (
            <PlatformNotice platform={platform} />
          ) : (
            <>
              {!/^\/(?:match|quizshow)\//.test(pathname) && (
                <NameChangeNotice />
              )}
              {platform &&
                (pathname === "/" ||
                  (pathname === "/maintenance" && platform.maintenance)) &&
                (platform.maintenance || platform.announcements.length > 0) && (
                  <PlatformNotice platform={platform} />
                )}
              {pathname === "/" &&
                features.online &&
                profile?.emailVerified &&
                profile.visibilityChosen === false &&
                !profile.privacy.publicProfile && (
                  <RankingVisibility
                    key={"visibility:" + profile.id}
                    profile={profile}
                    placement="intro"
                  />
                )}
              {features.online &&
                profile?.emailVerified &&
                pathname !== "/friends" &&
                !/^\/(?:match|quizshow)\//.test(pathname) && (
                  <PlayStatus
                    key={"status:" + profile.id}
                    account={profile.id}
                    duel={mode === "ranked" || mode === "unranked"}
                  />
                )}
              <Outlet
                context={{ prefs, update, network } satisfies ShellContext}
              />
            </>
          )}
        </main>
      </div>
      <Toast
        message={toast && label(toast)}
        dismiss={() => setToast(undefined)}
      />
    </div>
  );
}

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useMatches,
} from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  House,
  Swords,
  Globe,
  Users,
  Wifi,
} from "lucide-react";
import { Drawer, Toast, Switch } from "../components/ui";
import { getHealth } from "../system-data";
import { groups } from "./catalog";
type Preference = "collapsed" | "motion" | "effects";
type Preferences = Record<Preference, boolean>;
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
  prefs: Preferences;
  toggle: (key: Preference) => void;
  network: NetworkStatus;
};
function load(): Preferences {
  const defaults = { collapsed: false, motion: false, effects: false };
  try {
    const saved = JSON.parse(localStorage.getItem("mindclash.display") || "{}");
    for (const key of Object.keys(defaults) as Preference[])
      defaults[key] = saved?.[key] === true;
  } catch {
    /* Storage may be unavailable. */
  }
  return defaults;
}
function Links({
  compact = false,
  done,
}: {
  compact?: boolean;
  done?: () => void;
}) {
  return (
    <>
      {groups.map(([group, items]) => (
        <section key={group}>
          <h2>{group}</h2>
          {items.map(([url, title, Icon]) => (
            <NavLink
              key={url}
              to={url}
              end={url === "/"}
              title={compact ? title : undefined}
              aria-label={title}
              onClick={done}
            >
              <Icon size={17} />
              <span>{title}</span>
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
export function PreferenceSwitch({
  label,
  name,
  context,
}: {
  label: string;
  name: Preference;
  context: ShellContext;
}) {
  return (
    <Switch
      label={label}
      checked={context.prefs[name]}
      onChange={() => context.toggle(name)}
    />
  );
}
export default function Shell() {
  const [prefs, setPrefs] = useState(load);
  const network = useNetwork();
  const [more, setMore] = useState(false);
  const [toast, setToast] = useState<string>();
  const { pathname } = useLocation();
  const matches = useMatches();
  const title = String(matches.at(-1)?.handle || "Seite nicht gefunden");
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    document.title = title + " | MINDCLASH";
    content.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname, title]);
  function toggle(key: Preference) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      localStorage.setItem("mindclash.display", JSON.stringify(next));
      setToast("Darstellung gespeichert.");
    } catch {
      setToast("Darstellung für diese Sitzung übernommen.");
    }
  }
  return (
    <div
      className="app-frame"
      data-compact={prefs.collapsed}
      data-motion={prefs.motion}
      data-effects={prefs.effects}
    >
      <a className="skip" href="#page">
        Zum Inhalt
      </a>
      <aside className="rail">
        <Link to="/" aria-label="MINDCLASH Start">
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
          onClick={() => toggle("collapsed")}
          aria-label="Sidebar umschalten"
          aria-expanded={!prefs.collapsed}
        >
          {prefs.collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        <nav aria-label="Hauptnavigation">
          <Links compact={prefs.collapsed} />
        </nav>
      </aside>
      <div className="app-body">
        <header className="app-top">
          <Link className="mobile-mark" to="/">
            <img src="/favicon.svg" alt="MINDCLASH Start" />
          </Link>
          <span>
            {pathname.startsWith("/play/") && (
              <>
                <Link to="/play">Spielen</Link> /{" "}
              </>
            )}
            {title}
          </span>
          <Link className="network" to="/system">
            <Wifi size={15} aria-hidden="true" />
            {networkLabels[network]}
          </Link>
          <details key={pathname} className="guest">
            <summary>
              <UserRound size={15} /> Gast
            </summary>
            <div>
              {(
                [
                  ["/profile", "Profil"],
                  ["/inventory", "Inventar"],
                  ["/settings", "Einstellungen"],
                  ["/login", "Anmeldung · geplant"],
                ] as const
              ).map(([url, name]) => (
                <Link key={url} to={url}>
                  {name}
                </Link>
              ))}
            </div>
          </details>
        </header>
        <main id="page" tabIndex={-1} ref={content}>
          <Outlet context={{ prefs, toggle, network } satisfies ShellContext} />
        </main>
      </div>
      <nav className="bottom" aria-label="Mobile Navigation">
        {(
          [
            ["/", "Start", House],
            ["/play", "Spielen", Swords],
            ["/universe", "Wissen", Globe],
            ["/friends", "Freunde", Users],
          ] as const
        ).map(([url, name, Icon]) => (
          <NavLink key={url} to={url} end={url === "/"}>
            <Icon size={18} />
            {name}
          </NavLink>
        ))}
        <button
          aria-expanded={more}
          onClick={(event) => {
            event.currentTarget.focus();
            setMore(true);
          }}
        >
          <Menu size={18} />
          Mehr
        </button>
      </nav>
      <Drawer open={more} close={() => setMore(false)} title="Mehr">
        <nav className="drawer-links">
          <Links done={() => setMore(false)} />
        </nav>
      </Drawer>
      <Toast message={toast} dismiss={() => setToast(undefined)} />
    </div>
  );
}

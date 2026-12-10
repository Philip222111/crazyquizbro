import { useI18n } from "../i18n/LanguageProvider";
import { useEffect, useMemo, useRef, useState } from "react";
import { Aperture, Radio, Star } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { CategoryNode } from "@mindclash/shared";
import { Button, EmptyState, ErrorState, LoadingState } from "../components/ui";
import { getCategoryTree } from "../system-data";
import { ApiClientError } from "../api-client";
import { useAuth } from "../auth/AuthProvider";
import { GuestKnowledgeImport } from "../profiles/GuestKnowledgeImport";
import { KnowledgePassport } from "../profiles/ProfileArt";
import { usePlayer } from "../profiles/PlayerProvider";
import {
  CategoryDetail,
  CategoryResults,
  KnowledgeSelection,
  SelectionShortcut,
  type CategoryActions,
} from "./CategoryViews";
import {
  filterCatalog,
  indexCatalog,
  initialFilter,
  type CatalogEntry,
} from "./catalog";
import { KnowledgeGalaxy } from "./KnowledgeGalaxy";
import {
  comparisonLimit,
  toggleId,
  useUniversePreferences,
} from "./preferences";
import {
  KnowledgeCompass,
  KnowledgeRoulette,
  UniverseControls,
} from "./UniverseControls";
import "./universe.css";

type TreeState =
  | { phase: "loading" }
  | { phase: "error"; detail: string }
  | { phase: "ready"; roots: CategoryNode[] };

function useCatalog() {
  const { locale } = useI18n();
  const [state, setState] = useState<TreeState>({ phase: "loading" });
  const [request, setRequest] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getCategoryTree(controller.signal, request === 0, locale).then(
      (roots) => {
        if (!controller.signal.aborted) setState({ phase: "ready", roots });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          const detail = !navigator.onLine
            ? "Dein Browser ist offline. Verbinde dich erneut und lade die Kategorien."
            : error instanceof ApiClientError && error.kind === "timeout"
              ? "Die Anfrage hat zu lange gedauert. Versuche es erneut."
              : "Prüfe deine Verbindung und versuche es erneut.";
          setState({ phase: "error", detail });
        }
      },
    );
    return () => controller.abort();
  }, [request, locale]);
  return {
    state,
    reload() {
      setState({ phase: "loading" });
      setRequest((count) => count + 1);
    },
  };
}

function resolvePath(pathname: string) {
  try {
    return pathname
      .replace(/\/$/, "")
      .split("/")
      .map((slug) => encodeURIComponent(decodeURIComponent(slug)))
      .join("/");
  } catch {
    return "";
  }
}

function UniverseHero({
  roots,
  topics,
  favorites,
}: {
  roots?: number;
  topics?: number;
  favorites?: number;
}) {
  const { t } = useI18n();
  return (
    <div className="ku-hero">
      <div>
        <h1>
          <span>{t("Wissensuniversum")}</span>
        </h1>
        <p>
          {t(
            "Durchquere sechs Sektoren, entdecke neue Themen und stelle deine eigene Wissensroute zusammen.",
          )}
        </p>
      </div>
      {roots !== undefined && (
        <dl className="ku-hero-stats">
          <div>
            <dt>
              <Aperture size={16} aria-hidden="true" /> {t("Wissenswelten")}
            </dt>
            <dd>{roots}</dd>
          </div>
          <div>
            <dt>
              <Radio size={16} aria-hidden="true" /> {t("Unterkategorien")}
            </dt>
            <dd>{topics}</dd>
          </div>
          <div>
            <dt>
              <Star size={16} aria-hidden="true" /> {t("Favoriten")}
            </dt>
            <dd>{favorites}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}

export default function UniversePage() {
  const { state } = useAuth();
  const accountId =
    state.status === "authenticated" ? state.user.id : undefined;
  return <UniverseContent key={accountId ?? "guest"} accountId={accountId} />;
}

function UniverseContent({ accountId }: { accountId?: string }) {
  const { label: localizedMessage, t, locale } = useI18n();
  const { profile } = usePlayer();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { state, reload } = useCatalog();
  const prefs = useUniversePreferences(accountId);
  const [filters, setFilters] = useState(initialFilter);
  const [selected, setSelected] = useState<string>();
  const [compare, setCompare] = useState<string[]>([]);
  const trigger = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const overviewFocus = useRef<HTMLHeadingElement>(null);
  const catalog = useMemo(
    () => indexCatalog(state.phase === "ready" ? state.roots : [], locale),
    [state, locale],
  );
  const favorites = useMemo(
    () => new Set(prefs.favoriteIds),
    [prefs.favoriteIds],
  );
  const results = useMemo(
    () => filterCatalog(catalog.entries, filters, favorites, locale),
    [catalog, filters, favorites, locale],
  );
  const chosen = selected ? catalog.byId.get(selected) : undefined;
  const path = resolvePath(pathname);
  const overview = path === "/universe";
  const detail = catalog.byPath.get(path);
  const actions: CategoryActions = {
    favorites,
    loadout: prefs.loadout,
    compare,
    toggleFavorite: prefs.toggleFavorite,
    toggleLoadout: prefs.toggleLoadout,
    toggleCompare: (id) =>
      setCompare((current) => toggleId(current, id, comparisonLimit)),
  };
  useEffect(() => {
    if (detail) document.title = detail.node.name + " | MINDCLASH";
  }, [detail]);

  function select(entry: CatalogEntry) {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelected(entry.node.id);
    if (
      matchMedia(
        "(max-width: 840px), (max-width: 1024px) and (max-height: 510px) and (orientation: landscape)",
      ).matches
    ) {
      void navigate(entry.path);
      return;
    }
    requestAnimationFrame(() =>
      panel.current
        ?.querySelector<HTMLElement>("h2")
        ?.focus({ preventScroll: true }),
    );
  }
  function close() {
    setSelected(undefined);
    requestAnimationFrame(() => {
      if (trigger.current?.isConnected) trigger.current.focus();
      else overviewFocus.current?.focus();
    });
  }

  if (state.phase !== "ready") {
    return (
      <article className="ku-page">
        <UniverseHero />
        <div className="ku-module">
          {state.phase === "loading" ? (
            <LoadingState title={t("Wissenswelten werden geladen")}>
              {t("Die Verbindung zum Kategorienkatalog wird aufgebaut.")}
            </LoadingState>
          ) : (
            <ErrorState
              title={t("Kategorien konnten nicht geladen werden")}
              action={
                <Button onClick={reload}>{t("Kategorien erneut laden")}</Button>
              }
            >
              {state.detail}
            </ErrorState>
          )}
        </div>
      </article>
    );
  }
  if (!overview) {
    return (
      <article className="ku-page">
        {detail ? (
          <>
            <CategoryDetail
              entry={detail}
              catalog={catalog}
              actions={actions}
            />
            <KnowledgeSelection
              catalog={catalog}
              actions={actions}
              resetLoadout={prefs.resetLoadout}
              staleFavorites={prefs.favoriteIds.filter(
                (id) => !catalog.byId.has(id),
              )}
            />
          </>
        ) : (
          <div className="ku-module">
            <h1>{t("Kategorie nicht gefunden")}</h1>
            <p>
              {t("Diese Wissenswelt ist im aktiven Katalog nicht verfügbar.")}
            </p>
            <Link to="/universe">{t("Zum Wissensuniversum")}</Link>
          </div>
        )}
      </article>
    );
  }

  const activeFavoriteCount = prefs.favoriteIds.filter((id) =>
    catalog.byId.has(id),
  ).length;
  return (
    <article className="ku-page">
      <UniverseHero
        roots={state.roots.length}
        topics={catalog.entries.length - state.roots.length}
        favorites={activeFavoriteCount}
      />
      {!state.roots.length ? (
        <div className="ku-module">
          <EmptyState title={t("Der Kategorienkatalog ist leer")}>
            {t("Sobald Kategorien verfügbar sind, erscheinen sie hier.")}{" "}
            <Button variant="outline" onClick={reload}>
              {t("Erneut prüfen")}
            </Button>
          </EmptyState>
        </div>
      ) : (
        <>
          {prefs.error && (
            <div className="ku-module" role="alert">
              <p>{localizedMessage(prefs.error)}</p>
              <button type="button" onClick={prefs.reload}>
                {t("Kontoauswahl neu laden")}
              </button>
            </div>
          )}
          {accountId && (
            <div className="ku-module">
              {profile?.interestTopics.length ? (
                <KnowledgePassport topics={profile.interestTopics} />
              ) : null}
              <Link to="/settings?bereich=Gameplay">
                {t("Themenreihenfolge bearbeiten")}
              </Link>
              <GuestKnowledgeImport />
            </div>
          )}
          <UniverseControls
            filters={filters}
            update={(value) =>
              setFilters((current) => ({ ...current, ...value }))
            }
            view={prefs.view}
            changeView={prefs.changeView}
          />
          <KnowledgeCompass
            sector={filters.sector}
            onChange={(sector) =>
              setFilters((current) => ({ ...current, sector }))
            }
            hasOther={catalog.entries.some(
              ({ sector }) => sector.id === "weitere",
            )}
          />
          <div className="ku-results-head">
            <h2 ref={overviewFocus} tabIndex={-1}>
              <span role="status">
                {results.length}{" "}
                {results.length === 1 ? t("Kategorie") : t("Kategorien")}
              </span>
            </h2>
            <SelectionShortcut />
          </div>
          <div className="ku-stage" data-selected={Boolean(chosen)}>
            <div className="ku-main-view">
              {!results.length ? (
                <div className="ku-module">
                  <EmptyState
                    title={
                      filters.favorites && !activeFavoriteCount
                        ? t("Keine verfügbaren Favoriten")
                        : t("Keine passenden Kategorien")
                    }
                    action={
                      <Button
                        variant="outline"
                        onClick={() => setFilters(initialFilter)}
                      >
                        {t("Filter zurücksetzen")}
                      </Button>
                    }
                  >
                    {t(
                      "Öffne eine Wissenswelt für weitere Themen oder ändere deine Suche.",
                    )}
                  </EmptyState>
                </div>
              ) : prefs.view === "galaxy" ? (
                <KnowledgeGalaxy
                  entries={results}
                  selected={selected}
                  favorites={favorites}
                  query={filters.query}
                  onSelect={select}
                />
              ) : (
                <CategoryResults
                  entries={results}
                  view={prefs.view}
                  query={filters.query}
                  selected={selected}
                  favorites={favorites}
                  onSelect={select}
                />
              )}
            </div>
            {chosen && (
              <div className="ku-inspector-wrap" ref={panel}>
                <CategoryDetail
                  entry={chosen}
                  catalog={catalog}
                  actions={actions}
                  close={close}
                />
              </div>
            )}
          </div>
        </>
      )}
      <div className="ku-discovery">
        <KnowledgeRoulette
          all={catalog.entries}
          matches={results}
          favorites={favorites}
          onPick={(entry) => setSelected(entry.node.id)}
        />
        <KnowledgeSelection
          catalog={catalog}
          actions={actions}
          resetLoadout={prefs.resetLoadout}
          staleFavorites={prefs.favoriteIds.filter(
            (id) => !catalog.byId.has(id),
          )}
        />
      </div>
    </article>
  );
}

import { WorldProgress } from "../training/Progress";
import { useLearning } from "../training/useLearning";
import type { Learning } from "@mindclash/shared/learning";
import { GuestKnowledgeImport } from "../profiles/GuestKnowledgeImport";
import "../profiles/profiles.css";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Globe,
  Gamepad2,
  Orbit,
  Languages,
  ChevronRight,
  Play,
  Search,
  Star,
} from "lucide-react";
import { type CategoryNode } from "@mindclash/shared";
import { CategoryCard } from "../components/gaming";
import { worldTheme } from "../design-system/themes";
import { Button } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { getCategoryRoots, localizeTree } from "../system-data";
import {
  filterCatalog,
  indexCatalog,
  initialFilter,
} from "../universe/catalog";
import { useUniversePreferences } from "../universe/preferences";
import { CatalogStatus } from "./CatalogStatus";
import { useCoreFeatures } from "./CoreFeatures";
import { topicPlayable, topicSummary } from "./topicAvailability";
import "../dashboard/dashboard.css";
import "../universe/universe.css";
import "./core.css";
import "./play-art.css";
import "./worlds.css";
import { nativeNames } from "../i18n/messages";

export function flattenWorlds(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((node) => [node, ...flattenWorlds(node.children)]);
}

export function useCoreWorlds() {
  const { locale } = useI18n();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{
    attempt: number;
    nodes?: CategoryNode[];
  }>();
  useEffect(() => {
    const controller = new AbortController();
    void getCategoryRoots(controller.signal).then(
      (nodes) => {
        if (!controller.signal.aborted) setResult({ attempt, nodes });
      },
      () => {
        if (!controller.signal.aborted) setResult({ attempt });
      },
    );
    return () => controller.abort();
  }, [attempt]);
  // Locale changes reuse the loaded tree so the search field stays mounted.
  const current = result?.attempt === attempt ? result : undefined;
  const roots = current?.nodes;
  const nodes = useMemo(
    () => roots && localizeTree(roots, locale),
    [roots, locale],
  );
  return {
    nodes,
    failed: !!current && !current.nodes,
    retrying: !current && !!result && !result.nodes,
    reload: () => retry((value) => value + 1),
  };
}

function WorldOrbits() {
  return (
    <svg className="world-orbits" aria-hidden viewBox="0 0 562 310">
      <g transform="rotate(-22 285 148)" fill="none">
        <path
          d="M190,124 C14,130 20,174 285,178 C548,174 554,130 378,124"
          stroke="#ffcfb2"
          strokeWidth="6"
          opacity=".9"
        />
        <path
          d="M190,121 C-37,121 1,184 285,184 C572,185 606,121 379,121"
          stroke="#ffe0d8"
          strokeWidth="2"
        />
      </g>
      <g fill="#eadfff">
        <path d="M96 90l4 13 12 3-12 3-4 13-4-13-12-3 12-3z" />
        <path d="M431 198l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <circle cx="108" cy="167" r="3" />
        <circle cx="195" cy="42" r="2" />
        <circle cx="446" cy="55" r="3" />
        <circle cx="406" cy="224" r="2" />
        <circle cx="172" cy="242" r="2.5" />
      </g>
    </svg>
  );
}

function WorldCard({
  progress,
  node,
  path,
  rootSlug,
  context,
  favorite,
  disabled,
  toggle,
}: {
  progress?: Learning["worlds"][number];
  node: CategoryNode;
  path: string;
  rootSlug: string;
  context?: string;
  favorite: boolean;
  disabled: boolean;
  toggle: () => void;
}) {
  const { t, locale } = useI18n();
  return (
    <div className="core-world">
      <Link data-sound="planet" to={path}>
        <CategoryCard
          slug={rootSlug}
          title={node.name}
          heading="h2"
          description={[
            context,
            topicSummary(node, t("In Vorbereitung"), locale) ??
              t("Bestand unbekannt"),
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </Link>
      <WorldProgress row={progress} />
      <Button
        variant="ghost"
        data-sound={favorite ? "favoriteRemove" : "favoriteAdd"}
        aria-pressed={favorite}
        disabled={disabled}
        onClick={toggle}
        aria-label={t("Favorit: {name}", { name: node.name })}
      >
        <Star
          size={21}
          fill={favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </Button>
    </div>
  );
}

export default function CoreWorlds() {
  const { t, label, locale } = useI18n();
  const { pathname } = useLocation();
  const { state } = useAuth();
  const account = state.status === "authenticated" ? state.user.id : undefined;
  const prefs = useUniversePreferences(account);
  const disableFavorites =
    state.status === "initializing" ||
    state.status === "error" ||
    prefs.waitingForAccount;
  const worlds = useCoreWorlds();
  const progress = useLearning().value?.worlds;
  const features = useCoreFeatures();
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [playableOnly, setPlayableOnly] = useState(false);
  const path = pathname.replace(/\/$/, "");
  const detail = path !== "/universe";
  const { entries, byPath, byId } = indexCatalog(worlds.nodes ?? [], locale);
  const entry = byPath.get(path);
  const current = entry?.node;
  const world = entry && worldTheme(entry.rootSlug);
  const parent = current?.parentId ? byId.get(current.parentId) : undefined;
  const playableTopic =
    current && topicPlayable(current, locale) === false
      ? parent?.node
      : current;
  const visible = filterCatalog(
    entries,
    {
      ...initialFilter,
      query: search,
      favorites: favoritesOnly,
      level: playableOnly ? "all" : "auto",
    },
    new Set(prefs.favoriteIds),
    locale,
  ).filter(({ node }) => !playableOnly || topicPlayable(node, locale));
  const cards = (items: typeof entries) => (
    <div className="dash-worlds">
      {items.map(({ node, path, rootSlug }) => (
        <WorldCard
          progress={progress?.find((w) => w.id === node.id)}
          key={node.id}
          node={node}
          path={path}
          rootSlug={rootSlug}
          context={
            !detail && node.parentId
              ? byId.get(node.parentId)?.node.name
              : undefined
          }
          favorite={prefs.favoriteIds.includes(node.id)}
          disabled={disableFavorites}
          toggle={() => prefs.toggleFavorite(node.id)}
        />
      ))}
    </div>
  );
  if (detail && worlds.nodes && !current)
    return (
      <article className="core-page ku-page core-worlds world-missing">
        <div className="core-world-label">
          <Orbit aria-hidden /> {t("Wissenswelten")}
        </div>
        <h1>{t("Thema nicht gefunden")}</h1>
        <p role="status">
          {t("Diese Wissenswelt ist im aktiven Katalog nicht verfügbar.")}
        </p>
        <div className="ds-actions">
          <Link className="ds-button ds-button--primary" to="/universe">
            <Globe aria-hidden />
            {t("Alle Wissenswelten")}
          </Link>
          <Link className="ds-button ds-button--outline" to="/play">
            <Gamepad2 aria-hidden />
            {t("Spielmodi")}
          </Link>
        </div>
        {prefs.error && <p role="alert">{label(prefs.error)}</p>}
      </article>
    );

  return (
    <article
      className="core-page dashboard ku-page core-worlds"
      data-detail={detail}
    >
      {detail && (
        <div className="core-world-trail">
          <Link to="/universe">
            <ArrowLeft size={21} aria-hidden />
            {t("Wissenswelten")}
          </Link>
          {parent && (
            <>
              <ChevronRight size={14} aria-hidden="true" />
              <Link to={parent.path}>{parent.node.name}</Link>
            </>
          )}
        </div>
      )}
      <header className="ku-hero core-world-hero">
        {current && <WorldOrbits />}
        <div className="core-world-heading">
          {world && (
            <div className="core-world-label">
              <world.icon aria-hidden size={22} color={world.accent} />
              {parent?.node.name ?? t("Wissenswelt")}
            </div>
          )}
          <h1>{current?.name ?? t("Wissenswelten")}</h1>
          {current && current.description !== current.name && (
            <p>{current.description}</p>
          )}
          {current && (
            <WorldProgress row={progress?.find((w) => w.id === current.id)} />
          )}
          {current && features.training && (
            <p className="world-language">
              {topicSummary(current, t("In Vorbereitung"), locale) ??
                t("Bestand unbekannt")}
            </p>
          )}
        </div>
        {current && (
          <div className="ds-actions core-world-actions">
            {features.training &&
              playableTopic &&
              topicPlayable(playableTopic, locale) !== false && (
                <Link
                  className="ds-button ds-button--primary ds-button--lg"
                  to={
                    "/play?modus=training&welt=" +
                    encodeURIComponent(playableTopic.id)
                  }
                >
                  <Play size={21} aria-hidden />
                  {playableTopic !== current && playableTopic.name + " · "}
                  {topicPlayable(playableTopic, locale)
                    ? t("Thema spielen")
                    : t("Fragenbestand prüfen")}
                </Link>
              )}
            <Button
              className="ds-button--lg"
              variant="outline"
              data-sound={
                prefs.favoriteIds.includes(current.id)
                  ? "favoriteRemove"
                  : "favoriteAdd"
              }
              aria-pressed={prefs.favoriteIds.includes(current.id)}
              disabled={disableFavorites}
              onClick={() => prefs.toggleFavorite(current.id)}
            >
              <Star
                size={16}
                fill={
                  prefs.favoriteIds.includes(current.id)
                    ? "currentColor"
                    : "none"
                }
                aria-hidden="true"
              />{" "}
              {t("Favorit")}
            </Button>
          </div>
        )}
      </header>
      {account && !detail && <GuestKnowledgeImport />}
      {prefs.error && <p role="alert">{label(prefs.error)}</p>}
      {worlds.failed || worlds.retrying ? (
        <CatalogStatus reload={worlds.reload} retrying={worlds.retrying}>
          <p role="alert">
            {t("Die Wissenswelten konnten nicht geladen werden.")}
          </p>
        </CatalogStatus>
      ) : !worlds.nodes ? (
        <CatalogStatus role="status">
          <p>{t("Wissenswelten werden geladen …")}</p>
        </CatalogStatus>
      ) : detail ? (
        !!current?.children.length && (
          <>
            <h2>{t("Wähle ein Thema")}</h2>
            {cards(entries.filter(({ node }) => node.parentId === current.id))}
          </>
        )
      ) : (
        <>
          <div className="core-filter core-world-filter">
            <label>
              <span className="sr-only">{t("Thema suchen")}</span>
              <span className="core-search">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  placeholder={t("Wissenswelten und Themen suchen")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </span>
            </label>
            {features.training && (
              <Button
                variant="outline"
                aria-pressed={playableOnly}
                onClick={() => setPlayableOnly(!playableOnly)}
              >
                <Play size={16} aria-hidden="true" /> {t("Nur spielbar")}
              </Button>
            )}
            <Button
              variant="outline"
              aria-pressed={favoritesOnly}
              onClick={() => setFavoritesOnly(!favoritesOnly)}
            >
              <Star size={16} aria-hidden="true" /> {t("Favoriten")}
            </Button>
          </div>
          {visible.length ? (
            <>
              {cards(visible)}
              <p className="worlds-count">
                <Languages size={18} aria-hidden />
                {visible.length} {t("Wissenswelten")} · {nativeNames[locale]}
              </p>
            </>
          ) : (
            <p role="status">{t("Keine passenden Themen gefunden.")}</p>
          )}
        </>
      )}
    </article>
  );
}

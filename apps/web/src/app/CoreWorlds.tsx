import { WorldProgress } from "../training/Progress";
import { useLearning } from "../training/useLearning";
import type { Learning } from "@mindclash/shared/learning";
import { GuestKnowledgeImport } from "../profiles/GuestKnowledgeImport";
import "../profiles/profiles.css";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronRight, Play, Search, Star } from "lucide-react";
import { type CategoryNode } from "@mindclash/shared";
import { CategoryCard } from "../components/gaming";
import { worldTheme } from "../design-system/themes";
import { Button, Card } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { getCategoryRoots, localizeTree } from "../system-data";
import {
  filterCatalog,
  indexCatalog,
  initialFilter,
} from "../universe/catalog";
import { useUniversePreferences } from "../universe/preferences";
import { useCoreFeatures } from "./CoreFeatures";
import { topicPlayable, topicSummary } from "./topicAvailability";
import "../dashboard/dashboard.css";
import "../universe/universe.css";
import "./core.css";
import "./play-art.css";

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
    reload: () => retry((value) => value + 1),
  };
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
      <Link to={path}>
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
        variant="outline"
        aria-pressed={favorite}
        disabled={disabled}
        onClick={toggle}
        aria-label={t("Favorit: {name}", { name: node.name })}
      >
        <Star
          size={16}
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
  return (
    <article className="core-page dashboard ku-page core-worlds">
      <header className="ku-hero core-world-hero">
        <div className="core-world-heading">
          {detail && (
            <div className="core-world-trail">
              <Link to="/universe">{t("Wissenswelten")}</Link>
              {parent && (
                <>
                  <ChevronRight size={14} aria-hidden="true" />
                  <Link to={parent.path}>{parent.node.name}</Link>
                </>
              )}
            </div>
          )}
          <h1>
            {world && (
              <world.icon aria-hidden size="0.88em" color={world.accent} />
            )}{" "}
            {current?.name ?? t("Wissenswelten")}
          </h1>
          {current && <p>{current.description}</p>}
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
                  className="ds-button ds-button--primary"
                  to={
                    "/play?modus=training&welt=" +
                    encodeURIComponent(playableTopic.id)
                  }
                >
                  {playableTopic !== current && playableTopic.name + " · "}
                  {topicPlayable(playableTopic, locale)
                    ? t("Thema spielen")
                    : t("Fragenbestand prüfen")}
                  <ArrowRight size={18} aria-hidden />
                </Link>
              )}
            <Button
              variant="outline"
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
      {worlds.failed ? (
        <Card>
          <p role="alert">
            {t("Die Wissenswelten konnten nicht geladen werden.")}
          </p>
          <Button onClick={worlds.reload}>{t("Erneut laden")}</Button>
        </Card>
      ) : !worlds.nodes ? (
        <p role="status">{t("Wissenswelten werden geladen …")}</p>
      ) : detail ? (
        current ? (
          !!current.children.length &&
          cards(entries.filter(({ node }) => node.parentId === current.id))
        ) : (
          <p role="status">{t("Diese Seite ist nicht verfügbar.")}</p>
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
                  placeholder={t("Thema suchen")}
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
            cards(visible)
          ) : (
            <p role="status">{t("Keine passenden Themen gefunden.")}</p>
          )}
        </>
      )}
    </article>
  );
}

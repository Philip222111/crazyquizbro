import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Play, Search, Star } from "lucide-react";
import { LanguageOption } from "../i18n/LanguageOption";
import { isLocale, type Locale, type CategoryNode } from "@mindclash/shared";
import { CategoryCard } from "../components/gaming";
import { Button, Card } from "../components/ui";
import { useAuth } from "../auth/AuthProvider";
import { useI18n } from "../i18n/LanguageProvider";
import { getCategoryTree } from "../system-data";
import {
  filterCatalog,
  indexCatalog,
  initialFilter,
} from "../universe/catalog";
import { useUniversePreferences } from "../universe/preferences";
import { useCoreFeatures } from "./CoreFeatures";
import { topicLanguages, topicSummary } from "./topicAvailability";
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
    locale: string;
    attempt: number;
    nodes?: CategoryNode[];
  }>();
  useEffect(() => {
    const controller = new AbortController();
    void getCategoryTree(controller.signal, true, locale).then(
      (nodes) => {
        if (!controller.signal.aborted) setResult({ locale, attempt, nodes });
      },
      () => {
        if (!controller.signal.aborted) setResult({ locale, attempt });
      },
    );
    return () => controller.abort();
  }, [locale, attempt]);
  const current =
    result?.locale === locale && result.attempt === attempt
      ? result
      : undefined;
  return {
    nodes: current?.nodes,
    failed: !!current && !current.nodes,
    reload: () => retry((value) => value + 1),
  };
}

function WorldCard({
  node,
  path,
  rootSlug,
  context,
  favorite,
  toggle,
}: {
  node: CategoryNode;
  path: string;
  rootSlug: string;
  context?: string;
  favorite: boolean;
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
          description={[context, topicSummary(node, t("In Vorbereitung"), locale)].filter(Boolean).join(" · ")}
        />
      </Link>
      <Button
        variant="outline"
        aria-pressed={favorite}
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
  const worlds = useCoreWorlds();
  const features = useCoreFeatures();
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [playableOnly, setPlayableOnly] = useState(false);
  const path = pathname.replace(/\/$/, "");
  const detail = path !== "/universe";
  const { entries, byPath, byId } = indexCatalog(worlds.nodes ?? [], locale);
  const current = byPath.get(path)?.node;
  const parent = current?.parentId ? byId.get(current.parentId) : undefined;
  const playableTopic = current && topicLanguages(current)?.length === 0
    ? parent?.node
    : current;
  const [choice, setChoice] = useState<{id:string; code:Locale}>();
  const languages = playableTopic && topicLanguages(playableTopic);
  const preference = choice && choice.id === playableTopic?.id ? choice.code : locale;
  const language = languages?.includes(preference) ? preference : languages?.[0];
  const visible = filterCatalog(
    entries,
    { ...initialFilter, query: search, favorites: favoritesOnly,
      level: playableOnly ? "all" : "auto" },
    new Set(prefs.favoriteIds),
    locale,
  ).filter(({ node }) => !playableOnly || topicLanguages(node)?.length !== 0);
  const cards = (items: typeof entries) => (
    <div className="dash-worlds">
      {items.map(({ node, path, rootSlug }) => (
        <WorldCard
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
          <h1>{current?.name ?? t("Wissenswelten")}</h1>
          {current && <p>{current.description}</p>}
          {current && playableTopic && languages && language && features.training && (
            <label className="world-language">
              {t("Fragensprache")}
              <select
                className="language-picker"
                data-flag={language}
                value={language}
                onChange={event => {
                  const code = event.target.value;
                  if (isLocale(code)) setChoice({id: playableTopic.id, code});
                }}
              >
                {languages.map(code => (
                  <LanguageOption key={code} code={code} count={playableTopic.trainingCounts?.[code]} />
                ))}
              </select>
            </label>
          )}
          {current?.trainingCounts && !language && <p>{t("In Vorbereitung")}</p>}
        </div>
        {current && (
          <div className="ds-actions core-world-actions">
            {features.training && playableTopic && topicLanguages(playableTopic)?.length !== 0 && (
              <Link
                className="ds-button ds-button--primary"
                to={"/play?modus=training&welt=" + encodeURIComponent(playableTopic.id) + (language ? "&sprache=" + language : "")}
              >
                <Play size={16} aria-hidden="true" />
                {playableTopic !== current && playableTopic.name + " · "}{t("Thema spielen")}
              </Link>
            )}
            <Button
              variant="outline"
              aria-pressed={prefs.favoriteIds.includes(current.id)}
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
              <Button variant="outline" aria-pressed={playableOnly} onClick={() => setPlayableOnly(!playableOnly)}>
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

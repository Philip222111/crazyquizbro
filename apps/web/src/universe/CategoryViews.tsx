import { useI18n } from "../i18n/LanguageProvider";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  Layers3,
  Star,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button, IconButton, StatusBadge } from "../components/ui";
import { highlight, type Catalog, type CatalogEntry } from "./catalog";
import { comparisonLimit, selectionLimit } from "./preferences";
import { WorldArt } from "./WorldArt";

export function Highlight({ value, query }: { value: string; query: string }) {
  return query.trim()
    ? highlight(value, query).map(({ text, marked }, index) =>
        marked ? <mark key={index}>{text}</mark> : text,
      )
    : value;
}

export function CategoryResults({
  entries,
  view,
  query,
  selected,
  favorites,
  onSelect,
}: {
  entries: readonly CatalogEntry[];
  view: "cards" | "list";
  query: string;
  selected?: string;
  favorites: ReadonlySet<string>;
  onSelect: (entry: CatalogEntry) => void;
}) {
  const { t, label } = useI18n();
  return (
    <ul className={view === "cards" ? "ku-result-grid" : "ku-result-list"}>
      {entries.map((entry) => (
        <li key={entry.node.id}>
          <button
            type="button"
            className="ku-result"
            data-sound="planet"
            aria-pressed={selected === entry.node.id}
            onClick={(event) => {
              event.currentTarget.focus();
              onSelect(entry);
            }}
          >
            <WorldArt entry={entry} favorite={favorites.has(entry.node.id)} />
            <span className="ku-result-copy">
              <strong>
                <Highlight value={entry.node.name} query={query} />
              </strong>
              {view === "cards" && (
                <span>
                  <Highlight value={entry.node.description} query={query} />
                </span>
              )}
              <small>
                {label(entry.sector.label)} ·{" "}
                {entry.node.parentId
                  ? t("Unterkategorie")
                  : t("Hauptkategorie")}
              </small>
            </span>
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="ku-result-arrow"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

export type CategoryActions = {
  favorites: ReadonlySet<string>;
  loadout: readonly string[];
  compare: readonly string[];
  toggleFavorite: (id: string) => void;
  toggleLoadout: (id: string) => void;
  toggleCompare: (id: string) => void;
};

function EntryActions({
  entry,
  actions,
}: {
  entry: CatalogEntry;
  actions: CategoryActions;
}) {
  const { t } = useI18n();
  const id = entry.node.id;
  const favorite = actions.favorites.has(id);
  const selected = actions.loadout.includes(id);
  const compared = actions.compare.includes(id);
  return (
    <div className="ku-entry-actions">
      <Button
        variant="outline"
        data-sound={favorite ? "favoriteRemove" : "favoriteAdd"}
        aria-pressed={favorite}
        onClick={() => actions.toggleFavorite(id)}
      >
        <Star
          size={16}
          fill={favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
        {favorite ? t("Favorit entfernen") : t("Als Favorit merken")}
      </Button>
      <Button
        variant="outline"
        data-sound="loadout"
        aria-pressed={selected}
        disabled={!selected && actions.loadout.length >= selectionLimit}
        onClick={() => actions.toggleLoadout(id)}
      >
        {selected ? t("Aus Themenauswahl entfernen") : t("Zur Themenauswahl")}
      </Button>
      <Button
        variant="outline"
        data-sound="confirm"
        aria-pressed={compared}
        disabled={!compared && actions.compare.length >= comparisonLimit}
        onClick={() => actions.toggleCompare(id)}
      >
        {compared ? t("Aus Vergleich entfernen") : t("Zum Vergleich")}
      </Button>
    </div>
  );
}

function Subcategories({
  entry,
  catalog,
  inline,
}: {
  entry: CatalogEntry;
  catalog: Catalog;
  inline: boolean;
}) {
  const { t } = useI18n();
  const children = entry.node.children.flatMap(({ id }) => {
    const child = catalog.byId.get(id);
    return child ? [child] : [];
  });
  return (
    <section className="ku-subcategories">
      <h2>
        {t("Unterkategorien")} <span>{children.length}</span>
      </h2>
      {children.length ? (
        <ul className={inline ? "ku-sub-list" : "ku-sub-grid"}>
          {children.map((child) => (
            <li key={child.node.id}>
              <Link to={child.path}>
                <span>
                  <strong>{child.node.name}</strong>
                  {!inline && <small>{child.node.description}</small>}
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>{t("Für diese Kategorie sind keine Unterkategorien verfügbar.")}</p>
      )}
    </section>
  );
}

export function CategoryDetail({
  entry,
  catalog,
  actions,
  close,
}: {
  entry: CatalogEntry;
  catalog: Catalog;
  actions: CategoryActions;
  close?: () => void;
}) {
  const { t, label } = useI18n();
  const parent = entry.node.parentId
    ? catalog.byId.get(entry.node.parentId)
    : undefined;
  const Title = close ? "h2" : "h1";
  return (
    <div className={close ? "ku-inspector" : "ku-detail"}>
      <div className="ku-detail-copy">
        {close ? (
          <div className="ku-inspector-top">
            <span>{label(entry.sector.label)}</span>
            <IconButton
              variant="ghost"
              label={t("Kategorie-Panel schliessen")}
              onClick={close}
            >
              <X size={18} />
            </IconButton>
          </div>
        ) : (
          <Link className="ku-back" to={parent?.path ?? "/universe"}>
            <ChevronLeft size={17} aria-hidden="true" />
            {parent?.node.name ?? t("Zum Wissensuniversum")}
          </Link>
        )}
        <div className="ku-detail-heading">
          <WorldArt
            entry={entry}
            favorite={actions.favorites.has(entry.node.id)}
          />
          <div>
            {!close && (
              <p className="ku-eyebrow">{label(entry.sector.label)}</p>
            )}
            <Title id="ku-category-title" tabIndex={-1}>
              {entry.node.name}
            </Title>
            <p>{entry.node.description}</p>
          </div>
        </div>
        <EntryActions entry={entry} actions={actions} />
        {close && (
          <Link to={entry.path} className="ku-detail-link">
            {t("Kategorie-Detailseite")}{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      <Subcategories entry={entry} catalog={catalog} inline={Boolean(close)} />
      {!close && (
        <section className="ku-module ku-category-availability">
          <h2>{t("Mit dieser Wissenswelt spielen")}</h2>
          <Link
            className="ds-button ds-button--outline"
            to={"/training?welt=" + encodeURIComponent(entry.node.id)}
          >
            {t("Wissenswelt trainieren")}
          </Link>
        </section>
      )}
    </div>
  );
}

export function KnowledgeSelection({
  catalog,
  actions,
  resetLoadout,
  staleFavorites,
}: {
  catalog: Catalog;
  actions: CategoryActions;
  resetLoadout: () => void;
  staleFavorites: readonly string[];
}) {
  const { t, label } = useI18n();
  const loadout = actions.loadout;
  const compare = actions.compare;
  return (
    <div className="ku-selection" id="themenauswahl">
      <section className="ku-module" aria-labelledby="ku-loadout-title">
        <h2 id="ku-loadout-title">
          <Layers3 size={19} aria-hidden="true" />{" "}
          {t("Persönliche Themenauswahl")}
        </h2>
        <p role="status">
          {loadout.length} {t("von")} {selectionLimit} {t("Plätzen belegt")}
        </p>
        {loadout.length ? (
          <>
            <ul className="ku-selection-items">
              {loadout.map((id) => {
                const entry = catalog.byId.get(id);
                return (
                  <li key={id}>
                    {entry ? (
                      <Link to={entry.path}>{entry.node.name}</Link>
                    ) : (
                      <span>{t("Nicht mehr verfügbar")}</span>
                    )}
                    <IconButton
                      variant="ghost"
                      label={t("{title} aus Themenauswahl entfernen", {
                        title:
                          entry?.node.name ?? t("Nicht verfügbare Kategorie"),
                      })}
                      onClick={() => actions.toggleLoadout(id)}
                    >
                      <X size={16} />
                    </IconButton>
                  </li>
                );
              })}
            </ul>
            <Button variant="ghost" onClick={resetLoadout}>
              {t("Themenauswahl zurücksetzen")}
            </Button>
          </>
        ) : (
          <p>{t("Öffne eine Kategorie, um sie hier vorzumerken.")}</p>
        )}
        {staleFavorites.length > 0 && (
          <Button
            variant="outline"
            onClick={() => actions.toggleFavorite(staleFavorites[0]!)}
          >
            {t("Nicht mehr verfügbaren Favoriten entfernen (")}
            {staleFavorites.length})
          </Button>
        )}
      </section>
      <section className="ku-module" aria-labelledby="ku-compare-title">
        <h2 id="ku-compare-title">
          <Layers3 size={19} aria-hidden="true" /> {t("Kategorievergleich")}
        </h2>
        <p role="status">
          {compare.length} {t("von")} {comparisonLimit}{" "}
          {t("Kategorien im Vergleich")}
        </p>
        {compare.length ? (
          <ul className="ku-compare-items">
            {compare.map((id) => {
              const entry = catalog.byId.get(id);
              if (!entry) return null;
              return (
                <li key={id}>
                  <div className="ku-compare-head">
                    <Link to={entry.path}>
                      <strong>{entry.node.name}</strong>
                    </Link>
                    <IconButton
                      variant="ghost"
                      label={t("{title} aus Vergleich entfernen", {
                        title: entry.node.name,
                      })}
                      onClick={() => actions.toggleCompare(id)}
                    >
                      <X size={16} />
                    </IconButton>
                  </div>
                  <p>{label(entry.sector.label)}</p>
                  <p>{entry.node.description}</p>
                  <p>
                    {entry.node.children.length
                      ? entry.node.children
                          .map((child) => child.name)
                          .join(", ")
                      : t("Keine Unterkategorien")}
                  </p>
                  {actions.favorites.has(id) && (
                    <StatusBadge>{t("Favorit")}</StatusBadge>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p>
            {t(
              "Merke bis zu drei Kategorien über ihre Detailansicht zum Vergleichen vor.",
            )}
          </p>
        )}
      </section>
    </div>
  );
}

export function SelectionShortcut() {
  const { t } = useI18n();
  return (
    <a href="#themenauswahl" className="ku-back">
      {t("Themenauswahl und Vergleich")}{" "}
      <ArrowDown size={16} aria-hidden="true" />
    </a>
  );
}

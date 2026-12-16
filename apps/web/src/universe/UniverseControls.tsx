import { useI18n } from "../i18n/LanguageProvider";
import { SlidingIndicator } from "../design-system/SlidingIndicator";
import {
  Compass,
  ChevronDown,
  LayoutGrid,
  List,
  Orbit,
  Search,
  Shuffle,
  Star,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button, IconButton } from "../components/ui";
import {
  otherSector,
  sectors,
  type CatalogEntry,
  type Filter,
} from "./catalog";
import type { View } from "./preferences";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const views = [
  { id: "galaxy", label: "Galaxie", icon: Orbit },
  { id: "cards", label: "Karten", icon: LayoutGrid },
  { id: "list", label: "Liste", icon: List },
] as const;

export function UniverseControls({
  filters,
  update,
  view,
  changeView,
}: {
  filters: Filter;
  update: (value: Partial<Filter>) => void;
  view: View;
  changeView: (value: View) => void;
}) {
  const { t, label: localized } = useI18n();
  return (
    <section
      className="ku-controls"
      aria-label={t("Kategorien suchen und filtern")}
    >
      <div className="ku-controls-top">
        <div className="ku-search">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label={t("Wissenswelten und Themen suchen")}
            placeholder={t("Wissenswelten und Themen suchen")}
            value={filters.query}
            maxLength={120}
            onChange={(event) => update({ query: event.target.value })}
          />
          {filters.query && (
            <IconButton
              label={t("Suche zurücksetzen")}
              variant="ghost"
              onClick={() => update({ query: "" })}
            >
              <X size={18} />
            </IconButton>
          )}
        </div>
        <div className="ku-views ds-segments" role="group" aria-label={t("Darstellung")}>
          <SlidingIndicator selector='[aria-pressed="true"]' watch={view} />
          {views.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="ghost"
              aria-pressed={view === id}
              onClick={() => changeView(id)}
            >
              <Icon size={17} aria-hidden="true" />
              {localized(label)}
            </Button>
          ))}
        </div>
      </div>
      <div className="ku-filters">
        <label>
          {t("Ebene")}{" "}
          <select
            value={filters.level}
            onChange={(event) =>
              update({ level: event.target.value as Filter["level"] })
            }
          >
            <option value="auto">{t("Automatisch")}</option>
            <option value="root">{t("Hauptkategorien")}</option>
            <option value="child">{t("Unterkategorien")}</option>
            <option value="all">{t("Alle Ebenen")}</option>
          </select>
        </label>
        <label>
          {t("Sortierung")}{" "}
          <select
            value={filters.sort}
            onChange={(event) =>
              update({ sort: event.target.value as Filter["sort"] })
            }
          >
            <option value="order">{t("Katalog")}</option>
            <option value="name">{t("Alphabetisch")}</option>
          </select>
        </label>
        <Button
          variant="outline"
          aria-pressed={filters.favorites}
          onClick={() => update({ favorites: !filters.favorites })}
        >
          <Star size={17} aria-hidden="true" />
          {t("Favoriten")}
        </Button>
      </div>
    </section>
  );
}

export function KnowledgeCompass({
  sector,
  hasOther,
  onChange,
}: {
  sector: Filter["sector"];
  hasOther: boolean;
  onChange: (id: Filter["sector"]) => void;
}) {
  const { t, label: localized } = useI18n();
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const media = matchMedia("(max-width: 580px)");
    const adapt = () => {
      if (details.current) details.current.open = !media.matches;
    };
    adapt();
    media.addEventListener("change", adapt);
    return () => media.removeEventListener("change", adapt);
  }, []);
  return (
    <details ref={details} className="ku-compass" open>
      <summary>
        <h2>
          <Compass size={19} aria-hidden="true" /> {t("Wissens-Kompass")}
        </h2>
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div
        role="group"
        aria-label={t("Galaxie-Sektoren")}
        className="ku-sector-buttons"
      >
        <button
          type="button"
          aria-pressed={sector === "all"}
          onClick={() => onChange("all")}
        >
          {t("Alle Sektoren")}
        </button>
        {[...sectors, ...(hasOther ? [otherSector] : [])].map(
          ({ id, label, color }) => (
            <button
              type="button"
              key={id}
              aria-pressed={sector === id}
              style={{ "--sector": color } as CSSProperties}
              onClick={() => onChange(id)}
            >
              <i aria-hidden="true" />
              {localized(label)}
            </button>
          ),
        )}
      </div>
    </details>
  );
}

const rouletteScopes = {
  roots: "Zufällige Hauptkategorie",
  children: "Zufällige Unterkategorie",
  filtered: "Aktive Filter",
  favorites: "Meine Favoriten",
} as const;
type RouletteScope = keyof typeof rouletteScopes;

export function KnowledgeRoulette({
  all,
  matches,
  favorites,
  onPick,
}: {
  all: readonly CatalogEntry[];
  matches: readonly CatalogEntry[];
  favorites: ReadonlySet<string>;
  onPick: (entry: CatalogEntry) => void;
}) {
  const { t, label: localized } = useI18n();
  const [scope, setScope] = useState<RouletteScope>("roots");
  const [result, setResult] = useState<string>();
  const candidates =
    scope === "filtered"
      ? matches
      : all.filter(({ node }) =>
          scope === "favorites"
            ? favorites.has(node.id)
            : (scope === "roots") === (node.parentId === null),
        );
  const picked = candidates.find(({ node }) => node.id === result);
  function roll() {
    const pool =
      candidates.length > 1
        ? candidates.filter(({ node }) => node.id !== result)
        : candidates;
    const entry = pool[Math.floor(Math.random() * pool.length)];
    if (entry) {
      setResult(entry.node.id);
      onPick(entry);
    }
  }
  return (
    <section
      className="ku-module ku-roulette"
      aria-labelledby="ku-roulette-title"
    >
      <h2 id="ku-roulette-title">
        <Shuffle size={19} aria-hidden="true" /> {t("Wissensroulette")}
      </h2>
      <label>
        {t("Auswahlpool")}{" "}
        <select
          value={scope}
          onChange={(event) => {
            setScope(event.target.value as RouletteScope);
            setResult(undefined);
          }}
        >
          {Object.entries(rouletteScopes).map(([id, label]) => (
            <option key={id} value={id}>
              {localized(label)}
            </option>
          ))}
        </select>
      </label>
      <Button
        variant="action"
        data-sound="roulette"
        disabled={!candidates.length}
        onClick={roll}
      >
        <Shuffle size={17} aria-hidden="true" />
        {picked ? t("Erneut auswählen") : t("Überrasche mich")}
      </Button>
      <div role="status">
        {!candidates.length && (
          <p>{t("Dieser Auswahlpool enthält keine verfügbaren Kategorien.")}</p>
        )}
        {picked && (
          <p className="ku-roulette-result" key={picked.node.id}>
            <Link to={picked.path}>
              {picked.node.name} {t("entdecken")}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

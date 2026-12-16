import type { CategoryNode } from "@mindclash/shared";

export const sectors = [
  {
    id: "gesellschaft",
    label: "Mensch und Gesellschaft",
    color: "#f3ae8c",
    slugs: ["geschichte", "politik", "wirtschaft", "psychologie"],
  },
  {
    id: "zukunft",
    label: "Wissenschaft und Zukunft",
    color: "#8ccfff",
    slugs: ["wissenschaft", "mathematik", "technologie", "medizin"],
  },
  {
    id: "kosmos",
    label: "Erde und Kosmos",
    color: "#83e4ca",
    slugs: ["geografie", "weltraum", "natur-tiere", "mystery"],
  },
  {
    id: "kultur",
    label: "Kultur und Unterhaltung",
    color: "#f5a6df",
    slugs: ["film-serien", "musik", "literatur", "kunst-kultur"],
  },
  {
    id: "alltag",
    label: "Alltag und Fähigkeiten",
    color: "#f7d986",
    slugs: ["sprachen", "essen-trinken", "handwerk", "logik-raetsel"],
  },
  {
    id: "wettbewerb",
    label: "Wettbewerb und Entdeckung",
    color: "#baaaff",
    slugs: ["sport", "gaming", "aktualitaet", "kuriositaeten"],
  },
] as const;

export const otherSector = {
  id: "weitere",
  label: "Weitere Welten",
  color: "#c2cddd",
} as const;
export type Sector = (typeof sectors)[number] | typeof otherSector;
const sectorBySlug = new Map<string, Sector>(
  sectors.flatMap((sector) =>
    sector.slugs.map((slug) => [slug, sector] as const),
  ),
);

// Stable across sorting, translation and filtering. Unknown worlds keep their own icon.
export function worldIndex(slug: string) {
  const sector = sectorBySlug.get(slug);
  if (!sector || sector.id === "weitere") return undefined;
  const family = sectors.findIndex((item) => item.id === sector.id);
  const position = sector.slugs.findIndex((item) => item === slug);
  return String.fromCharCode(65 + family) + (position + 1);
}

export type CatalogEntry = {
  node: CategoryNode;
  rootSlug: string;
  sector: Sector;
  path: string;
  search: string;
};

export function categoryPath(slug: string) {
  return "/universe/" + encodeURIComponent(slug);
}

export function fold(value: string) {
  return value
    .toLocaleLowerCase("de-CH")
    .normalize("NFD")
    .replace(/ä|a\u0308/g, "ae")
    .replace(/ö|o\u0308/g, "oe")
    .replace(/ü|u\u0308/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/\p{M}/gu, "");
}

export function indexCatalog(roots: readonly CategoryNode[]) {
  const entries: CatalogEntry[] = [];
  const byId = new Map<string, CatalogEntry>();
  const byPath = new Map<string, CatalogEntry>();
  function walk(node: CategoryNode, rootSlug: string, path: string) {
    const entry = {
      node,
      rootSlug,
      path,
      sector: sectorBySlug.get(rootSlug) ?? otherSector,
      search: fold([node.name, node.description, node.slug].join(" ")),
    };
    entries.push(entry);
    byId.set(node.id, entry);
    byPath.set(path, entry);
    node.children.forEach((child) =>
      walk(child, rootSlug, path + "/" + encodeURIComponent(child.slug)),
    );
  }
  roots.forEach((root) => walk(root, root.slug, categoryPath(root.slug)));
  return { entries, byId, byPath };
}

export type Catalog = ReturnType<typeof indexCatalog>;
export type Filter = {
  query: string;
  sector: Sector["id"] | "all";
  level: "auto" | "root" | "child" | "all";
  favorites: boolean;
  sort: "order" | "name";
};
export const initialFilter: Filter = {
  query: "",
  sector: "all",
  level: "auto",
  favorites: false,
  sort: "order",
};
const alphabetical = new Intl.Collator("de-CH");

export function filterCatalog(
  entries: readonly CatalogEntry[],
  filters: Filter,
  favorites: ReadonlySet<string>,
) {
  const terms = fold(filters.query).trim().split(/\s+/).filter(Boolean);
  const level =
    filters.level === "auto"
      ? terms.length || filters.favorites
        ? "all"
        : "root"
      : filters.level;
  const matches = entries.filter(
    ({ node, sector, search }) =>
      (level === "all" || (level === "root") === (node.parentId === null)) &&
      (filters.sector === "all" || sector.id === filters.sector) &&
      (!filters.favorites || favorites.has(node.id)) &&
      terms.every((term) => search.includes(term)),
  );
  return filters.sort === "name"
    ? matches.sort((a, b) => alphabetical.compare(a.node.name, b.node.name))
    : matches;
}

export function highlight(value: string, query: string) {
  const offsets: number[] = [];
  let normalized = "";
  for (const match of value.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const piece = fold(match[0]);
    normalized += piece;
    for (let i = 0; i < piece.length; i++) offsets.push(match.index);
  }
  const marked = new Set<number>();
  for (const term of new Set(fold(query).trim().split(/\s+/).filter(Boolean))) {
    for (
      let start = normalized.indexOf(term);
      start !== -1;
      start = normalized.indexOf(term, start + term.length)
    ) {
      offsets
        .slice(start, start + term.length)
        .forEach((offset) => marked.add(offset));
    }
  }
  const pieces: { text: string; marked: boolean }[] = [];
  for (const match of value.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const matchMarked = marked.has(match.index);
    const last = pieces.at(-1);
    if (last?.marked === matchMarked) last.text += match[0];
    else pieces.push({ text: match[0], marked: matchMarked });
  }
  return pieces;
}

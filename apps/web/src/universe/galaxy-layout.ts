import { otherSector, sectors, type CatalogEntry } from "./catalog";

export function layoutGalaxy(entries: readonly CatalogEntry[]) {
  const grouped = [...sectors, otherSector].map((sector) => ({
    sector,
    entries: entries.filter((entry) => entry.sector.id === sector.id),
  }));
  const bandHeight = (groups: typeof grouped) =>
    Math.max(
      230,
      ...groups.map(({ entries }) => Math.ceil(entries.length / 2) * 89 + 50),
    );
  const upper = bandHeight(grouped.slice(0, 3));
  const lower = bandHeight(grouped.slice(3, 6));
  const extra = grouped[6]?.entries.length
    ? bandHeight(grouped.slice(6)) + 18
    : 0;
  const width = 1110;
  const core = { x: width / 2, y: upper + 50 };
  const groups = grouped.flatMap(({ sector, entries }, i) => {
    if (!entries.length) return [];
    const x = i < 6 ? 13 + (i % 3) * 366 : 379;
    const y = i < 3 ? 18 : i < 6 ? upper + 95 : upper + lower + 111;
    return [
      {
        sector,
        x,
        y,
        planets: entries.map((entry, index) => ({
          entry,
          x: x + 101 + (index % 2) * 143,
          y: y + 61 + Math.floor(index / 2) * 89,
        })),
      },
    ];
  });
  return { width, height: upper + lower + 105 + extra, core, groups };
}

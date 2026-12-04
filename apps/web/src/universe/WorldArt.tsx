import { Star } from "lucide-react";
import { worldStyle, worldTheme } from "../design-system/themes";
import type { CatalogEntry } from "./catalog";

export type CategoryProgress = {
  percent?: number;
  mastery?:
    | "Entdecker"
    | "Einsteiger"
    | "Fortgeschrittener"
    | "Spezialist"
    | "Experte"
    | "Meister"
    | "Wissenslegende";
};

export function WorldArt({
  entry,
  favorite = false,
}: {
  entry: CatalogEntry;
  favorite?: boolean;
}) {
  const { icon: Icon } = worldTheme(entry.rootSlug);
  return (
    <span
      className="ku-orb"
      data-sector={entry.sector.id}
      style={worldStyle(entry.rootSlug)}
      aria-hidden="true"
    >
      <span className="ku-orb-pattern" />
      <Icon strokeWidth={1.55} />
      {favorite && (
        <Star className="ku-orb-favorite" size={13} fill="currentColor" />
      )}
    </span>
  );
}

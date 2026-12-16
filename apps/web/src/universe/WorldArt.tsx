import { Star } from "lucide-react";
import { worldTheme } from "../design-system/themes";
import { worldIndex, type CatalogEntry } from "./catalog";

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
  const index = worldIndex(entry.rootSlug);
  return (
    <span className="ku-orb" data-sector={entry.sector.id} aria-hidden="true">
      {index ?? <Icon size={18} strokeWidth={1.55} />}
      {favorite && (
        <Star className="ku-orb-favorite" size={13} fill="currentColor" />
      )}
    </span>
  );
}

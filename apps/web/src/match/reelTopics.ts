import type { Locale } from "@mindclash/shared";
import type { LucideIcon } from "lucide-react";
import { worlds, worldTheme } from "../design-system/themes";
import { categoryName } from "../i18n/categories";

export type ReelTopic = {
  slug: string;
  name: string;
  icon: LucideIcon;
  color: string;
};

export function reelTopic(
  slug: string,
  locale: Locale,
  fallback?: string,
): ReelTopic {
  const { icon, accent } = worldTheme(slug);
  return {
    slug,
    name: categoryName(
      slug,
      locale,
      Object.hasOwn(worlds, slug) ? undefined : fallback,
    ),
    icon,
    color: accent,
  };
}

export function reelTopics(locale: Locale): ReelTopic[] {
  return Object.keys(worlds).map((slug) => reelTopic(slug, locale));
}

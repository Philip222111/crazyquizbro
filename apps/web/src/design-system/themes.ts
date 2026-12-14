import {
  AudioLines,
  BookOpen,
  Brain,
  Clapperboard,
  Cpu,
  Cross,
  Gamepad2,
  Globe2,
  Hammer,
  Landmark,
  Languages,
  Leaf,
  MoonStar,
  Newspaper,
  Orbit,
  Palette,
  Puzzle,
  ScrollText,
  Sigma,
  Sparkles,
  TrendingUp,
  Trophy,
  Utensils,
  FlaskConical,
  Shapes,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties } from "react";

interface WorldTheme {
  primary: string;
  accent: string;
  icon: LucideIcon;
}

export const worlds = {
  geografie: { primary: "#21ae7c", accent: "#75f0bd", icon: Globe2 },
  geschichte: { primary: "#bd7c43", accent: "#f5bf86", icon: ScrollText },
  wissenschaft: { primary: "#3f9cda", accent: "#82d7ff", icon: FlaskConical },
  mathematik: { primary: "#8169e8", accent: "#c3b2ff", icon: Sigma },
  sport: { primary: "#dc6e55", accent: "#ffb49e", icon: Trophy },
  "film-serien": { primary: "#bb6bc5", accent: "#f1b0f5", icon: Clapperboard },
  musik: { primary: "#d35a99", accent: "#ffacd5", icon: AudioLines },
  technologie: { primary: "#1ba8bb", accent: "#7de9fa", icon: Cpu },
  weltraum: { primary: "#685ee1", accent: "#a9a2ff", icon: Orbit },
  "natur-tiere": { primary: "#669c43", accent: "#bde697", icon: Leaf },
  literatur: { primary: "#bf6a75", accent: "#f6aeb7", icon: BookOpen },
  sprachen: { primary: "#4c8bc8", accent: "#9cd0ff", icon: Languages },
  gaming: { primary: "#9467ec", accent: "#dbbaff", icon: Gamepad2 },
  wirtschaft: { primary: "#16a596", accent: "#7fe8db", icon: TrendingUp },
  politik: { primary: "#7c8eb5", accent: "#c5d3ef", icon: Landmark },
  psychologie: { primary: "#ba68a6", accent: "#f0addf", icon: Brain },
  "essen-trinken": { primary: "#c68729", accent: "#ffd88b", icon: Utensils },
  "kunst-kultur": { primary: "#b47ada", accent: "#e5baff", icon: Palette },
  medizin: { primary: "#db656a", accent: "#ffadb1", icon: Cross },
  "logik-raetsel": { primary: "#459f8e", accent: "#a2eddb", icon: Puzzle },
  aktualitaet: { primary: "#4b8fc5", accent: "#a5d8ff", icon: Newspaper },
  handwerk: { primary: "#a8845f", accent: "#e6c6a4", icon: Hammer },
  kuriositaeten: { primary: "#aa952b", accent: "#f5e18b", icon: Sparkles },
  mystery: { primary: "#776bb4", accent: "#c9bff1", icon: MoonStar },
} satisfies Record<string, WorldTheme>;

// Coordinates in the six-column world illustration sheet.
const artwork = [
  "geografie", "geschichte", "wissenschaft", "mathematik", "sport", "film-serien",
  "musik", "technologie", "weltraum", "natur-tiere", "literatur", "sprachen",
  "gaming", "wirtschaft", "politik", "psychologie", "essen-trinken", "kunst-kultur",
  "medizin", "logik-raetsel", "aktualitaet", "handwerk", "kuriositaeten", "mystery",
] satisfies (keyof typeof worlds)[];

export function worldArtwork(slug: string) {
  const slot = artwork.findIndex((key) => key === slug);
  if (slot < 0) return undefined;
  return { backgroundPosition: (slot % 6) * 20 + "% " + Math.floor(slot / 6) * 100 / 3 + "%" };
}

const fallback = { primary: "#65748b", accent: "#c2cddd", icon: Shapes };
export function worldTheme(slug: string): WorldTheme {
  return Object.hasOwn(worlds, slug)
    ? worlds[slug as keyof typeof worlds]
    : fallback;
}

export function worldStyle(slug: string): CSSProperties {
  const theme = worldTheme(slug);
  return {
    "--world-primary": theme.primary,
    "--world-accent": theme.accent,
  } as CSSProperties;
}

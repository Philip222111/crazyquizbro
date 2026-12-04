import type { Tone } from "../components/ui";

export type Availability =
  "AVAILABLE" | "IN_DEVELOPMENT" | "PLANNED" | "TEMPORARILY_UNAVAILABLE";

export const availabilityLabels = {
  AVAILABLE: { label: "Verfügbar", tone: "success" },
  IN_DEVELOPMENT: { label: "In Entwicklung", tone: "info" },
  PLANNED: { label: "Geplant", tone: "neutral" },
  TEMPORARILY_UNAVAILABLE: {
    label: "Vorübergehend nicht verfügbar",
    tone: "warning",
  },
} satisfies Record<Availability, { label: string; tone: Tone }>;

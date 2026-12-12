# MINDCLASH-Designsystem

Das Designsystem verbindet dunkelblaue Flächen mit violetten Aktionen, Cyan für technische Informationen und kantiger, klarer Geometrie. Die visuelle Hierarchie entsteht aus Typografie, Flächen und Abständen. Verläufe und Leuchteffekte bleiben auf Marke, ausgewählten Gaming-Flächen und integralen Fortschrittsanzeigen begrenzt.

## Entwicklung und Tests

```sh
pnpm --filter @mindclash/shared build
pnpm --filter @mindclash/web dev:watch
```

`/dev/design-system` öffnet den Showcase. Die Entwicklungsansicht zeigt Markenassets, eine Palette, UI-Varianten und interaktive Gaming-Beispiele. `apps/web/src/dev/design-fixtures.ts` enthält Beispieldaten. Die Ansicht lädt keine REST-Daten. Vite entfernt den Showcase-Import aus dem Produktionsbundle.

```sh
DESIGN_SCREENSHOT_DIR=/workspace/mindclash-design-artifacts pnpm test:design
```

Der Test erzeugt auf Wunsch je einen Screenshot bei 390×844, 768×1024, 1440×900 und 1920×1080. Chrome ist Standard. `BROWSER_EXECUTABLE` wählt einen vorhandenen kompatiblen Chromium-Browser.

## Wissenswelten und Ränge

`design-system/themes.ts` verwaltet 24 Hauptkategorien über stabile Slugs. Jede Welt nutzt ein festes Farbduo und ein konsistentes Lucide-Symbol. Karten leiten Oberfläche, Rahmen und Hervorhebung über CSS aus dem Farbduo ab. Neue Slugs erhalten ein neutrales Theme. Die Zuordnung speichert keine Fachkategorien.

`RankEmblem` zeichnet neun eigene skalierbare SVG-Formen. Die Formen entwickeln sich vom Schild zu Facetten, Flügeln, Krone und Strahlen. `RankBadge` kombiniert das Kleinformat mit einer Beschriftung. Darstellung und Rangberechnung sind getrennt. Schwierigkeitsgrade zeigen Symbol, Text und Statusfarbe gemeinsam.

Weitere Details stehen in [Marke](./BRAND_GUIDELINES.md), [Tokens](./DESIGN_TOKENS.md), [Komponenten](./UI_COMPONENTS.md) und [Barrierefreiheit](./ACCESSIBILITY.md).

## Übergabe an Task 07

Die spätere Hauptnavigation kann auf `PageContainer`, `ResponsiveStack`, den gemeinsamen Breakpoints und den frei kombinierbaren Button-Varianten aufbauen. Das kompakte Markensymbol eignet sich für mobile Header. Für Routenziele, Navigationsumfang und Seitenstruktur gilt der separat zugewiesene Task-07-Auftrag. Der Entwicklungs-Showcase ist eine eigene Route.

## Gestalterische Revision vom 11. Dezember 2026

Für neue und geänderte Oberflächen gilt [DESIGN.md](../DESIGN.md). Die Gaming-Gestaltung verwendet Indigo als Grundpalette, Violett für Interaktion und Koralle für hervorgehobene Spieleinstiege. Das Farbschema ist dunkel, hell oder systemabhängig einstellbar. Die Bilder der Orbital-Arena und des Wissensatlas sowie die Displayschrift werden lokal ausgeliefert. [Prüfnachweis](acceptance/GAMING_REDESIGN.md)

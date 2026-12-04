# Kategorie-Themes

Die zentrale Theme-Registry unter `apps/web/src/design-system/themes.ts` liefert 24 Kombinationen aus Symbol, Haupt- und Akzentfarbe. Die Wissenswelten nutzen zusätzlich CSS-Motive. Dazu gehören gravierte Linien, technische Raster, konzentrische Konturen, Punktmuster, diagonale Strukturen und dynamische Winkel. Die individuellen Lucide-Symbole unterscheiden Welten eines Sektors. Unterkategorien übernehmen das Theme ihrer Hauptwelt, unbekannte Hauptwelten das neutrale Fallback.

Die Zuordnung in `apps/web/src/universe/catalog.ts` ordnet die Welten visuell den Sektoren Mensch und Gesellschaft, Wissenschaft und Zukunft, Erde und Kosmos, Kultur und Unterhaltung, Alltag und Fähigkeiten sowie Wettbewerb und Entdeckung zu. Die Hierarchie und die Slugs stammen aus PostgreSQL. Ein neuer aktiver Slug erscheint auch ohne Registrierung eines individuellen Themes.

`WorldArt` wird in Planeten, Karten, Listen und Details eingesetzt. Optionale Fortschritts- und Meisterschaftsprops der Planeten können später autoritative Daten darstellen.

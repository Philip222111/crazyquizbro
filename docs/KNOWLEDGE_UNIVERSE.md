# Interaktives Wissensuniversum

`/universe` zeigt aktive Kategorien in Galaxie, Karten oder Liste. Auswahl und Filter bleiben beim Ansichtswechsel erhalten. Auf breiten Ansichten öffnet die Auswahl ein Seitenpanel. Auf Tablets und Smartphones führt sie direkt zur Detailseite. Die Kategorie bleibt auch über einen direkten URL-Aufruf erreichbar.

## Daten und Suche

Der vorhandene öffentliche Endpunkt `GET /api/v1/categories/tree` liefert in einem Request den aktiven PostgreSQL-Baum. Die Antwort wird im bestehenden API-Client auf Datentypen, eindeutige IDs, Elternbezüge und die Servergrenzen für Tiefe und Knotenzahl geprüft. Die Route nutzt diesen Baum bis zum Verlassen des Universums. So erfordern Ansichtswechsel, Filter, Details und Unterkategorien keine zusätzlichen Requests. Beim Wechsel vom Dashboard kann ein in den letzten zehn Sekunden erfolgreicher Abruf wiederverwendet werden. Fehlende Kategorien zeigen eine Fehlerseite. Eine Wiederholung nach einem Ladefehler fragt den Server erneut ab.

Der lokale Index sucht Name, Beschreibung und Slug. Mehrere Suchbegriffe müssen vorkommen. Gross- und Kleinschreibung sowie deutsche Umlaut-Schreibweisen wie «Länder» und «Laender» werden zusammengeführt. Treffer in sichtbarem Text werden markiert. Alternative Namen sind ergänzbar, sobald der öffentliche Vertrag sie liefert.

Der Ebenenfilter «Automatisch» zeigt ohne Suche die Hauptwelten und bezieht beim Suchen oder Filtern nach Favoriten die Unterkategorien ein. Die expliziten Optionen erlauben eine feste Ebene. Der Wissens-Kompass filtert nach Sektor. Alphabetische Sortierung gilt für alle Ansichten. Die Verfügbarkeit ergibt sich aus dem aktiven Baum.

## Lokal starten und prüfen

Mit laufenden lokalen Diensten startet `corepack pnpm dev` die Anwendung. Für den automatisierten Durchlauf zuerst `corepack pnpm infra:test:up` und `corepack pnpm build` ausführen, danach `corepack pnpm test:universe`. Der Test migriert und befüllt ein isoliertes Schema. Mit `$env:UNIVERSE_SCREENSHOT_DIR = "artifacts/universe"` speichert der Browserlauf Bildschirmaufnahmen.

[Lokale Umgebung](LOCAL_DEVELOPMENT.md) · [Galaxie-Layout](GALAXY_LAYOUT.md) · [Kategorie-Themes](CATEGORY_THEMES.md) · [Themenauswahl](KNOWLEDGE_SELECTION.md)

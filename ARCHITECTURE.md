# Technische Architektur

## Konsolidierung nach Task 19

Der Web-Workspace baut den Shared-Vertrag selbständig. Der Root-Build erzeugt Prisma und Shared vor dem Backend. Vercel verwendet nur den Web-Build. Serverseitige HTTP-Limits können bei mehreren Instanzen einen gemeinsamen Redis-Zähler nutzen. Persönliche Trainingsvorlagen speichern nur ihre Konfiguration geräte- und kontogebunden im Browser. Die vorhandene Engine validiert vor jedem Start den aktuellen Spielbestand. [Hosting](docs/DEPLOYMENT_PREPARATION.md) · [Stabilisierung](docs/PROJECT_STABILIZATION_TASK_19_1.md)

## Training und serverseitige Bots

TRAINING erweitert den bestehenden Match-Regelsatz. Der Scheduler übernimmt fixierte Bot-Pläne unter der Matchsperre und schreibt über die gemeinsame Antwortannahme. Scoring und Rangfolge nutzen dieselben Punktregeln wie der Referenzmatch. Trainingsprojektionen geben nur bestätigte Zustände aus. [Bot Engine](docs/BOT_ENGINE.md) · [Scheduler](docs/BOT_SCHEDULER.md)

## Interaktive Matchoberfläche

Der Match-Fokusmodus verwendet versionierte REST-Snapshots und den authentifizierten Socket.IO-Kanal. Der Client interpoliert nur die Uhr und die sichtbare Punkteanimation. Die Engine entscheidet über Zustandsübergänge, Gültigkeit von Antworten, Rundenschluss und Punkte. [Architektur](docs/MATCH_UI_ARCHITECTURE.md) · [Echtzeitkanal](docs/MATCH_UI_REALTIME.md)

## Autoritative Bewertung

Die Punkteberechnung verwendet fixierte Fragenrevisionen, die Datenbankzeit des Matches und eine gespeicherte Strategieversion. Rundenbelege, Punkte und Ereignisse gehören zur bestehenden Auswertungstransaktion. Die Endabrechnung rekonstruiert die Matchpunkte und schreibt unveränderliche Resultate. [Scoring-Persistenz](docs/SCORING_PERSISTENCE.md)

## Autoritative Match-Engine

Die Engine erweitert die bestehenden Match- und Rundenmodelle. PostgreSQL hält den autoritativen Zustand, Termine, idempotente Kommandos und das Ereignisjournal. Die API projiziert pro Teilnehmer die freigegebenen Daten. Der Scheduler verarbeitet fällige Übergänge transaktional. [Game Engine](docs/GAME_ENGINE.md) · [Persistenz](docs/GAME_ENGINE_PERSISTENCE.md)

## Versionierte Content-Pakete

Der Offline-Validator nutzt die bestehenden Frageverträge und den Seed-Katalog. Der CLI-Import löst Kategorie-Slugs über den aktiven Kategoriebaum auf und verwendet den administrativen Fragenimport. Die Datenbank bindet die Content-Kennung an die vorhandene Frage und speichert Content-Revision, importierte Arbeitsversion und Inhalts-Hash. Die Transaktions- und Audit-Grenze der Administration gilt pro Batch.

Für Mehrfachauswahl bleibt der typisierte Entwurf die Datenquelle. Die Legacy-Optionstabelle bleibt auf Formate mit einer richtigen Antwort beschränkt. [Import und Konflikte](docs/CONTENT_IMPORT_WORKFLOW.md)


## Fragenredaktion

Vorhandene Fragen, Optionen, Quellen, Reviews und unveränderliche Revisionen bleiben die Grundlage. Das versionierte Lösungsschema, die Veröffentlichungsreferenz und redaktionelle Zielmengen sind additive Erweiterungen. [Versionsmodell](docs/QUESTION_VERSIONING.md)

## Plattformverwaltung

Ein separates Admin-Modul und ein verzögert geladener Layoutbereich nutzen die vorhandene Authentifizierung. Privilegierte Aktionen werden mit dem Audit in derselben Datenbanktransaktion gespeichert. [Admin-API](docs/ADMIN_API.md)

`PlayerProfile` und `UserSettings` wurden um Profilgestaltung, Datenschutz und Versionierung erweitert. Eine relationale Zuordnung speichert Favoriten, Hauptinteressen und das Loadout. PostgreSQL schützt Positionen und Eindeutigkeit. Der PlayerProvider lädt einmal pro Konto und synchronisiert beim Fokussieren. Die öffentliche Projektion wird im Server gemeinsam für Vorschau und öffentlichen Besuch verwendet. [Profil-API](docs/PROFILE_API.md)

Das Authentifizierungsmodul verwendet PostgreSQL als Quelle für Kontostatus, Rollen und widerrufbare Sitzungen. Redis begrenzt Authentifizierungsaktionen instanzübergreifend. Die Shell erhält ihre Identität über einen AuthProvider. REST und der geschützte Socket.IO-Namespace verwenden dieselbe Sitzungsprüfung. [Sitzungen](docs/SESSION_MANAGEMENT.md) · [Authentifizierungs-API](docs/AUTH_API.md)

Die Shell wendet validierte Anzeigepräferenzen über Datenattribute auf die Oberfläche an. Die Router-Rückmeldung verwendet den bestehenden Ladezustand, CSS-Tokens und abbrechbare Animationen. Der zentrale Web-Audio-Dienst synthetisiert typisierte Signale über getrennte Gain-Kanäle nach Benutzerinteraktion und gibt Ressourcen beim Verlassen frei. Die Galaxie-Kamera berechnet Position und Zoom separat von der Kategoriehierarchie. [Grafikeinstellungen](docs/GRAPHICS_SETTINGS.md) · [Bewegung](docs/MOTION_SYSTEM.md) · [Audio](docs/AUDIO_SYSTEM.md)

Das Wissensuniversum lädt als eigene Route und hält einen validierten öffentlichen Kategoriebaum für alle Ansichten und Detailpfade. Katalogindex, Galaxie-Geometrie, Theme und Browserpräferenzen sind getrennte Module. PostgreSQL bleibt über die vorhandene Kategorie-API massgeblich. [Wissensuniversum](docs/KNOWLEDGE_UNIVERSE.md)


Das Dashboard ist eine eigene, bei Bedarf geladene Route innerhalb der Shell. Die Shell teilt ihren Systemstatus mit der Route. Die öffentliche Kategorieabfrage verwendet den bestehenden API-Client. Persönliche Widgets konsumieren typisierte, separat bereitgestellte Daten. [Datenverträge](docs/DASHBOARD_DATA_CONTRACTS.md)


Die lokale Abnahme verwendet die bestehende NestJS-/React-/Prisma-Architektur. Testprozesse teilen bei Mehrinstanzprüfungen einen Redis-Namespace und erhalten isolierte Datenbankzugänge. CI verwendet dieselben Compose-Dateien und Tests. [Lokale Entwicklung](docs/LOCAL_DEVELOPMENT.md)


Das Repository selbst ist die Monorepo-Wurzel. pnpm verknüpft drei private ESM-Workspaces. TypeScript-Strict ist zentral; der Browser verwendet Bundler-Auflösung, der Server NodeNext.

- **apps/web:** React-Diagnoseseite mit typisiertem API-Client für Status, API-Version und aktive Hauptkategorien. Client-Budget, Abbruch und höchstens eine Wiederholung geeigneter GET-Anfragen; keine automatischen Schreibwiederholungen.
- **apps/server:** NestJS mit getrennten Modulen für Health, Version, Kategorien und internen Fragenzugriff. Globale Infrastruktur für Konfiguration, Request-Tracking, Validierung, Fehler, Sicherheit und Swagger. Details: [Backend-Architektur](./docs/BACKEND.md).
- **packages/shared:** Gemeinsame Endpunkte, DTO-Verträge, Antwortformate, Fehlercodes und Releaseversion. Das Package wird vor seinen Verbrauchern gebaut.
- **tests:** Integration gegen gebaute Artefakte, Browserprüfung des Entwicklungsstarts und PostgreSQL-Integration in einem isolierten Scratch-Schema.

**Datenbank:** Das Nest-Datenbankmodul verwaltet einen Prisma-Client pro Prozess. Die Services kapseln die Transaktionen für Identität, Profil und redaktionelle Fragenbearbeitung. PostgreSQL erzwingt referentielle Integrität, Ranked-Zulassung und unveränderliche Match-Snapshots auch ausserhalb des Dienstpfads. Prisma-Migrationen werden separat ausgeführt; kein automatischer Schemawechsel beim Anwendungsstart. Die Readiness prüft den Datenbankzugriff; HTTP 503 mit Laufzeit bedeutet, dass der API-Prozess läuft, der Datenbankzugriff aber nicht bereit ist.

Das [Datenmodell](./docs/DATA_MODEL.md) beschreibt dauerhafte Daten. Task 04 ergänzt Redis und ein Entwicklungs-Gateway mit Socket.IO. Temporäre technische Sitzungen und Räume liegen in Redis. Dauerhafte Fachdaten bleiben in PostgreSQL.

## Designsystem

Das Frontend nutzt CSS Custom Properties und Tailwind-v4-Breakpoints aus `design-system/tokens.css`. Wiederverwendbare Komponenten besitzen ein eigenes Stylesheet und liegen unter `components`. Gaming-Darstellungen erhalten ihre Werte über Props. Wissenswelten werden über Kategorie-Slugs visuell zugeordnet.

Der Vite-Entwicklungsbuild lädt `/dev/design-system` als eigenen Chunk. Nur dieser Chunk importiert die Entwicklungs-Fixtures. Die technische Startseite verwendet Marke und Farbrollen weiterhin zusammen mit ihrem echten API-Client. [Designsystem](./docs/DESIGN_SYSTEM.md) · [Cloud-Prüfstatus](./docs/BLOCKED_CHECKS.md)

## Web-Navigation

Der Browserrouter verbindet einen zentralen Routenkatalog mit dem persistenten [Application Shell](docs/APP_SHELL.md). Fachseiten werden verzögert geladen. Der vorhandene HTTP-Client bleibt im Systembereich erreichbar. Der Socket-Client wird im Entwicklungsmodus über das gesonderte Labor geladen. [Routing](docs/ROUTING.md) · [Seitenstruktur](docs/PAGE_STRUCTURE.md)

## Sprachpräferenz und kanonische Redaktion

Die Sprache ist eine Kontoeinstellung. Gäste speichern sie im Browser. Kategorie-IDs, Berechtigungen, Audit-Aktionen, die serverseitige Wertung und die Zuordnung zu stabilen Antworten gelten sprachübergreifend. Die Engine fixiert Sprachfassung und Revision bei der Matchanlage. [Lokalisierung](docs/LOCALIZATION_ARCHITECTURE.md) · [Redaktion und historische Revisionen](docs/QUESTION_TRANSLATION_WORKFLOW.md)

## Lokale Abnahme des internationalen Trainings

Eine Runde besteht aus einer serverseitig gebundenen Fragenrevision. Ihre Sprache, Antwort-IDs und die berechnete Wertung bleiben über den Match hinweg stabil. Die Darstellung erhält für Themen den Slug der gewählten Kategorie und den Slug der übergeordneten Wissenswelt. Der Client verwendet den ersten für die übersetzte Bezeichnung und den zweiten für die visuelle Themenzuordnung. Bei frei angelegten Kategorien bleibt der redaktionelle Name erhalten. Beim Wechsel der Oberflächensprache lädt das Trainingszentrum den übersetzten Katalog und verwirft veraltete Bestandsantworten. Die Lebensdauer einer bereits ausgelösten Matchaktion ist an Trainingszentrum und Spielkonto gebunden.

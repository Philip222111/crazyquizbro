# Technische Architektur

Das Repository selbst ist die Monorepo-Wurzel. pnpm verknüpft drei private ESM-Workspaces. TypeScript-Strict ist zentral; der Browser verwendet Bundler-Auflösung, der Server NodeNext.

- **apps/web:** React-Diagnoseseite mit typisiertem API-Client für Status, API-Version und aktive Hauptkategorien. Client-Budget, Abbruch und höchstens eine Wiederholung geeigneter GET-Anfragen; keine automatischen Schreibwiederholungen.
- **apps/server:** NestJS mit getrennten Modulen für Health, Version, Kategorien und internen Fragenzugriff. Globale Infrastruktur für Konfiguration, Request-Tracking, Validierung, Fehler, Sicherheit und Swagger. Details: [Backend-Architektur](./docs/BACKEND.md).
- **packages/shared:** Gemeinsame Endpunkte, DTO-Verträge, Antwortformate, Fehlercodes und Releaseversion. Das Package wird vor seinen Verbrauchern gebaut.
- **tests:** Integration gegen gebaute Artefakte, Browserprüfung des Entwicklungsstarts und PostgreSQL-Integration in einem isolierten Scratch-Schema.

**Datenbank:** Das Nest-Datenbankmodul verwaltet einen Prisma-Client pro Prozess. Die Services kapseln die Transaktionen für Identität, Profil und redaktionelle Fragenbearbeitung. PostgreSQL erzwingt referentielle Integrität, Ranked-Zulassung und unveränderliche Match-Snapshots auch ausserhalb des Dienstpfads. Prisma-Migrationen werden separat ausgeführt; kein automatischer Schemawechsel beim Anwendungsstart. Die Readiness prüft den Datenbankzugriff; HTTP 503 mit Laufzeit bedeutet, dass der API-Prozess läuft, der Datenbankzugriff aber nicht bereit ist.

Das [Datenmodell](./docs/DATA_MODEL.md) beschreibt dauerhafte Daten. Temporäre Live-Match-Zustände, Redis und Socket.IO folgen separat und sind nicht installiert.

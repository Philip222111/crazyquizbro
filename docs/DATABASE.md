# PostgreSQL und Prisma

PostgreSQL 17 (Docker-Image `postgres:17-bookworm`), Prisma Client und CLI 6.19.3. Die Hauptinstanz nutzt ein dauerhaftes Volume; der Testdienst ist ein getrenntes Compose-Projekt mit temporärem Speicher. Beide Ports werden nur an Loopback veröffentlicht. Es gibt weder Authentifizierung im Produkt noch Redis oder Multiplayer-Logik.

## Lokaler Start

Die Befehle von der Repository-Wurzel ausführen. `.env.example` als `.env` kopieren. Für `MINDCLASH_DB_PASSWORD` ein eigenes lokales Passwort setzen. Den Platzhalter in der URL durch **dasselbe, URL-kodierte** Passwort ersetzen:

```dotenv
DATABASE_URL=postgresql://mindclash:<url-kodiertes-passwort>@127.0.0.1:5432/mindclash_dev
```

```sh
docker compose -f infrastructure/compose.yaml up -d --wait postgres
pnpm db:migrate
pnpm db:status
pnpm db:seed
pnpm dev
```

Standardport ist 5432. Bei Abweichung sowohl `MINDCLASH_DB_PORT` als auch den URL-Port ändern. `docker compose -f infrastructure/compose.yaml stop postgres` stoppt die Instanz, ohne das Volume zu löschen. Kein `down -v` für bestehende Daten. Eine Änderung des Compose-Passworts ändert nicht die Rolle eines bereits initialisierten Volumes.

| Befehl             | Wirkung                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `pnpm db:generate` | Typisierten Client aus dem Schema erzeugen; kein Datenbankzugriff. Auch Teil der zentralen Builds.      |
| `pnpm db:migrate`  | Bereits eingecheckte Migrationen mit `prisma migrate deploy` auf lokale Entwicklungsdatenbank anwenden. |
| `pnpm db:status`   | Lokalen Status von Schema-Migrationen anzeigen.                                                         |
| `pnpm db:seed`     | Entwicklungsfragen und Kategorien hinzufügen; vorhandene Seed-Datensätze nicht überschreiben.           |
| `pnpm db:studio`   | Lokale Prisma-Studio-URL anzeigen; nicht öffentlich bereitstellen.                                      |
| `pnpm test:db`     | Build und echte PostgreSQL-Integrationstests in einem eigenen, zufällig benannten Schema ausführen.     |

## Migrationen

Das Prisma-Schema definiert Modelle, Relationen und Indizes. `202612020001_initial` legt das Grundschema an. `202612020002_integrity` ergänzt PostgreSQL-Checks, partielle/ausdrucksbasierte Indizes und Trigger. `202612020003_query_architecture` ergänzt Abfrageindizes und unveränderliche Fragenrevisionen ohne Löschung oder Überschreiben vorhandener Daten. Diese SQL-Dateien sind die Migrationsquelle, nicht `db push`. Ausgeführte Migrationen nicht editieren; Constraints und Trigger im Review separat beachten. Produktionsmigrationen sind nicht Teil des lokalen Wrappers; später müssen sie mit geplanter Migration, Backup und einer getrennten, dafür berechtigten Rolle ausgeführt werden. Der App-Prozess migriert nie selbst.

Zeitpunkte werden als `timestamptz(3)` gespeichert. Die Datenbankumgebung nutzt UTC; Clients verwenden ISO-8601/UTC. Die Zeitzone im Nutzerprofil ist eine Darstellungseinstellung, keine Änderung der gespeicherten Zeit.

## Isolierte Prüfungen

Für die Wegwerf-Datenbank in `.env` ein anderes Passwort für `MINDCLASH_TEST_DB_PASSWORD` und folgende lokale URL setzen:

```dotenv
TEST_DATABASE_URL=postgresql://mindclash_test:<url-kodiertes-testpasswort>@127.0.0.1:55432/mindclash_test
```

```sh
docker compose -f infrastructure/compose.test.yaml up -d --wait postgres-test
pnpm test:db
node --env-file-if-exists=.env tests/dev-browser.mjs
docker compose -f infrastructure/compose.test.yaml down
```

Der Test verlangt die getrennte Loopback-Datenbank `mindclash_test`, legt in ihr ein zufälliges Scratch-Schema an, prüft beide Migrationen und entfernt danach nur dieses Schema. Der normale `pnpm test` benötigt keine laufende Datenbank. Ohne Test-URL prüft der Browsertest den echten 503-Status der bewusst unkonfigurierten API; mit Test-URL den 200-Status. In beiden Fällen prüft er auch den Unterschied zu einer unterbrochenen HTTP-Anfrage und zu einer erfolgreichen Wiederholung.

## Manuelle Abnahme

1. Nach Start und Migration `/api/health` aufrufen: HTTP 200, `status: ok` und `database: available`. `/api/version` behält seine bisherige Antwort.
2. Studio öffnen: 24 Kategorien mit leerem Elternfeld, 72 Unterkategorien, 120 unterschiedliche Fragen mit `developmentKey` und `DRAFT`. Keine freigegebenen Seed-Fragen. Eine zweite Seed-Ausführung ändert diese Anzahl nicht.
3. Den lokalen Datenbankdienst stoppen, dann erneut prüfen: HTTP 503 mit `status: degraded` und `database: unavailable`. Der API-Prozess und der Versionsendpunkt bleiben erreichbar. Nach Neustart des Datenbankdienstes 200 erneut prüfen.

Health prüft die Erreichbarkeit des Datenbankdienstes durch `SELECT 1`, nicht den Migrationsstand. Dieser ist separat mit `pnpm db:status` zu prüfen.

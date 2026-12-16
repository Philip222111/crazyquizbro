# Game Engine lokal prüfen

Docker und Node ab 22.14 starten. Befehle im Task-16-Checkout ausführen. Bei einer vorhandenen `.env` entfällt `env:init`.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm env:init
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:game
corepack.cmd pnpm test:game:load
```

Für den Dev-E2E-Lauf bei laufendem lokalem Entwicklungsserver nach dem Build `MINDCLASH_TEST_PREBUILT=1` setzen und `corepack.cmd pnpm test:e2e` ausführen. Dieser Modus startet die Testinstanzen auf freien Loopback-Ports.

Die Integrationstests verwenden PostgreSQL-Testschemas, Redis-Testpräfixe und gekennzeichnete Fragen. Freigaben erfolgen ausschliesslich in diesen Testschemas. Die Kernsimulation spielt zehn Fragen mit zwei Teilnehmern durch. Abgedeckt sind falsche Optionen, korrekte und falsche Antworten, exakte Deadlines, Timeouts, Wiederholungen, konkurrierende Worker, Berechtigungen, ausgewertete Revisionen, ein Datenbank-Rollback und Wiederanlauf.

`test:game:load` erstellt abgestuft 1, 10 und 50 gleichzeitig aktive Ein-Runden-Matches. Für den Migrationstest `GAME_PREVIOUS_ROOT` auf einen installierten Task-15-Checkout setzen und `corepack.cmd pnpm test:game:upgrade` ausführen. Der Test migriert ein isoliertes Schema mit vorhandenen Daten.

Für eigene API-Aufrufe im lokalen Entwicklungsstack `GAME_ENGINE_ENABLED=true` setzen, lokale Dienste und Migration starten und sich anmelden. Es braucht mindestens eine unabhängig freigegebene und veröffentlichte Single-Choice-Frage in einer aktiven Unterkategorie. Der derzeitige Task-15-Pool besteht aus Entwürfen. [Routen und Ablauf](GAME_ENGINE.md)

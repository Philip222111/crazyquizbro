# Task 16/60 · Serverseitige Game Engine und autoritative Match-Zustandsmaschine

**Technische Abnahme: ABGESCHLOSSEN.** Der Draft-PR ist offen. Die Integration in `main` und der redaktionelle Fragenbestand hängen vom Stand von Task 15 ab.

## Ausgangslage und Sicherung

`main` stand auf `b890180`. Task 15 ist im offenen Draft-PR #13 auf `b07b594`. Deshalb basiert `feat/mindclash-game-engine` auf `b07b594`, und Draft-PR #14 zielt auf den Task-15-Branch. Der Engine-Commit ist `b358e4a`. Die ergänzte Datenintegrität und der isolierte E2E-Runner liegen in `9372629`. Die Fremdänderung am Redis-Skript im ursprünglichen Arbeitsbaum blieb dort. [Task 15](https://github.com/Philip222111/crazyquizbro/pull/13) · [Task 16 und Dateidiff](https://github.com/Philip222111/crazyquizbro/pull/14/files)

Der tatsächliche Task-15-Paketbestand umfasst 238 validierte Entwürfe in 24 Welten und 72 Unterkategorien. 2'162 Fragen fehlen bis zum vorgesehenen Umfang. Der lokale Entwicklungsbestand hat zusätzlich 120 Entwicklungsfixtures. Er enthält 0 veröffentlichte Revisionen, also 0 für die Engine verfügbare Fragen. Die Matchsimulation erzeugt freigegebene Testfragen nur in separaten Testschemas. [Vorgängerabnahme](ACCEPTANCE_TASK_15.md)

Die Sicherungscommits verwenden auf Wunsch `[skip ci]`. Die vorhandene Workflow-Konfiguration bleibt unverändert. Die Prüfungen in diesem Bericht liefen lokal. GitHub meldete nach dem Push und der PR-Erstellung 0 neue Actions-Läufe auf dem Branch. Der PR ist offen und setzt die Integration des Vorgänger-PRs voraus.

## Änderungen

- `apps/server/src/game/` enthält Regeln, Engine, Übergänge, Zeit- und Datenbankzugriff, Fragenwahl, Projektionen, REST-Adapter und Scheduler.
- Migration `202612090002_game_engine` und `schema.prisma` erweitern die bestehenden Matchtabellen und ergänzen `GameCommand` und `GameEvent`. Die Snapshot-Auflösung verwendet die bestehende Veröffentlichung und Fragenrevision.
- `packages/shared/src/game.ts` stellt DTOs, öffentliche Ansichten und Ereignistypen bereit. `api.ts` enthält öffentliche Fehlercodes. Backend-Konfiguration und App-Modul registrieren die interne Schnittstelle.
- `tests/game-engine.test.mjs`, `tests/game-engine.integration.mjs` und die isolierten Last- und Upgrade-Tests decken die neue Infrastruktur ab. Der Datenbanktest prüft auch die neuen Tabellen. Der Prebuilt-Browserlauf nutzt freie Ports.
- Die Engine ist in den zwölf Fachseiten und den Projektübersichten dokumentiert. [Architektur und REST](GAME_ENGINE.md) · [Zustände](MATCH_STATE_MACHINE.md) · [Lokaler Start und Prüfungen](GAME_ENGINE_TESTING.md)

## Funktionen und Sicherheit

Der Referenzregelsatz unterstützt 1 bis 4 Personen und 1 bis 30 Single-Choice-Runden. Er validiert Kategorien, Schwierigkeit und Zeitfenster, friert publizierte Fragenrevisionen und Option-Reihenfolgen ein und speichert Antworten beim ersten gültigen Versuch. Wartungsmodus, Sitzung, Mitgliedschaft, Hostrechte und administrative Eingriffe werden serverseitig geprüft. Der Zeitpunkt der Annahme wird aus der Datenbank ermittelt. Die Deadline gilt exklusiv.

Die Datenbanktransaktion bindet Matchversion, Regelübergang und Ereignis. Ein erneuter Befehl mit identischem Schlüssel erhält die ursprüngliche Version. Mehrere Worker verwenden Zeilensperren und prüfen persistierte Termine. Ein Datenbankfehler lässt Antworten und Ereignisse im vorherigen konsistenten Stand. Auflösungsdaten gehen nach der Schliessung an den jeweiligen Teilnehmer. [Sicherheitsgrenzen](GAME_ENGINE_SECURITY.md) · [Wiederanlauf](GAME_ENGINE_RECOVERY.md)

## Prüfnachweise

| Prüfung | Ergebnis |
| --- | --- |
| Baseline auf Task 15 | Build für Shared, Server und Web, 15/15 Basistests. |
| Aktueller Build und statische Prüfungen | Build für Shared, Server und Web, Typecheck und ESLint erfolgreich. |
| Neue Engine-Unit-Tests | 6 Fälle für Konfiguration, Maschinen, Antwortdaten, Fragetyp, Uhr und Produktionsgrenze. |
| Engine-Integration | 4/4 Fälle für vollständiges Zehn-Runden-Match, Eligibility, Abbruch/Rollback/Recovery und HTTP-Transport mit zwei echten Backend-Instanzen. |
| Finaler Testlauf | 23/23 Fälle für Engine, Migration, PostgreSQL, Redaktion und den vollständigen Task-15-Paketimport. |
| PostgreSQL-Upgrade | 1/1. Migration von Task 15 auf Task 16 mit vorhandenen Benutzern, Profilen, Kategorien, Fragen, Match-Snapshots und Antworten im Testschema. |
| Chrome-Browserregression | 15/15 Fälle für Design, Navigation, Dashboard, Wissensuniversum, Realtime, Profile, Authentifizierung, Redaktion und Administration. |
| Dev-E2E | Erfolgreich auf freien Loopback-Ports mit PostgreSQL, echten Kategorien, Swagger, Netzfehler, Retry und Timeout. |
| Privater Paketbestand | 238 Entwürfe validiert. 0 Strukturfehler und 0 Duplikatmeldungen. Der isolierte Import erzeugte 238 Entwürfe in 12 Batches. Der Wiederholungsimport erzeugte 0 Einträge. |
| Abhängigkeiten | Audit ohne bekannte Schwachstellen. |

Die erste breite Suite bestand 47 von 48 Fällen. Die Fragenintegration startete wegen einer vorübergehend gesperrten Zod-Datei im Windows-Arbeitsbaum nicht. Die betroffene Suite und weitere gezielte Fälle bestanden im Wiederholungslauf mit 26/26. Der Produktionsserver wurde dabei nicht verändert.

## Leistung

Der Lasttest hält jeweils 1, 10 oder 50 Ein-Runden-Matches gleichzeitig offen. Anlage und Antwortannahme erfolgen in Gruppen von höchstens zehn parallelen Befehlen. Ein Scheduler verarbeitet die fälligen Übergänge in Gruppen von höchstens 16. Die gemessenen Gesamtzeiten enthalten Datenbankzugriffe und Transaktionen. Testumgebung ist Node 22.14 auf Windows, PostgreSQL 17 und Redis 7.4 in lokalen Docker-Testcontainern. Der Lasttest misst kleine Fragenpools und nutzt eine kontrollierte Uhr.

| Aktive Matches | Anlage gesamt | Annahme gesamt | Auflösung gesamt | Verlorene oder doppelte Antworten |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 105,1 ms | 55,2 ms | 47,7 ms | 0 |
| 10 | 99,3 ms | 99,2 ms | 353,7 ms | 0 |
| 50 | 398,6 ms | 508,3 ms | 1’667,3 ms | 0 |

Für 50 Matches erfasste Prisma 1’000 Query-Ereignisse bei der Anlage, 950 bei der Antwortannahme und 612 inklusive Scheduler-Abfragen während der Auflösung. Der gemeldete Node-Heap betrug in der 50er-Stufe 28,5 MiB. Die Messung dient als lokaler Referenzwert und umfasst keine Produktionsskalierung.

## Offene Abhängigkeiten und Grenzen

Task 15 ist weiterhin teilweise umgesetzt. Es fehlt ein redaktionell freigegebener Match-Pool sowie die Integration von #13. Der Fortschritt wird daher nicht pauschal als 16/60 vollständig integriert ausgewiesen. Push und Draft-PR zur Engine sind getrennt verifizierbar. Der Referenzmodus bleibt auf Entwicklung und Test beschränkt. Regelversion, gemessene Antwortzeiten, Ergebnistyp und Schwierigkeit können von Task 17 genutzt werden. Socket.IO-Auslieferung, Reconnect und grafische Matchoberfläche folgen in den dafür vorgesehenen Aufgaben.

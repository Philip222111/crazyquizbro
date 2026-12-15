# MINDCLASH

**Neuer Laptop** · [Schnellstart und aktueller Entwicklungsstand](docs/DEVICE_HANDOFF.md). Auf `feat/final-green-19-2-f` im frischen Klon mit laufendem Docker Desktop `corepack pnpm laptop` ausführen. Der private Fragenbestand wird separat ausgecheckt.

Die lokale Gesamtabnahme der Tasks 01–19 läuft auf einem gemeinsamen Entwicklungsbranch. Der Prüfbericht weist Funktionsnachweise und offene Kriterien je Haupttask aus. [Gesamtabnahme](docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md)

[Lokale Einrichtung](docs/LOCAL_DEVELOPMENT.md) · [Hosting vorbereiten](docs/DEPLOYMENT_PREPARATION.md) · [Projektstabilisierung nach Task 19](docs/PROJECT_STABILIZATION_TASK_19_1.md)

Unter `/play` führen vier Einstiege zur Quizshow-Pyramide, zum Bot-Training, zu Unranked und zu Ranked. In der Pyramide treten ein bis zehn Personen über 15 Stufen an. Ranked und Unranked verwenden Teamformate von 1v1 bis 4v4. [Pyramide starten und prüfen](docs/acceptance/CORE_PYRAMID_QUIZSHOW.md)

Unter **Fragensprache** stehen die für den Modus verfügbaren veröffentlichten Sprachbestände zur Auswahl. Fehlt der nötige Bestand für die Oberflächensprache, schlägt der Einstieg eine verfügbare Sprache vor. [Lokale Spielbarkeit](docs/acceptance/CORE_PLAYABLE_MODES.md)

## Trainingszentrum und Quiz-Bots

Unter /training lassen sich Solo-Training, Themen- und Schwierigkeitsübungen, Bot-Duelle und die Bot-Arena konfigurieren. Training nutzt veröffentlichte Fragen und die bestehende Matchoberfläche. [Lokal starten und prüfen](docs/TRAINING_TESTING.md) · [Trainingsmodi](docs/TRAINING_MODE.md)

## Interaktive Matchoberfläche

Die interne Arena unter /match/:matchId zeigt die autoritative Vorbereitung, Single-Choice-Fragen, aufgelöste Antworten und bestätigte Punkte. Das Entwicklungslabor /dev/match-ui legt mit einer gültigen Sitzung echte Referenzmatches an. [Lokal starten und prüfen](docs/MATCH_UI_TESTING.md) · [Architektur](docs/MATCH_UI_ARCHITECTURE.md)

## Dynamisches Punktesystem

Task 17 ergänzt den Referenzmatch um serverseitige Basis- und Bonuspunkte, Combo, Perfect-Match-Bonus und Rangfolge. STANDARD und PURE_ACCURACY sind als versionierte Strategien verfügbar. [Scoring und API](docs/SCORING_ENGINE.md) · [Lokale Prüfungen](docs/SCORING_TESTING.md)

## Serverseitige Game Engine

Task 16 stellt einen internen Referenzmatch mit serverseitigem Rundenfortschritt, verbindlicher Single-Choice-Auswertung und persistierten Ereignissen bereit. Die Referenz-API lässt sich lokal mit `GAME_ENGINE_ENABLED=true` einschalten. Sie setzt tatsächlich veröffentlichte Fragen in aktiven Unterkategorien voraus. [Engine und API](docs/GAME_ENGINE.md) · [Lokale Prüfungen](docs/GAME_ENGINE_TESTING.md)

## Initialer Fragenpool

Task 15 stellt einen Validator und einen versionierten Import für redaktionelle Content-Pakete bereit. Der erste Bestand umfasst 238 Entwürfe. Informationen zu den getrennt verwahrten Paketen, zur Validierung und zum lokalen Dry Run stehen in der [Content-Dokumentation](docs/INITIAL_QUESTION_POOL.md).

## Fragenverwaltung

Die Redaktion verwaltet Fragen unter `/admin/questions`. Hintergründe zu Quellen, Review, Versionen und Austauschformaten stehen im [Question Management Center](docs/QUESTION_MANAGEMENT.md).

## Administration

Die geschützte Plattformverwaltung steht unter `/admin`. Rollen, Test-Bootstrap und vorhandene Konfigurationen sind in der [Administrationsdokumentation](docs/ADMIN_PANEL.md) beschrieben.

Angemeldete Spieler können unter `/profile` ihr Profil gestalten und die öffentliche Ansicht prüfen. Die Kontoeinstellungen enthalten Datenschutz, Datenexport, Kontolöschung und die geordnete Themenauswahl. [Spielerprofile](docs/PLAYER_PROFILES.md) · [Einstellungen](docs/PLAYER_SETTINGS.md)

Nach `corepack pnpm infra:up` stellt der lokale Stack Mailpit bereit. Registrierungs- und Wiederherstellungsmails erscheinen unter [Mailpit](http://127.0.0.1:8025). [Authentifizierung](docs/AUTHENTICATION.md) · [Prüfanleitung](docs/AUTH_TESTING.md)

MINDCLASH soll eine professionelle, futuristische und kompetitive Online-Multiplayer-Gaming-Plattform ohne Pay-to-Win werden. Dies ist die bereitgestellte Kurzbeschreibung; eine separate vollständige Projektspezifikation liegt nicht vor. Der aktuelle Stand bietet eine navigierbare Anwendung mit Gastzustand und eine PostgreSQL-Datenbasis, aber noch kein spielbares Produkt.

## Lokal starten

Voraussetzungen: Node.js 22.14 oder neuer mit Corepack, pnpm 10.28.2. Getestet mit Node 22.14 unter Windows. Falls kein pnpm-Befehl vorhanden ist, in allen Beispielen `pnpm` durch `corepack pnpm` ersetzen (unter PowerShell bei gesperrten Skripten: `corepack.cmd pnpm`).

```sh
pnpm install --frozen-lockfile
pnpm env:init
pnpm infra:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Docker Desktop bzw. Docker Engine mit Compose muss laufen. Beim ersten Start erstellt `env:init` die lokale Konfiguration. Der Seed ist nur für die Entwicklung. [Einrichtung, Testdienste und Herunterfahren](docs/LOCAL_DEVELOPMENT.md) · [Technische Abnahme](docs/ACCEPTANCE_07_1.md)

[Startseite](http://localhost:5173) öffnen. `pnpm dev` startet Web, Backend und TypeScript-Watcher; mit Strg+C beenden. Ohne Datenbank antwortet die lokale API weiterhin, meldet aber fehlende Bereitschaft. Bei Änderung von PORT auch VITE_API_URL anpassen, dann neu starten. WEB_ORIGIN muss exakt der im Browser verwendeten Origin entsprechen.

Der Bereich `/system` zeigt die tatsächliche API-Version und die aktiven Hauptkategorien aus PostgreSQL. [Swagger](http://localhost:3000/api/docs/) ist im Entwicklungsmodus verfügbar; [API-Konventionen und manuelle Anfragen](./docs/API.md) beschreiben alle Endpunkte.

Das [Wissensuniversum](http://localhost:5173/universe) verwendet die echte Kategoriehierarchie. Galaxie, Karten, Liste und lokale Themenauswahl sind in der [Dokumentation](docs/KNOWLEDGE_UNIVERSE.md) beschrieben.

Unter [Einstellungen](http://localhost:5173/settings) lassen sich Darstellung und Audio für diesen Browser konfigurieren. [Animation und Audio](http://localhost:5173/dev/motion-audio) zeigt die Rückmeldungen mit gekennzeichneten Beispieldaten im Entwicklungsserver. [Abnahme der Gaming-Oberfläche](docs/PHASE_02_ACCEPTANCE.md)

## Designsystem in der Cloud

Das [Designsystem](./docs/DESIGN_SYSTEM.md) ist im Vite-Entwicklungsserver unter `/dev/design-system` verfügbar. Es benötigt den Shared-Build und den Web-Entwicklungsserver. Die [Cloud-Anleitung](./docs/CLOUD_DEVELOPMENT.md#frontend-ohne-backend) enthält die separaten Befehle und den Browser-Test.

## Prüfen und bauen

| Befehl                     | Wirkung                                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm build                 | Shared und beide Apps in ihre jeweiligen dist-Verzeichnisse bauen                                                                                                       |
| pnpm typecheck             | Alle drei Workspace-Pakete strikt prüfen                                                                                                                                |
| pnpm lint                  | ESLint für Quellcode, Tests und Konfiguration                                                                                                                           |
| pnpm test                  | Production-Build, Konfigurationstest und Integrationstest gegen einen echten Server                                                                                     |
| pnpm test:db               | Echte PostgreSQL-Integration und Migrationen; siehe Datenbankanleitung.                                                                                                 |
| node tests/dev-browser.mjs | E2E mit Chrome, Ports 3000/5173. Bei TEST_DATABASE_URL zuerst `pnpm build`; der Test erstellt und befüllt ein eigenes Schema. Optional BROWSER_CHANNEL=msedge für Edge. |
| pnpm format                | Unterstützte Quell- und Dokumentdateien mit Prettier formatieren                                                                                                        |

## Manuelle Abnahme

1. [Health](http://localhost:3000/api/health) mit gestarteter Datenbank: HTTP 200, `status: ok`, `database: available` und ansteigende Prozesslaufzeit. Ohne verfügbare Datenbank HTTP 503 mit `status: degraded`. [Version](http://localhost:3000/api/version) bleibt erreichbar.
2. Unter `/system` „Erneut prüfen“ wählen. Die Netzwerkanzeige des Browsers zeigt einen echten GET-Request.
3. In den Browser-Entwicklertools Netzwerk auf Offline schalten und erneut prüfen, ohne die Seite zu verlassen. Nach dem Fehler wieder Online wählen und erneut prüfen.
4. Eine schmale mobile Fensterbreite einstellen. Text und Prüfschaltfläche bleiben ohne horizontales Scrollen erreichbar.

[Architektur](./ARCHITECTURE.md) · [Backend](./docs/BACKEND.md) · [API](./docs/API.md) · [Datenbank](./docs/DATABASE.md) · [Datenmodell](./docs/DATA_MODEL.md) · [Roadmap](./ROADMAP.md) · [Prüfbericht](./TEST_REPORT.md)

[Navigation](docs/NAVIGATION.md) · [Routen](docs/ROUTING.md) · [Seitenstruktur](docs/PAGE_STRUCTURE.md) · [Spätere Erweiterungen](docs/FUTURE_EXPANSIONS.md)

Für den Frontendtest nach der Installation `pnpm test:navigation` und `pnpm test:design` ausführen. Für Chromium ausserhalb der Chrome-Standardinstallation `BROWSER_EXECUTABLE` setzen. `NAV_SCREENSHOT_DIR` legt optional den Ausgabeordner für vier Screenshots fest.

Für die Phase-2-Matrix `pnpm infra:test:up`, `pnpm build` und `pnpm test:phase2` ausführen. `PHASE2_SCREENSHOT_DIR` legt den Ausgabeordner für die Screenshots fest. [Browser und Prüfbedingungen](docs/BROWSER_COMPATIBILITY.md)

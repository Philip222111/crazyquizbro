# MINDCLASH

MINDCLASH soll eine professionelle, futuristische und kompetitive Online-Multiplayer-Gaming-Plattform ohne Pay-to-Win werden. Dies ist die bereitgestellte Kurzbeschreibung; eine separate vollständige Projektspezifikation liegt nicht vor. Der aktuelle Stand bietet eine navigierbare Anwendung mit Gastzustand und eine PostgreSQL-Datenbasis, aber noch kein spielbares Produkt.

## Lokal starten

Voraussetzungen: Node.js 22.14 oder neuer mit Corepack, pnpm 10.28.2. Getestet mit Node 22.14 unter Windows. Falls kein pnpm-Befehl vorhanden ist, in allen Beispielen `pnpm` durch `corepack pnpm` ersetzen (unter PowerShell bei gesperrten Skripten: `corepack.cmd pnpm`).

```sh
pnpm install --frozen-lockfile
docker compose -f infrastructure/compose.yaml up -d --wait postgres
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Vor dem Datenbankstart [.env.example](./.env.example) nach `.env` kopieren und ein lokales Passwort sowie `DATABASE_URL` gemäss [Datenbankanleitung](./docs/DATABASE.md) setzen. Docker Desktop bzw. Docker Engine mit Compose muss laufen. Der Seed ist optional und nur für die Entwicklung.

[Startseite](http://localhost:5173) öffnen. `pnpm dev` startet Web, Backend und TypeScript-Watcher; mit Strg+C beenden. Ohne Datenbank antwortet die lokale API weiterhin, meldet aber fehlende Bereitschaft. Bei Änderung von PORT auch VITE_API_URL anpassen, dann neu starten. WEB_ORIGIN muss exakt der im Browser verwendeten Origin entsprechen.

Der Bereich `/system` zeigt die tatsächliche API-Version und die aktiven Hauptkategorien aus PostgreSQL. [Swagger](http://localhost:3000/api/docs/) ist im Entwicklungsmodus verfügbar; [API-Konventionen und manuelle Anfragen](./docs/API.md) beschreiben alle Endpunkte.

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

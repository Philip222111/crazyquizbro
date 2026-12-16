# Lokale Entwicklung

MINDCLASH benötigt Node ab 22.14, Corepack, die im Manifest festgelegte pnpm-Version und Docker mit Linux-Containern und Compose. Unter Windows zuerst Docker Desktop starten. Die folgenden Befehle im Repository-Stamm ausführen. Bei einem vorhandenen pnpm-Shim kann der Präfix `corepack` entfallen.

## Erste Einrichtung

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm env:init
corepack pnpm infra:test:up
corepack pnpm test:db
corepack pnpm infra:up
corepack pnpm db:status
corepack pnpm db:migrate
corepack pnpm db:seed
corepack pnpm dev
```

`env:init` erstellt eine Git-ignorierte `.env` anhand von `.env.example` mit vier unabhängigen Zufallskennwörtern. Der Befehl bricht bei einer vorhandenen Datei ab. Bestehende Volume-Zugangsdaten beibehalten. Die Entwicklungsdienste binden an Loopback, PostgreSQL an 5432 und Redis an 6379. Die Testdienste laufen in eigenen Compose-Projekten auf 55432 und 56379. Die Datenbanktests erzeugen eigene Schemas in `mindclash_test`. Redis-Tests verwenden Datenbank 15 und individuelle Schlüsselpräfixe.

[Anwendung](http://localhost:5173) · [Systemstatus und Kategorien](http://localhost:5173/system) · [API-Bereitschaft](http://localhost:3000/api/health/ready) · [Swagger](http://localhost:3000/api/docs/) · [Showcase](http://localhost:5173/dev/design-system)

Für das lokale WebSocket-Labor beide Flags `WEBSOCKET_TEST_MODE` und `VITE_REALTIME_LAB` aktivieren und den Entwicklungsprozess neu starten. Die automatisierten Tests setzen ihre Flags pro Prozess. Der Produktivmodus sperrt das Labor.

Ein frischer Checkout hält Shellskripte per `.gitattributes` auf LF. Bei einem vorhandenen CRLF-Arbeitsbaum zuerst `git ls-files --eol -- '*.sh'` prüfen. Vor dem Wechsel eines lokal bearbeiteten Skripts Änderungen sichten und erhalten. Windows kann eine in einem laufenden Projektprozess geladene Prisma-DLL sperren. Build, Prisma-Generierung und Typprüfung sequenziell ausführen und für isolierte Arbeit einen Arbeitsbaum ausserhalb synchronisierter Ordner verwenden. Für den Browser-E2E-Test parallel zu einer laufenden lokalen App `MINDCLASH_TEST_PREBUILT=1` setzen, nachdem der Build erstellt wurde. Der Test verwendet dann eigene Ports.

[Hosting vorbereiten](DEPLOYMENT_PREPARATION.md)

## Prüfungen

| Befehl nach `corepack pnpm` | Zweck |
| --- | --- |
| `build`, `typecheck`, `lint`, `test` | Standardabnahme. Build und Typecheck generieren den Prisma-Client. Unter Windows vor der Generierung laufende Projekt-Backends beenden, die dessen native DLL verwenden. |
| `test:unit` | Nach dem Build zehn infrastrukturunabhängige Unit-, System- und HTTP-Prüfungen. |
| `test:integration` | Nach dem Build Datenbank, Redis und Mehrinstanzbetrieb mit den beiden Testdiensten. |
| `test:coverage` | Nach dem Build V8-Coverage für kompilierten Server und Shared-Paket. Textzusammenfassung, JSON und LCOV unter `coverage/`. |
| `test:design`, `test:navigation` | React-Komponenten, Showcase, axe, Tastatur, Responsive-Layouts und Browserhistorie. |
| `test:e2e` | Echte API, Kategorien, Swagger und Fehlerbehandlung im Browser. Ports 3000 und 5173 freihalten. |
| `test:realtime:browser`, `test:realtime:load` | Zwei Browser-Kontexte und Transportverlust bzw. 50 lokale Clients an zwei Servern. |
| `audit:deps` | Dependency-Audit einschliesslich Entwicklungsabhängigkeiten. |
| `infra:status`, `db:status` | Containerzustände und Migrationsstand prüfen. |

Chrome ist Standard. Für die Playwright-Browser einmal `corepack pnpm exec playwright-core install chromium firefox webkit` ausführen. Unter Linux zusätzlich benötigte Systembibliotheken mit der Playwright-Option `--with-deps` einrichten. `BROWSER_CHANNEL=chromium` wählt verwaltetes Chromium, `TEST_BROWSER=firefox` bzw. `webkit` die anderen Engines. In PowerShell beispielsweise `$env:TEST_BROWSER = "webkit"`. Nach einem erfolgreichen Build vermeidet `MINDCLASH_TEST_PREBUILT=1` beim E2E-Lauf einen erneuten Build. Die CI lädt die Coverage-Zusammenfassung und LCOV als Artefakt hoch.

## Beenden

Den Entwicklungsprozess mit Strg+C beenden. `corepack pnpm infra:test:down` beendet die flüchtigen Testdienste. `corepack pnpm infra:down` beendet die Entwicklungsdienste und erhält das PostgreSQL-Volume. Redis enthält flüchtige technische Zustände.

## Lokale Authentifizierung

Der Entwicklungsstack startet Mailpit unter http://127.0.0.1:8025. Die isolierten Authentifizierungstests verwenden das Postfach unter http://127.0.0.1:18025. Beim Wechsel auf Task 11 `corepack pnpm db:migrate` ausführen. [Prüfbefehle](AUTH_TESTING.md)

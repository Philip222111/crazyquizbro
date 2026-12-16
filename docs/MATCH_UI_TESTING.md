# Matchoberfläche lokal ausführen und prüfen

Im Task-18-Checkout Node 22.14 oder neuer und Docker starten. Bei einer neuen lokalen Umgebung env:init ausführen. Für den internen Referenzmodus GAME_ENGINE_ENABLED=true in der lokalen .env setzen. Danach die Entwicklungsdienste starten.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm infra:up
corepack.cmd pnpm db:migrate
corepack.cmd pnpm dev
```

Nach der Anmeldung ist /dev/match-ui unter der lokalen Vite-Adresse erreichbar. Der Server benötigt genügend freigegebene Single-Choice-Fragen. Der derzeitige Fragenbestand aus Task 15 umfasst Entwürfe. Für einen reproduzierbaren Durchlauf verwenden die Tests isolierte Testfragen, eigene Benutzerkonten und unabhängige PostgreSQL-Schemas.

```powershell
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:match:unit
corepack.cmd pnpm exec playwright-core install chromium
$env:MATCH_SCREENSHOT_DIR = 'artifacts/task-18/chromium'
corepack.cmd pnpm test:match:browser
```

TEST_BROWSER erlaubt nach der Installation der zugehörigen Playwright-Laufzeit auch firefox und webkit. Die PNG-Dateien bleiben im ignorierten Artefaktordner. Die Browserprüfungen verwenden echte Antworten, echte Auswertung, bestehende Session und den vorhandenen Zeitplan der Engine. [Abnahme](ACCEPTANCE_TASK_18.md)

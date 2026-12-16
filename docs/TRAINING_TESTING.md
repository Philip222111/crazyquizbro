# Training starten und prüfen

Im Checkout Node 22.14 oder neuer und Docker bereitstellen. Bei einer neuen Umgebung die private .env mit env:init erzeugen. TRAINING_ENABLED=true in der lokalen .env setzen und den Entwicklungsstack starten.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm infra:up
corepack.cmd pnpm db:migrate
corepack.cmd pnpm dev
```

Nach der Anmeldung im Dashboard das Trainingszentrum öffnen oder /training direkt aufrufen. Spielbare Fragen brauchen eine gültige redaktionelle Freigabe. Der Bestand aus Task 15 besteht aktuell aus Entwürfen.

```powershell
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:training
corepack.cmd pnpm bots:simulate
corepack.cmd pnpm test:training:load
$env:TRAINING_PREVIOUS_ROOT = '<installierter Task-18-Checkout>'
corepack.cmd pnpm test:training:upgrade
corepack.cmd pnpm exec playwright-core install chromium
$env:TRAINING_SCREENSHOT_DIR = 'artifacts/task-19/chromium'
corepack.cmd pnpm test:training:browser
```

Die Browserprüfung verwendet tatsächlich veröffentlichte Fragen in einem isolierten PostgreSQL-Schema sowie eigene Testkonten. Für Firefox oder WebKit nach Installation der jeweiligen Playwright-Laufzeit TEST_BROWSER setzen. Screenshot-Dateien werden lokal im Artefaktordner gespeichert.

# Scoring lokal prüfen

Docker und Node ab 22.14 bereitstellen. Im Task-17-Checkout bei Bedarf `env:init` ausführen. Die Kommandos nutzen den isolierten PostgreSQL-, Redis- und Mailpit-Teststack.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:scoring
corepack.cmd pnpm scoring:simulate
corepack.cmd pnpm test:game:load
```

Der Testsatz verwendet die vorhandenen Engine-Fixtures und eine kontrollierte Uhr. Für den Upgrade-Test `SCORING_PREVIOUS_ROOT` auf den installierten Task-16-Checkout setzen und `corepack.cmd pnpm test:scoring:upgrade` ausführen. Der Test migriert einen laufenden Match und wiederholt dessen ursprüngliche Erstellungsanfrage.

Für manuelle API-Aufrufe `GAME_ENGINE_ENABLED=true` in der lokalen `.env` setzen. Danach `corepack.cmd pnpm infra:up`, `corepack.cmd pnpm db:migrate` und `corepack.cmd pnpm dev` ausführen. Die Referenz-API verlangt eine authentifizierte Sitzung und genügend veröffentlichte Single-Choice-Fragen. `config.scoringStrategy` wählt STANDARD oder PURE_ACCURACY. [Engine-Routen](GAME_ENGINE.md) · [Punktevertrag](MATCH_SCORE_BREAKDOWN.md)

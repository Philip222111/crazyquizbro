# Offene Integration

- **PostgreSQL und Prisma** in einer geeigneten Cloud-Umgebung zusammen prüfen. Dazu gehören der native Client, die wiederholbaren Seeds, die REST-Kategorieendpunkte und der interne Fragenzugriff mit aktiven Kategorien sowie historischen Revisionen.
- **Redis und WebSocket-Gateway** zusammen mit der PostgreSQL-Readiness prüfen. Die Tests ohne Datenbank decken die tatsächliche Nachrichtenverteilung, Sitzungsfortsetzung, Raumschutz und Redis-Wiederherstellung ab.
- **Testautomatisierung** mit dem erst noch zugewiesenen Task-05-Auftrag abgleichen. Der Checkout enthält Node-Test- und Playwright-Tests, aber keinen ausgewiesenen Task-05-Abnahmestand oder GitHub-Actions-Workflow.
- **Designsystem** in den vorgesehenen späteren Frontendrouten mit echten Verträgen verbinden. Rang, Score, Kategorie, Zeit und Status werden in der späteren Produktanwendung aus autoritativen Daten geliefert. Die Showcase-Fixtures sind produktionsseitig ausgeschlossen.
- **Produktionskonfiguration und Last** beim zugewiesenen Arbeitspaket planen. Der kleine Echtzeittest misst Loopback-Verkehr in einem einzelnen Cloud-Executor.

Kommandos und Prüfvoraussetzungen sind in [BLOCKED_CHECKS.md](./BLOCKED_CHECKS.md) erfasst.

**Task 07.** Für die Fachseiten fehlen ihre jeweiligen Datenverträge und Backend-Aktionen. Gastmenü und Kontorouten warten auf die Authentifizierung. Vor der Bereitstellung Deep Links mit dem SPA-Fallback des Zielhostings prüfen.

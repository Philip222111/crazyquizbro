# Task 19.2-F · Ausführungsplan

Arbeitszweig `feat/final-green-19-2-f`, Ausgangsstand `d0ead9b` (enthält den Anforderungszweig `07df4f4`), main `b890180`. Privater Vergleichsstand `e86a4b9`. Der Inhalt des separaten offenen PR #12 ist patchgleich enthalten. Entscheidungen betreffen Tasks 01–19. GitHub Actions bleiben für diese Arbeiten ausgesetzt.

| Paket | Priorität und Prüfgegenstand | Dateien und Abnahmekriterium |
| --- | --- | --- |
| F-01 | P1 · Quellen und 19 Einzelmatrizen abgleichen | docs/requirements und docs/acceptance/TASK_*.md. IDs erhalten, historische und aktuelle Einzelbelege trennen. |
| F-02 | P1 · Infrastruktur, Migrationen und Testisolation | scripts/database.mjs, apps/server, tests. Lockfile installieren, echte native Prisma-Engines und lokale PostgreSQL-, Redis- und Mailpit-Dienste verifizieren. |
| F-03 | P1 · privater Bestand und Lizenzen | scripts/question-content.mjs, scripts/international-coverage.mjs, separates privates Repo. Zählen, strukturell prüfen, Quellen und Revisionen zuordnen, Importe wiederholen. |
| F-04 | P1 · Sechs Oberflächensprachen und Spielkonfiguration | apps/web/src/i18n, admin und training. Lokalisierungsfehler beheben, Wechsel im laufenden Trainingsablauf prüfen. |
| F-05 | P1 · Trainingsabnahme | tests/private-english-training.browser.mjs. Alle angebotenen Modi mit sprachgerecht veröffentlichten Originalrevisionen im isolierten Schema durchspielen, Ergebnisse und Statistik nachweisen. |
| F-06 | P1 · Wettkampfprotokoll und responsive Bedienung | DESIGN.md, docs/design, apps/web/src. Tatsächliche Routen vom Einstieg über die Arena bis zur Redaktion prüfen. |
| F-07 | P1 · vollständige Regression und Reisen | tests, docs/acceptance/FINAL_GREEN_REGRESSION.md. Abhängige Suiten auf gebautem Server starten, lokale Fehler reproduzieren und nach Korrektur erneut ausführen. |
| F-08 | P1 · Sicherung und Entscheidung | docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md, FINAL_GREEN_RESUME.md und CROSS_DEVICE_DEVELOPMENT.md. Zwischenstand auf GitHub verifizieren. Merge erst nach erfüllter Abnahme. |

# Task 15/60 · Initialer Fragenpool und Content-Infrastruktur

Task 19.1 erweitert den Bestand auf 344 Entwürfe. Der historische Stand und die damals gemessenen Werte sind unten erhalten. [Aktuelle Abnahme](PROJECT_STABILIZATION_TASK_19_1.md)

**Status: BLOCKIERT · teilweise umgesetzt.** Der Bestand umfasst 238 von 2'400 geforderten Fragen. 2'162 Entwürfe fehlen. Für die GitHub-Sicherung der Lösungsdateien ist die Adresse des gewählten privaten Repositorys erforderlich. Benötigt werden weitere redaktionelle Erstellung und fachliche Prüfung. Phase 3 bleibt offen.

## Vorgänger und Repository

`origin/main` war nach Fetch auf `b890180`. Die Vorgänger sind integriert. Task 12 ist über PR #5 nachweisbar. Die Administration und die Fragenverwaltung sind im integrierten Stand vorhanden und wurden mit ihren Browser- und Integrationstests geprüft. PR #10 ist Vorfahre von `main`. PR #11 enthält den Build vor den Basistests und wurde als `b890180` gemergt. Der GitHub-Job zu `610ee6b` endete erfolgreich. Die lokale technische Endabnahmedokumentation aus `36295b7` wurde als `29be463` auf den Entwicklungsbranch übernommen. [Vorgängerabnahme](TASK_14_2_ANALYSIS.md) · [GitHub-Acceptance](https://github.com/Philip222111/crazyquizbro/actions/runs/48273423526)

Der Branch `feat/mindclash-initial-question-pool` wurde aus `origin/main` in einem eigenen Arbeitsbaum erstellt. Die Entwicklungsänderung an `infrastructure/redis-start.sh` im ursprünglichen Arbeitsbaum wurde nicht übernommen. Für die lokale Test-Compose wurde im separaten Arbeitsbaum nur das Checkout-Zeilenende des Redis-Startskripts auf LF gesetzt, weil der Linux-Container das CRLF-Skript abwies. Git-Historie und Skriptinhalt sind gleich.

Der öffentliche Code-Branch ist gepusht. Die ersten vier Commits sind `29be463` (Vorgängerabnahme), `0a2e06a` (Infrastruktur), `a8d74c0` (Browserprüfung und Lint) und `0ba7d96` (Migrationsabgleich und Dokumentation). [Draft-PR #13 gegen main](https://github.com/Philip222111/crazyquizbro/pull/13). Die Lösungsdateien liegen im lokalen Content-Repository `content/questions` mit den Commits `785332d`, `8d9c231` und `cdbadf0`. Die öffentliche PR enthält Quellcode, Testfixtures und aggregierte Berichte.

## Funktionen und Änderungen

- Neue Infrastruktur in `scripts/content.mjs` und `scripts/question-content.mjs`. Manifest, Offline-Validator, Abdeckungsbericht, Duplikaterkennung, Dry Run und Batch-Import.
- Neue Prisma-Migration `202612090001_question_content` mit eindeutiger Fragenkennung und Revisionsmetadaten. Änderungen an `schema.prisma`, den administrativen Frageverträgen, `content-import.ts`, `question-store.ts` und `questions-admin.ts`.
- Wiederverwendete Kategorie-Slug-Regel aus `seed.ts`. Typisierte Lösungen und Quellenprüfung in `packages/shared/src/questions.ts` und `question-exchange.ts`.
- Bestehender Frageneditor und Matrix in `QuestionEditor.tsx` und `QuestionsWorkspace.tsx`. Paketverzeichnis in `vite.config.ts` gesperrt und in `.gitignore` ausgeschlossen.
- Offline-Tests in `tests/question-content.test.mjs`, PostgreSQL- und API-Tests in `tests/question-content.integration.mjs`, ergänzte Datenbank- und Browserprüfungen. Einstiegspunkte in `package.json` und der Acceptance-Workflow.
- Acht neue Content-Dokumente und aktualisierte Projektübersichten. 24 private JSON-Pakete, ein Manifest und die Arbeitsdateien für Erstellung und formale Prüfung. Der vollständige öffentliche Dateidiff ist im Pull Request dokumentiert. [PR-Dateien](https://github.com/Philip222111/crazyquizbro/pull/13/files)

## Bestand und Sicherheit

Eine Aggregatabfrage in der vorhandenen lokalen Entwicklungsdatenbank ergab 120 Fragen, alle als Entwicklungsentwürfe gekennzeichnet. Der neue Paketbestand enthält 238 eindeutige Content-Entwürfe, 0 redaktionell geprüfte und 0 veröffentlichte Fragen. Alle 24 Wissenswelten und 72 Unterkategorien sind vertreten. Geografie umfasst 100 Fragen. Die übrigen 23 Welten haben je 6. Der Gesamtbestand enthält 49 EASY, 68 MEDIUM, 69 HARD und 52 EXPERT. 226 Entwürfe enthalten vorgeschlagene Quellen. Zwölf enthalten einen formalen Nachweis. Fünf Antworten wurden durch Codex mit den Originalquellen abgeglichen und verbleiben in `TO_CHECK`. Ein Entwurf hat Wiedervorlage und Gültigkeitsdatum. Alle 238 sind für die Freigabe blockiert. [Abdeckung und Formate](CONTENT_COVERAGE_REPORT.md) · [Quellenpolitik](CONTENT_SOURCE_POLICY.md)

Der Seed bleibt separat. Der API-Import verlangt eine aktive Redaktionssitzung und prüft Rechte, Kategorie, Version und Duplikate serverseitig. Wiederholungsimporte erzeugen keine neuen Fragen. Manuelle Bearbeitungen und veröffentlichte Fassungen sind geschützt. Die Admin-Matrix liest ausschliesslich Datenbankzahlen. Die öffentliche Wissensansicht erhält keine Entwürfe oder Quellen- und Lösungsdaten. Standardformate für den späteren Match-Lesepfad sind derzeit Single Choice und True/False. Andere Textformate benötigen die spätere Engine-Integration.

## Ausgeführte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| Baseline vor Änderungen | Build erfolgreich, 12/12 Basistests, 22/22 Integrationstests und 2/2 Admin-/Fragen-Browserprüfungen erfolgreich. |
| Build nach Änderungen | Shared, Backend und Web erfolgreich. Rollup meldet beim Build Warnungen zu Annotationen in Zod. |
| Typecheck | Shared, Backend und Web erfolgreich nach Ende der parallel laufenden Windows-Testprozesse. |
| Lint und Dependency Audit | Nach Korrektur des ungenutzten Imports erfolgreich. Audit meldete keine bekannten Schwachstellen. |
| Offline Content | 3/3 Infrastrukturtests, 238 gültige Einträge, 0 Strukturfehler und 0 Duplikate. Alle 12 formalen Lösungsnachweise mit lokalen Berechnungen überprüft. |
| HTTP- und Browserprüfung | 4/4 lokale Chromium-Tests für Authentifizierung, Profile, Administration und Fragenredaktion. Weitere 12/12 Fälle für Design, Navigation, Dashboard, Wissensuniversum, Phase 2 und Realtime. Vite lieferte HTTP 403 für ein tatsächliches Paket und HTTP 200 für die Anwendung. |
| Datenbank und API | 11/11 PostgreSQL- und Content-Fälle nach Korrektur des Migrationsabgleichs. Abschliessende Content-API- und Vollimportprüfung mit Mehrfachauswahl 2/2. |
| Import im isolierten Teststack | Dry Run schrieb 0 Fragen. Import schrieb 238 Entwürfe in 12 Transaktionen. Wiederholung schrieb 0. Die 120 Seed-Entwürfe blieben erhalten. |
| Lokales Dev-E2E | Vor dem Start gestoppt, weil Port 5173 durch einen laufenden Prozess belegt war. Der GitHub-Workflow führt den Test auf einem isolierten Runner aus. |
| Konflikt- und Rollenprüfung | Berechtigungen, Dry Run, Änderungs- und Wiederholungsimporte, Rollback, Audit und Erhalt der veröffentlichten Arbeitsversion erfolgreich. |

Beide GitHub-Acceptance-Läufe für `0ba7d96` waren erfolgreich. Sie umfassen Build, Typecheck, Lint, Content-Verträge, Dependency-Audit, Coverage, Administration, Fragenredaktion, E2E und Profilregressionen in Firefox und WebKit. Die anschliessenden Änderungen betreffen diese Dokumentation und die Quellenberichte. Der Workflow testet öffentliche Vertragsfixtures. Die vollständigen privaten Pakete wurden lokal geprüft. [PR-Lauf](https://github.com/Philip222111/crazyquizbro/actions/runs/48293450883) · [Push-Lauf](https://github.com/Philip222111/crazyquizbro/actions/runs/48293439306)

Der erste Vollimport deckte den bestehenden Konflikt zwischen Mehrfachauswahl und dem Legacy-Index für genau eine richtige Option auf. Mehrfachauswahl verwendet seither den typisierten Lösungseintrag. Der Datenbankabgleich prüft die angewendeten Migrationen gegen das Repository. So erfasst er die neue Migration anhand ihres Namens. Unter Windows sperrt ein laufender Datenbankprozess zeitweise die Prisma-DLL. Typecheck und Testprozesse laufen deshalb nacheinander.

### Gemessene Laufzeiten

Node 22.14.0 auf Windows mit PostgreSQL 17 im lokalen Docker-Teststack, Bestand mit 238 Fragen. Separater Offline-Lauf fürs Laden rund 9 ms, Struktur rund 107 ms, Duplikatprüfung rund 14 ms, Coverage und Manifest rund 41 ms. Erster erfolgreicher isolierter Lauf fürs serverseitige Preview rund 3,4 s, für bestätigte Batches rund 8,8 s und für das erneute unveränderte Preview rund 1,8 s. Die Werte sind Einzelmessungen. Eine Skalierungsabnahme mit 2'400 Einträgen steht aus.

## Lokal starten und prüfen

Im Repository-Stamm `corepack pnpm install --frozen-lockfile`, bei neuer Umgebung `corepack pnpm env:init`, anschliessend `corepack pnpm infra:up`, `corepack pnpm db:migrate` und `corepack pnpm dev` ausführen. `db:seed` füllt ausschliesslich den lokalen Entwicklungsstack mit dem vorhandenen Entwicklungskatalog. Die Administration ist unter `/admin/questions` erreichbar.

Für die isolierten Prüfungen `corepack pnpm infra:test:up`, `corepack pnpm build`, `corepack pnpm content:test` und `corepack pnpm test:questions` ausführen. Für eine Wiederholung mit dem privaten Bestand `CONTENT_TEST_ROOT` auf den Paketordner setzen. [Importbefehle](CONTENT_IMPORT_WORKFLOW.md) · [Lokale Entwicklung](LOCAL_DEVELOPMENT.md)

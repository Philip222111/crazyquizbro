# Entwicklungsstand

## Gaming-Gestaltung vom 11. Dezember 2026

MC-009-R2 gestaltet Startseite, Spielmodi, Wissensatlas, Training, Match und die gemeinsamen Konto- und Redaktionsoberflächen neu. Dunkles Indigo ist voreingestellt. Ein helles und ein systemabhängiges Farbschema stehen in den Einstellungen zur Verfügung. [Anforderungen](docs/requirements/TASK_MC_009_R2.md) · [Umsetzung und Prüfungen](docs/acceptance/GAMING_REDESIGN.md)

## Aktueller Stand vom 10. Dezember 2026

Der Entwicklungsbranch enthält die konsolidierten Tasks 01–19 und ihre Korrekturen. 36 isolierte Sprach-Modus-Kombinationen sowie die Spieler- und Administrationsreise sind technisch durchgespielt. Der private internationale Bestand umfasst 2.596 Fragen in sechs Sprachen. Die [Einzelabnahmen aller Tasks](docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) und die [17 Entscheidungen](docs/acceptance/FINAL_GREEN_UPDATE_2.md) enthalten den aktuellen Prüfstand. Die folgenden Einträge gehören zu ihren jeweiligen historischen Datenständen.

## Task 19.2-D · Internationaler Fragenbestand und sechs Produktsprachen (Stand 9. Dezember 2026)

Die Pakete erreichen das Mengenziel und decken alle 24 Welten und 72 Unterkategorien ab. Die gemeinsame Dateiprüfung zählt eindeutige kanonische IDs und sechs gebundene Sprachversionen je Frage. Das Konto speichert die Sprache geräteübergreifend, Gäste wählen sie lokal. Sprachauswahl, mehrsprachige Transaktions-E-Mails, lokalisierte Kategorien und sprachabhängige Matchrevisionen sind implementiert. Der isolierte Gesamtimport und die abschliessende Abnahme laufen. Die 105 spielbaren deutschen Veröffentlichungen auf dem Entwicklungsgerät wurden nach den Sprachmigrationen erneut gemessen. [Abnahme](docs/acceptance/TASK_19_2_D.md) · [Abdeckung](docs/content/INTERNATIONAL_COVERAGE.md)

## Task 19.2-C.1 · Lokale Solo-Redaktion

**Technische Spielabnahme abgeschlossen.** In der isolierten Testdatenbank importierte ein autorisierter Test-Admin 352 Originalfragen über die Oberfläche, gab 105 Revisionen lokal frei und veröffentlichte sie. Playwright schloss alle sechs Modi und eine Wiederholung ab. Ein weiterer Abbruch hinterliess keine Ergebniszeile. Die Statistik bestätigte 32 richtige, sieben falsche und eine unbeantwortete Frage. Build, Typprüfung, Lint, 37 Unit- und 31 Integrationstests bestanden. Für den persönlichen Spielbetrieb wartet die lokale Umgebung auf die Inhaltsentscheidungen des Inhabers. [Ergebnisse je Modus und Einstieg](docs/acceptance/TASK_19_2_C_1.md)

## Task 19.1 · Konsolidierung und Stabilisierung

Der Integrationsbranch vereint die Entwicklungsstände bis Task 19 und die bereits zuvor inhaltlich übernommene Abnahme aus PR #12. Die vier fehlenden lokalen Migrationen wurden angewendet. Ein frischer Web-Build kompiliert seine Shared-Artefakte selbst. Der private Bestand umfasst 344 strukturell validierte Entwürfe mit 0 Veröffentlichungen. Die vollständige fachliche und betriebliche Freigabe steht aus. [Stabilisierungsbericht](docs/PROJECT_STABILIZATION_TASK_19_1.md)

## Task 19/60 · Trainingszentrum und Quiz-Bots

Sechs ungewertete Modi, fünf Stufen und zwölf Computergegner sind implementiert. Draft-PR #17 baut auf dem offenen Match-UI-PR #16 auf. Phase 4 umfasst vier von fünf technisch implementierten Haupttasks. Der reguläre Fragenbestand braucht weiterhin redaktionelle Freigaben. [Abnahme](docs/ACCEPTANCE_TASK_19.md)

## Task 18/60 · Interaktive Matchoberfläche

Die fokussierte Arena verbindet die Referenz-Engine und Scoring-Regeln der Vorgänger mit responsiven Fragen, serverbasiertem Timer, Antwortauflösung, Teilnehmeranzeige und Wiederherstellung. Draft-PR #16 baut auf #15 auf. Phase 4 umfasst drei von fünf technisch implementierten Haupttasks. Die Integration der offenen Vorgänger in main steht aus. [Technischer Bericht](docs/ACCEPTANCE_TASK_18.md) · [Draft-PR #16](https://github.com/Philip222111/crazyquizbro/pull/16)

## Task 17/60 · Dynamisches Punktesystem

Die Referenz-Engine berechnet versionierte Basis-, Speed-, Combo- und Perfect-Match-Punkte und speichert die Rangfolge transaktional. Der Draft-PR #15 baut auf Task 16 in #14 auf. Phase 4 enthält 2 von 5 technisch implementierten Arbeitspaketen. Die Integration der offenen Vorgänger bleibt ausstehend. [Abnahme](docs/ACCEPTANCE_TASK_17.md) · [Draft-PR #15](https://github.com/Philip222111/crazyquizbro/pull/15)

## Task 16/60 · Serverseitige Game Engine

Der interne Referenzmodus verwendet serverseitige Match- und Rundenzustände, veröffentlichte Fragenrevisionen, verbindliche Single-Choice-Antworten und einen persistierten Scheduler. Task 16 liegt im gestapelten Draft-PR #14 auf dem noch offenen Task-15-Branch. Die gezählte Gesamtzahl vollständig integrierter Haupttasks steigt dadurch noch nicht. Phase 4 enthält damit 1 von 5 technisch implementierten Arbeitspaketen. [Abnahme](docs/ACCEPTANCE_TASK_16.md) · [Draft-PR #14](https://github.com/Philip222111/crazyquizbro/pull/14)

## Task 15/60 · Initialer Fragenpool und Content-Infrastruktur

Teilweise umgesetzt. Geografie enthält das Referenzpaket mit 100 Entwürfen. Insgesamt decken 238 Entwürfe alle 24 Wissenswelten und 72 Unterkategorien ab. Zum Ziel fehlen 2'162. Der isolierte Import und der unveränderte Wiederholungsimport wurden geprüft. Die private GitHub-Sicherung der Lösungsdateien wartet auf die Adresse des Ziel-Repositorys. Phase 3 und der Meilenstein 15/60 bleiben offen. [Abnahme](docs/ACCEPTANCE_TASK_15.md)

## Task 14.2-C/D · Technische Endabnahme

Bearbeitet am 9. Dezember 2026. PR #11 (`fix/task-14.2-b-api-test`, Commit `610ee6b`) wurde nach erneuter Statusprüfung nach `main` gemergt. Der neue `main`-Commit ist `b890180`; lokal und `origin/main` stimmen überein.

- **PR #11:** Zustand offen und mergebar (`clean`), keine Branch-Protection und damit keine fehlenden Pflichtfreigaben, beide `local-stack`-Prüfungen erfolgreich. Merge-Kommunikation: „Pull Request successfully merged“.
- **GitHub-CI:** Der vollständige Acceptance-Lauf [`48273423526`](https://github.com/Philip222111/crazyquizbro/actions/runs/48273423526) zu `610ee6b` war erfolgreich. Alle 28 Schritte bestanden: Installation, Infrastruktur, Build, Typecheck, ESLint, Dependency-Audit, Coverage, Administration, Fragen/Import, Design/Navigation/Realtime, Dashboard, Universum, Phase 2, Auth, Profile, E2E sowie Firefox- und WebKit-Profilprüfungen.
- **Lokale Baseline:** `corepack pnpm test:unit` ergab 12/12 bestandene Tests; `corepack pnpm lint` war erfolgreich (Exit 0). Weitere umfangreiche Testreihen wurden gemäss Auftrag nicht wiederholt.
- **Integration:** `610ee6b` ist als Vorfahre von `b890180` enthalten; die sechs PR-Dateien sind in `main` vorhanden. Die nicht zu diesem Paket gehörende Änderung an `infrastructure/redis-start.sh` blieb unverändert und wurde nicht committet.
- **Status Tasks 01–14:** In `main` integriert und durch GitHub CI geprüft; Task 04 und 05 behalten ihre dokumentierten Einschränkungen. Die vollständige Übersicht steht in [ROADMAP.md](ROADMAP.md#technische-endabnahme-142-cd--status-der-tasks-0114).
- **Bereitschaft Task 15:** Die technischen Prüfungen sind erfolgreich. Task 15 bleibt bis zur ausdrücklichen Zuweisung AUSSTEHEND und wurde nicht begonnen.

## Task 14.2-B · Rate-Limit-Test stabilisieren

Bearbeitet am 9. Dezember 2026 auf `fix/task-14.2-b-api-test`, Basis `main` @ `9924fae`. PR #10 wurde nach zwei erfolgreichen `local-stack`-Prüfungen nach `main` gemergt.

- **Ursache:** `apps/server/dist` stammte noch vom Klonstand `be3608d`, der einen gemeinsamen Rate-Limit-Zähler besass. Nach dem Pull auf `c0cc08b` waren Test und Shared-Vertrag aktuell, der Server-Dist aber nicht. Die drei `/api/version`-Anfragen erschöpften den gemeinsamen Zähler; die erste `/api/health/live`-Anfrage erhielt dadurch 429. Der Fall wurde mit dem alten kompilierten `http-security.js` deterministisch reproduziert.
- **Korrektur:** `pnpm test:unit` führt vor dem Testlauf `build:base` aus. Der betroffene Test nennt bei einem Fehlschlag den Schleifenindex, den `RateLimit`-Header und den Hinweis auf einen veralteten Build. Keine produktive Rate-Limit-Architektur und keine Sicherheitsprüfung wurde verändert.
- **Prüfungen:** Shared-Build erfolgreich; gezielter Test 10/10; Basissuite dreimal 12/12; ESLint erfolgreich. Der Stale-Dist-Fall wurde gezielt nachgestellt und durch den Build behoben.
- **Restgrenze:** Ein ausschliesslich manipuliertes Dist-Artefakt ohne Quelländerung wird von `tsc` nicht neu geschrieben, solange `.tsbuildinfo` aktuell ist. Der beobachtete Fall war ein Quell-/Dist-Versatz nach einem Pull und wird durch den Build erkannt.

## Task 14.2-A · Roadmap-Vervollständigung und Testanalyse

Bearbeitet am 9. Dezember 2026 auf `main` bei `c0cc08b`. Der Stand ist über PR #10 als `9924fae` in `main` integriert.

- Die vollständige Roadmap mit 60 Haupttasks in zwölf Phasen wurde in `ROADMAP.md` übernommen. Die vorhandenen Detailbeschreibungen von Task 01–14 bleiben erhalten; 15–60 sind als ausstehend markiert. Task 14.2 zählt nicht als Haupttask.
- Der Fehlschlag in `tests/api.test.mjs` („rate limiting ignores caller-supplied forwarding headers“, erwartet HTTP 200, erhalten HTTP 429) trat am 9. Dezember zweimal auf. Task 14.2-B hat als tatsächliche Ursache einen veralteten Server-Dist nachgewiesen; die frühere Port-Race-Vermutung war nicht ursächlich. [Analyse](docs/TASK_14_2_ANALYSIS.md)
- Geprüft wurden ESLint, Typecheck und die Unit-Suite. Nach den zwei Anfangsfehlschlägen liefen drei vollständige Unit-Läufe mit 12/12 Fällen grün. Es wurden keine Authentifizierungs-, Rate-Limit- oder Spielfunktionen geändert.

## Task 14 · Fragenverwaltung

Der bestätigte Ausgangspunkt ist der Admin-Commit `3f11e13` mit zwei grünen Checks. Der Entwicklungsbranch `feat/mindclash-question-management` enthält Redaktion, Versionierung und Austausch. Er baut im [Entwurfs-PR #7](https://github.com/Philip222111/crazyquizbro/pull/7) auf dem Admin-Branch auf.

## Task 13 · Administration

Der Task-12-Profilstand `090c139` hatte zwei grüne GitHub-Prüfungen und einen offenen PR #5 nach main. Der Task-13-Branch baut darauf auf. Migration, Admin-API, Oberfläche und isolierte Prüfungen sind eingecheckt. [PR 6](https://github.com/Philip222111/crazyquizbro/pull/6)

## Wiederaufnahme von Task 12 · 5. Dezember 2026

Der Branch `feat/mindclash-player-profiles` wurde in Codex Cloud bei `5bceeccc23964dba59f5ffc0b3d8d41512f91d9a` übernommen. Er enthielt bereits 60 geänderte Dateien mit 3’705 hinzugefügten und 36 entfernten Zeilen. Der Acceptance-Lauf dieses Commits war erfolgreich. Die Fortsetzung sichert eigene Profilaktionen gegen einen Sitzungswechsel zwischen Tabs und erweitert die laufende Browserabnahme. Die Migration und die vorhandene Task-11-Authentifizierung wurden beibehalten. [Anforderungsstand](docs/PLAYER_PROFILES.md) · [Prüfbericht](TEST_REPORT.md) · [PR 5](https://github.com/Philip222111/crazyquizbro/pull/5)

## Task 12/60 · Spielerprofile, Individualisierung und persönliche Einstellungen

Eigene und öffentliche Profile, 24 Avatare, 24 Banner, Akzentfarben und der Wissenspass verwenden echte Profilinformationen. Datenschutz, Einstellungen und Wissensauswahlen werden serverseitig gespeichert. Der Entwicklungsstand basiert auf `be3608d`. [Profil](docs/PLAYER_PROFILES.md) · [Prüfbericht](TEST_REPORT.md)

## Task 11/60 · Registrierung und sichere Authentifizierung

Die Kontorouten greifen auf echte Benutzerkonten zu. Der Server führt Verifizierung, Anmeldung, Widerruf, Passwortänderung und Wiederherstellung aus. Das Dashboard verwendet das Basisprofil aus der Sitzung. PR 3 integrierte den Stand bis Task 10 in `main`. [Authentifizierung](docs/AUTHENTICATION.md) · [Prüfbericht](TEST_REPORT.md)

## Task 10/60 · Responsivität, Animationen, Sounddesign und visuelle Qualitätsoptimierung

Die Gaming-Oberfläche hat eine responsive Shell, eine per Tastatur und Touch bedienbare Galaxie, eigene Bewegungsregeln sowie lokale Grafik- und Audioeinstellungen. Der Entwicklungsbereich demonstriert Soundeffekte und typisierte Spielrückmeldungen. Die Abnahmeübersicht enthält den Prüfumfang für die Tasks 06 bis 10. [Phase 2](docs/PHASE_02_ACCEPTANCE.md) · [Prüfbericht](TEST_REPORT.md)

## Task 09/60 · Interaktives Wissensuniversum

Live-Katalog mit 24 Hauptwelten und 72 Unterkategorien im Referenz-Seed. Galaxie, Karten, Liste, Kategoriepfade, Wissens-Kompass, Roulette, lokale Favoriten, Themenauswahl und Vergleich sind implementiert. Der Dashboard-Stand 2afd244 wurde vorab anhand seiner Tests und seiner erfolgreichen CI geprüft. [Wissensuniversum](docs/KNOWLEDGE_UNIVERSE.md) · [Prüfbericht](TEST_REPORT.md)


## Task 08/60 · Persönliches Dashboard und Gaming-Startseite

Die Hauptroute zeigt die Gaming-Startseite mit Moduskatalog, echten Kategorien, Gastprofil, Aktivitätsvorschauen und Systemstatus. Persönliche Beispieldaten sind der Entwicklungsroute vorbehalten. [Dashboard](docs/DASHBOARD.md) · [Prüfbericht](TEST_REPORT.md)


## Stand nach Task 07.1

Task 01–04, 06 und 07 wurden auf dem lokalen Stack geprüft. Die Testarchitektur aus Task 05 wurde anhand des Auftrags 07.1 ergänzt und lokal validiert. [Ergebnisse und GitHub-Prüfungen](docs/ACCEPTANCE_07_1.md).

## Frühere Abnahmestände


**01/60 – Projektinitialisierung: VOLLSTÄNDIG ABGENOMMEN.** Ausgangszustand: leerer Git-Startcommit 03233e6 auf main, ohne Projektcode, Tests oder Abhängigkeiten. Keine Vorgänger-Task und keine bestehenden Features betroffen.

Abgenommen: Installation mit Lockfile, zentraler Entwicklungsstart, reale System-API und Browserkommunikation, Fehler und Wiederholung, mobile Darstellung, Production-Build, TypeScript, Lint und automatisierte Tests. Task 01 wurde vor Änderungen für Task 02 vollständig erneut validiert.

**02/60 – Datenbank und Datenmodelle: VOLLSTÄNDIG ABGENOMMEN.** PostgreSQL 17 mit 14 Fachtabellen und zwei erfolgreich ausgeführten Migrationen zum Abschluss von Task 02. Der wiederholte Entwicklungsseed wurde mit 24 Hauptkategorien, 72 Unterkategorien, 120 unterschiedlichen Draft-Fragen und 0 freigegebenen Seed-Fragen bestätigt. Task 02 wurde vor der Implementierung von Task 03 erneut validiert.

**03/60 – Backend-Grundarchitektur und REST API: VOLLSTÄNDIG ABGENOMMEN.** Versionierte Kategorie-API, getrennte Systemprobes, interner Fragenservice, strikte Validierung, Sicherheitsmiddleware, Logs, Frontend-API-Client und lokale OpenAPI-Dokumentation abgenommen. Migration auf 15 Fachtabellen ohne Änderung der bestehenden Seed-Datensätze geprüft. 10 Unit-/System-/API-Tests, 9 Datenbank-/REST-Tests und beide Chrome-Läufe bestanden. Einzelheiten im [Prüfbericht](./TEST_REPORT.md).

**04/60 – Redis und WebSocket-Grundlage: TEILWEISE IMPLEMENTIERT.** Der vorhandene Echtzeitcode wurde mit echtem Redis, zwei Backend-Prozessen und zwei Browser-Kontexten ohne PostgreSQL-Anbindung geprüft. Lintbefunde, Compose-Start und der transitive `ws`-Befund wurden korrigiert. Die native Prisma- und gemeinsame Readiness-Abnahme bleiben offen. Die weitere Task-04-Abnahme ist beim Wechsel zu Task 06 ausstehend.

**05/60 – AUSSTEHEND.** Der Aufgabenauftrag, ein ausgewiesener Implementierungsstand und ein GitHub-Actions-Workflow fehlen im Checkout. Vorhandenes Testwerkzeug wurde für Task 06 geprüft und weiterverwendet.

**06/60 – Globales Designsystem und visuelle Identität: IMPLEMENTIERT – ABNAHME OFFEN.**

- **Implementierung:** Marke und SVG-Assets, zentrale Tokens, 24 Wissenswelten, neun Rangembleme, 40 UI-Exporte, 24 Gaming-Exporte einschliesslich Rangdarstellung und Hintergrund, sieben Layout-Exporte und entwicklungsgebundener Showcase.
- **Prüfung:** Shared- und Web-Build, Typecheck, Lint, Audit, zwei Designsystem-Tests und vier Screenshot-Grössen. Der geprüfte Showcase braucht kein Backend und fehlt im Produktionsbundle.
- **Abnahme:** Die unabhängigen Frontend-Prüfungen sind abgeschlossen. Die frühere PostgreSQL-Integration und vollständige Plattformabnahme sind ausstehend.

[Testergebnisse](./TEST_REPORT.md#task-0660--globales-designsystem-und-visuelle-identität) · [Blockierte Prüfungen](./docs/BLOCKED_CHECKS.md) · [Abnahmecheckliste](./docs/FINAL_ACCEPTANCE_CHECKLIST.md)

**07/60 – Hauptnavigation und Seitenstruktur implementiert.** Alle 34 benannten Produktionsrouten sind direkt erreichbar. Sieben Ansichten haben lokale oder technische Funktionen, 27 sind vorbereitete Fachseiten. Die 404-Ansicht kommt hinzu. Task 06 wurde erneut geprüft. Task 08 wurde nicht begonnen. Vor der Weiterarbeit den veröffentlichten Branch beziehungsweise nach dem Merge main auschecken und die Spezifikation zu Task 08 heranziehen.

## 9. Dezember 2026 · Task 19.2-C

Privater Bestand validiert, 106 Fragen fachlich geprüft, 105 Folgerevisionen mit nachvollziehbaren Belegen vorbereitet. Das Content Health Center misst den tatsächlich zulässigen Pool. 352 Fragen und 105 Revisionen bestanden den isolierten Import samt Wiederholung. Die reguläre Datenbank hat 0 veröffentlichte Fragen. Die lokale Umgebung läuft, die nächste Entscheidung betrifft die echte zweite Redaktionsperson. [Prüfergebnisse und lokale URLs](docs/acceptance/TASK_19_2_C.md)

## 10. Dezember 2026 · Final Green 2.0

Task 19.2-F wird auf dem konsolidierten Redesign-Stand bearbeitet. Der [aktuelle Arbeitsplan](docs/acceptance/FINAL_GREEN_EXECUTION_PLAN.md), die [Einzelentscheidungen](docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) und die [Wiederaufnahme](docs/acceptance/FINAL_GREEN_RESUME.md) ersetzen frühere Momentaufnahmen als Ausgangspunkt für die nächste Sitzung.

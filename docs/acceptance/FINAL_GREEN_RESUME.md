# Wiederaufnahme · Final Green 2.0

**20.12.2026** · [Aktueller Arbeitsstand AUD19](AUDIT_19.md). Für die Fortsetzung gilt feat/abschluss-audit-19, zuletzt geprüfte Anwendung e745a7e mit Q3 b7b483d und getrenntem privaten Vorschlag def128a. [Nächster offener Punkt B01](AUDIT_STATUS.md#b01). Der folgende Eintrag dokumentiert den historischen Stand.

## Archiv vom Dezember 2026

Arbeite auf `feat/final-green-19-2-f`. Der Entwurf [PR #20](https://github.com/Philip222111/crazyquizbro/pull/20) bündelt den auf main fehlenden Stand. Vor Änderungen lokale und entfernte SHAs vergleichen. Die [Aufgabenstellung](../requirements/sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt), [Einzelentscheidungen](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) und der [Ausführungsplan](FINAL_GREEN_EXECUTION_PLAN.md) geben den Umfang vor.

Der Folgeauftrag vom 12. Dezember 2026 aktualisiert die aktiven Core-Spielmodi. Die Abnahme dokumentiert die Koop-Pyramide, die vier Teamformate und die lokale Migration. [CORE-12 bis CORE-15](CORE_PYRAMID_AND_TEAMS.md)

Die aktuelle Pyramide folgt dem späteren Quizshow-Auftrag mit 15 individuellen Stufen und eigenen Lobbyregeln. [CORE-16 bis CORE-19](CORE_PYRAMID_QUIZSHOW.md)

Die vier aktiven Moduseinstiege bieten mit CORE-20 und CORE-21 eine eigene Fragensprache an. Für den regulären lokalen Bestand ist Deutsch verfügbar. [Lokale Spielbarkeit und Prüfnachweise](CORE_PLAYABLE_MODES.md)

POOL-01 bündelt internationale Fragen in 24 privaten Weltdateien. POOL-02 und POOL-03 dokumentieren den noch offenen Ausbau sowie die Freigabe im regulären Bestand. [Weltdateien und isolierte Spieltests](WORLD_QUESTION_BANK.md)

## Reproduzierbarer Einstieg

1. Produkt- und privaten Arbeitsbranch aus [Gerätewechsel](../CROSS_DEVICE_DEVELOPMENT.md) verwenden. Die Cloud-Datenbank wurde eigens angelegt. Sie enthält weder das persönliche Konto noch die Matchstatistik des Projektinhabers.
2. In dieser Sandbox für Corepack `export COREPACK_HOME=/workspace/.crazyquizbro-corepack` setzen. Für einen frischen Checkout die Abhängigkeiten mit dem Frozen-Lockfile installieren. Für native Engines bei gesperrtem Binärhost die bestätigte Anleitung in [Cloud-Entwicklung](../CLOUD_DEVELOPMENT.md) verwenden. Für Chromium `export BROWSER_EXECUTABLE=/usr/bin/chromium` setzen.
3. Für Integrationstests `corepack pnpm infra:test:up` ausführen. Vorhandene Testdienste prüfen, App und Shared bauen. Die Test-Fixtures verwenden zufällige Schemas in mindclash_test und eigene Redis-Präfixe. Bei vier effektiven CPU-Kernen zuerst die Migration und den Server eines Laufs hochfahren lassen. Gleichzeitige Clean Builds und mehrere Browser-/Importabnahmen führten auf dieser Instanz zu echten Zeitüberschreitungen.
4. Für eine gezielte Sprache im Produktstamm z. B. `CONTENT_TEST_ROOT=../mindclash-content CONTENT_GAME_LOCALES=fr node --env-file=.env --test tests/private-english-training.browser.mjs` ausführen. Ohne Sprachfilter werden alle sechs Sprachen geprüft. Erwartet werden sechs erfolgreich gespeicherte Matchresultate des Testspielers und sechs Statistikaktualisierungen je Sprache.
5. Für den vollständigen Prüfstand `CONTENT_TEST_ROOT=../mindclash-content node --env-file=.env --test tests/private-content-service.integration.mjs` ausführen. Der Lauf prüft den produktiven Importdienst im isolierten Datenbestand. Der gesonderte HTTP-Nachweis für die 153 tatsächlichen Folgefassungen überprüft Vorschau, Bestätigung, Rollen und Wiederholung. Die genauen Paketpfade und Befehle stehen im [Contentbericht](../CONTENT_COVERAGE_REPORT.md). Der vollständige HTTP-Transport aller 15.576 internationalen Basisfassungen ist durch das 15-Minuten-Schreiblimit langsam. Die 26,5-sekündige HTTP-Expertenprobe und der Volltest des Importdiensts haben unterschiedliche Reichweite.

## Gesicherte Befunde

- **F-02.** Der Engine-Commit ist exakt zu Prisma 6.19.3 passend gebaut. Der volle Clean Build, die Typprüfung und alle 20 aktuellen Entwicklungsmigrationen funktionieren. Der fehlende Downloadzugang zu binaries.prisma.sh ist in dieser Instanz behoben, solange die lokal kompilierten Engines vorhanden sind.
- **F-03.** Die Aggregate und Quellen stehen in [Content Coverage](../CONTENT_COVERAGE_REPORT.md). 2.596 sechssprachige kanonische Datensätze und 15.576 Versionen (einschliesslich acht neuer Expertenfragen mit 48 Sprachfassungen) sind strukturell bestätigt. 48 neue private Folgefassungen korrigieren acht verschiedene Fragen mit Lösungshinweisen. Für mindestens 2.403 verschiedene Fakten oder Aufgabenziele ist die Eigenständigkeit getrennt nachgewiesen. Vor Publikation individuelle Versionen und Quellen prüfen. Bestehende private Antworten oder Belegdateien gehören ausschliesslich in den privaten Checkout.
- **F-04.** Ein Wechsel von Spanisch zu Französisch während der Bestandsprüfung sperrte alle Trainingsschaltflächen bis zum Reload. Der Browsertest schlägt auf der Ausgangsimplementierung fehl und besteht nach der Entkopplung der Kataloganfrage von der laufenden Aktion. Matchvorbereitung und Frageansicht erhalten nun auch den Unterkategorie-Slug und lokalisieren angebotene Standardkategorien.
- **F-05.** Das internationale Browserskript deckt sechs Modi ab. Es prüft die fünf gebundenen Originalrevisionen, Sprache, Teilnehmer, richtig/falsch, Combo, Punkte, Resultate und den kumulierten Matchzähler. Die Freigaben erfolgen im zufälligen Testschema. Reale reguläre Spielbarkeit je Sprache erfordert einen redaktionell veröffentlichten Bestand.
- **F-08.** Hauptbranch bei der Überprüfung `b890180`, ursprüngliche Redesign-Basis `d0ead9b`. Erst nach vollständig belegter Abnahme den Entwurf in main integrieren. Die beiden Browser-Downloadhosts sind im Cloud-Entwurf hinterlegt. Die regulären Playwright-Binärdownloads liefern weiterhin HTTP 403. Eine zusätzliche lokale Stichprobe bestand mit separat beschafftem Firefox ESR und WebKitGTK. [Browser-Nachweis](FINAL_GREEN_REGRESSION.md#browser-nachprüfung-am-10-dezember-2026)

Massgeblich für den letzten Lauf sind die Ergebnistabelle und Restarbeiten im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md). Historische Taskberichte beziehen sich auf die darin benannten Datenstände.

## Offene Anforderungen und Zuständigkeit

| IDs | Priorität, Ursache und benötigte Arbeit | Externe Voraussetzung | Blockiert lokal / Produktion |
| --- | --- | --- | --- |
| T10-006, T18 §68, F-06 | P1. Dashboard und Training erreichen im mobilen Kaltstartlabor 2.456 bzw. 2.100 ms, der [Design-Audit](../design/ANTI_SLOP_AUDIT.md) 85,3/100. Für den vollständigen Nachweis an Realgeräten und mit assistiver Sprachausgabe die protokollierten Interaktionen auf den Zielgeräten nachvollziehen. | Realgeräte, weitere Browser und tatsächliche assistive Software. Felddaten benötigen eine reale Nutzung. | Ja / Ja |
| F-03, §§28–29, 36 | P2. Die Untergrenze von 2.403 verschiedenen sechssprachigen Fakten bzw. Aufgabenzielen ist belegt. Die dünn besetzten Themen-/Schwierigkeitskombinationen und die fachlichen Sprachprüfungen jenseits der vorbereiteten Kandidaten sind im [Contentbericht](../CONTENT_COVERAGE_REPORT.md) beschrieben. | Fachliche Eigenarbeit ist lokal möglich. Die Publikationsentscheidung benötigt eine autorisierte Sitzung. | Nein für das numerische Mindestziel / Ja für ungeprüfte Fassungen |
| F-05, 19.2-C/C.1 | P1. Der regulären Cloud-Datenbank fehlen veröffentlichte Sprachversionen. Die persönliche 2FA-Redaktion kann die vorbereiteten Revisionen anhand der Einzelbelege prüfen und ihre Entscheidung treffen. | Berechtigte Redaktionssitzung mit persönlicher Entscheidung. Das persönliche Altgerät wurde hier nicht verbunden. | Ja / Ja |
| F-07, T14-009 | P1. Die vollständigen Produktsuiten für Firefox und WebKit sowie die Prüfungen mit physischen Geräten und Screenreadern ausführen. Die native Gaststichprobe und je ein authentifiziertes Match in beiden Engines sind bestanden. Vorhandene Testwege und Ergebnisse stehen im [Testprotokoll](FINAL_GREEN_REGRESSION.md). | Browser-Download in dieser Cloud sowie tatsächliche Geräte und assistive Software. | Ja / Ja |
| T05-006 | P2. Rekonstruierte Anforderung mit dem fehlenden historischen Originalauftrag vergleichen, wenn er verfügbar wird. | Eine Kopie des Originals. | Nein für die geprüfte technische Infrastruktur / Nein |
| T11-007, T12-012, T13-009 | P1 vor Produktion. Öffentliches TLS und SMTP, freigegebene Betriebsrollen, Datenschutzbetrieb, Aufbewahrung und nachvollziehbare Backup-Löschung im Zielsystem prüfen. | Betreiberzugang und Entscheidungen zur Aufbewahrung. | Nein / Ja |
| F-08 | P1. Nach vollständig erfüllter lokaler Abnahme den PR- und Reviewstatus erneut prüfen, danach erst Integration in main. | Gegebenenfalls ein durch GitHub verlangter Reviewer. | Nein für lokal ausführbare Tests / Ja für den freigegebenen Hauptbranch |

### Vorbereitete Solo-Redaktion in dieser Cloud

Der nach Inhalt und Prüfsumme validierte private Katalog liegt ausserhalb beider Checkouts in einem Verzeichnis mit Zugriffsmodus 700. Die Katalogdatei ist nur für den lokalen Benutzer lesbar. Die private .env des Standards enthält die bestätigte internationale Katalogkonfiguration. Für die Entwicklungs-API in dieser Instanz aus dem Produktstamm:

```sh
node --watch --env-file=.env apps/server/dist/main.js
```

Das internationale Profil enthält 918 Basiseinträge, sechs aktualisierte Sprachfassungen und 60 konkrete Kandidaten. Für den vorbereiteten historischen Bestand mit 352 Basisfragen und 105 Kandidaten stattdessen die benachbarte Datei `cloud-solo.env` verwenden. Die reguläre Oberfläche des laufenden lokalen Vite-Servers stellt `/admin/questions/local` bereit. Nach dem Gerätewechsel den Katalog gegen die Kategorie-IDs der dortigen Datenbank neu vorbereiten. [Import- und Redaktionsablauf](../CONTENT_IMPORT_WORKFLOW.md) · [Sicherheitsprüfung](FINAL_GREEN_SECURITY_PRIVACY.md) · [17 abschliessende Entscheidungen](FINAL_GREEN_UPDATE_2.md)


## Nächste persönliche Entscheidungen

1. Auf dem bereits benutzten Entwicklungsgerät mit der bestehenden 2FA-Sitzung den dortigen Veröffentlichungsstand prüfen. In dieser frischen Cloud kann ein berechtigter Redakteur den vorbereiteten Katalog importieren, einzelne Fassungen fachlich bestätigen und separat zur lokalen Verwendung veröffentlichen. Danach die sechs Modi mit einer regulären Sitzung aus dem eigenen Bestand prüfen.
2. Für die fehlenden Playwright-Läufe kann der Umgebungseigentümer die zwei im Cloud-Entwurf vorgemerkten Downloadhosts freigeben. Eine reale Geräte- und Screenreader-Sitzung erfasst die im Labor nicht beobachteten Interaktionen.
3. Vor einer öffentlichen Freigabe die Rechtsgrundlage historischer Inhalte, Betriebsrollen, Aufbewahrung und Backups sowie Zugang zu produktivem Hosting, SMTP, TLS und Felddaten klären. Der an GitHub gemeldete Vercel-Fehler benötigt zur Ursachenprüfung Einblick in das zugehörige externe Projekt. Der lokale reproduzierbare Build bestand.

Der Main-Merge ist an die noch offene Gesamtabnahme gebunden. GitHub zeigte bei der Prüfung keine vorgeschriebene persönliche Merge-Genehmigung.

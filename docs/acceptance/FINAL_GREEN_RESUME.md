# Wiederaufnahme · Final Green 2.0

Arbeite auf `feat/final-green-19-2-f`. Der Entwurf [PR #20](https://github.com/Philip222111/crazyquizbro/pull/20) bündelt den auf main fehlenden Stand. Vor Änderungen lokale und entfernte SHAs vergleichen. Die [Aufgabenstellung](../requirements/sources/FINAL_GREEN_UPDATE_2_WORK_ORDER.txt), [Einzelentscheidungen](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) und der [Ausführungsplan](FINAL_GREEN_EXECUTION_PLAN.md) geben den Umfang vor.

## Reproduzierbarer Einstieg

1. Produkt- und privaten Arbeitsbranch aus [Gerätewechsel](../CROSS_DEVICE_DEVELOPMENT.md) verwenden. Die Cloud-Datenbank wurde eigens angelegt. Sie enthält weder das persönliche Konto noch die Matchstatistik des Projektinhabers.
2. In dieser Sandbox für Corepack `export COREPACK_HOME=/workspace/.crazyquizbro-corepack` setzen. Für einen frischen Checkout die Abhängigkeiten mit dem Frozen-Lockfile installieren. Für native Engines bei gesperrtem Binärhost die bestätigte Anleitung in [Cloud-Entwicklung](../CLOUD_DEVELOPMENT.md) verwenden. Für Chromium `export BROWSER_EXECUTABLE=/usr/bin/chromium` setzen.
3. Für Integrationstests `corepack pnpm infra:test:up` ausführen. Vorhandene Testdienste prüfen, App und Shared bauen. Die Test-Fixtures verwenden zufällige Schemas in mindclash_test und eigene Redis-Präfixe. Bei vier effektiven CPU-Kernen zuerst die Migration und den Server eines Laufs hochfahren lassen. Gleichzeitige Clean Builds und mehrere Browser-/Importabnahmen führten auf dieser Instanz zu echten Zeitüberschreitungen.
4. Für eine gezielte Sprache im Produktstamm z. B. `CONTENT_TEST_ROOT=../mindclash-content CONTENT_GAME_LOCALES=fr node --env-file=.env --test tests/private-english-training.browser.mjs` ausführen. Ohne Sprachfilter werden alle sechs Sprachen geprüft. Erwartet werden sechs erfolgreich gespeicherte Matchresultate des Testspielers und sechs Statistikaktualisierungen je Sprache.
5. Isolierten Gesamtimport mit `CONTENT_TEST_COLLECTION=../mindclash-content/international node --env-file=.env --test tests/international-import.integration.mjs` ausführen. Nur der Test, der nach Erst- und Wiederholungsimport seine Datenbankzählungen bestätigt, belegt den gesamten Import. Keine persönlichen Freigabeentscheidungen aus Testschemata übernehmen.

## Gesicherte Befunde

- **F-02.** Der Engine-Commit ist exakt zu Prisma 6.19.3 passend gebaut. Der volle Clean Build, die Typprüfung und alle 20 aktuellen Entwicklungsmigrationen funktionieren. Der fehlende Downloadzugang zu binaries.prisma.sh ist in dieser Instanz behoben, solange die lokal kompilierten Engines vorhanden sind.
- **F-03.** Die Aggregate und Quellen stehen in [Content Coverage](../CONTENT_COVERAGE_REPORT.md). 2.596 sechssprachige kanonische Datensätze und 15.576 Versionen (einschliesslich acht neuer Expertenfragen mit 48 Sprachfassungen) sind strukturell bestätigt. 18 neue private Folgefassungen korrigieren drei Fragen mit Lösungshinweis. Vor Publikation individuelle Versionen und Quellen prüfen. Bestehende private Antworten oder Belegdateien gehören ausschliesslich in den privaten Checkout.
- **F-04.** Ein Wechsel von Spanisch zu Französisch während der Bestandsprüfung sperrte alle Trainingsschaltflächen bis zum Reload. Der Browsertest schlägt auf der Ausgangsimplementierung fehl und besteht nach der Entkopplung der Kataloganfrage von der laufenden Aktion. Matchvorbereitung und Frageansicht erhalten nun auch den Unterkategorie-Slug und lokalisieren angebotene Standardkategorien.
- **F-05.** Das internationale Browserskript deckt sechs Modi ab. Es prüft die fünf gebundenen Originalrevisionen, Sprache, Teilnehmer, richtig/falsch, Combo, Punkte, Resultate und den kumulierten Matchzähler. Die Freigaben erfolgen im zufälligen Testschema. Reale reguläre Spielbarkeit je Sprache erfordert einen redaktionell veröffentlichten Bestand.
- **F-08.** Hauptbranch bei der Überprüfung `b890180`, ursprüngliche Redesign-Basis `d0ead9b`. Erst nach vollständig belegter Abnahme den Entwurf in main integrieren. Die beiden Browser-Downloadhosts sind im Cloud-Entwurf hinterlegt. Die aktuelle Instanz verweigert Firefox/WebKit bisher mit HTTP 403.

Massgeblich für den letzten Lauf sind die Ergebnistabelle und Restarbeiten im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md). Historische Taskberichte beziehen sich auf die darin benannten Datenstände.

## Offene Anforderungen und Zuständigkeit

| IDs | Priorität, Ursache und benötigte Arbeit | Externe Voraussetzung | Blockiert lokal / Produktion |
| --- | --- | --- | --- |
| T08-006, T10-006, F-06, 19.2-R | P1. Mobile Kaltstarts unter identischen Bedingungen verbessern und belegen. Die letzten visuellen Abweichungen im [Design-Audit](../design/ANTI_SLOP_AUDIT.md) an den betroffenen Routen abarbeiten. | Für Laborwerte keine. Reale Felddaten benötigen tatsächliche Nutzung. | Ja / Ja |
| T15-051.006, F-03 | P1. Fachliche Eigenständigkeit, Quellenbezug und unbeabsichtigte Lösungshinweise der [Restkandidaten](../CONTENT_COVERAGE_REPORT.md) prüfen. Die ungelösten Fälle privat nachverfolgen. | Fachliche Eigenarbeit ist lokal möglich. Autorisierte Veröffentlichung ist ein eigener Schritt. | Ja / Ja |
| F-05, 19.2-C/C.1 | P1. Der regulären Cloud-Datenbank fehlen veröffentlichte Sprachversionen. Die persönliche 2FA-Redaktion kann die vorbereiteten Revisionen anhand der Einzelbelege prüfen und ihre Entscheidung treffen. | Berechtigte Redaktionssitzung mit persönlicher Entscheidung. Das persönliche Altgerät wurde hier nicht verbunden. | Ja / Ja |
| F-07, T14-009 | P1. Firefox und WebKit sowie die ergänzenden Prüfungen mit physischen Geräten und Screenreadern ausführen. Vorhandene Testwege und Ergebnisse stehen im [Testprotokoll](FINAL_GREEN_REGRESSION.md). | Browser-Download in dieser Cloud sowie tatsächliche Geräte und assistive Software. | Ja / Ja |
| T05-006 | P2. Rekonstruierte Anforderung mit dem fehlenden historischen Originalauftrag vergleichen, wenn er verfügbar wird. | Eine Kopie des Originals. | Nein für die geprüfte technische Infrastruktur / Nein |
| T11-007, T12-012, T13-009 | P1 vor Produktion. Öffentliches TLS und SMTP, freigegebene Betriebsrollen, Datenschutzbetrieb, Aufbewahrung und nachvollziehbare Backup-Löschung im Zielsystem prüfen. | Betreiberzugang und Entscheidungen zur Aufbewahrung. | Nein / Ja |
| F-08 | P1. Nach vollständig erfüllter lokaler Abnahme den PR- und Reviewstatus erneut prüfen, danach erst Integration in main. | Gegebenenfalls ein durch GitHub verlangter Reviewer. | Nein für lokal ausführbare Tests / Ja für den freigegebenen Hauptbranch |

### Vorbereitete Solo-Redaktion in dieser Cloud

Der nach Inhalt und Prüfsumme validierte private Katalog liegt ausserhalb beider Checkouts in einem Verzeichnis mit Zugriffsmodus 700. Die Katalogdatei ist nur für den lokalen Benutzer lesbar. Für den Neustart der Entwicklungs-API in dieser Instanz aus dem Produktstamm:

```sh
node --env-file=.env --env-file=/workspace/.mindclash-private-catalogs/cloud-solo-international.env apps/server/dist/main.js
```

Das internationale Profil enthält 918 Basiseinträge, sechs aktualisierte Sprachfassungen und 60 konkrete Kandidaten. Für den vorbereiteten historischen Bestand mit 352 Basisfragen und 105 Kandidaten stattdessen die benachbarte Datei `cloud-solo.env` verwenden. Die reguläre Oberfläche des laufenden lokalen Vite-Servers stellt `/admin/questions/local` bereit. Nach dem Gerätewechsel den Katalog gegen die Kategorie-IDs der dortigen Datenbank neu vorbereiten. [Import- und Redaktionsablauf](../CONTENT_IMPORT_WORKFLOW.md) · [Sicherheitsprüfung](FINAL_GREEN_SECURITY_PRIVACY.md) · [17 abschliessende Entscheidungen](FINAL_GREEN_UPDATE_2.md)

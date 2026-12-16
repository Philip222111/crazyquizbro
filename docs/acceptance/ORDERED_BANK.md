# QA-03 · Schritt 2 von 16 · Internationaler Fragenbestand

14. Dezember 2026 · **BLOCKIERT** · [Auftrag](../requirements/TASK_ORDERED_IMPROVEMENTS.md) · [POOL-01 bis POOL-03](../requirements/TASK_WORLD_QUESTION_BANK.md)

## Spielstand und Abnahme

[Vorgänger QA-02](WORLD_PLAY.md) erneut mit dem isolierten Test für die Themenzuordnung bestätigt. Der reguläre lokale Server enthält weiterhin 5’299 englische und 105 deutschsprachige Veröffentlichungen. Das englische Gasttraining umfasst alle 24 Hauptwelten. Die Entwürfe sind davon getrennt.

| Prüfung | Ergebnis |
| --- | --- |
| Dateien, Prüfsummen, Schema, Fragen- und Antwort-IDs | 24 Weltdateien mit je 1’000 Fragen-IDs und je 6’000 Sprachfassungen für en, de, fr, it, es, pt. Keine strukturellen Fehler. |
| Bestand | 10’977 übernommene Einträge, 6’713 zusätzliche Wikidata-Einträge und 6’310 regelbasiert erstellte Aufgaben. 55 potenziell mehrdeutige Alteinträge aus dem neuen Paket ausgeschlossen. Keine Löschung im Altbestand. |
| Trockenlauf für den Import | 144’000 Fassungen in 7’534 Paketen unter den jeweiligen Grössenlimits. Kein vollständiger Datenbankimport. |
| [Integration](../../tests/world-bank-six.integration.mjs) | 1/1 bestanden. 120 ausgewählte Fragen mit je sechs Fassungen über den Importdienst in einem eigenen PostgreSQL-Testschema. 144 Trainingsstarts mit Prüfung der fünf gebundenen Fragen und ihrer Sprache, danach Abbruch. |
| Textvergleich | Keine identischen Fragetexte innerhalb einer Sprache nach NFKC-Normalisierung, Kleinschreibung und Vereinheitlichung der Leerzeichen. Die 38 WDQS-Dateien stimmen mit den versionierten Abfragen überein. |
| Regression | 65/65 Unit-Tests, Themenzuordnung 1/1, ESLint, Server-Typprüfung und Web-Build einschliesslich Typprüfung erfolgreich. Bestehende Server- und Shared-Builds für die Testumgebung genutzt. Keine Änderungen an produktivem TypeScript, Schema oder UI. Keine neue vollständige Multiplayer-Suite. GitHub Actions ausgesetzt. |

Der [Browsertest](../../tests/world-bank-preview.browser.mjs) bestand nach Entfernung einer leeren Testkategorie und Korrektur der Statusrolle am Testhinweis. Chromium zeigte je 24 Welten, öffnete Handwerk über die Tastatur und nahm die erste Gastantwort in jeder Sprache an. Keine axe-Befunde auf der Weltübersicht, kein horizontaler Überlauf auf Übersicht und Konfiguration bei 1’280 Pixeln auf Deutsch und 320 Pixeln in den fünf anderen Sprachen. Reduzierte Bewegung war aktiv. Keine vollständige Prüfung aller Runden oder assistiven Technologien. Zur Wiederholung bei laufender Vorschau TEST_WORLD_PREVIEW auf 1 setzen und `node --experimental-strip-types --test tests/world-bank-preview.browser.mjs` ausführen.

## Was die Zahlen bedeuten

POOL-01 ist technisch nachgewiesen. Für POOL-02 zählen reine Varianten nur einmal. Die strukturelle Prüfung warnt 65’773-mal vor ähnlichen Texten und 35’295-mal vor gleichen Antwortoptionen. Diese Warnungen können sich überschneiden und sind keine Anzahl bestätigter Duplikate. Besonders ausgeprägt sind Buchstabenrätsel in Kuriositäten (972), Chiffren in Mystery (862) und Wortaufgaben in Sprachen (849). Die 6’310 neu berechneten Aufgaben beruhen auf 16 Mustern. 14’926 englische Erklärungen verwenden eine allgemeine Quellenformulierung. 798 englische Fragen sind länger als 140 Zeichen. 14’376 der 24’000 Einträge sind als schwer eingestuft. Die bisherige Zählung belegt keine 1’000 eigenständigen, ausgewogenen Fragen je Welt.

Die nächsten Arbeiten in QA-03 sind die inhaltliche Trennung von Varianten, Ersatz aus weiteren überprüfbaren Quellen, Prüfung der Lösungen, Ablenkantworten und Erklärungen sowie die fachliche Prüfung jeder Übersetzung. Für POOL-03 fehlen die sprach- und versionsgebundenen Freigaben über den geschützten Redaktionsdienst. Die simulierten Freigaben der [Testumgebung](../../tests/world-bank-fixture.mjs) dienen ausschliesslich der technischen Prüfung. Keine Änderungen an Konten, Faktoren, Ergebnissen oder Berechtigungen der regulären Umgebung. QA-04 bis QA-17 warten auf QA-03.

## Dateien und Wiederaufnahme

- Produktbranch feat/final-green-19-2-f ab 303ab01. [Quellenabfrage](../../scripts/content-importers/wikidata/statement-snapshot.mjs), [Auswahl](../../scripts/content-importers/wikidata/qlever-build.mjs), [Themen](../../scripts/content-importers/wikidata/world-families.mjs), [Formulierungen](../../scripts/content-importers/wikidata/world-wording.mjs) und [Tests](../../tests/statement-snapshot.test.mjs). Bei mehreren erkannten Lösungen wird der Eintrag ausgeschlossen. Gedrosselte oder unvollständige Quellenabrufe wurden nicht als Belege verwendet.
- Privater Branch feat/world-question-bank mit Quellen und Generator in 63f5b3c unter sources/ordered-bank und sources/wikidata-world-step2. Entwürfe in c306e83 unter world-bank-ordered-2026-12-14 mit separatem Prüfindex und Ausschlussliste unter reviews/world-bank-ordered-2026-12-14. Keine Lösungspakete im Produktrepository.
- Regulär mit `corepack pnpm dev` starten und [Welten](http://localhost:5173/universe) öffnen. Zur Reproduktion lokale Testdienste starten, TEST_DATABASE_URL und TEST_REDIS_URL auf den isolierten Teststack setzen, ORDERED_BANK_TEST_ROOT auf das private Paketverzeichnis setzen und nach dem Build `corepack pnpm test:world-bank-six` ausführen. Ohne privaten Pfad wird der Integrationstest übersprungen.
- [Lokale Entwurfsvorschau](../../tests/world-bank-preview.mjs) mit denselben Testvariablen über `node --experimental-strip-types --env-file=.env tests/world-bank-preview.mjs` starten. Nach dem Laden unter [127.0.0.1:5175](http://127.0.0.1:5175/universe) eine Welt und Gasttraining wählen. Fünf Fragen pro Welt und Sprache, simulierte Freigaben, keine privaten Konten verwenden. Mit Strg+C im startenden Terminal beenden.

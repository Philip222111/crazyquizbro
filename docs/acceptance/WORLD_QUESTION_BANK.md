# Fragenbestand für alle 24 Wissenswelten

14. Dezember 2026 · [POOL-01 bis POOL-03](../requirements/TASK_WORLD_QUESTION_BANK.md)

**POOL-01 abgeschlossen. POOL-02 und POOL-03 teilweise erfüllt.** Der erweiterte Bestand enthält 11’032 kanonische Fragen. Acht der 24 Wissenswelten erreichen 1’000 Fragen. Die isolierte lokale Vorschau läuft mit Testfreigaben für alle 24 Welten auf Deutsch und Englisch. In der regulären Entwicklungsdatenbank wurden weiterhin 105 veröffentlichte deutsche Fragen gemessen. Die weiteren Sprachrevisionen benötigen fachliche Bestätigung und eine autorisierte Veröffentlichung über die Server-API. [Lokale Administration](../ADMIN_PANEL.md)

## Bestand und Dateien

Der private Entwicklungsbranch `feat/world-question-bank` enthält ab Commit `c653614` unter `world-bank-expanded/worlds/` genau eine JSON-Datei je Wissenswelt. Die Ausgabe erweitert die erste Ausgabe von 2’764 um 8’268 kanonische Fragen auf 11’032. Die 66’192 Sprachfassungen decken Englisch, Deutsch, Französisch, Italienisch, Spanisch und Portugiesisch ab. Die neuen Fragen wurden aus belegten Wikidata-Aussagen erzeugt. Quellenrevision, Aussagekennung und Abfrage sind privat archiviert. Gegenüber dem Richtwert von 24’000 fehlen 12’968 kanonische Fragen. Die Zählung der IDs und die technischen Prüfungen ersetzen keine fachliche Prüfung der einzelnen Entwürfe. [Wikidata-Lizenzregeln](https://www.wikidata.org/wiki/Wikidata:Licensing) · [Wikidata-Abfrageendpunkte](https://www.wikidata.org/wiki/Wikidata:SPARQL_query_service/Alternative_endpoints)

| Wissenswelt | IDs | Wissenswelt | IDs |
| --- | ---: | --- | ---: |
| Aktualität | 90 | Literatur | 1’000 |
| Essen & Trinken | 68 | Logik & Rätsel | 22 |
| Film & Serien | 1’000 | Mathematik | 69 |
| Gaming | 1’000 | Medizin | 692 |
| Geografie | 1’000 | Musik | 371 |
| Geschichte | 327 | Mystery | 69 |
| Handwerk | 23 | Natur & Tiere | 338 |
| Kunst & Kultur | 165 | Politik | 208 |
| Kuriositäten | 28 | Psychologie | 20 |
| Sport | 1’000 | Sprachen | 152 |
| Technologie | 390 | Weltraum | 1’000 |
| Wirtschaft | 1’000 | Wissenschaft | 1’000 |

[Der Builder](../../scripts/build-world-bank.mjs) erzeugt den privaten Bestand aus den bestehenden internationalen Paketen. [Der Validator](../../scripts/question-content.mjs) prüft Dateihashes, Themen, Lösungen, Herkunft und Sprachbindungen. Bestehende Sprachordner und Folgerevisionen behalten ihr Format. Der geschützte Import schreibt Entwürfe über den bestehenden Serverweg. Die Engine liest veröffentlichte Revisionen aus PostgreSQL und gibt die Lösung nach der Freigabe der Antwortauflösung aus. Ein neuer Themeneinstieg startet mit fünf Fragen über alle Schwierigkeitsstufen, sodass vorhandene schwere Fragen für den Direkteinstieg nutzbar sind. [Serververtrag](../../packages/shared/src/training.ts) · [Spieleinstieg](../../apps/web/src/app/CorePlay.tsx) · [Importanleitung](../CONTENT_IMPORT_WORKFLOW.md#eine-datei-pro-wissenswelt)

## Erweiterungsprüfung

- Die 24 erweiterten Weltdateien bestanden die Manifest- und Schemaprüfung. Der Validator meldete 35’289 Warnungen, vor allem ähnliche Formulierungen und wiederkehrende Antwortsätze. 51 Quellenabfragen sind archiviert. Weitere Abfragen erhielten HTTP 429 oder lieferten keine geeigneten Datensätze. Der Entwurfsbestand wurde bei 1’000 IDs pro Welt gedeckelt. [Aufnahme](../../scripts/content-importers/wikidata/qlever-snapshot.mjs) · [Builder](../../scripts/content-importers/wikidata/qlever-build.mjs)
- `world-starter-2026-12-14` enthält fünf Fragen je Welt, insgesamt 120 kanonische Fragen und 720 Sprachfassungen. Für 240 englische und deutsche Fassungen prüft der Builder die revisionsgebundenen Berechnungs- oder Quellenbelege. Das Vorbereitungsskript erzeugte daraus einen Katalog mit 240 Freigabekandidaten. Dieser Schritt schreibt eine private Katalogdatei. Beide Spieltests starteten fünf Fragen in jeder der 24 Welten über den regulären Spielvertrag in ihrer isolierten Datenbank. [Starter-Builder](../../scripts/build-world-starter.mjs) · [Spieltest](../../tests/world-bank.integration.mjs)
- Die reguläre Instanz erhielt keinen Import und keine neue Freigabe. Die ältere isolierte [Testvorschau](http://127.0.0.1:5174/universe) verwendet ihren vorhandenen Testbestand.

## Prüfungen und lokaler Start

- Die bestehende Content- und Übersetzungsprüfung bestand vor der Änderung 11/11. Die neue Ausgabe hat 0 Validierungsfehler sowie 7’860 Warnungen, darunter ähnliche Formulierungen und gleiche Optionssätze. Die fachliche und sprachliche Bewertung der Entwürfe ist offen. Die lokale Vorbereitung erzeugte einen prüfsummengebundenen Importkatalog für 16’584 Fassungen. Diese Ausgabe enthält noch keine versionsgebundenen Solo-Freigabenachweise.
- 62 Unit-Tests, ESLint, TypeScript-Kompilierung, der Web-Produktionsbuild und alle 4 Core-Prüfungen bestanden. Die isolierte Weltdatei-Integration importierte die Fassungen, simulierte die Redaktionszustände und startete jeweils fünf Fragen der gewählten Welt. Sie bestand für alle 24 Wissenswelten getrennt auf Englisch und Deutsch. Der erste Lauf machte eine zu enge Direktstartregel sichtbar. Das gemeinsame Schema erlaubt jetzt die Auswahl aller Stufen. [Weltdatei-Integration](../../tests/world-bank.integration.mjs) · [Core-Browserprüfung](../../tests/core-game.browser.mjs)
- Die beschriftete Testvorschau auf Port 5174 verwendet 249 importierte Fragen je Test-Sprache und separate Testkonten. Sie reservierte je Sprache 15 Hauptfragen und 15 Ersatzfragen für die Pyramide. Ein Chromium-Lauf meldete sich mit einem Testkonto an und startete Handwerk über das Wissensuniversum bei 390 Pixeln Breite und reduzierter Bewegung. [Lokale Vorschau](http://127.0.0.1:5174/universe)
- Der reguläre Start bleibt unter [Spielen](http://localhost:5173/play) verfügbar. Der [lokale Start und die Dienste](../LOCAL_DEVELOPMENT.md) erklären den Betrieb. Für die Testläufe den isolierten Datenbank-Port aus der lokalen Compose-Instanz in `TEST_DATABASE_URL` übernehmen. Auf diesem Gerät verwendet der Teststack 45432. Den Pfad zum privaten `world-bank`-Ordner über `WORLD_BANK_TEST_ROOT` setzen und `node --experimental-strip-types --env-file=.env --test tests/world-bank.integration.mjs` ausführen. `WORLD_BANK_TEST_LOCALE` wählt die Testsprache.
- Die reguläre Instanz erhielt keine redaktionellen Schreibaktionen. Die simulierten Freigaben und Matchergebnisse stammen aus der separaten Testdatenbank. Für die reguläre Freigabe fehlen die persönliche Inhaltsentscheidung und die tatsächliche Veröffentlichung über den bestehenden 2FA-geschützten Ablauf. Physische Geräte und öffentlicher Betrieb liegen ausserhalb dieser Prüfung. GitHub Actions bleiben ausgesetzt.

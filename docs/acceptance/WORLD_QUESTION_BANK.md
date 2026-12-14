# Fragenbestand für alle 24 Wissenswelten

14. Dezember 2026 · [POOL-01 bis POOL-03](../requirements/TASK_WORLD_QUESTION_BANK.md)

**POOL-01 abgeschlossen. POOL-02 und die reguläre Veröffentlichung aus POOL-03 offen.** Die isolierte lokale Vorschau läuft mit Testfreigaben für alle 24 Wissenswelten auf Deutsch und Englisch. Die reguläre Entwicklungsdatenbank enthält ihren bisherigen freigegebenen Bestand von 105 deutschen Fragen. Ihr Ausbau erfordert fachlich bestätigte Sprachrevisionen und die autorisierte Redaktionssitzung.

## Bestand und Dateien

Der private Entwicklungsbranch `feat/world-question-bank` enthält unter `world-bank/worlds/` genau eine JSON-Datei je Wissenswelt. Die Ausgabe umfasst 2’764 kanonische IDs und 16’584 Sprachfassungen in Englisch, Deutsch, Französisch, Italienisch, Spanisch und Portugiesisch. 176 kanonische Fragen mit 1’056 Sprachfassungen stammen aus der neuen Wikidata-Aufnahme. Die Quellenrevisionen und Aussagekennungen sind im privaten Checkout archiviert. Das Ziel von rund 1’000 eigenständigen Fragen je Welt entspricht ungefähr 24’000. Gegenüber diesem Ziel fehlen mindestens 21’236 Fragen. Die Zählung der IDs ist ein technischer Bestandsnachweis. [Wikidata-Lizenzregeln](https://www.wikidata.org/wiki/Wikidata:Licensing)

| Wissenswelt | IDs | Wissenswelt | IDs |
| --- | ---: | --- | ---: |
| Aktualität | 90 | Literatur | 244 |
| Essen & Trinken | 68 | Logik & Rätsel | 22 |
| Film & Serien | 87 | Mathematik | 66 |
| Gaming | 147 | Medizin | 102 |
| Geografie | 81 | Musik | 83 |
| Geschichte | 159 | Mystery | 69 |
| Handwerk | 23 | Natur & Tiere | 313 |
| Kunst & Kultur | 165 | Politik | 102 |
| Kuriositäten | 28 | Psychologie | 20 |
| Sport | 109 | Sprachen | 123 |
| Technologie | 247 | Weltraum | 87 |
| Wirtschaft | 183 | Wissenschaft | 146 |

[Der Builder](../../scripts/build-world-bank.mjs) erzeugt den privaten Bestand aus den bestehenden internationalen Paketen. [Der Validator](../../scripts/question-content.mjs) prüft Dateihashes, Themen, Lösungen, Herkunft und Sprachbindungen. Bestehende Sprachordner und Folgerevisionen behalten ihr Format. Der geschützte Import schreibt Entwürfe über den bestehenden Serverweg. Die Engine liest veröffentlichte Revisionen aus PostgreSQL und gibt die Lösung nach der Freigabe der Antwortauflösung aus. Ein neuer Themeneinstieg startet mit fünf Fragen über alle Schwierigkeitsstufen, sodass vorhandene schwere Fragen für den Direkteinstieg nutzbar sind. [Serververtrag](../../packages/shared/src/training.ts) · [Spieleinstieg](../../apps/web/src/app/CorePlay.tsx) · [Importanleitung](../CONTENT_IMPORT_WORKFLOW.md#eine-datei-pro-wissenswelt)

## Prüfungen und lokaler Start

- Die bestehende Content- und Übersetzungsprüfung bestand vor der Änderung 11/11. Die neue Ausgabe hat 0 Validierungsfehler sowie 7’860 Warnungen, darunter ähnliche Formulierungen und gleiche Optionssätze. Die fachliche und sprachliche Bewertung der Entwürfe ist offen. Die lokale Vorbereitung erzeugte einen prüfsummengebundenen Importkatalog für 16’584 Fassungen. Diese Ausgabe enthält noch keine versionsgebundenen Solo-Freigabenachweise.
- 62 Unit-Tests, ESLint, TypeScript-Kompilierung, der Web-Produktionsbuild und alle 4 Core-Prüfungen bestanden. Die isolierte Weltdatei-Integration importierte die Fassungen, simulierte die Redaktionszustände und startete jeweils fünf Fragen der gewählten Welt. Sie bestand für alle 24 Wissenswelten getrennt auf Englisch und Deutsch. Der erste Lauf machte eine zu enge Direktstartregel sichtbar. Das gemeinsame Schema erlaubt jetzt die Auswahl aller Stufen. [Weltdatei-Integration](../../tests/world-bank.integration.mjs) · [Core-Browserprüfung](../../tests/core-game.browser.mjs)
- Die beschriftete Testvorschau auf Port 5174 verwendet 249 importierte Fragen je Test-Sprache und separate Testkonten. Sie reservierte je Sprache 15 Hauptfragen und 15 Ersatzfragen für die Pyramide. Ein Chromium-Lauf meldete sich mit einem Testkonto an und startete Handwerk über das Wissensuniversum bei 390 Pixeln Breite und reduzierter Bewegung. [Lokale Vorschau](http://127.0.0.1:5174/universe)
- Der reguläre Start bleibt unter [Spielen](http://localhost:5173/play) verfügbar. Der [lokale Start und die Dienste](../LOCAL_DEVELOPMENT.md) erklären den Betrieb. Für die Testläufe den isolierten Datenbank-Port aus der lokalen Compose-Instanz in `TEST_DATABASE_URL` übernehmen. Auf diesem Gerät verwendet der Teststack 45432. Den Pfad zum privaten `world-bank`-Ordner über `WORLD_BANK_TEST_ROOT` setzen und `node --experimental-strip-types --env-file=.env --test tests/world-bank.integration.mjs` ausführen. `WORLD_BANK_TEST_LOCALE` wählt die Testsprache.
- Die reguläre Instanz erhielt keine redaktionellen Schreibaktionen. Die simulierten Freigaben und Matchergebnisse stammen aus der separaten Testdatenbank. Für die reguläre Freigabe fehlen die persönliche Inhaltsentscheidung und die tatsächliche Veröffentlichung über den bestehenden 2FA-geschützten Ablauf. Physische Geräte und öffentlicher Betrieb liegen ausserhalb dieser Prüfung. GitHub Actions bleiben ausgesetzt.

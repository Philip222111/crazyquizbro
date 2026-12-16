# Quellenregister für den internationalen Fragenbestand

## Open Quiz Bank

| Merkmal            | Nachweis                                                                                                                                                                                                                                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Anbieter und Stand | Tamino Martinius, [node-open-quiz-bank](https://github.com/tamino-martinius/node-open-quiz-bank/tree/39cebcf62f5685ee4baf7a92698e6d14f0e52d73), Paketversion 1.0.1, Commit `39cebcf62f5685ee4baf7a92698e6d14f0e52d73`, am 09.12.2026 abgerufen                                                                           |
| Daten              | [Lizenz für src/data](https://github.com/tamino-martinius/node-open-quiz-bank/blob/39cebcf62f5685ee4baf7a92698e6d14f0e52d73/src/data/LICENSE), CC0-1.0, SHA-256 `3a4c31dbc0fbf3282a7d356657ffadb816ada0feb8223136fbd992778c0a32ad`                                                                                       |
| Code               | [MIT-Lizenz](https://github.com/tamino-martinius/node-open-quiz-bank/blob/39cebcf62f5685ee4baf7a92698e6d14f0e52d73/LICENSE), SHA-256 `47066e43e0fbd40c398881a4efa68e6ea7f346000de910c1c45d05e38c23de24`                                                                                                                  |
| Anbieterangabe     | Die [README](https://github.com/tamino-martinius/node-open-quiz-bank/blob/39cebcf62f5685ee4baf7a92698e6d14f0e52d73/README.md) beschreibt KI-unterstützte Eigenproduktion, menschliche Faktenprüfung und den Ausschluss fremder urheberrechtlicher oder Share-Alike-Inhalte. Das ist eine Erklärung des Anbieters.        |
| Befund             | Die ältere [Dateistruktur](https://github.com/tamino-martinius/node-open-quiz-bank/tree/24cf99a6d4799ea3977ef16f84c8e62f45c24594/data) unterscheidet `generated` und `imported`. Der Adapter nimmt nur Datensätze an, deren frühere generierte Frage, Lösung und Ablenkantworten mit dem gepinnten Stand übereinstimmen. |
| Geprüfte Menge     | 30 Kategoriedateien mit 3.282 englischen und 5.364 deutschen Datensätzen, jeweils eindeutige Quellen-IDs. Die README nennt 2.871 und 5.075.                                                                                                                                                                              |
| In Paketen         | 153 kanonische Entwürfe und 918 Varianten, je 153 pro Sprache. 79 Geografie, 31 Mathematik, 8 Weltraum, 35 Wissenschaft. Keine persönliche Prüfung oder Veröffentlichung durch den Import.                                                                                                                               |

### Kategorien und Eignung

| OQB-Kategorie | Englisch | Deutsch | Mögliche bestehende MINDCLASH-Welt und Prüfung                                                                                             |
| ------------- | -------: | ------: | ------------------------------------------------------------------------------------------------------------------------------------------ |
| arts          |      266 |     255 | Kunst und Kultur oder Literatur je nach Werk und Urheberschaft                                                                             |
| film          |       67 |     656 | Film und Serien, Originaltitel und mehrere Mitwirkende beachten                                                                            |
| food          |      197 |     189 | Essen und Trinken, regionale Unterschiede bei Zutaten und Bezeichnungen                                                                    |
| geography     |      557 |     563 | Geografie, bisher nur eindeutige nationale Hauptstädte im datierten Quellenstand                                                           |
| history       |      425 |     423 | Geschichte, Epoche und passende bestehende Unterkategorie einzeln zuordnen                                                                 |
| language      |       39 |     172 | Sprachen, Wortspiele auf sprachübergreifende Äquivalenz prüfen                                                                             |
| math          |      194 |     197 | Mathematik, bisher rechnerisch prüfbare Arithmetik und römische Zahlzeichen                                                                |
| music         |       37 |     224 | Musik, Werk, Urheber und Version prüfen                                                                                                    |
| mythology     |      165 |     165 | Mystery oder Kunst und Kultur nur bei fachlich passender Unterkategorie                                                                    |
| nature        |      286 |     292 | Natur und Tiere oder Wissenschaft, biologische Klassifikation prüfen                                                                       |
| science       |      385 |     385 | Wissenschaft, Elementnamen und Elementsymbole anhand der [IUPAC-Tabelle](https://iupac.org/what-we-do/periodic-table-of-elements/) geprüft |
| space         |      157 |     161 | Weltraum, Planetenreihenfolge anhand der [NASA-Übersicht](https://science.nasa.gov/solar-system/planets/) geprüft                          |
| sports        |      260 |     240 | Sport, sportartspezifische Regeln und historische Regelstände beachten                                                                     |
| technology    |      247 |     249 | Technologie, Normen und mehrdeutige Zuschreibungen prüfen                                                                                  |
| popculture    |        0 |     703 | Deutsch, je nach Thema Film und Serien, Musik oder Kunst und Kultur                                                                        |
| videogames    |        0 |     490 | Deutsch, Gaming, Versionen und Sprachabhängigkeit prüfen                                                                                   |

1.202 Datensätze bestanden den Vergleich mit dem historischen generierten Bestand. 7.444 wurden mangels positiver Zuordnung ausgesondert. Weitere 44 mit zeitlichen oder gesonderten Quellenangaben und 974 ohne zugelassene fachspezifische Konvertierung bleiben zurückgestellt. 31 Mehrfachvorkommen wurden über den zugrunde liegenden Fakt zusammengeführt. Die ausgeschlossenen Zeilen werden nicht als nachgewiesene Rechtsverletzungen oder zwingend falsche Fragen eingestuft.

Die Skala 1 bis 5 ist im Quelltyp als Ordinalwert definiert. Die Quelle liefert keine belastbare psychometrische Kalibrierung. Der Adapter ordnet 1 und 2 vorläufig EASY, 3 MEDIUM, 4 HARD und 5 EXPERT zu. Der gescannte Stand enthält 982, 3.001, 3.237, 1.302 und 124 Zeilen dieser Stufen. Die Auswahl enthält 60 EASY, 55 MEDIUM, 37 HARD und 1 EXPERT. Änderungen anhand tatsächlicher Lösungsquoten oder redaktioneller Prüfung erfolgen über die Revision. Die Wahl der Themen beeinflusst die Verteilung erheblich.

## Wikidata

Anbieter sind die Wikidata-Mitwirkenden. Für strukturierte Aussagen und Bezeichnungen gilt die [Wikidata-Lizenzregel](https://www.wikidata.org/wiki/Wikidata:Licensing). Es gibt keine einheitliche Revision des gesamten Live-Dienstes. Der private Snapshot hält die tatsächlich verwendeten Revisionen fest. Die [Lizenzpolitik](CONTENT_LICENSE_POLICY.md) beschreibt kommerzielle Nutzung, Bearbeitung, Weitergabe und Rechte Dritter.

Für die Gegenprüfung der Open-Quiz-Bank-Hauptstädte wurden am 09.12.2026 mit [Wikidata Query Service](https://query.wikidata.org/) Länder- und Stadt-IDs, Revisionsnummern, ISO-Codes, Hauptstadtrelation P36 sowie die sechs Stadtbezeichnungen abgerufen. Angenommen wurden nur Länder mit einer einzigen eindeutigen Stadt über die bestbewerteten Aussagen ohne Enddatum. Sonderfälle wie die Schweiz oder Staaten mit aufgeteilten Regierungssitzen blieben zusätzlich ausgeschlossen. Von 178 gecachten eindeutigen Länder-Stadt-Paaren deckten 79 einen englischen OQB-Eintrag mit übereinstimmendem Antworttext ab. Diese 79 zählen bereits zu den 153 OQB-Fragen. Die lokalisierten Ländernamen kommen aus den Regionendaten der eingesetzten JavaScript-Laufzeit. Datierte Hauptstadtfragen enthalten einen Wiedervorlage- und einen Ablaufzeitpunkt.

## Reproduktion und privater Nachweis

1. Im Produktcheckout `corepack pnpm build:base` ausführen. Den privaten Content-Checkout ausserhalb des Produktverzeichnisses halten.
2. `node scripts/content-importers/open-quiz-bank/import.mjs ../mindclash-content 2026-12-09` wiederholt die Aufnahme aus dem gepinnten Commit und den unveränderten privaten Prüfdaten. Ein lokaler Upstream-Klon kann als letztes Argument übergeben werden. Die Quellmodule werden als Literale gelesen und nie als Code ausgeführt.
3. `node scripts/content.mjs validate ../mindclash-content/international/open-quiz-bank` prüft Pakete und Dateihashes. Die aktuelle Auswahl hat keine Validierungsfehler und 460 Hinweise auf ähnliche Formulierungen. Die ausgewiesenen Zahlen sind technische Messungen. Die Redaktion sieht die noch offenen Quellen- und Sprachprüfungen.
4. `node --test tests/content-international.test.mjs tests/question-content.test.mjs` prüft die Werkzeuge mit markierten synthetischen Daten. Identische Durchläufe bewahren bestehende Dateien, ein abweichender Bestand erfordert einen neuen Revisionsstand.
5. `sources/open-quiz-bank/manifest.json` im privaten Repository enthält alle Quellhashes, Zählungen, Zuordnungen und stabile Faktkennungen. `capitals.json` zeichnet die Abfrage und Einzelrevisionen auf. `glossary.json` enthält die privaten Sprachdaten. Ein neuer Wikidata-Abruf mit `capitals.mjs <neue-private-datei>` ist eine neue Quellenaufnahme und darf keinen historischen Snapshot überschreiben.

Die vollständigen Fragen, Antworten und Einzelnachweise bleiben im privaten Repository. Im Produkt sind nur Adapter, Regeln, Quellenregister, Summen und synthetische Tests enthalten.

# Internet, Geschichte und ausgewählte Fachlücken

Die private Aufnahme vom 09.12.2026 umfasst vier unabhängig reproduzierbare Pakete. Die Quellen- und Lizenzregeln stehen im [Herkunftsregister](CONTENT_SOURCES.md). Sämtliche Mengen bezeichnen Entwürfe. Für jede kanonische Frage gibt es sechs Sprachfassungen mit derselben richtigen technischen Antwort.

| Paket                                           | Kanonische Fragen | Varianten | Technische Prüfung                                                             |
| ----------------------------------------------- | ----------------: | --------: | ------------------------------------------------------------------------------ |
| `international/wikidata-heritage`               |               373 |     2.238 | 0 Fehler, 2.055 Formulierungshinweise                                          |
| `international/open-quiz-bank-records`          |                 6 |        36 | Lizenzen und historisch generierte Datensätze am gepinnten OQB-Stand bestätigt |
| `international/wikidata-coverage`               |                 7 |        42 | 0 Fehler, 5 Formulierungshinweise                                              |
| `international/open-quiz-bank-food-and-culture` |                 9 |        54 | 0 Fehler, 0 Formulierungshinweise                                              |

**Internet.** 191 Länderzuordnungen beruhen jeweils auf Wikidata P78, der konkreten Revision der Landes- und Domaineinträge, dem zugehörigen zweibuchstabigen ISO-Code und der delegierten Domain im [IANA-Wurzelzonenregister](https://www.iana.org/domains/root/db). Das Verfahren erfasst nur eindeutige Übereinstimmungen zwischen dem ASCII-Ländercode und dem Suffix. Nutzungsberechtigung oder Standort eines Servers werden daraus nicht abgeleitet. Die Fragen tragen einen Stand und einen Wiedervorlagetermin. Die geprüfte Version des IANA-Verzeichnisses ist samt Hash im privaten Snapshot enthalten.

**Geschichte und Überlieferung.** 100 Fragen betreffen die dynastische Zugehörigkeit antiker Herrschender mit dokumentiertem Todeszeitraum. 46 weitere nennen ausdrücklich das herangezogene Nachschlagewerk für die mythologische Abstammung. Datensätze ohne brauchbare Werkangabe, mit mehreren Werten oder mit Hinweisen auf die Lösung im Fragetext wurden zurückgestellt. Teilweise gibt es andere historische Überlieferungen. Von 11 Asteroiden wurden der namensgebende Ort, seine Revision und dessen Landeszugehörigkeit dokumentiert. Eine weitere Frage betrifft den musealen Sammlungsbestand einer historischen Tapisserieserie.

**Sport und Tierrekorde.** 24 individuelle olympische Ergebnisse sind belegt, davon vier aus der Leichtathletik. Mannschaftsergebnisse mit nur einem angeführten Mannschaftsmitglied wurden ausgeschlossen. Für Tennis wurden drei zusätzliche belegte Wimbledon-Einzeltitel mit geschlechts- und sportartgerechten Antwortoptionen aufgenommen. Zum Abgleich diente das [Wimbledon Compendium](https://www.wimbledon.com/pdf/2025_Wimbledon_Compendium_W_250617.pdf). Ein eigener OQB-Eintrag behandelt das Turnier selbst. Fünf weitere OQB-Einträge mit nachgewiesener Herkunft wurden in sechs Sprachen einzeln formuliert und nach ihrem Vergleichsmassstab präzisiert. Als Gegenprüfung dienen [NOAA Fisheries](https://www.fisheries.noaa.gov/species/blue-whale), [Smithsonian Ocean](https://ocean.si.edu/ocean-life/sharks-rays/sharks), der [National Zoo](https://www.nationalzoo.si.edu/animals/ostrich) sowie die artspezifischen Faktenblätter der [San Diego Zoo Wildlife Alliance](https://animals.sandiegozoo.org/animals/giraffe). Die unklare Vermischung von Geschwindigkeit an Land und im Sturzflug wird vermieden.

**Daten und Nachrichten.** Vier unabhängige Aufgaben prüfen Prozentänderung, Anteil, Median und die Unterscheidung zwischen der Zahl der Auszeichnungen und der Zahl ausgezeichneter Personen. Die jeweils benötigten Daten werden im Fragetext gegeben. Die Lösung wird offline aus den bereits mit dem Nobelpreisregister abgeglichenen Preisjahren berechnet. Unvollständige Gruppen werden verworfen. Veränderte Ausgangsdaten mit nicht mehr passender Antwortauswahl lassen den Build fehlschlagen.

**Küche, Musik und Laufsport.** Sieben OQB-Datensätze behandeln grundlegende Zutaten, Verfahren oder Herkunftsbezeichnungen. Die zusätzlich formulierten Erklärungen berücksichtigen Geltungsbereich und regionale Unterschiede. Zur Gegenprüfung dienen unter anderem der [Weinstandard der OIV](https://www.oiv.int/standards/international-standard-for-the-labelling-of-wines/part-i-general-measures/general-measures/scope), der [Consejo Regulador del Tequila](https://www.crt.org.mx/en/our-tequila/) und das [National Center for Home Food Preservation](https://nchfp.uga.edu/how/pickle/fermenting-foods/sauerkraut/). Zwei weitere Fragen wurden mit [World Athletics](https://worldathletics.org/disciplines/road-running/marathon) und [Yamaha](https://www.yamaha.com/en/musical_instrument_guide/piano/structure/structure003.html) abgeglichen. Die unveränderte Zuordnung der Quellschwierigkeiten ergibt sieben leichte und zwei mittlere Fragen. Diese Aufnahme liefert keine neuen Expertenfragen. Es gibt keine empirische Messung der Spielerschwierigkeit.

## Reproduzieren

Nach dem Basisbuild werden die Pakete im Produktcheckout gegen die privaten Snapshots neu berechnet.

```powershell
node scripts/content-importers/wikidata-heritage/build.mjs ../mindclash-content/sources/wikidata-heritage ../mindclash-content/international/wikidata-heritage
node scripts/content-importers/open-quiz-bank/curated.mjs ../mindclash-content <lokaler-oqb-klon>
node scripts/content-importers/open-quiz-bank/curated.mjs ../mindclash-content <lokaler-oqb-klon> food-and-culture
node scripts/content-importers/wikidata-coverage/build.mjs ../mindclash-content/sources/wikidata-coverage ../mindclash-content/international/wikidata-coverage
node scripts/content-importers/overlap.mjs ../mindclash-content ../mindclash-content/reviews/19.2-d-overlap.json
```

Der vorhandene Validator prüft die vier Zielverzeichnisse jeweils separat. Es wird kein Match gegen einen externen Dienst gespielt. Kein Skript setzt redaktionelle Freigaben.

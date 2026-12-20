# AUD19 · Prüfung des Fragenbestands

**20. Dezember 2026 · A04, B01–B14, C01–C10 und C-R1.** Der private Arbeitsbaum war sauber. Der verifizierte Fast-forward auf `feat/world-question-bank` von `baf55e7` auf `b7b483d` lieferte den fehlenden Generator. Die Prüfvorschau stimmt mit dem Index der Anwendung überein. Die weiteren Entwürfe entstanden in einem getrennten privaten Arbeitsbaum. Kein Import in die Entwicklungs- oder Produktionsdatenbank, keine redaktionelle Freigabe, kein Eingriff in Konten oder alte Spielstände.

[Auftrag und Einzelkriterien](../requirements/TASK_AUDIT_19.md) · [Ursprünglicher Bestand](ORIGINAL_SIX.md) · [Abnahme der Vorgängerversion](QUALITY_OVERHAUL.md) · [Gesamtprüfung](AUDIT_19.md)

## B01–B03 · Zahlen getrennt nach Quelle

Die ersten beiden öffentlichen Leseversuche für den Kategorienbaum lieferten HTTP 504 nach 40,585 Sekunden und HTTP 500 nach 395 ms. Eine spätere Abfrage nach 2,392 Sekunden lieferte HTTP 200. 24 Welten, 96 direkte Unterthemen, keine Zählerabweichung zwischen sechs Sprachen und je 21’064 spielbare Aufgaben. Bei 24 Zusatzthemen waren die Sprachzähler leer. 25, 30 bzw. 31 Unterthemen blieben unter fünf, zehn bzw. zwanzig Aufgaben. Die API liefert aggregierte Zahlen. Die tatsächlichen privaten Kennungen, Prüfentscheidungen und Stufenzahlen des laufenden Servers sind damit nicht feststellbar.

Die folgende Tabelle beschreibt eine **rechnerische Auswahl in privaten Dateien** vor persönlicher Freigabe. Jede Zeile bezieht sich auf einen eigenen Bestand mit 24’000 kanonischen Aufgaben und 144’000 Sprachfassungen. Übersetzungen und parallele Kataloge dürfen nicht addiert werden. Der HOST-03-Vergleich betrifft das Basispaket ohne einsprachige Zusätze.

| Stand | Referenz | Nach Lesbarkeits- und Datumsprüfung | Blitz ab fünf, alle Stufen, von 432 | Duellgruppen von 4’536 | Quizshow mit Wechsel von 72 |
|---|---|---:|---:|---:|---:|
| HOST-03 | `b7b483d` · d61d1b79… | 21’064 | 254 | 4’066 | 64 |
| ORIGINAL-01 | `1673364` · 66b42cb0… | 24’000 | 40 | 4’536 | 72 |
| Q3 | `b7b483d` · 85fd8a78… | 24’000 | 271 | 4’536 | 72 |
| AUD19 | `feat/audit-19-content` · `9185389` · ac3a730c… | 24’000 | 296 | 4’536 | 72 |
| AUD19 Plus | `feat/audit-19-content` · `def128a` · 78d069f6… | 24’000 | 432 | 4’536 | 72 |

Im ORIGINAL-01-Entwurf fehlt für alle 144’000 Fassungen der Quellenabruf im Feld `accessed`. Eine technische Nachrechnung allein ist keine unabhängige Fachprüfung. Die 24’000 Kennungen der privaten Pakete stellen keine 24’000 nachgewiesenen eigenen Lernziele dar.

### Nachzählung am 20.12.2026

Die 24’000 IDs von ORIGINAL-01 sind in der privaten Autorenliste auf 567 Familien in 72 Themen aufgeteilt, mit 12 bis 134 Varianten je Familie. Alle 24’000 Kombinationen von Familie und Variante sind eindeutig. Ein unabhängig überprüftes Lernziel fehlt als eigenes Feld. Im separaten Gruppenindex des Servers sind in jeder der folgenden Vorschauen 193 Gruppen belegt. HOST-03 ordnet 5’883 IDs einer Gruppe zu und lässt 18’117 ohne Zuordnung. Bei Q3 sind es 5’875 und 18’125, bei AUD19 Plus 5’811 und 18’189. Eine der Gruppen hat dort nur noch ein Mitglied. Diese Kennzahlen erlauben keine belastbare Anzahl eigenständiger Lernziele.

Pro Vorschau und Sprache gehören 6’000 IDs zu leicht, 9’600 zu mittel, 6’000 zu schwer und 2’400 zu extrem. Die Zeitvorgaben in dieser Reihenfolge betragen für HOST-03, Q3 und AUD19 Plus 25, 35, 45 und 60 Sekunden. ORIGINAL-01 verwendet 20, 30, 45 und 60 Sekunden. Die sechs Sprachfassungen stimmen überein. Die Blitzprüfung rechnet separat mit der Zeit des Spielmodus.

Bei HOST-03, Q3 und AUD19 Plus haben je 3’774 IDs eine Datumsbindung. Bei 22’644 Sprachfassungen fehlt die Aktualitätsprüfung. Am Stichtag ist keine Frist abgelaufen. Die nächsten Termine sind der 01.06.2027 für 192 IDs, der 14.06.2027 für 143 IDs und der 14.12.2027 für 3’439 IDs. ORIGINAL-01 enthält keine Datumsbindungen.

## B04–B12 · Einzelvergleich der Welten

**35 individuell verfasste neue Aufgaben mit 210 Fassungen** ersetzen in der privaten AUD19-Vorschau wiederkehrende Vorlagen in je fünf Fällen bei Holz, Metall, Textil, Zahlenrätseln, Mustern, Geometrie und optischen Täuschungen. Eigene Kennungen und stabile Antwort-IDs sichern die Trennung von den bisherigen Fragen. Praktische Anwendungen, geometrische Beziehungen und visuelle Wahrnehmung unterscheiden sich in der jeweiligen Fragestellung. Die Entwürfe zu optischen Täuschungen wurden anhand von [Michael Bachs Fachsammlung](https://michaelbach.de/ot/) erarbeitet. Die privaten Quellen enthalten Einzelnachweise und keine übernommenen Abbildungen. Eine unabhängige Rechte-, Sprach- und Faktenprüfung bleibt erforderlich.

Für jede folgende Zeile haben alle sechs Sprachen dieselben 1’000 gebundenen Kennungen, verteilt auf 250 leichte, 400 mittlere, 250 schwere und 100 extreme Aufgaben in der **Vorschau AUD19 Plus**. Die dritte Spalte nennt die Stückzahlen der drei Hauptunterthemen der Vorschau. Die letzten beiden Spalten beziehen sich auf deutsche Fassungen innerhalb der jeweiligen Welt. Muster werden nach Vereinheitlichung von Ziffernfolgen gezählt. Gleiche Antwortsets sind die Vorkommen über das erste Auftreten hinaus. Beide Spalten sind Suchhilfen für die Redaktion.

| Welt | Öffentlich je Sprache | Unterthemen im Entwurf | Muster | Gleiche Antwortsets |
|---|---:|---|---:|---:|
| Handwerk | 26 | 334/333/333 | 56 | 29 |
| Logik und Rätsel | 348 | 333/334/333 | 368 | 349 |
| Mystery | 668 | 333/334/333 | 648 | 53 |
| Mathematik | 679 | 334/333/333 | 555 | 147 |
| Psychologie | 777 | 334/333/333 | 781 | 121 |
| Kuriositäten | 782 | 333/333/334 | 685 | 103 |
| Technologie | 855 | 334/333/333 | 718 | 219 |
| Gaming | 929 | 333/333/334 | 883 | 77 |
| Aktualität | 1’000 | 334/333/333 | 818 | 335 |
| Essen und Trinken | 1’000 | 334/333/333 | 1’000 | 183 |
| Film und Serien | 1’000 | 333/334/333 | 989 | 117 |
| Geografie | 1’000 | 333/334/333 | 1’000 | 185 |
| Geschichte | 1’000 | 333/334/333 | 1’000 | 45 |
| Kunst und Kultur | 1’000 | 333/333/334 | 1’000 | 105 |
| Literatur | 1’000 | 334/333/333 | 1’000 | 44 |
| Medizin | 1’000 | 333/333/334 | 690 | 225 |
| Musik | 1’000 | 333/334/333 | 996 | 260 |
| Natur und Tiere | 1’000 | 334/333/333 | 1’000 | 51 |
| Politik | 1’000 | 334/333/333 | 999 | 234 |
| Sport | 1’000 | 334/333/333 | 998 | 75 |
| Sprachen | 1’000 | 334/333/333 | 1’000 | 272 |
| Weltraum | 1’000 | 333/334/333 | 761 | 199 |
| Wirtschaft | 1’000 | 333/333/334 | 1’000 | 86 |
| Wissenschaft | 1’000 | 333/334/333 | 1’000 | 29 |

Der öffentliche Fehlbestand beträgt unverändert 2’936 Fragen. In Handwerk stieg die Zahl der deutschen Muster im Vergleich zur Q3-Vorschau von 41 auf 56. Das ist weiterhin ein Warnsignal. Die Zahl von 1’000 IDs in dieser Welt genügt der Anforderung an die fachliche Vielfalt noch nicht.

## C01–C10 · Arbeitsablauf für die Redaktion

1. [audit-bank.mjs](../../scripts/audit-bank.mjs) kontrolliert die Prüfsummen von Manifest und Paketen, bindet die Übersetzungen und berechnet je Thema die technischen Mindestmengen für Training, Duell, Blitz und Quizshow. `prepare` erzeugt einen neuen privaten Ordner. Die erzeugten Dateien enthalten unveröffentlichte Inhalte. Sie gehören ausschliesslich in geschützte Arbeitsumgebungen.
2. Nur die jeweilige Sprachdatei aus `blind` zur unabhängigen Bearbeitung verwenden. 24 × 6 Dateien mit je 1’000 Aufgaben. Sie enthalten Text, vier umsortierte Antworten und eine Versionsreferenz. Keine Lösung, keine internen Antwortkennungen und keine Prüfhinweise. Für `choice` den Index **0 bis 3** wählen. `solver` ist eine interne Prüfkennung. Unter `observations` Mehrdeutigkeiten und Auffälligkeiten notieren.
3. Erst danach fachlich vergleichen. Die Dateien in `priorities` und `ratings` über `version` zuordnen. Das redaktionelle Team trägt `learningGoal` und `family` ein, kontrolliert die Quellen und Nutzbarkeit, dokumentiert `sourceDate` und `checkedOn` in YYYY-MM-DD, Rechtebeleg, eigene Herleitung, drei getrennte Irrtumsgründe sowie den Lesetest je Sprache. Der ursprüngliche Lösungsschlüssel bleibt im privaten Katalog.
4. Die sieben Rubrikfelder entsprechen in Reihenfolge C-R1.1 bis C-R1.7. Für jeden Teil `score` als ganze Zahl 0, 1 oder 2 sowie `reason` und `reviewer` ausfüllen. Ungeprüfte Felder bleiben leer. Nur sieben Zweien pro Sprachrevision und ein zutreffender Blindversuch in jeder der sechs Sprachen bestehen die technische Vollständigkeitsprüfung. Ändert sich eine Version, muss auch der gemeinsame Sprachvergleich wiederholt werden. Mehrfach verwendete Lernzielkennungen bleiben im Gesamtbericht sichtbar und sperren den positiven Gesamtlauf.
5. `check` gibt nur aggregierte Ergebnisse aus. Vollständig ausgefüllte Angaben belegen weder die Identität der Prüfer noch eine tatsächlich unabhängige Bewertung. Die Entscheidung mit zweitem Faktor im bestehenden geschützten Freigabeprozess bleibt separat. Die Werkzeuge haben keinen Datenbankzugang und führen keine Freigabe aus.

**Erste Auswertung der Version ac3a730c** · Im Satz von 144’000 Sprachfassungen gehören 26’218 zu wiederkehrenden Satzmustern und 29’537 zu wiederkehrenden Optionsmengen innerhalb einer Welt und Sprache. Hier zählt auch die erste Fassung einer solchen Gruppe. Bei 592 Fassungen war die Leselast auffällig, bei 22’644 steht die Aktualitätsprüfung aus. In 2’798 Fassungen ist die richtige Antwort auffällig lang und in 1’477 erscheint ihr Wortlaut im Fragetext. Das sind überlappende Prüfsignale. Die [Priorisierung](../../scripts/audit-bank-shortlist.mjs) fand für die verbleibenden 136 knappen Blitz-Kombinationen 629 mögliche Kürzungen aus verschiedenen Gruppen bei rechnerisch 635 fehlenden Kurzfassungen. Für Kochtechniken fehlte in jeder Sprache mindestens eine weitere Gruppe. Jeder Vorschlag muss auf Inhalt und tatsächliche Lesedauer geprüft werden.

### Zweite Runde im privaten Zweig

**AUD19 Plus** ergänzt den ersten Entwurf um 61 weitere eigenständig verfasste Aufgaben. 29 ersetzen Vertreter bekannter Aufgabengruppen, 32 ersetzen Fragen mit häufig wiederkehrender Einleitung oder Satzform. Diese Häufigkeit allein belegt keine inhaltliche Gleichheit. Die Neuzugänge behandeln unter anderem Schlussfolgern, Wahrscheinlichkeit, Dateninterpretation, Kochtechniken, Alltagsphysik, Schweizer Institutionen, Kunst, Film, Sprachen und Tierrekorde. Originale und konkrete Quellenbelege liegen ausschliesslich im privaten Projekt.

Damit liegen gegenüber Q3 **96 neue Entwürfe mit 576 Sprachfassungen** vor. Weitere 281 Sprachrevisionen zu 115 vorhandenen Fakten verändern nur Wortlaut und Revisionsnummer. Sie sparen 6’263 Zeichen und zählen als null zusätzliche Lernziele. Gegenüber AUD19 blieben 143’353 Fassungen unverändert. Alle Änderungen behalten Thema und Stufe, damit eine spätere echte Kalibrierung getrennt erfolgen kann.

**Redaktionelle Stichprobe** · Die Autorenkontrolle verglich die Kurzformen mit den Ausgangsformulierungen in allen sechs Sprachen. Verkürzungen mit mehrdeutiger Berufsbezeichnung, unklarer Zuschreibung oder unpräzisem Fachbegriff wurden korrigiert oder ausgeschlossen. Die letzte Fassung enthält 47 verschiedene Kürzungsformen. Die technische Vollprüfung bestätigt bei allen 281 Revisionen den erhaltenen Gegenstand, die unveränderten Antworten, Lösung, Belege und Erläuterung. Auf Englisch entfallen 38, Deutsch 93, Französisch 50, Italienisch 30, Spanisch 34 und Portugiesisch 36. Sieben Satzformen treten mindestens 20-mal auf. Diese Wiederholungen, knappe Formulierungen und reale Lesezeiten müssen Sprachkundige individuell beurteilen.

Eine Zwischenfassung erzeugte zusätzliche Leselastunterschiede zwischen den Sprachen. Die Auswahl schliesst betroffene Gruppen jetzt aus. Neue Originale füllen die verbleibenden Lücken. In keiner der gegenüber AUD19 bearbeiteten Gruppen meldet die Leselastprüfung eine Abweichung. Keine der 647 geänderten Fassungen zeigt eine auffällige Lösungslänge oder den vollständigen Lösungstext nach der Wortprüfung. Im Gesamtbestand verbleiben 26’079 Fassungen in wiederkehrenden Zahlenmustern, 29’399 in wiederkehrenden Optionsgruppen, 591 Hinweise auf Leselastunterschiede, 2’798 auf auffällige Lösungslänge, 1’471 auf Antwortwiederholung und 22’644 ausstehende Aktualitätsprüfungen. Keine dieser Zahlen ersetzt die Einzelentscheidung.

**Blitz** · Bei freier Stufenwahl erreichen alle 432 Sprach-Themen-Kombinationen rechnerisch fünf geeignete Fassungen. 155 erreichen genau fünf und haben damit keine Reserve. 250 erreichen zehn, 225 erreichen zwanzig. Nur nach Einzelstufe gezählt schaffen 224 Kombinationen fünf leichte, 229 fünf mittlere, 204 fünf schwere und 131 fünf extreme Fragen. Bei 144 neu vorbereiteten Blindlisten und leeren Prüfbögen meldete die Negativkontrolle null abgeschlossene Sprachprüfungen. Der private Entwurf bleibt PENDING.

### B03 · Spielstarts für die sieben knappen Themen

Der [Unterthementest](../../tests/world-bank-topics.integration.mjs) bestand in 64,5 Sekunden mit der durch die Prüfsumme gebundenen Vorschau AUD19 Plus. Je sieben Unterthemen und sechs Sprachen starteten 5, 10 und 20 Fragen über die echte Trainingslogik. Die 126 Starts und 42 weiteren Blitzstarts prüften Sprache, Bestand und eindeutige kanonische IDs. Bei nur vier, fünf und zehn verfügbaren Aufgaben wurden die jeweils längeren Partien in allen 126 Fällen mit GAME_POOL_INSUFFICIENT abgewiesen. Das Testsystem beendete die Partien nach Kontrolle der gebundenen Aufgaben. Keine Spiele mit realen Spielern und keine Veröffentlichung.

### C01 · Vergleich mit der Q3-Simulation

Der Befehl `summary` wiederholt die [Simulation](../../scripts/quality-content-simulation.mjs) für jede Welt. Je 100 Partien mit zehn Aufgaben wechseln zyklisch die Sprache. Gezählt wird je neuer Aufgabe, ob in den bis zu 50 vorherigen derselbe Gruppenindex, dasselbe deutsche Satzmuster oder dieselbe Optionsmenge vorkam. Die letzte Spalte vergleicht Optionsmengen in der jeweiligen Spielsprache. Alle Zähler können sich überlappen.

| Welt | Familie Q3 | Familie Plus | Anteil Plus | Muster Plus | Optionsmenge DE | In Spielsprache |
|---|---:|---:|---:|---:|---:|---:|
| aktualitaet | 28 | 26 | 2,6 % | 26 | 246 | 246 |
| essen-trinken | 412 | 407 | 40,7 % | 0 | 81 | 81 |
| film-serien | 0 | 0 | 0,0 % | 0 | 29 | 29 |
| gaming | 93 | 94 | 9,4 % | 91 | 12 | 12 |
| geografie | 0 | 0 | 0,0 % | 0 | 95 | 88 |
| geschichte | 0 | 0 | 0,0 % | 0 | 6 | 6 |
| handwerk | 968 | 953 | 95,3 % | 930 | 2 | 2 |
| kunst-kultur | 1 | 1 | 0,1 % | 0 | 10 | 10 |
| kuriositaeten | 471 | 466 | 46,6 % | 291 | 34 | 34 |
| literatur | 0 | 0 | 0,0 % | 0 | 2 | 2 |
| logik-raetsel | 969 | 954 | 95,4 % | 618 | 321 | 321 |
| mathematik | 942 | 932 | 93,2 % | 336 | 70 | 70 |
| medizin | 306 | 306 | 30,6 % | 304 | 211 | 211 |
| musik | 3 | 3 | 0,3 % | 3 | 61 | 60 |
| mystery | 503 | 501 | 50,1 % | 336 | 16 | 16 |
| natur-tiere | 0 | 0 | 0,0 % | 0 | 3 | 3 |
| politik | 0 | 0 | 0,0 % | 0 | 35 | 35 |
| psychologie | 218 | 218 | 21,8 % | 215 | 19 | 19 |
| sport | 0 | 0 | 0,0 % | 0 | 3 | 3 |
| sprachen | 0 | 0 | 0,0 % | 0 | 109 | 109 |
| technologie | 273 | 268 | 26,8 % | 266 | 148 | 148 |
| weltraum | 150 | 150 | 15,0 % | 168 | 50 | 50 |
| wirtschaft | 0 | 0 | 0,0 % | 0 | 12 | 12 |
| wissenschaft | 0 | 0 | 0,0 % | 0 | 5 | 5 |

Beide Läufe umfassen je 2’400 Partien und 24’000 verschiedene kanonische IDs. Q3 bestätigt die früheren 5’337 Familienkontakte. In der neuen Stichprobe waren es 5’279, entsprechend 22,0 Prozent. Ähnlich geformte Sätze gingen von 3’631 auf 3’584 zurück. Gleiche deutsche Optionsmengen sanken von 1’593 auf 1’580, diejenigen in der Spielsprache von 1’586 auf 1’572. Der bestehende Gruppenindex ist lückenhaft. Werte von null bedeuten keine Garantie für Eigenständigkeit. In Logik, Handwerk und Mathematik liegen die gemessenen Anteile über 90 Prozent. Die 96 Neuentwürfe reichen zur Beseitigung dieser Wiederholungen bei weitem nicht aus. Die Redaktion muss die Lernziele und Rechenwege einzeln vergleichen. Die Simulation ist getrennt vom echten Serverselektor unter C09 zu werten.

### C04 · Geprüfte Rechenschritte nach der Auflösung

Die [Kurzerklärung](../../apps/web/src/match/briefExplanation.ts) erkennt eine vollständig veröffentlichte Zerlegung mit zwei Teilprodukten. Vor der sprachspezifischen Erläuterung werden Summe der Faktorenanteile, beide Produkte, Endsumme und Lösung abgeglichen. Die Operanden werden ausschliesslich der freigegebenen Gleichung entnommen. Bei Widerspruch oder unvollständigen Daten bleibt die Originalerklärung erhalten. Der Server sendet vor der Auflösung keine zusätzlichen Daten.

Mit der Q3-Vorschau bestanden [Kurztexte](../../tests/brief-explanation.test.mjs) und [Index](../../tests/quality-content-index.test.mjs) zusammen 9/9. Die bisher geprüften 2’460 Aufgabengruppen und sämtliche 144’000 Kurztexte blieben abgedeckt. 19 weitere Zerlegungen mit 114 Sprachfassungen und zehn Gegenbeispiele wurden geprüft. Die Kurztextprüfung allein bestand mit AUD19 Plus 7/7. Fachliche Einzelprüfung und Bewertung des Lernwerts bleiben offen.

### C06 · Messplan vor der Auswertung menschlicher Antworten

Ab 20.12.2026 gelten für die [Auswertung](../../scripts/quality-content-calibration.mjs) mindestens 100 unabhängige menschliche Erstversuche pro Unterthema, Stufe, Sprache und Erfahrungsgruppe. Ein Datensatz fasst eine solche Gruppe zusammen. Nur anonym aggregierte Erstkontakte einlesen. Wiederholungen und Bots vor der Aggregation trennen. Erfasst werden Versuche, Treffer, Summe der Dauer in ms und Zeitüberschreitungen. Zeitüberschreitungen zählen im Nenner und können keine Treffer sein. Bei Altdaten erscheint die fehlende Quote als null im JSON, bei gemessenen null Ausfällen als Zahl 0.

Die Mindestgrösse hält bei einer Trefferquote von 50 Prozent die halbe Breite des 95-%-Wilson-Intervalls unter zehn Prozentpunkten. Kleinere Gruppen und grössere Unsicherheit erlauben keine Reihenfolge. Überlappen Intervalle, bleibt der Befund uneindeutig. Liegt das gesamte Intervall der schwereren Stufe höher, muss die Redaktion Aufgaben, Leselast und Übersetzungen prüfen. Erst nach einer begründeten Änderung die Verteilung erneut messen. Vier synthetische Tests bestanden, einschliesslich 99 gegen 100, fehlender oder unmöglicher Timeoutzahlen und ausgeschlossener Benutzerkennungen.

## Technische Tests und Wiederholung

- 14 bestehende Tests zum Katalog vorab bestanden, einer mangels Vorschau übersprungen. Private Basis vor Änderungen 8 bestanden, drei an die temporäre Ausgabe gebundene Prüfungen übersprungen. Für AUD19 drei lokale private Prüfungen zu Aufgabenaufbau, Quellen und unabhängiger Nachrechnung ausgewählter Fälle bestanden. Die Strukturprüfung akzeptierte alle Pakete inklusive Vorgängern. Es bestanden sechs neue synthetische Tests für [Einzelprüfung](../../tests/audit-bank-review.test.mjs) und [Priorisierung](../../tests/audit-bank-shortlist.test.mjs). Prettier und ESLint für die neuen Produktdateien erfolgreich.
- [Weltentest](../../tests/world-bank-six.integration.mjs) mit Q3 und AUD19 je einmal in getrennten Schemas bestanden. Je 144 Stichprobenstarts mit fünf ausgewählten Aufgaben pro Welt je Sprache und ein gebundenes Duell. Dies belegt weder den HTTP-Transport aller Batches noch eine menschliche Kontrolle. Die Importplanung ergab 8’018 bzw. 8’017 Batches. Die allgemeine Inhaltsprüfung meldet 64’206 bzw. 63’996 Hinweise auf ähnliche Texte und 22’997 bzw. 23’021 auf gleiche Antwortsets. Die zweite Zahl stieg um 24 und erfordert gezielte Sichtung.
- [Wiederholungsschutz](../../tests/repetition-simulation.integration.mjs) mit Q3 und dem tatsächlichen Serverselektor bestanden. 1’800 Ziehungen je Pool ergaben bei 2’400, 1’200 und 100 Aufgaben jeweils 0, 600 und 1’700 Wiederholungen sowie 0, 268 und 69 erneute Kontakte mit erfassten Gruppen im letzten 50er-Fenster. Die Simulation bildet keine menschlichen Antworten nach. Sprachwechsel und persönliche Verläufe prüft ergänzend [fair-pool.integration.mjs](../../tests/fair-pool.integration.mjs).
- Die Endfassung AUD19 Plus bestand sechs private Tests, den vollständigen Änderungstest, sechs synthetische Produkttests, ESLint für die neuen Produktskripte und Tests sowie Prettier. Der isolierte Weltentest bestand nach 91,92 Sekunden. Die Importplanung enthält 8’014 Batches. Die allgemeine Inhaltsprüfung meldete 63’389 Hinweise auf ähnliche Texte und 22’907 Hinweise auf gleiche Antwortsets. Dieser Test prüft die technische Spielbarkeit einer Stichprobe. Er prüft die noch ausstehenden redaktionellen Einzelfreigaben nicht.
- Die Negativkontrolle mit zunächst leeren Bewertungsbögen ergab null abgeschlossene Bewertungen. Aktuell keine fachliche Abnahme. Für C06 nur unabhängige Erstversuche von Menschen verwenden. Die [Kalibrierung](../../scripts/quality-content-calibration.mjs) meldet eine unpräzise Trefferquote bei mehr als zehn Prozentpunkten halber Breite des 95-%-Wilson-Intervalls. Eine belastbare Spielerstichprobe je Sprache, Thema und Erfahrung fehlt. Keine Umstufung aus den simulierten Daten.

**Lokale Wiederholung** · Nach dem regulären Build und isolierten Testdiensten die Q3-Vorschau gemäss [Betriebsanleitung](../QUALITY_RELEASE.md) erzeugen. Für die zusätzliche Version den privaten Stand `def128a` in einem separaten Arbeitsbaum neben der Anwendung unter `../mindclash-content-audit` bereitstellen oder den Pfad anpassen. PowerShell aus dem Produktstamm ausführen.

~~~powershell
node --experimental-strip-types --test tests/audit-bank-review.test.mjs tests/audit-bank-shortlist.test.mjs
node --experimental-strip-types --max-old-space-size=6144 --env-file=.env --test --test-concurrency=1 tests/repetition-simulation.integration.mjs tests/world-bank-six.integration.mjs
$env:AUDIT_BANK_ROOT = $env:BALANCED_BANK_TEST_ROOT
node --experimental-strip-types scripts/audit-bank.mjs q3 summary
$private = '../mindclash-content-audit/sources/audit-19'
node --test "$private/review.test.mjs"
$bank = node --experimental-strip-types --max-old-space-size=6144 "$private/preview.mjs" | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or $bank -notmatch '^PENDING (.+) [0-9a-f]{64}$') { throw "Keine geprüfte Vorschau" }
$env:AUDIT_BANK_ROOT = $Matches[1]
$next = node --experimental-strip-types --max-old-space-size=6144 "$private/followup.mjs" | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or $next -notmatch '^PENDING (.+) [0-9a-f]{64}$') { throw "Ergänzung fehlt" }
$env:AUDIT_FOLLOWUP_ROOT = $Matches[1]
node --experimental-strip-types "$private/verify.mjs"
if ($LASTEXITCODE -ne 0) { throw "Änderungsprüfung fehlgeschlagen" }
$env:AUDIT_BANK_ROOT = $env:AUDIT_FOLLOWUP_ROOT
$report = node --experimental-strip-types scripts/audit-bank.mjs aud19plus prepare | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or !$report.reviewFolder) { throw "Prüfbögen fehlen" }
$env:AUDIT_REVIEW_ROOT = $report.reviewFolder
node --experimental-strip-types scripts/audit-bank.mjs aud19plus summary
$env:AUDIT_SUBTOPICS_TEST_ROOT = $env:AUDIT_FOLLOWUP_ROOT
node --max-old-space-size=6144 --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/world-bank-topics.integration.mjs
node --experimental-strip-types scripts/audit-bank.mjs aud19plus check
~~~

Für den Weltentest der AUD19-Plus-Fassung nur im jeweiligen Testprozess `BALANCED_BANK_TEST_ROOT` auf den neuen Ausgabeordner setzen. Das **vollständige Unit-Profil benötigt weiterhin das bisherige Q3-Manifest**. Der neue Vorschlag ist keine freigegebene Aktualisierung des Familienindex. Für HOST-03 und ORIGINAL-01 den passenden privaten Ordner mit Manifest über `AUDIT_BANK_ROOT` angeben und `host03 summary` bzw. `original summary` aufrufen.

Die vorbereiteten Bögen sind leer. Der Befehl `check` muss dafür mit Exitcode 1 enden und null abgeschlossene Bewertungen melden. Der Weltentest benutzt in seinem isolierten Schema ausdrücklich synthetische Reviewdaten. Sie gelten ausschliesslich für den technischen Test.

**BLOCKIERT für die Gesamtfreigabe** · Alle Entwürfe bleiben PENDING. Die vorherige Vorschau lässt sich durch erneutes Auswählen der ursprünglichen Revision verwenden. Keine öffentliche Migration oder Umschaltung. Vor einem Einsatz sind die unabhängige Fach- und Sprachprüfung aller eingesetzten Versionen, ausreichende Themenvielfalt, messbare Lesbarkeit, belastbare Kalibrierung, persönliche Freigabe, geprüfte Sicherung und die Abnahme des tatsächlich freigegebenen Bestands erforderlich.

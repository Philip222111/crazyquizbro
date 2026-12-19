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

Im ORIGINAL-01-Entwurf fehlt für alle 144’000 Fassungen der Quellenabruf im Feld `accessed`. Eine technische Nachrechnung allein ist keine unabhängige Fachprüfung. Die 24’000 Kennungen der privaten Pakete stellen keine 24’000 nachgewiesenen eigenen Lernziele dar.

## B04–B12 · Einzelvergleich der Welten

**35 individuell verfasste neue Aufgaben mit 210 Fassungen** ersetzen in der privaten AUD19-Vorschau wiederkehrende Vorlagen in je fünf Fällen bei Holz, Metall, Textil, Zahlenrätseln, Mustern, Geometrie und optischen Täuschungen. Eigene Kennungen und stabile Antwort-IDs sichern die Trennung von den bisherigen Fragen. Praktische Anwendungen, geometrische Beziehungen und visuelle Wahrnehmung unterscheiden sich in der jeweiligen Fragestellung. Die Entwürfe zu optischen Täuschungen wurden anhand von [Michael Bachs Fachsammlung](https://michaelbach.de/ot/) erarbeitet. Die privaten Quellen enthalten Einzelnachweise und keine übernommenen Abbildungen. Eine unabhängige Rechte-, Sprach- und Faktenprüfung bleibt erforderlich.

Für jede folgende Zeile haben alle sechs Sprachen dieselben 1’000 gebundenen Kennungen, verteilt auf 250 leichte, 400 mittlere, 250 schwere und 100 extreme Aufgaben in der neuen **Vorschau**. Die dritte Spalte nennt die Stückzahlen der drei Hauptunterthemen der Vorschau. Die letzten beiden Spalten beziehen sich auf deutsche Fassungen innerhalb der jeweiligen Welt. Muster werden nach Vereinheitlichung von Ziffernfolgen gezählt. Gleiche Antwortsets sind die Vorkommen über das erste Auftreten hinaus. Beide Spalten sind Suchhilfen für die Redaktion.

| Welt | Öffentlich je Sprache | Unterthemen im Entwurf | Muster | Gleiche Antwortsets |
|---|---:|---|---:|---:|
| Handwerk | 26 | 334/333/333 | 56 | 29 |
| Logik und Rätsel | 348 | 333/334/333 | 368 | 352 |
| Mystery | 668 | 333/334/333 | 647 | 53 |
| Mathematik | 679 | 334/333/333 | 551 | 147 |
| Psychologie | 777 | 334/333/333 | 781 | 121 |
| Kuriositäten | 782 | 333/333/334 | 680 | 108 |
| Technologie | 855 | 334/333/333 | 713 | 221 |
| Gaming | 929 | 333/333/334 | 883 | 77 |
| Aktualität | 1’000 | 334/333/333 | 815 | 335 |
| Essen und Trinken | 1’000 | 334/333/333 | 1’000 | 184 |
| Film und Serien | 1’000 | 333/334/333 | 987 | 117 |
| Geografie | 1’000 | 333/334/333 | 1’000 | 186 |
| Geschichte | 1’000 | 333/334/333 | 1’000 | 45 |
| Kunst und Kultur | 1’000 | 333/333/334 | 1’000 | 105 |
| Literatur | 1’000 | 334/333/333 | 1’000 | 44 |
| Medizin | 1’000 | 333/333/334 | 690 | 225 |
| Musik | 1’000 | 333/334/333 | 996 | 260 |
| Natur und Tiere | 1’000 | 334/333/333 | 1’000 | 51 |
| Politik | 1’000 | 334/333/333 | 999 | 237 |
| Sport | 1’000 | 334/333/333 | 998 | 75 |
| Sprachen | 1’000 | 334/333/333 | 1’000 | 277 |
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

## Technische Tests und Wiederholung

- 14 bestehende Tests zum Katalog vorab bestanden, einer mangels Vorschau übersprungen. Private Basis vor Änderungen 8 bestanden, drei an die temporäre Ausgabe gebundene Prüfungen übersprungen. Für AUD19 drei lokale private Prüfungen zu Aufgabenaufbau, Quellen und unabhängiger Nachrechnung ausgewählter Fälle bestanden. Die Strukturprüfung akzeptierte alle Pakete inklusive Vorgängern. Es bestanden sechs neue synthetische Tests für [Einzelprüfung](../../tests/audit-bank-review.test.mjs) und [Priorisierung](../../tests/audit-bank-shortlist.test.mjs). Prettier und ESLint für die neuen Produktdateien erfolgreich.
- [Weltentest](../../tests/world-bank-six.integration.mjs) mit Q3 und AUD19 je einmal in getrennten Schemas bestanden. Je 144 Stichprobenstarts mit fünf ausgewählten Aufgaben pro Welt je Sprache und ein gebundenes Duell. Dies belegt weder den HTTP-Transport aller Batches noch eine menschliche Kontrolle. Die Importplanung ergab 8’018 bzw. 8’017 Batches. Die allgemeine Inhaltsprüfung meldet 64’206 bzw. 63’996 Hinweise auf ähnliche Texte und 22’997 bzw. 23’021 auf gleiche Antwortsets. Die zweite Zahl stieg um 24 und erfordert gezielte Sichtung.
- [Wiederholungsschutz](../../tests/repetition-simulation.integration.mjs) mit Q3 und dem tatsächlichen Serverselektor bestanden. 1’800 Ziehungen je Pool ergaben bei 2’400, 1’200 und 100 Aufgaben jeweils 0, 600 und 1’700 Wiederholungen sowie 0, 268 und 69 erneute Kontakte mit erfassten Gruppen im letzten 50er-Fenster. Die Simulation bildet keine menschlichen Antworten nach. Sprachwechsel und persönliche Verläufe prüft ergänzend [fair-pool.integration.mjs](../../tests/fair-pool.integration.mjs).
- Die Negativkontrolle mit zunächst leeren Bewertungsbögen ergab null abgeschlossene Bewertungen. Aktuell keine fachliche Abnahme. Für C06 nur unabhängige Erstversuche von Menschen verwenden. Die [Kalibrierung](../../scripts/quality-content-calibration.mjs) meldet eine unpräzise Trefferquote bei mehr als zehn Prozentpunkten halber Breite des 95-%-Wilson-Intervalls. Eine belastbare Spielerstichprobe je Sprache, Thema und Erfahrung fehlt. Keine Umstufung aus den simulierten Daten.

**Lokale Wiederholung** · Nach dem regulären Build und isolierten Testdiensten die Q3-Vorschau gemäss [Betriebsanleitung](../QUALITY_RELEASE.md) erzeugen. Für die zusätzliche Version den privaten Stand `9185389` in einem separaten Arbeitsbaum bereitstellen. PowerShell aus dem Produktstamm ausführen.

~~~powershell
node --experimental-strip-types --test tests/audit-bank*.test.mjs
node --experimental-strip-types --max-old-space-size=6144 --env-file=.env --test --test-concurrency=1 tests/repetition-simulation.integration.mjs tests/world-bank-six.integration.mjs
$env:AUDIT_BANK_ROOT = $env:BALANCED_BANK_TEST_ROOT
node --experimental-strip-types scripts/audit-bank.mjs q3 summary
$private = '../mindclash-content-audit/sources/audit-19'
node --test "$private/review.test.mjs"
$bank = node --experimental-strip-types --max-old-space-size=6144 "$private/preview.mjs" | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or $bank -notmatch '^PENDING (.+) [0-9a-f]{64}$') { throw "Keine geprüfte Vorschau" }
$env:AUDIT_BANK_ROOT = $Matches[1]
$report = node --experimental-strip-types scripts/audit-bank.mjs aud19 prepare | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or !$report.reviewFolder) { throw "Prüfbögen fehlen" }
$env:AUDIT_REVIEW_ROOT = $report.reviewFolder
node --experimental-strip-types scripts/audit-bank.mjs aud19 check
~~~

Für den Weltentest der AUD19-Fassung nur im jeweiligen Testprozess `BALANCED_BANK_TEST_ROOT` auf den neuen Ausgabeordner setzen. Das **vollständige Unit-Profil benötigt weiterhin das bisherige Q3-Manifest**. Der neue Vorschlag ist keine freigegebene Aktualisierung des Familienindex. Für HOST-03 und ORIGINAL-01 den passenden privaten Ordner mit Manifest über `AUDIT_BANK_ROOT` angeben und `host03 summary` bzw. `original summary` aufrufen.

**BLOCKIERT für die Gesamtfreigabe** · Alle Entwürfe bleiben PENDING. Die vorherige Vorschau lässt sich durch erneutes Auswählen der ursprünglichen Revision verwenden. Keine öffentliche Migration oder Umschaltung. Vor einem Einsatz sind die unabhängige Fach- und Sprachprüfung aller eingesetzten Versionen, ausreichende Themenvielfalt, messbare Lesbarkeit, belastbare Kalibrierung, persönliche Freigabe, geprüfte Sicherung und die Abnahme des tatsächlich freigegebenen Bestands erforderlich.

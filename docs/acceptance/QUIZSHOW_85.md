# SHOW85 · Alle Wissenswelten

20.12.2026 · [Original und Kriterien](../requirements/TASK_QUIZSHOW_85.md) · [bisherige Prüfung](AUDIT_BANK.md). Der Auftrag umfasst den vollständigen gemeinsamen Bestand. Keine Veröffentlichung.

## Vorgängerprüfung

Lokaler und entfernter Anwendungsstand 020a704, privater Prüfstand def128a, beide sauber. Vollprofil mit Q3 b7b483d und Manifest 85fd8a78 bestanden 162/162. Die private Prüfung von AUD19 bestand 6/6. Im deutschen Einstieg der Vorschau def128a fanden sich unter 6’000 leichten Aufgaben 228 Formulierungen zum Gründungsjahr, 330 Datenbankabfragen zum Arbeitsgebiet und 1’184 Vorkommen von «verzeichnet». Die Zähler überschneiden sich.

## Redaktionsgrundlage

Privater Zweig feat/quizshow-85 ab def128a. Die Quellen liegen im privaten Unterordner sources/quizshow-85. Die NATURAL-EARTH-Daten zu Staaten und Orten sowie die Aufnahmedaten der 193 [UNO-Mitglieder](https://www.un.org/about-us/member-states) wurden separat erfasst. Quellenstand 08e8998, erste Teilprüfungen ff05637 für 16 Unterkapitel. Die vier Bewertungsziele bleiben bis zur tatsächlichen Prüfung offen. Die Zahl der Entwürfe ist getrennt von nachgewiesenen eigenständigen Lernzielen zu führen.

## Zwischenprüfungen

Die Teilprüfungen für 23, 21, 10 und 18 Kapitel decken alle 72 Unterthemen ab. Private Zwischenstände ccc07f4, ba929d2 und 34a3d32. Die erste Importprüfung wies 5’334 Fassungen wegen unzulässiger Vergleichszeichen in den Auflösungen zurück. Nach einer Änderung der Darstellung bestand die Vorschau ac3a6e1e die Strukturprüfung, die Importgrenzen und 144 echte Trainingsstarts in Wegwerfschemata. 60’740 Hinweise auf ähnliche Texte und 35’811 auf gleiche Antwortsets sind Anlass für weitere Überarbeitung. Diese Zähler betreffen Sprachfassungen. Sie belegen weder eigenständige Fakten noch die Zahl inhaltlicher Duplikate.

Privat 7bfe93c ergänzt Sportsituationen, Geschichten und eigenständige Prüfungen von 1’408 Rechen- und 269 Wahrscheinlichkeitsfällen. Prüfung der Synthese von Vorversionen im [isolierten Testaufbau](../../tests/world-bank-fixture.mjs). Bestehende Weltprüfungen und [Unterthemenprüfung](../../tests/world-bank-topics.integration.mjs) verwenden weiterhin ausschliesslich isolierte Testdaten.

### Bewertungsbogen

Der [Bestandsprüfer](../../scripts/audit-bank.mjs) legt neben den bisherigen Blindbögen eine [separate Bewertung](../../scripts/quizshow-quality.mjs) für alle 24 Welten in sechs Sprachen an. Bewertungsgrundlage sind Spielrunden mit allen drei Unterthemen und allen vier Stufen. Die Auswertung akzeptiert ausschliesslich aggregierte Werte. Sie benötigt keine Namen, Kontokennungen oder Einzelresultate.

- Vielfalt bewertet, ob in aufeinanderfolgenden Runden verschiedene Erkenntnisse und Lösungswege gebraucht werden. Reine Zahlenwechsel und andere Namen zählen nicht als neue Idee.
- Natürlichkeit bewertet die Verständlichkeit beim einmaligen Vorlesen, idiomatische Sprache, eindeutige Fragen und passende, gleichwertige Optionen.
- Stufenpassung bewertet, ob der Einstieg mit Alltagswissen gelingt und die höhere Stufe zusätzliche Schlüsse erfordert. Unbekannte Einzelheiten allein begründen keine höhere Stufe.
- Unterhaltung bewertet Neugier, Spannung bei der Auswahl und den Erkenntnisgewinn der Auflösung.

Je Feld gilt die ungerundete Untergrenze 8,5 von 10. Fehlende Angaben, leere Stichproben und nicht gespielte Unterkapitel oder Stufen belegen keine Zielerreichung. Der Bogen ist an das konkrete Manifest gebunden. Die Einzelabnahme C-R1 und die [Kalibrierung anhand von Erstversuchen](AUDIT_BANK.md) bleiben eigenständig. Vorbereitete Bögen sind keine Spielerbewertungen.

## Technische Abnahme und offene Qualitätsziele

**SHOW85 · 20.12.2026 · BLOCKIERT für die Freigabe.** Anwendung 53b834d auf feat/abschluss-audit-19, private Quellen 7018e27 auf feat/quizshow-85. Die erzeugte Vorschau trägt das Manifest `bb419f2b974777c125e7cd36be34325536045997bdcbcb9f4d5b7c815ffff983`. Datensatz und Zuordnung sind im [Prüfer](../../scripts/quizshow-quality.mjs) festgeschrieben. Der laufende Spielebestand und der serverseitige Familienindex bleiben unverändert.

### SHOW85-01 und SHOW85-04 · Abdeckung und Identität

Jeder Platz und jede Quellgruppe des privaten Vorgängers kam genau einmal zum Einsatz. In 24’000 Gruppen änderte sich der Fragetext in allen sechs Sprachen. Die Redaktion ordnet 22’020 Gruppen als neue Entwürfe ein, 1’906 als aus dem Vorgänger abgeleitet und 74 als Revision derselben Aufgabe. Die Revisionen behalten die bisherigen Antwort-IDs. Für andere Gegenstände erzeugt der Generator eine neue Gruppenkennung. Keine Bindung an ein laufendes Spiel wird überschrieben.

Je Welt 1’000 Gruppen in drei Unterkapiteln mit 334, 333 und 333 Plätzen. Jede Welt enthält 250 leichte, 400 mittlere, 250 schwere und 100 Expertenaufgaben. Gesamt 6’000 / 9’600 / 6’000 / 2’400. Jede der 144’000 Sprachfassungen hat vier unterscheidbare Optionen, eine markierte Lösung und eine Auflösung. Die technische Bindung und Textunterscheidbarkeit sind geprüft. Für die sachliche Eindeutigkeit ist weiterhin eine inhaltliche Einzelprüfung nötig.

2’171 Bezeichnungen für Verfahren einschliesslich Unterkapitel und 17’969 verschiedene Beschreibungen für Lernziele. 1’583 Beschreibungen kommen mehrfach vor. Verschiedene Beschreibungen können dasselbe Verfahren mit anderen Zahlen, Personen oder Tieren meinen. Eine Zahl eigenständiger Lernziele lässt sich daraus nicht ableiten.

### SHOW85-02 · Redaktion und Fehlerkorrekturen

- Bei den 6’000 leichten deutschen Fassungen hat die Suche nach «Gründungsjahr», «Arbeitsgebiet», «verzeichnet», «welchem Jahr» und «welches Jahr» keinen Treffer. Die frühere Zählung erfasste einige Merkmale breiter. Verbleibende Wissenshürden wie Sportereignisse, Geografie, Fachbegriffe und Autorennamen gezielt mit Einsteigern prüfen.
- Die Autoren kombinieren kurze Einstiege, konkrete Situationen, die Wahl der richtigen Zuordnung und mehrstufige Schlüsse. Die Spielpyramide bleibt bei 5/5/4/1. Die Stufen sind redaktionell zugeordnet. Aktuelle Trefferquoten echter Spieler liegen für diese Version nicht vor.
- Der unabhängige Richtungstest fand in der Vorversion bei 74 Gruppen die Reihenfolge vertauscht. Die korrigierte Auswahl umfasst 73 Gruppen. Alle 438 Fassungen stimmten mit ihren angegebenen Koordinaten überein. Ortsnamen mit defekten Zeichen und mehrdeutige Ortsangaben wurden korrigiert. Weitere Korrekturen betreffen Rechenwege zu Tierwerten, sich überschneidende Spielgenres, mehrteilige Namen, verräterische Begriffe, Zahl und Plural sowie Vergleichsfragen mit Buchstaben. Bei Letzteren stehen die zugehörigen Beobachtungswerte in der Auswahl.
- Bei 89 Fällen trennte die Satzerkennung Titel mit Satzzeichen oder ein Ergebnis von seiner Begründung. [Die Kurzauflösung](../../apps/web/src/match/briefExplanation.ts) erhält in diesen Fällen die bereits freigegebene Herleitung. Beim letzten Prüflauf hat keine Kurzauflösung bloss die Lösung wiederholt. Das beweist keine didaktische Qualität.
- Keine Importfehler, keine unveränderten Sprachfassungen, keine Treffer im technischen Suchlauf nach unaufgelösten Textmarkierungen und bekannten Kodierungsfehlern. Der Import meldete **64’517 ähnliche Texte und 21’555 wiederholte Antwortsets**. Die erste vollständige Vorschau hatte weniger Textähnlichkeiten und mehr wiederholte Antwortsets. Die Importprüfung zählt Sprachfassungen, benutzt eine Wortüberschneidung und berücksichtigt bei gleichen Optionen auch die korrekte Markierung.

### SHOW85-03 · Vorher und nachher

Die [Simulation](../../scripts/quality-content-simulation.mjs) zieht je Welt 100 Runden mit zehn Fragen. Für jede gezogene Frage wird geprüft, ob ihr Merkmal bereits in den letzten 50 Fragen vorkam. Je Durchlauf also 2’400 Spiele, 24’000 Fragen und sechs wechselnde Spielsprachen. Vergleich mit AUD19 Plus 78d069f6. Die folgenden Werte sind Trefferzähler. Niedrigere Werte bedeuten seltener gleiche Muster in diesem Ablauf.

| Messung | AUD19 Plus | SHOW85 |
| --- | ---: | ---: |
| Wiederholte deutsche Satzmuster, Ziffern neutralisiert | 3’584 | 834 |
| Wiederholte Antwortsets in der jeweiligen Spielsprache | 1’572 | 1’481 |
| Gleicher Vergleich ohne Familienindex auf beiden Seiten, Satzmuster | 3’561 | 1’902 |
| Ohne Familienindex auf beiden Seiten, Antwortsets | 1’496 | 1’373 |

Die erste Messung verwendet die vorhandenen Gruppierungen des Vorgängers und die privaten Verfahrensbezeichnungen der Vorschau. Beim Vorgänger fehlen 18’189 Gruppierungen. Beim Kontrolllauf wurde deshalb auf beiden Seiten vor dem Aufruf von simulate für alle von profile gelieferten Einträge family auf undefined gesetzt. Die Musterwiederholung sank dabei um 46,6 Prozent. Die meisten Treffer entfallen noch auf Mathematik, Logik und Handwerk. Die private Gruppierung vereint unterschiedliche Varianten. Ein tatsächlicher Serverbetrieb mit diesen Bezeichnungen erfordert die Prüfung und spätere Übernahme in den Index.

Auch der gesamte Vorrat verdient einen getrennten Blick. In der [Profilprüfung](../../scripts/quality-content-profile.mjs) je Welt stiegen die deutschen Satzmuster von 19’945 auf 20’221. Wiederverwendete deutsche Antwortsets ohne Berücksichtigung der Lösung stiegen gleichzeitig von 3’543 auf 3’718. Deutsche Fragen mit mehr als 140 Zeichen nahmen von 1’049 auf 1’541 zu. In allen Sprachen zusammen sank deren Zahl von 4’113 auf 3’918. Die Zahl auffälliger Längenunterschiede gegenüber der kürzesten Übersetzung sank insgesamt von 591 auf 449, stieg im Deutschen von 157 auf 312. Hier bleibt sprachlicher Überarbeitungsbedarf.

**Bewertungsstand.** Die 144 privaten Blindbögen mit je 1’000 Einträgen und die Bewertungsbögen wurden vorbereitet. Die Gegenprobe mit leeren Bögen blieb korrekt gesperrt. 0 von 144 Welt-Sprach-Bewertungen sind erhoben, 0 von 24’000 Gruppen haben eine vollständige C-R1-Abnahme. Für 15’222 Fassungen fehlt bei mindestens einer Quelle das Abrufdatum. 3’144 Fassungen tragen eine noch offene zeitliche Sachprüfung. Sämtliche Pakete bleiben PENDING. Quellen, Rechte, Sprachen, Plausibilität der falschen Optionen, Varianten, Erstversuche und die vier Zielnoten bleiben offen. Keine tatsächlichen Spielergebnisse, Bewertungen oder menschlichen Prüfungen wurden nachgebildet.

### Bestand je Welt

Die Tabelle fasst die private Messung ohne Fragen und Antworten zusammen. Die Spalten Muster und Antwortsets beziehen sich auf die 1’000 deutschen Fassungen je Welt. Die letzte Spalte zählt Wiederholungen im simulierten Verlauf, wenn alle vier normalisierten Texte in der aktuellen Spielsprache übereinstimmten.

| Welt | Unterkapitel | Deutsche Muster | Mehrfach verwendete Antwortsets | Wiederholungen in Spielsprache |
| --- | --- | ---: | ---: | ---: |
| Aktualität | 334 / 333 / 333 | 931 | 50 | 44 |
| Essen und Trinken | 334 / 333 / 333 | 987 | 53 | 48 |
| Film und Serien | 334 / 333 / 333 | 781 | 116 | 27 |
| Gaming | 334 / 333 / 333 | 987 | 173 | 117 |
| Geografie | 334 / 333 / 333 | 998 | 6 | 3 |
| Geschichte | 334 / 333 / 333 | 989 | 21 | 2 |
| Handwerk | 334 / 333 / 333 | 159 | 211 | 36 |
| Kunst und Kultur | 334 / 333 / 333 | 1000 | 32 | 6 |
| Kuriositäten | 334 / 333 / 333 | 995 | 29 | 26 |
| Literatur | 334 / 333 / 333 | 1000 | 51 | 16 |
| Logik und Rätsel | 334 / 333 / 333 | 202 | 83 | 12 |
| Mathematik | 334 / 333 / 333 | 64 | 48 | 9 |
| Medizin | 334 / 333 / 333 | 1000 | 397 | 145 |
| Musik | 334 / 333 / 333 | 668 | 192 | 133 |
| Mystery | 334 / 333 / 333 | 756 | 4 | 3 |
| Natur und Tiere | 334 / 333 / 333 | 994 | 61 | 59 |
| Politik | 334 / 333 / 333 | 977 | 28 | 12 |
| Psychologie | 334 / 333 / 333 | 1000 | 418 | 166 |
| Sport | 334 / 333 / 333 | 733 | 148 | 47 |
| Sprachen | 334 / 333 / 333 | 1000 | 20 | 16 |
| Technologie | 334 / 333 / 333 | 1000 | 379 | 128 |
| Weltraum | 334 / 333 / 333 | 1000 | 405 | 157 |
| Wirtschaft | 334 / 333 / 333 | 1000 | 410 | 137 |
| Wissenschaft | 334 / 333 / 333 | 1000 | 383 | 132 |

### Prüfnachweise und Wiederaufnahme

- Anwendung 53b834d, privater Stand 7018e27. Zweiter Aufbau aus denselben Eingaben mit identischen Prüfsummen für Manifest und Zuordnung. Die fünf privaten Tests bestanden bei beiden Ausgaben. Dazu gehören die Nachrechnung der 1’677 Fälle aus dem Rätselbereich, die Kontrolle von 10’830 Lösungen aus 38 Vergleichs- und Rechenverfahren und die Kartenprüfung. Die Tests von Handwerk und Rätseln lesen die englische Formulierung und vergleichen die sechs Lösungen. Die Tests der 38 Verfahren lesen die Zahlen je Sprachfassung. Weitere fachliche Stichproben sind davon unabhängig erforderlich.
- Gesamtbuild, Typprüfung und ESLint bestanden. Schnellprüfung 163 bestanden und zwei vorgesehene Auslassungen. Vollprofil 165 von 165 ohne Auslassungen mit dem dafür festgelegten Q3-Bestand. Die separate SHOW85-Prüfung lief auf bb419f2b. Ein Windows-Dateizugriff auf Zod war kurz gesperrt. Der betroffene Lauf startete anschliessend neu.
- Ein realer [Matchtest](../../tests/match-ui.browser.mjs) prüfte unter anderem den Wiederaufruf eines gewerteten Testspiels und den Schutz vor vorzeitiger Lösungsanzeige. Die [sechssprachige Browserprüfung](../../tests/quizshow-explanations.browser.mjs) verwendete ausdrücklich markierte Testfragen in einer lokalen Wegwerfdatenbank. Englisch, Deutsch und Italienisch bei 1’280 × 860, Französisch, Spanisch und Portugiesisch bei 320 × 860. Reduzierte Bewegung, Fokus, Auswahl mit Enter, Anzeige erst nach Antwort und horizontale Dokumentbreite bestanden. Geprüft wurde pro Sprache eine Auflösung im Training. Es gab keine separate Kontrast- oder Zoomprüfung für die neue Textauswahl. Layout und Farbvorgaben blieben unverändert.
- 9’721 Importpakete unter den Grössenlimits. Die Prüfung [über alle Welten](../../tests/world-bank-six.integration.mjs) bestand mit 144 Trainingsstarts und zusätzlicher Duellprüfung. Für die Freigabe wären nach den Zeit- und Bestandsregeln alle 4’536 Duell-Sprachkombinationen, 432 Sprints auf gemischten Stufen und 72 Pyramiden mit Wechseloptionen möglich. Diese Angaben sind rechnerische Bestandsprüfungen.
- [Prüfung der 72 Unterkapitel](../../tests/world-bank-topics.integration.mjs) auf bb419f2b bestanden. Bei sechs Sprachen und den Längen 5, 10 und 20 starteten 1’296 Trainings. Dazu kamen 432 Sprintstarts. Die 1’296 absichtlich zu knapp bestückten Kombinationen wurden abgelehnt. Die Prüfung benutzt schrittweise geladene Teilmengen und kontrolliert Sprache und Gruppenkennung. Ein Start ist kein vollständig ausgespieltes Match.
- Die Auflösung und die Prüfwerkzeuge ändern keine Punkte, Zeitlimits oder Konten. Testfreigaben und Spielstände existierten nur in isolierten Schemas. Keine produktive Veröffentlichung, keine Haupttask 20 und keine Aktivierung von GitHub Actions.

Für die lokale Wiederholung aus dem Produktverzeichnis die Einrichtung des [Vorgängers](AUDIT_BANK.md) bis einschliesslich AUDIT_FOLLOWUP_ROOT verwenden. Die Variable $privateRoot zeigt auf den privaten Checkout feat/quizshow-85. Der folgende Ablauf setzt gebaute Server- und Shared-Pakete sowie die isolierten Testdienste voraus. Alle erzeugten Verzeichnisse bleiben ausserhalb des Anwendungsprojekts.

~~~powershell
$show = Join-Path $privateRoot "sources/quizshow-85"
$env:SHOW85_BASE = $env:AUDIT_FOLLOWUP_ROOT
$line = node --no-warnings --experimental-strip-types --max-old-space-size=7000 "$show/build.mjs" | Select-Object -Last 1
if ($LASTEXITCODE -ne 0 -or $line -notmatch '^PENDING (.+) bb419f2b974777c125e7cd36be34325536045997bdcbcb9f4d5b7c815ffff983$') { throw "Vorschau prüfen" }
$env:SHOW85_OUTPUT = $Matches[1]
$env:AUDIT_BANK_ROOT = $env:SHOW85_OUTPUT
node --test "$show/*.test.mjs"
node --experimental-strip-types scripts/audit-bank.mjs show85 summary
$review = node --experimental-strip-types scripts/audit-bank.mjs show85 prepare | ConvertFrom-Json
$env:AUDIT_REVIEW_ROOT = $review.reviewFolder
$env:SHOW85_TEST_ROOT = $env:SHOW85_OUTPUT
$env:BALANCED_BANK_TEST_ROOT = $env:SHOW85_OUTPUT
node --experimental-strip-types --max-old-space-size=7400 --env-file=.env --test --test-concurrency=1 tests/world-bank-six.integration.mjs tests/world-bank-topics.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/quizshow-explanations.browser.mjs tests/match-ui.browser.mjs
node --experimental-strip-types scripts/audit-bank.mjs show85 check
~~~

Für die Wiederaufnahme einer begonnenen Bewertung den bestehenden privaten Ordner als AUDIT_REVIEW_ROOT verwenden und prepare überspringen. check endet bei fehlender oder unzureichender Bewertung mit Fehlerstatus. Alte Bögen nicht auf geänderte Fragen übertragen. Für das allgemeine Vollprofil wieder den geprüften Q3-Ordner einsetzen. Der Entwicklungszweig ist kein freigegebener Fragenbestand. Die temporäre Arbeitsliste bleibt bis zur Gesamtfreigabe erhalten.

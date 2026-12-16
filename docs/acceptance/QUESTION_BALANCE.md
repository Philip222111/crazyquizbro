# QUAL-01 · Lesbare Aufgaben und faire Schwierigkeitsstufen

16. Dezember 2026 · Produktbasis f8f4919 auf feat/final-green-19-2-f, private Basis 6530c9f und neuer privater Generator 21e415d auf feat/world-question-bank. Vorgänger und Abnahmekriterien stehen in [QUAL-01](QUALITY_ROLLOUT.md) und [BANK-01 bis BANK-04](../requirements/TASK_BALANCED_BANK.md). Der Redesign-Branch enthält eine andere Produktversion. Die Änderungen betreffen ausschliesslich die Fragenqualität und ihre Prüfung.

## Aufgabe und Ergebnis

Der erste Ansatz vom 16. Dezember erklärte die Symbole besser, behielt aber die schwer lesbaren Raster bei. Dieses Paket ersetzt Aufgaben mit solchen Rastern und unübersichtlichen Zeichenketten im privaten Entwurf. Die Spielauswahl prüft zusätzlich den tatsächlich veröffentlichten Text. Sie berücksichtigt dabei die letzte veröffentlichte Version, wenn bereits eine neuere Entwurfsfassung existiert. Die Prüfung gilt für Bestand, Training, Online-Auswahl und Quizshow. Laufende Partien behalten ihre gespeicherten Fragen.

| Stufe | Pro Wissenswelt | Hauptbestand pro Sprache | Beispiel für eine gemischte Runde mit 20 Fragen |
| --- | ---: | ---: | ---: |
| Einfach | 250 | 6’000 | 5 |
| Mittel | 400 | 9’600 | 8 |
| Schwer | 250 | 6’000 | 5 |
| Extrem | 100 | 2’400 | 2 |

Die Verteilung stammt aus BANK-02. Alle 24 Wissenswelten umfassen je drei Unterthemen mit 334, 333 und 333 Einträgen. Innerhalb einer Welt unterscheiden sich die drei Unterthemen je Stufe um maximal einen Eintrag. Deutsch verwendet für die höchste Fragenschwierigkeit «Extrem». Der technische Schlüssel EXPERT und die Namen der Bot-Stärken bleiben erhalten.

Bei gemischten Ziehungen sortiert der Server die noch nicht gespielten Aufgaben jeder Stufe nach Vielfalt und stellt die Rangplätze im Verhältnis 25/40/25/10 zusammen. Benutzerauswahl, Spielhistorie und die Eignung der Fragen bleiben vorrangig. Knappe Stufen werden aus den übrigen erlaubten Stufen ergänzt. Liegt pro Unterthema nur eine Stufe vor, wird die bisherige Themenstreuung beibehalten. Pyramide und Quizshow behalten ihre eigenen Stufenregeln. Das Verhältnis ist für kurze Runden und knappe Bestände ein Zielwert. Gleichartige Varianten werden über zwölf zusätzliche Gruppen gekürzter Hashwerte bei der Auswahl nachrangig behandelt. Das ist keine Garantie für verschiedene Lernziele.

## Was geprüft wurde

- Baseline vor der Änderung mit vier privaten Screening-Tests, zwei Laptop-Tests, drei isolierten Fairness-Tests und Basisbuild bestanden. Für die Testdatenbank musste die Verbindung zum laufenden isolierten Container hergestellt werden. Die Entwicklungsdatenbank blieb unverändert.
- Im früheren HOST-03-Hauptbestand traf der Musterfilter auf 2’936 Aufgaben in sechs Sprachen. Die QUAL-01-Vorschau hatte sechs davon bereits ersetzt. Die neue Bearbeitung ersetzt die übrigen 2’930 Aufgaben, darunter 324 Leistenaufgaben. 106 weitere Aufgaben wechseln anhand der Rechenoperationen oder Bedingungen die Stufe. Andere Bewertungen bleiben erhalten. Im neuen Hauptbestand verbleiben null Treffer auf die geprüften Zeichenmuster.
- Privates Repository mit 15 bestandenen Tests. Der Regressionstest b7b483d bestätigt den Ersatz des konkret gemeldeten Wandplans in allen sechs Sprachen. Unabhängige Nachrechnung aller Ersatzaufgaben anhand der englischen Texte und Vergleich mit den übrigen Sprachen. Der Prüflauf über 144’000 Zielfassungen und 6’828 Vorgängerfassungen meldete keine strukturellen Fehler. Für die Blindprüfung wurden 144 Arbeitsdateien ohne Lösungsschlüssel erzeugt.
- Die zusätzlichen 5’299 OpenTDB-Fragen und 105 deutschsprachigen Testfragen wurden auf Muster, vorhandene Stufen und unterscheidbare Antworttexte geprüft. Sie bleiben in den ursprünglichen Stufen ausserhalb der Quote des Hauptbestands.
- Server- und Webbuild, Typprüfung und ESLint bestanden. Ein früher Webbuild wurde durch PowerShell beim Lesen einer Rollup-Warnung abgebrochen. Der erneute Build meldete Exit 0. Mit der privaten Vorschau bestanden 77/77 Unit-Tests und 5/5 Integrationsprüfungen. Diese umfassen eine reale Ziehung mit 5/8/5/2, einen Einzelfilter, die Bestandsprüfung, Verlauf und Sprachwechsel, 144 isolierte Trainingsstarts (fünf Aufgaben je Welt und Sprache) sowie ein zweisprachiges Duell. Es wurden nicht 144’000 vollständige Spielrunden gespielt.
- Der erste Edge-Lauf wartete im Schnelltraining vergeblich auf eine kurzzeitige Speicherbestätigung. Ob die Auflösung bereits sichtbar war, ist aus diesem Timeout allein nicht ableitbar. Der Test akzeptiert jetzt die Bestätigung oder die korrekte Auflösung, prüft vor und nach dem Neuladen genau einen gespeicherten Antwortdatensatz und danach gesperrte Eingaben. Der vollständige Wiederholungslauf bestand mit 7/7 Tests im lokalen Edge. Er umfasste sechs Modi, sieben abgeschlossene Partien einschliesslich Wiederholung und den Statistikabgleich. Dieser Browserlauf nutzte den separaten privaten Testkatalog mit 105 isoliert freigegebenen Fragen. Die 144 Starts der neuen Vorschau wurden separat in der Serverintegration geprüft.

## Freigabe und verbleibende Risiken

**BLOCKIERT für die redaktionelle und öffentliche Abnahme.** Die technische Vorschau bleibt PENDING. Keine Änderung am veröffentlichten Katalog, an persönlichen Sitzungen oder an Produktionsdiensten. Die 64’206 Ähnlichkeitshinweise und 22’997 Hinweise auf identische Antwortsets beziehen sich auf Sprachfassungen. Sie sind keine Anzahl bestätigter Dubletten. Der Entwurf verwendet parametrisierte Aufgaben. Ein Zahlentausch belegt kein neues Lernziel. Echte Trefferquoten, unabhängige Sprachprüfung, fachliche Passung und Faktenprüfung stehen aus.

Den Filter und einen ausreichend besetzten, freigegebenen Katalog gemeinsam ausrollen. Der bisherige HOST-03-Bestand allein wäre nach dem Filter in einzelnen Unterthemen zu klein, etwa neun deutsche Aufgaben in Holzbearbeitung und eine in optischen Täuschungen. Ein blosser Neustart mit dem alten Laptop-Snapshot übernimmt die Ersatzfragen nicht. Weder bestehende Freigaben überschreiben noch den Prüfsummenabgleich deaktivieren. Änderungen am öffentlichen Bestand laufen über den vorgesehenen auditierten Redaktionsweg.

## Lokal prüfen

Im Produktarbeitsbaum die [lokale Testumgebung](../LOCAL_DEVELOPMENT.md) mit isolierten Testdiensten vorbereiten. Den privaten Checkout neben das Produkt legen. Die Befehle in sources/quality-01/README.md des privaten Repositorys erzeugen die Ausgangsvorschau und den neuen temporären Prüfbestand. Bei laufendem Entwicklungsserver keine zweite Prisma-Generierung im selben Arbeitsbaum starten.

~~~powershell
corepack.cmd pnpm build:base
# Jetzt die private Vorschau wie oben beschrieben erzeugen.
$env:BALANCED_BANK_TEST_ROOT = $env:APPLIED_REVIEW_ROOT
$env:CONTENT_TEST_ROOT = (Resolve-Path ../mindclash-content).Path
corepack.cmd pnpm -r --if-present run check
corepack.cmd pnpm lint
corepack.cmd pnpm --filter @mindclash/web build
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.mjs
node --env-file=.env --max-old-space-size=6144 --experimental-strip-types --test --test-concurrency=1 tests/fair-pool.integration.mjs tests/world-bank-six.integration.mjs
node --env-file=.env --experimental-strip-types --test tests/private-training.browser.mjs
~~~

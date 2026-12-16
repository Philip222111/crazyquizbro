# FAIR-05 · Wiederholungsschutz

16. Dezember 2026 · [Auftrag](../requirements/TASK_REPEAT_PROTECTION.md) · Produktbasis 92976f0 und privater Fragenstand b7b483d auf GitHub abgeglichen. Kein Wechsel auf main oder den separaten Redesign-Branch.

## Vorgängerprüfung und Umsetzung

[QUAL-01](QUESTION_BALANCE.md) hat die technische Stufenverteilung und die Ausblendung der schwer lesbaren Muster nachgewiesen. Vor der Änderung bestanden die fünf vorhandenen Fairness- und Quizshow-Tests. Die Vorbehalte zur fachlichen Freigabe der Fragen bleiben bestehen. Bereits vorher waren die eröffneten Matchrunden und im selben Quizshow-Raum 90 zuletzt sichtbare Kennungen bekannt. Die Gewichtung konnte eine kürzlich gespielte Frage vor einer älteren auswählen.

- FAIR-05.1 Der Server gruppiert vor dem Filtern die eröffneten Matchrunden und die angezeigten Quizshow-Fragen pro Mensch und kanonischer Kennung. Gebundene Übersetzungen und bestehende Aliase gehören zusammen. Der neueste Zeitpunkt je Kennung bestimmt die Rangfolge. Für eine Gruppe gilt die Vereinigung der persönlichen Schutzlisten. Ungesehene Fragen kommen zuerst, danach bekannte ausserhalb der letzten 1’000 verschiedenen Fragen jedes Mitspielers. Sind Wiederholungen aus dem Schutzbereich nötig, kommen die am längsten zurückliegenden zuerst. Ein Spielerwechsel setzt den Verlauf der anderen nicht zurück.
- FAIR-05.2 Bekannte Varianten aus den letzten 50 verschiedenen Fragen werden bei der Auswahl neuer Aufgaben derselben Stufe nachrangig behandelt. Die 50 sind ein technischer Startwert. Gruppen basieren auf hinterlegten Hashwerten. Semantische Ähnlichkeit ausserhalb der bekannten Gruppen wird nicht automatisch erkannt. Die Themen- und Schwierigkeitsfilter bleiben verbindlich. Die 25/40/25/10-Gewichtung gemischter Partien kann zugunsten des Schutzes abweichen. Quizshow und Pyramide behalten ihre festen Stufen. Der vorhandene Filter für eigenes Fehlertraining und der Referenzmodus bleiben erhalten.
- FAIR-05.3 Quizshow-Runden speichern die kanonische Kennung im internen Plan. Erst bei Eröffnung wird in derselben Transaktion der letzte Zeitpunkt pro Person und Frage eingetragen. Reserven zählen nur beim tatsächlichen Tausch für die betreffende Person. Alte Raumpläne bleiben lesbar. Die bisherige Merkliste im Raum bleibt als Rückfall erhalten. Individuelle Quizshow-Verläufe vor der Migration lassen sich nicht rückwirkend rekonstruieren.
- Die neue Tabelle QuizshowExposure enthält nur Nutzerkennung, Fragekennung und letzten Zeitpunkt. Sie speichert je Person höchstens eine Zeile pro verschiedener Quizshow-Frage. Auch ältere Einträge dienen der Unterscheidung zwischen bekannten und neuen Fragen. Der persönliche Export enthält nur den eigenen Verlauf. Bei Anonymisierung wird er entfernt. Die Spielantwort liefert weder Schutzlisten noch Lösungen laufender Fragen. Ein neues Gastkonto hat einen eigenen Verlauf.
- Die Auswahl geschieht bei der Zusammenstellung der Partie. Bereits festgelegte parallele Partien werden nicht nachträglich umsortiert. Die Änderung erfasst keine neuen Inhalte, veröffentlicht keine Fragen und löst keine automatischen Inhaltsfreigaben aus.

## FAIR-05.4 · Zehn Stunden je Szenario

Serverseitige Ziehung auf isoliertem PostgreSQL mit einer geschichteten deutschen Stichprobe. Je Welt 100 Fragen aus der privaten QUAL-01-Vorschau, davon 25/40/25/10 pro Stufe. 180 Partien zu je zehn Fragen und 20 simulierten Sekunden je Frage. Nur die Zeit und die Einspeisung des Verlaufs wurden simuliert. Die echte Auswahl lief über selectGameQuestions. Die Läufe sind keine echte Nutzer- oder Netzwerklast.

| Verfügbare Fragen | Verschiedene Fragen bei 1’800 Ziehungen | Erneute Ziehungen | Bekannte Gruppe erneut innerhalb von 50 Ziehungen |
| ---: | ---: | ---: | ---: |
| 2’400 | 1’800 | 0 | 0 |
| 1’200 | 1’200 | 600 | 268 |
| 100 | 100 | 1’700 | 69 |

Kein identischer Treffer vor Ausschöpfung des jeweiligen Pools. In beiden grossen Pools keine Wiederholung aus den letzten 1’000 Ziehungen. Die letzte Spalte zählt nur bekannte Gruppen, einschliesslich Wiederholungen desselben Gruppeneintrags. Die Ergebnisse belegen keine allgemeine Wiederholungsrate für andere Filter oder den öffentlichen Fragenbestand.

## Prüfungen und lokale Reproduktion

Die erste Migration im Testschema scheiterte an einer UTF-8-Byte-Order-Mark aus Windows PowerShell. Die Datei wurde ohne dieses Zeichen neu gespeichert. Danach wurden 34 Migrationen in frischen isolierten Schemas erfolgreich angewandt. Server- und Webbuild, Typprüfung, ESLint und 77/77 Unit-Tests mit privater Vorschau bestanden. Die Tests für Profile und Quizshow bestanden (3/3), ebenso die abschliessenden Tests für Fairness, Pyramide, Teams und Training (8/8) und die getrennte Simulation (1/1). Im lokalen Edge bestanden zwei getrennte Browsersitzungen die englisch-portugiesische Ranglistenfrage (1/1). Der Grenztest prüft zwei unterschiedlich lange Verläufe, die Plätze 1’000 und 1’001, eine ältere verspätete Speicherung und den Sprachwechsel.

Im Produktverzeichnis mit Node 22.14, Corepack und Docker die [Testumgebung](../LOCAL_DEVELOPMENT.md) einrichten. Für die Simulation den Pfad der temporären Vorschau gemäss [QUAL-01](QUESTION_BALANCE.md) setzen. Bei nicht gesetztem Pfad wird die Simulation übersprungen. Die Testdatenbank muss mindclash_test auf einem lokalen Testdienst sein.

~~~powershell
corepack.cmd pnpm build:base
corepack.cmd pnpm -r --if-present run check
corepack.cmd pnpm lint
corepack.cmd pnpm --filter @mindclash/web build
$env:BALANCED_BANK_TEST_ROOT = $env:APPLIED_REVIEW_ROOT
node --experimental-strip-types --test --test-concurrency=1 tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/fair-pool.integration.mjs tests/quizshow.integration.mjs tests/profiles.integration.mjs tests/core-pyramid-teams.integration.mjs tests/training.integration.mjs
node --env-file=.env --max-old-space-size=6144 --experimental-strip-types --test tests/repetition-simulation.integration.mjs
node --env-file=.env --experimental-strip-types --test tests/duel-languages.browser.mjs
~~~

Für die normale lokale Entwicklung vor dem Start die Migration 202612160001_quizshow_exposure mit corepack.cmd pnpm db:migrate anwenden und mit corepack.cmd pnpm dev starten. Der Laptop-Start enthält den Migrationsschritt. Dieser Lauf benutzte ausschliesslich Testschemata. Die laufende Entwicklungsdatenbank sowie öffentliche Dienste und Konten wurden nicht aktualisiert. Kein öffentlicher Lasttest oder Deployment. GitHub Actions blieben gemäss Projektregel ausgesetzt.

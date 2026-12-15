# QUAL-01 · Fragenqualität und Abwechslung

15. Dezember 2026 · [Auftrag](../requirements/TASK_QUALITY_PHASES.md) · [Ausgangsprüfung](FREE_HOSTING.md) · [Kriterien](../requirements/TASK_BALANCED_BANK.md)

**BLOCKIERT für die vollständige Abnahme.** Der technische Stand erweitert HOST-07. Die fachliche und sprachliche Prüfung ist weiterhin offen. Die damalige Zurückstellung von QUAL-02 bis QUAL-09 wurde mit dem [Folgeauftrag und den technischen Prüfungen](QUALITY_ROLLOUT.md) aufgehoben.

## Vorprüfung

Produkt 401a838 und privater Bestand 040433f stimmten vor Beginn mit den Entwicklungsbranches auf GitHub überein. HOST-05 und HOST-06 waren im vereinbarten Umfang bestanden, HOST-07 blieb offen. Der Sechs-Sprachen-Test mit 144 Spielstarts und der Browserdurchgang für das zweisprachige Duell bestanden vor der Änderung. Eine Windows-Dateisperre beim Laden von Nest verhinderte einen Teststart. Nach Wiederholung mit eingetragenem OpenTDB-Verzeichnis bestanden alle fünf Prüfungen für faire Auswahl, Themen und Quizshow. Die Tests arbeiteten mit isoliertem PostgreSQL, Redis und Mailpit.

## Was sich für Spieler ändert

- In Training und Duellen haben für alle Beteiligten ungesehene Fragen Vorrang. Innerhalb dieser Auswahl wird zunächst je ein Vertreter einer Gruppe gezogen, dann bei Bedarf ein zweiter. Der Server berücksichtigt die Themenverteilung und den Zeitpunkt, zu dem die Beteiligten eine Variante zuletzt gesehen haben. Bei knappem Bestand bleiben Wiederholungen möglich. Eine Frage wird nur durch eine tatsächlich geöffnete Runde als gesehen erfasst.
- Für die Quizshow erfolgt die Auswahl pro Schwierigkeitsstufe. Der Raum speichert die letzten 90 unterschiedlichen angezeigten Fragen-IDs, einschliesslich genutzter Tauschjoker. Beim erneuten Spielen im selben Raum werden reguläre Fragen vor den Reserven besetzt. Dieser Verlauf ist raumbezogen und wird nicht an Spielclients geschickt.
- Die Gruppierung enthält gekürzte SHA-256-Werte zu 5’883 IDs aus 193 auffälligen Gruppen des Testbestands. Im privaten Generator wurden alle 24’000 Kennungen auf Kollisionen geprüft. Die Zuordnung ist eine Heuristik und muss bei neuen Beständen aktualisiert werden. Der Gruppenindex wird bei der Ziehung als zusätzlicher SQL-Parameter übertragen. Last- und Kontingentprüfung gehören zur Folgephase. Kein Eingriff in Verfügbarkeit, Freigaben, Punkte oder Antwortschlüssel.

## Prüfstand der Inhalte

Privater Branch feat/world-question-bank, Commit e23b4a7. Die technische Neuberechnung der 23 Aufgabentypen vor dem Austausch umfasste 30’570 Fassungen. 5’130 davon prüft der bestehende HOST-07-Test. Hinzu kamen 25’440 Fassungen aus 19 Aufgabentypen. Der erste Durchgang des neuen Lösungsprüfers unterschied Minimum und Maximum unzureichend und ging bei einer Buchstabenaufgabe stets von vier Spalten aus. Nach Korrektur des Prüfers stimmten die Ergebnisse überein.

Je eine eigenständige Ersatzfrage pro Unterthema in Handwerk, Mathematik und Logik, insgesamt neun neue Aufgaben in sechs Sprachen. Der private Vorschlag ersetzt neun Varianten bei gleichbleibender Verteilung. Die separaten Rechenproben bestätigen die vorgesehenen Lösungen. Die kombinierte Vorschau enthält weiterhin 24’000 Gruppen, je Welt 334/333/333 Einträge nach Unterthema und 250/400/250/100 nach Schwierigkeit. 18’319 verschiedene Muster nach dem konservativen Filter ergeben 5’681 zu klärende Varianten. Der öffentliche Stand bleibt bei 18’310 Mustern und 5’690 möglichen Varianten.

Die Einzelprüfung auf Quellen, Rechte, Eigenständigkeit, Schwierigkeitsgrad, mögliche weitere korrekte Antworten, Begründungen und sprachliche Gleichwertigkeit ist für sämtliche Revisionen erforderlich. Kein Test erteilt eine Freigabe. Keine Veröffentlichung der Entwürfe und kein produktives Deployment in dieser Phase.

## Testergebnisse

- Server-Build, Server-Typprüfung und projektweiter Lint bestanden.
- Faire Auswahl, Quizshow und Duell im Browser 5/5 bestanden. Im Test mit zehn leichten Fragen hatte der Raum sechs davon gezeigt. Die Revanche präsentierte alle vier ungesehenen zuerst und griff danach auf bereits gezeigte Fragen zurück. Ein ungenutzter Joker galt weiterhin als ungesehen.
- Öffentlicher Katalog im isolierten Testschema und Sechs-Sprachen-Durchgang 2/2 bestanden. Der erweiterte Test in `tests/hosted-trial.integration.mjs` prüfte 18 Ziehungen über die drei betroffenen Welten und sechs Sprachen. Jede Zehnerauswahl enthielt alle drei Unterthemen und zehn verschiedene Gruppen laut privater Prüfliste. Keine öffentliche Datenbank verwendet.
- Private Vorschau mit den neun Ersetzungen 1/1 bestanden. 144 Trainingsstarts und ein sprachübergreifendes Duell. Die Stichprobe prüft fünf Fragen je Welt und Sprache. 60’494 Textähnlichkeiten und 30’695 Hinweise auf gleiche Optionen sind paarweise technische Hinweise.
- Regression zunächst 26/27 bestanden. `tests/training.browser.mjs` erwartete eine frühere Lobby, Navigation und Wartephase. Die aktuelle öffentliche Route führt über `/training` zu `/play?modus=training`. Der erweiterte Konfigurator ist nur in der Entwicklung unter `/dev/training` erreichbar. Beide Einstiege wurden geprüft. Der Test berücksichtigt den zehnsekündigen Cache der Themenübersicht, prüft den Favoriten und die sofortige Auflösung mit Bot. Der frühere separate Themenauswahlknopf ist dort nicht mehr vorhanden. Nach Anpassung isoliert 1/1 bestanden, zuletzt in 76,4 Sekunden. Chromium mit 320, 390, 768 und 1440 Pixeln. Beim erneuten Training enthielten zwei Rundenserien zu je fünf Fragen zusammen zehn verschiedene IDs. Die weiteren 26 Tests wurden nach der ausschliesslichen Testanpassung nicht erneut ausgeführt.

## Änderungen und Wiederholung

Die Spiellogik liegt in `apps/server/src/game/{question-diversity.ts,question-families.generated.ts,questions.ts,quizshow-state.ts,quizshow.service.ts}`. Die privaten Dateien unter `sources/quality-01` enthalten Generator, Lösungsprüfer, Entwürfe und Anleitung. `sources/host-07/preview.mjs` und `queue.mjs` unterstützen zusätzlich die neue Prüfkopie. Mit `--quality-01` werden die neuen Fragen in die temporären Weltdateien eingesetzt. Der Index für alle 144’000 Fassungen bleibt privat.

Für den lokalen Spielstart gilt die [Einrichtung](../DEVICE_HANDOFF.md). Für die technischen Prüfungen aus dem Produktverzeichnis bei vorhandener lokaler Testkonfiguration ausführen.

```powershell
corepack pnpm infra:test:up
corepack pnpm --filter @mindclash/server build
corepack pnpm --filter @mindclash/server check
corepack pnpm lint
$env:OPENTDB_TEST_ROOT = (Resolve-Path ../mindclash-content/opentdb-verified).Path
$env:BALANCED_BANK_TEST_ROOT = (Resolve-Path ../mindclash-content/world-bank-balanced-2026-12-14).Path
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/fair-pool.integration.mjs tests/quizshow.integration.mjs tests/duel-languages.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/hosted-trial.integration.mjs tests/world-bank-six.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/game-engine.test.mjs tests/training.test.mjs tests/scoring.test.mjs tests/training-topics.integration.mjs tests/game-engine.integration.mjs tests/training.integration.mjs tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/core-game.browser.mjs tests/training.browser.mjs
```

Für die private Vorschau anschliessend die Befehle in `sources/quality-01/README.md` verwenden. Der Importtest des öffentlichen Testpakets akzeptiert nur die ursprünglichen Prüfsummen.

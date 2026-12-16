# Antwortschluss pro Runde

14. Dezember 2026 · [ROUND-01 bis ROUND-03](../requirements/TASK_ROUND_ANSWER_LOCK.md) · **ABGESCHLOSSEN**

Im Training schliesst die angenommene Antwort die Runde direkt. Noch ausstehende gültige Bot-Antworten werden aus dem für die Runde vorbereiteten Plan übernommen. Die simulierte Reaktionszeit bleibt Grundlage ihrer Punkte. In Mehrspielermatches gibt der Server die Lösung nach der letzten erwarteten Antwort oder nach Ablauf der Frist frei. In der Pyramide gilt weiterhin die persönliche Frist mit einem eingesetzten Zeitjoker. [Rundenlogik](../../apps/server/src/game/lifecycle.ts) · [Bot-Antworten](../../apps/server/src/game/bots/scheduler.ts) · [Quizshow-Fristen](../../apps/server/src/game/quizshow-state.ts)

Der persönliche Zeitbalken verschwindet nach der Serverbestätigung. Wer online noch am Zug ist, sieht seine verbleibende Zeit. Die Auflösung und ihre Anzeigedauer folgen dem Serverzustand. Der Server verbucht die letzte Antwort, Rundenauflösung und Punkte in derselben Transaktion. Beide lokalen Datenbanken erhielten die Migrationen für eine Auflösung vor der ursprünglichen Frist und für früh verbuchte Bot-Antworten. [Rundentermine](../../apps/server/prisma/migrations/202612140002_early_round_resolution/migration.sql) · [Bot-Datenintegrität](../../apps/server/prisma/migrations/202612140003_early_bot_answers/migration.sql)

## Prüfungen

- Drei Core-Serverprüfungen bestanden vor der Änderung. Der erste Browserlauf scheiterte an einer OneDrive-Dateisperre. Nach der Änderung bestanden zwölf Integrationsprüfungen für Engine, Wertung, Training, Online-Teams und Quizshow.
- Chromium bestätigte das Ausblenden des persönlichen Countdowns nach der Abgabe, den sichtbaren Countdown beim zweiten Spieler und die Auflösung nach dessen Abgabe. In der isolierten Vorschau erschien die Auflösung einer Handwerk-Runde auf einem 390-Pixel-Viewport bei reduzierter Bewegung in einer Messung nach 160 ms. Die Oberflächen verwenden die bestehenden Texte aus den sechs Sprachkatalogen. Physische Geräte und weitere Browser-Engines lagen ausserhalb dieses Laufs. [Core-Browserprüfung](../../tests/core-game.browser.mjs)
- Der Lasttest mit 1, 10 und 50 aktiven Matches bestand ohne verlorene oder doppelte Antworten. 63 Unit-Tests, Server- und Web-Build sowie ESLint bestanden. GitHub Actions blieben ausgesetzt. [Lasttest](../../tests/game-engine-load.integration.mjs)

Der lokale Spielserver und die isolierte Vorschau wurden für die Änderung neu gestartet. Die Vorschau verwendet eine neu gestartete Testsitzung. Gespeicherte normale Spielstände liegen in derselben lokalen Datenbank. [Spielen](http://localhost:5173/play) · [Isolierte Vorschau](http://127.0.0.1:5174/universe)

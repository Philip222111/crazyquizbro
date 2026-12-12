# Core Game · Koop-Pyramide und Teamformate

**CORE-12 bis CORE-15.** Folgeauftrag vom 12. Dezember 2026 auf Basis von `072df609`. Core-Integration und Core-Browserprüfung bestanden vor den Änderungen. [Anforderungen](../requirements/TASK_CORE_PYRAMID_AND_TEAMS.md) · [Vorgängerabnahme](CORE_GAME_V1.md)

## Spiel und Persistenz

Die Pyramide steht auf Start und Spielen. Nach Anmeldung öffnet der Host eine Lobby, teilt den Code oder lädt Freunde ein. Mit zwei bis zehn vollständig bereiten Teilnehmern kann der Host starten. Nach jeder Frage zählt die Antwort mit den eindeutig meisten Stimmen. Die Serveruhr schliesst das Zeitfenster nach 20 Sekunden. Ein Fehler, Gleichstand oder eine Runde ohne Stimmen beendet den Versuch. Alle Teilnehmer erhalten dasselbe Pyramidenergebnis. Zwei richtige Teamantworten pro Schwierigkeitsstufe sichern 100, 300, 600 oder 1’000 Gewinnpunkte. Der Server verwendet acht unterschiedliche, zur Hostsprache passende veröffentlichte Fragen.

Ranked und Unranked suchen nach Modus, Format und Sprache. Die Teilnehmenden gewerteter Matches liegen höchstens 250 Elo auseinander. Der Server verteilt sie nach Rating auf gleich grosse Teams. Die Teamwertung summiert die individuellen Punkte. Bei Gleichstand folgen korrekte Antworten, Timeouts und Antwortzeiten als Kriterien aus der bestehenden Wertung. Ein vollständiger Gleichstand ergibt ein Unentschieden. Das gewertete Match aktualisiert alle Ratings gemeinsam mit den Ergebnissen. Private Unranked-Lobbys warten auf die vollständige Besetzung des Formats.

Die Migration speichert die Auswertung der Pyramidenrunde in `MatchRound`. Teams verwenden das vorhandene Teilnehmerfeld `team`. Alte Einzel- und Mehrspieler-Daten bleiben lesbar. Direkteinstiege aus Wissenswelten starten das Bot-Training. Die bestehende Berechtigungs- und Matchsperre gilt auch für neue Lobbys, Abstimmungen und Matchstart.

Die neuen Serverregeln liegen in [pyramid.ts](../../apps/server/src/game/pyramid.ts) und [teams.ts](../../apps/server/src/game/teams.ts). [Lobby und Suche](../../apps/server/src/game/core-online.ts), [Matchphasen](../../apps/server/src/game/lifecycle.ts), [Resultate](../../apps/server/src/game/scoring/persistence.ts), [Kontoexport](../../apps/server/src/profiles/profiles.service.ts) und der [gemeinsame Spielvertrag](../../packages/shared/src/game.ts) nutzen diese Regeln. Die Ansichten verwenden [Modusauswahl](../../apps/web/src/app/CorePlay.tsx), [Lobby und Teamwahl](../../apps/web/src/app/OnlinePlay.tsx), [Pyramidenanzeige](../../apps/web/src/match/PyramidBoard.tsx), die bestehende Arena und die sechs Sprachkataloge. [Datenbankmigration](../../apps/server/prisma/migrations/202612120001_pyramid_and_teams/migration.sql)

## Lokal starten

Mit den bestehenden Entwicklungsdiensten und `TRAINING_ENABLED=true` sowie `CORE_MULTIPLAYER_ENABLED=true` in der lokalen `.env` zuerst `corepack pnpm db:migrate`, dann `corepack pnpm dev` ausführen. Die Spielmodi stehen unter [Spielen](http://localhost:5173/play) bereit. Für jeden spielbaren Sprachbestand gelten die redaktionellen Freigaben. Die lokale Datenbank enthält veröffentlichte Fassungen auf Deutsch. Für die Abnahme verwenden die Tests ausschliesslich isolierte Konten und Fragen.

## Prüfungen

- Produktionsbuild, Typprüfung und ESLint bestanden. Alle 61 Unit-Tests bestanden, einschliesslich der Abdeckung der sechs Sprachkataloge.
- Die Entwicklungsmigration wurde angewandt. Die Anzahl der bestehenden Konten, Sicherheitsfaktoren, Matches und Resultate blieb beim Vergleich vor und nach der Migration gleich. Eine Leseprüfung über die reguläre Auswahl lieferte in Deutsch je zwei Fragen jeder Stufe. Ein frischer Chromium-Kontext öffnete den neuen Pyramiden-Einstieg im laufenden lokalen Frontend.
- Die ersten Windows-Läufe trafen auf gesperrte Abhängigkeitsdateien. Paket-Hardlinks verbanden auch die erste lokale Kopie mit OneDrive. Die Prüfumgebung verwendet eine separate Abhängigkeitskopie ohne diese Hardlinks. Der Browserlauf nutzt einen eigenen HTTP-Request-Rahmen für mehrere isolierte Testkontexte auf derselben IP.
- `corepack pnpm test:core` bestand alle drei Prüfungen. Die Serverprüfung durchlief eine Lobby mit zehn Personen, lehnte die elfte ab, reproduzierte den Aufstieg bis zur Spitze und bestätigte nach einem Gleichstand die bereits erreichten 100 Gewinnpunkte. Sie prüfte auch das Antwortfenster, die verdeckten Lösungen, den Kontoexport und alle acht Kombinationen aus Modus und Teamgrösse. Elo wurde genau einmal geschrieben. [Serverprüfung](../../tests/core-pyramid-teams.integration.mjs)
- Der Core-Browserlauf verwendete 1366 × 900, 390 × 844 und 320 × 740 Pixel sowie reduzierte Bewegung. Er prüfte die Teamwahl per Tastatur, den Lobby-Beitritt per Code, zwei Stimmen bis zur Auflösung, alle sechs Pyramiden-Konfigurationen und horizontalen Überlauf. Axe meldete im geprüften Startseiten- und Konfigurationsbereich keine WCAG-2-A/AA-Verstösse. [Browserprüfung](../../tests/core-game.browser.mjs)
- Beide Browser-Regressionen für Navigation und Sprachwechsel bestanden. Die Prüfung des offenen Bestandsrequests beim Sprachwechsel nutzt jetzt den aktiven Trainingseinstieg. [Sprachprüfung](../../tests/i18n.browser.mjs) · [Navigation](../../tests/navigation.browser.mjs)
- Engine-, Scoring-, Trainings- und Profilsuite bestanden elf Prüfungen über den ersten Lauf und die gezielte Wiederholung des durch Windows-Dateisperren abgebrochenen Engine-Falls. GitHub Actions bleiben ausgesetzt.

Die öffentliche Instanz und physische Mobilgeräte lagen ausserhalb dieser Abnahme. Spielfragen in weiteren Sprachen setzen veröffentlichte Fassungen im jeweiligen Bestand voraus.

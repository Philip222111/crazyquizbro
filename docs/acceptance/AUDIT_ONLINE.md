# AUD19 · Start, Multiplayer und Betrieb

Stand 20.12.2026. Die Beobachtungen gelten je für den angegebenen Aufbau. Lokale Integrationen verwenden ausschliesslich temporäre Testschemas und synthetische Spielkonten. Es gab keine Anmeldung auf einem öffentlichen System, keine produktive Änderung, keinen Versand an Dritte und keinen Lasttest auf der öffentlichen Instanz.

## D01–D03 · Start

Für die lokale Gegenprobe zählt die Medianzeit fünf gleicher Bestandsabfragen bei exakt gleicher Projektion pro Kategorie und Sprache. In derselben PostgreSQL-Testdatenbank mit 39 Migrationen liefen das bisherige HOST-03-Paket, OpenTDB und die deutsche Ergänzung. Stichtag der Freigabe war der 15.12. um 12 Uhr UTC. Verglichen wurden der Ausgangscode und die Änderung in `db72529`.

| Messung | Zuvor | Danach |
| --- | --- | --- |
| Bestandsabfrage in ms | 1798, 1769, 1720, 1770, 1779 | 1448, 1408, 1393, 1404, 1418 |
| Median | 1770 ms | 1408 ms |
| Gleichzeitig angeforderte Baumprojektionen im Test mit zwei Tiefen | 41 Berechnungen | 2 Berechnungen |
| JavaScript, dekodiert in der Gastlobby | 1’058’357 B | 998’769 B |
| Übertragene Ressourcen einschliesslich Gestaltung | 476’935 B | 463’609 B |
| Bedienbar, leerer Browsercache | 1354, 875, 1078 ms | 1517, 1231, 978 ms |
| Bedienbar, wiederholter Besuch | 518, 454, 726 ms | 786, 565, 645 ms |

Die Bestandsabfrage war im Median 20,5 % schneller. Alle zehn Aufrufe lieferten dieselbe Prüfsumme der sortierten Ergebnisse mit je 21’064 spielbaren Fakten in sechs Sprachen. Die SQL-Abfrage liest in der Vorauswahl weniger Spalten und verwendet geprüfte Kandidaten mehrfach. Die verbindliche Frageauswahl im Spiel bleibt serverseitig. Gemeinsame Berechnungen laufen pro Baumtiefe nur bis zum Erfolg oder Fehler. Der Browser teilt laufende Abrufe, verwirft verspätete Antworten, trennt den Abbruch einzelner Leser vom letzten Abbruch und hält erfolgreiche, gefüllte Ergebnisse höchstens zehn Sekunden. Leere Ergebnisse lösen eine neue Abfrage aus.

Die Gastlobby lädt Profilkunst, Fortschritt und persönliche Ansichten erst bei Bedarf. Drei getrennte Chromium-Kontexte nutzten dieselbe lokale Produktionsvorschau, simulierte Gastantworten, 390 × 844 Pixel, reduzierte Bewegung und vierfach gedrosselte CPU. Gemessen wurde bis zum sichtbaren, aktivierten, nicht verdeckten Schnellstart. Die Mediane stiegen mit paralleler Rechnerlast von 1078 auf 1231 ms und von 518 auf 645 ms. Eine Verbesserung der Bedienzeit ist damit nicht nachgewiesen. Reales schwaches Mobilgerät, vergleichbares Mobilnetz, detaillierte Schriften- und Bildmessungen je Einstieg sowie getrennte Startzeiten von Proxy, Dienst und Datenbank bleiben zu prüfen.

Am veröffentlichten Bestand antworteten die Startseite mit 200 in 138 ms, die Modusabfrage mit 200 in 120 bzw. 57 ms und der Kategorienabruf mit 200 in 2311 bzw. 90 ms. Sichtbar waren 24 Welten, mindestens 26 englische Fakten pro Welt, 21’064 insgesamt und beide Spielschalter aktiv. Die kleine Leseprobe mit fünf erfolgreichen Antworten belegt keine garantierte Ruhezeit oder Behebung der früheren 504. Der standardmässige Abbruch nach acht Sekunden passt zeitlich zum Vorfall, die Ursache lässt sich ohne Protokolle der Zielumgebung nicht bestimmen.

## D04–D05 und F01–F06 · Spielbetrieb

| Bereich | Isolierter Nachweis | Grenze |
| --- | --- | --- |
| Quizshow | Bei 1, 5 und 10 Ansichten bleiben 9 SQL-Abfragen pro gemeinsamem Abruf gegenüber 9, 45 und 90 Einzelabfragen. Eigene Antworten, Verbindungsende und letzter Raumtimer geprüft. Browser mit zehn Personen, 320 Pixeln, ausgeblendetem Tab, Rückkehr und Ergebnissen in sechs Sprachen. | Geräteleistung, Akku, Bildrate und Speicher für mehrere vollständige Partien bei allen Bewegungsstufen offen. |
| Kapazität | Bei 1, 10 und 50 Partien kein Verlust und keine Doppelwertung. Bei 50 dauerten Erstellen 300,4 ms, Antworten 172,8 ms und Abschliessen 928,1 ms. 50 Trainingsabschlüsse in 696,6 ms. 50 Echtzeitclients, 2 Prozesse, 5 Räume, 10 Wiederaufnahmen, 500 Zustellungen ohne Fremdauslieferung oder Fehler, P95 der Bestätigung 6,52 ms. | Lokale Messpunkte. Keine freigegebene Grenzlast oder Zusage für produktive Kapazität. |
| Suche | Simulation mit 2000 Spielern pro Teamgrösse im Rangmodus. Median/P95 der Wartezeit in Sekunden für 1v1, 2v2, 3v3 und 4v4 je 0/31, 19/76, 36/124 und 54/149. Bei 4v4 liefen 120 Suchen ab. Suchfehler, Countdown, Ablauf ohne automatische Neuanmeldung und Treffer während Abbruch im Browser geprüft. | Kein Zugriff auf reale Wartedaten. Vergleich beider Modi nach Teamstärke, Abbrüchen, Freundschaften, Blockierungen und Wiederholungen bleibt offen. |
| Teams | Synthetische private Räume, Revanche, persönliche Mannschaftszuordnung und mehrsprachige Gegner. 64 unpassende Kandidaten blockieren den nächsten Treffer nicht. Die separate Regression mit 130 Bewerbern benötigt für drei Seiten eine gemeinsame Bestandsabfrage statt drei. | Die vollständige Matrix aller letzten Plätze, Hostwechsel und Netzabbrüche auf getrennten Geräten ist offen. |
| Echtzeit | Zwei lokale Prozesse prüfen Raumrechte, Wiederaufnahme, Redis-Unterbruch, Sperrung unsicherer Verbindungen und Rückkehr der Zustellung. | Providerproxy, Gerätewechsel und WLAN/Mobilfunk bleiben offen. |
| Rangliste | 10’000 und 100’000 Ergebnisse. Bei 100’000 lagen die Abfragen global bei 30,372 ms und für die Saison bei 45,771 ms. Ranggleichheit, private Punkte, Saisonplatz, Rollback und Abschluss nach Prozesswechsel bestanden. | Langzeitverteilung und produktive Datenbankpläne bleiben offen. |
| Pyramide | Persönliche Antworten und Joker, Pause, Frist, Revanche und Lauf über 15 Stufen sowie Sprachbindung bei Tausch bestanden. | Vollständige gemeinsame Abnahme aller Sieger- und Sicherungsfälle mit zehn aktiven Geräten bleibt offen. |

## H05–H08 · Zielumgebung und Wiederherstellung

Die lokalen Freigabeprüfungen mit deaktivierten Funktionen bestanden. Die öffentlichen Seiten lieferten HTTPS, CSP, HSTS, Schutz vor MIME-Verwechslungen, Regeln für Referrer, Einbettung und Browserberechtigungen. Der Browsertest unter der vorgesehenen Same-Origin-Richtlinie bestand lokal. Der Betreiber muss noch die tatsächlich gemeinsam ausgelieferten Revisionen von Web, API, Schema und Inhalt, Weiterleitungen, Cookieattribute und Widerruf mit freigegebenen Testkonten nachweisen.

Q3-115 scheiterte zunächst an der neuen Benutzerspalte `nameVersion` im historischen Testaufbau. Der Aufbau verwendet jetzt die damaligen Spalten mit gebundenen Werten. Der Test sichert 12 Tabellen in einem konsistenten Snapshot. Währenddessen schreibt eine zweite Verbindung 20 Auditereignisse. Der erste Stand bleibt unverändert. Ein abschliessender Snapshot erfasst alle 21 Ereignisse. Ein beschädigtes Archiv wird abgewiesen. Das getrennte Ziel erhält den letzten vollständigen Stand, migriert von 36 auf 39 und vergleicht die alten Spalten per Prüfsumme sowie die neuen Vorgaben für beide Konten. Die Referenzen von Kategorien, Revisionen, Ergebnissen, Käufen und Ausrüstung bleiben erhalten.

Der Wiederholungslauf benötigte 11 ms für die Sicherung und 4275 ms für die Wiederherstellung inklusive Migration. Bis zum letzten Snapshot fehlen null bestätigte Datensätze. Beide Testschemas und temporäre Dateien werden je Test entfernt. Das Verfahren ersetzt weder eine Vollsicherung des Providers noch die Wiederherstellung laufender Transaktionen nach dem Umschaltpunkt. Verantwortliche, Aufbewahrung, RPO, RTO und zugelassene Zustellwege für echte Alarme bleiben Betreiberentscheidungen.

## I02 · Zuständigkeiten

Die Gegnersuche steht in `core-opponents.ts`, gemeinsame Regeln zur Mitgliedschaft in `online-membership.ts` und persönliche Ansichten samt Ergebnissen in `quizshow-view.ts`. Die Abfrage sprachübergreifender Fakten wird erst bei Bedarf gestartet und nur für die laufende Suche wiederverwendet. Raum- und Spielmutationen, Sperren, Fristen und Abrechnung bleiben in ihren bestehenden Transaktionen.

## Wiederholung

Voraussetzungen sind gebaute Pakete, ein lokaler Browser und die isolierten Testdienste. Keine produktiven Umgebungsdateien verwenden. Die vier Tests zu Katalog und Wiederholung, die sechs Prüfungen rund um die Lobby und die vier Prüfungen zu Paging und Rangsimulation bestanden. Im ersten kombinierten Lauf bestanden 16 von 18 Prüfungen. Der Vite-Pfad unter Windows und der historische Datenbankaufbau wurden korrigiert. Die anschliessende Regression mit 25 Prüfungen einschliesslich beider Korrekturen bestand vollständig.

```powershell
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/catalogue-read.test.mjs tests/catalogue-read.browser.mjs tests/discovery-cache.test.mjs tests/quality.browser.mjs tests/lobby-load.browser.mjs tests/quality-shop.browser.mjs tests/quality-show.browser.mjs tests/online-paging.test.mjs tests/quality-ranking.test.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/free-hosting.integration.mjs tests/quality-show-load.integration.mjs tests/game-engine-load.integration.mjs tests/training-load.integration.mjs tests/realtime-load.integration.mjs tests/quality-queue.browser.mjs tests/quality-team-room.browser.mjs tests/quality-recovery.browser.mjs tests/quality-ranking.integration.mjs tests/quality-ranking.browser.mjs tests/quality-restore.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/quizshow.integration.mjs tests/pyramid-languages.integration.mjs tests/fair-pool.integration.mjs tests/quality-show-load.integration.mjs tests/quality-ranking.integration.mjs tests/quality-restore.integration.mjs tests/realtime.integration.mjs tests/scoring.integration.mjs tests/web-security.browser.mjs tests/quality-ranking.browser.mjs
```

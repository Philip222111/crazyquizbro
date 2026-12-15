# Technische Fortsetzung der Qualitätsphasen vom 15. Dezember 2026

[Auftrag und Kriterien](../requirements/TASK_QUALITY_PHASES.md) · [vorheriger Prüfstand](QUALITY_PHASES.md). Lokaler Branch feat/final-green-19-2-f ab dd3f92c. Private Fragen ab e23b4a7. Ausgangsprüfung der Kernfunktionen bestanden, einschliesslich Wiederholung von core-game.integration nach einem lokalen Dateizugriffsfehler. Der Vorschautest des Shops benötigt einen separaten Port.

## QUAL-01 · Fragen

30’570 berechnete Fassungen erneut geprüft. Das private Werkzeug aus baf55e7 hat 24 × 6 Arbeitsblätter mit je 1’000 Einträgen für eine blinde Erstprüfung erzeugt. Keine Freigabeentscheidung geschrieben. 5’681 Kandidaten und die unabhängige Prüfung der Sprachrevisionen bleiben offen. HOST-07 und HOST-08 bleiben getrennte Abnahmen.

## QUAL-02 · Stabilität

Der Browser lässt einen laufenden Abruf der Spielmodi bei Timer und Netzrückkehr auslaufen. Verdeckte Seiten pausieren die Abfrage. Der öffentliche Trainingsbestand teilt eine laufende Abfrage bis zum Abschluss und verwirft Fehler. Matchstart und Berechtigungen prüfen weiter live. discovery-cache.test, free-hosting.integration, game-engine-load.integration und training-load.integration bestanden (7 Tests, bis 50 Matches ohne verlorene oder doppelte Antworten). quality.browser bestand mit 31 Sekunden simulierter Wartezeit bei 60 Sekunden Timeout nach Anpassung der Testkonfiguration an den Hostingbetrieb. Der lokale Standard von 5 Sekunden war für diese Simulation zu kurz.

Auch realtime.integration und realtime-load.integration bestanden (5 Tests mit bis zu 50 Clients in fünf Räumen, Sitzungswiederherstellung und Redis-Ausfall). Keine Last auf öffentlichen Diensten.

## QUAL-03 · Einstieg

CorePlay und play-art.css zeigen eine optionale Spielhilfe aus den vier vorhandenen Modusbeschreibungen mit Gast- und Duellregeln. quality.browser bestand in en, de, fr, it, es, pt bei 360 und 1440 Pixeln. Geprüft wurden Tastaturbedienung, unterschiedliche Überschriften und Seitenbreite.

## QUAL-04 · Licht der Startplattform

flight.css ergänzt einen einmaligen Scan in Anzugfarben bei Fokus oder Zeigerkontakt. Ohne volle Bewegung bleibt nur der statische Lichtschein. quality.browser prüfte in Chromium Animation, unveränderte Position des Inventarlinks und reduzierte Bewegung.

## QUAL-05 · Spielziel

Ab acht richtigen Antworten pro abgeschlossener Partie enthält die bestehende Buchung zehn zusätzliche Coins. Gemeinsame Berechnung in packages/shared/src/shop.ts für Server, Pyramidenleiter und Ergebnis. Inventar und Punktesystem bleiben getrennt. Shop und Ergebnis erläutern das Ziel in sechs Sprachen. Der erste Durchlauf erkannte eine alte Erwartung im Exporttest der Pyramide. Die volle Leiter bringt jetzt 160 Coins.

Wiederholung von shop.test, core-game.integration und quizshow.integration bestanden (5 Tests mit erneuter Finalisierung, parallelen Käufen und Export). Web-Typprüfung bestanden.

# Technische Fortsetzung der Qualitätsphasen vom 15. Dezember 2026

[Auftrag und Kriterien](../requirements/TASK_QUALITY_PHASES.md) · [vorheriger Prüfstand](QUALITY_PHASES.md). Lokaler Branch feat/final-green-19-2-f ab dd3f92c. Private Fragen ab e23b4a7. Ausgangsprüfung der Kernfunktionen bestanden, einschliesslich Wiederholung von core-game.integration nach einem lokalen Dateizugriffsfehler. Der Vorschautest des Shops benötigt einen separaten Port.

## QUAL-01 · Fragen

[Fortsetzung vom 16. Dezember mit lesbaren Aufgaben und Schwierigkeitsverteilung](QUESTION_BALANCE.md)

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

## QUAL-06 · Freunde und Gruppen

CoreOnlinePages fragt die eigene Warteschlange ab und bietet den Wiedereinstieg oder den Einstieg in Unranked an. LobbyControls teilt den Link über das native Teilen-Menü auf unterstützten Geräten. Bei einem Fehler bleibt der manuelle Link. core-game.browser und core-game.integration bestanden mit zwei getrennten Sitzungen, einem Neuladen, Beitritt, privater Einladung, Match und Revanche. Der Browser simulierte die Betriebssystemfreigabe und prüfte die Zieladresse. Kein Versand an Kontakte. Web-Typprüfung bestanden.

## QUAL-07 · Ranglisten

core-rating und core.controller liefern die besten 100 öffentlichen Profile im UTC-Quartal über GET /api/v1/play/leaderboard/season. Die Saison beginnt rechnerisch bei 1’000 und addiert die verbuchten Änderungen aus abgeschlossenen Ranked-Partien. Massgeblich ist das Matchende. Dieselben Sichtbarkeitsregeln wie in der globalen Liste gelten. Die Dauerwertung wird nicht zurückgesetzt. core-api und CoreOnlinePages bieten den Wechsel zwischen den Listen. core-game.integration bestand mit privaten Profilen, Rangänderungen und Quartals- und Jahresgrenze. quality.browser bestand in allen sechs Sprachen mit simulierter leerer Saison auf schmalem Display. Web-Typprüfung bestanden.

## QUAL-08 · Solo-Training

training.ts definiert zwei serverseitig validierte Direktstarts für CorePlay. Blitz sperrt die Länge auf fünf Fragen mit je fünf Sekunden. Entspannt gewährt zwei Minuten und acht Sekunden Auflösung ohne Geschwindigkeitsbonus. Keine Änderung am Online-Zeitlimit. training.test und training.integration bestanden nach Korrektur der Testeinrichtung (manuelle Uhr vor dem Hintergrunddienst und Zusatzpartien im richtigen Testfall). Sechs Prüfungen einschliesslich echter Finalisierung beider Varianten und ungültiger Konfigurationen.

core-game.browser und die Web-Typprüfung bestanden. Der Sprachtest erkannte die fehlende UTC-Kennung aus QUAL-07. Nach Übernahme in alle Kataloge bestanden ui-locales.test und quality.browser (4 Tests).

## QUAL-09 · Kosmetik und Guthaben

Shop.tsx und shop.css zeigen wahlweise nur neue, mit dem aktuellen Guthaben bezahlbare Artikel der gewählten Kategorie. Bei leerer Auswahl bleibt die Ausrüstung in der Vorschau. Die Restanzeige zieht den Preis des ausgewählten Artikels ab. Die Bestätigung gehört zum konkreten Artikel. Kauf und Guthaben bleiben serverseitig geprüft. Echtgeldpakete bleiben reine Ansicht ohne Anbieter, Eingabe oder Abbuchung. Kein Einfluss auf Antwortzeit, Wertung oder Freischaltung von Spielmodi.

Das Shop-Szenario startet über guest-training-fixture jetzt selbst eine isolierte Vorschau, wenn kein expliziter WORLD_PREVIEW_PORT gesetzt ist. Die erste Prüfung mit fünf Antworten, 100 Anproben, Guthabenfilter, Abbruch, Kauf, Inventar, Guthaben nach Neuladen und WCAG-A/AA-Prüfung des Shop-Einstiegs bestand zusammen mit shop.test und ui-locales.test (7 Tests). Die Kataloge in apps/web/src/i18n/locales enthalten die Ergänzungen aller Phasen.

## Start und Wiederholung

Node 22 und die im Projekt festgelegte pnpm-Version verwenden. Die lokale Umgebung wie in der Projektanleitung vorbereiten, PostgreSQL und Redis für isolierte Tests bereitstellen. Für die Entwicklung nach dem Build `corepack pnpm dev` ausführen. Die Tests verwenden ihre eigenen Schemata und Ports. Für die folgenden Läufe keinen externen Vorschauport setzen.

```powershell
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/*.test.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/quality.browser.mjs tests/solo-presets.browser.mjs tests/shop.browser.mjs tests/core-game.browser.mjs tests/duel-languages.browser.mjs tests/i18n.browser.mjs tests/lobby-tips.browser.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/core-game.integration.mjs tests/training.integration.mjs tests/free-hosting.integration.mjs tests/quizshow.integration.mjs tests/fair-pool.integration.mjs tests/core-pyramid-teams.integration.mjs
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/game-engine-load.integration.mjs tests/training-load.integration.mjs tests/realtime.integration.mjs tests/realtime-load.integration.mjs
```

## Gesamtprüfung und Grenzen

Der vollständige Build, die Typprüfung und ESLint bestanden. Während eines parallel laufenden Datenbanktests war die Prisma-Bibliothek unter Windows zum Ersetzen gesperrt. Die Typprüfung bestand anschliessend separat. Nach einer vorübergehenden Nest-Dateisperre im system.test bestand der vollständige Lauf mit 75 Unit-Tests. Acht weitere Prüfungen für Teampartien, Pyramide, gemischtsprachige Duelle, Fragenverteilung, Übersetzungen, Lobby-Tipps und die neuen Einstiege bestanden. Der erneute Shop-Durchlauf mit artikelgebundener Bestätigung bestand ebenfalls.

Prüfort ist der isolierte Windows-Entwicklungsstand mit Chromium, Testdatenbank und Testkonten. Keine GitHub Actions, produktiven Konten, Echtgeldvorgänge, Kostenänderungen oder manuellen Live-Deployments. Keine unabhängige fachliche Beurteilung, kein Nachweis der Produktionskontingente und kein Test mit einem zweiten physischen Gerät. Frühere öffentliche Testfreigaben bleiben unverändert. Im privaten Vorschlag stehen 5’681 Varianten zur Prüfung, im früheren öffentlichen Prüfstand 5’690. Vor regulärer Freigabe weiterhin die unabhängigen Entscheidungen nach BANK-04 nachweisen.

solo-presets.browser bestand mit sechs isolierten Gastsitzungen (en, de, fr, pt, es, it) und 30 beantworteten Fragen. Die beiden Formate und 390 bzw. 1440 Pixel Breite wurden über die Sitzungen verteilt. Der Test prüft je Sitzung den Direktstart, die gesendete Sprache, das Zeitlimit, die Auflösung, den Rückblick und den Shopfilter. Für die jeweils sechs isolierten Beispielfragen musste im entspannten Modus die Auswahl von zehn auf fünf Fragen umgestellt werden. Der erste Versuch hatte deshalb keinen Start ausgelöst. Das war die vorgesehene Bestandsprüfung.

**Technische Umsetzung der beschriebenen Änderungen auf dem Entwicklungsbranch geprüft. Gesamtfreigabe BLOCKIERT** bis zur unabhängigen Inhaltsprüfung. Die Historie ab dd3f92c enthält die betroffenen Dateien und Tests. Der nächste Schritt für die Freigabe sind die privaten Arbeitsblätter aus baf55e7, danach der getrennte Hostingnachweis.

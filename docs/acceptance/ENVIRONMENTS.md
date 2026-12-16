# ENV-01 bis ENV-04 · Animierte Szenen

14.–15. Dezember 2026 · [Auftrag](../requirements/TASK_ENVIRONMENTS.md) · [Vorgänger BANK](BALANCED_BANK.md)

**ABGESCHLOSSEN** für ENV-01 bis ENV-04. Der abschliessende gemeinsame Durchlauf der Szenen-, Shop- und Weltprüfung bestand mit 5/5 Tests. Insgesamt 22 bestandene Prüfungen in drei Gruppen. Der zeitweise auftretende Katalogfehler der lokalen Vollvorschau ist unten dokumentiert.

## Ausgangslage

Branch feat/final-green-19-2-f bei 14d95d6 mit GitHub abgeglichen. Vor den Änderungen bestanden die beiden Browserprüfungen für den vollständigen Weltbestand und den Shop. Die erneute private Bestandsprüfung ergab 18’310 konservativ gezählte Inhalte und 193 Prüfgruppen. Die fachliche Freigabe des Vorgängers bleibt separat offen. Keine Änderung am Fragenbestand, an persönlichen Konten, Ergebnissen oder Freigaben.

## Umsetzung und Dateien

- **ENV-01** · `apps/web/public/environments/` enthält die zehn vom Auftraggeber gelieferten Illustrationen in WebP. Originalgrösse 1672 × 941. Neun Fassungen mit 1120 Pixel Breite für Ansichten bis 720 CSS-Pixel. Die zehnte, Ranked, bleibt in beiden Fällen verlustfrei. Beim Export wurden alle dekodierten RGBA-Werte mit dem gelieferten PNG verglichen. Keine Abweichung. 19 Dateien mit insgesamt 3’891’962 Bytes im Web-Build. Die Startseite lädt allein 155’538 bzw. 63’202 Bytes für die Szene. Ranked benötigt 1’540’232 Bytes.
- **ENV-02** · `apps/web/src/environments/Environment.tsx` legt die Szene als feste dekorative Ebene hinter Seite und Kopfzeile. Bis zur Dekodierung bleibt der bisherige Hintergrund sichtbar. Höchstens zwei gleichzeitig sichtbare Szenen, 880–1150 ms Überblendung. `app/Shell.tsx`, `app/CorePlay.tsx` und `app/playMode.ts` verwenden dieselbe Auswahl einschliesslich alter Solo-Links und Gasttraining. Profil, Einstellungen und Anmeldung verwenden die Kabine. `design-system/usePageFeedback.ts` vermeidet die bisherige Verschiebung beim Navigieren.
- **ENV-03** · `environments/scenes.ts` und `environments/environment.css` definieren Verankerungen im Originalbild, Schattierung, Licht, Geschwindigkeiten und Partikel. Weich maskierte Ausschnitte des gelieferten Bildes bewegen sich unabhängig. Start mit Nebel, Wasserfällen, Wolken und Rakete, Welten mit Planetenfokus, Pyramide mit Sand und Licht, Training mit Plattform und Scans, Unranked mit Anzeigetafel und Publikum, Ranked mit Goldlicht, Nebel und Reflexen. Rangliste, Freunde, Shop und Profil verwenden jeweils die zugehörigen Pokale, Schiffe, Ausstellungsstücke und Bildschirme. Auf schmalen Displays ist der Bildausschnitt motivabhängig.
- **ENV-04** · Keine neue Laufzeitabhängigkeit. Animierte CSS-Ebenen pausieren mit dem bestehenden Sichtbarkeitsstatus. Systempräferenz und vorhandene Grafikeinstellungen steuern Bewegung, Licht und Partikel. Reduzierte Bewegung sowie `match/MatchPage.tsx` und `quizshow/QuizshowPage.tsx` nutzen Standbilder, im Spiel zusätzlich abgedunkelt. Bei fehlender Kompaktdatei folgt das grosse Bild. Bei vollständigem Ausfall, niedriger Qualität, deaktivierten Hintergründen oder erzwungenen Systemfarben bleibt die bisherige Oberfläche erhalten. Keine Änderungen an Server, Wertung, Zeitlimits oder Lösungsausgabe.

Gestaltungsregeln in `DESIGN.md`, [Original](../requirements/sources/ENVIRONMENTS.md), [Auftrag](../requirements/TASK_ENVIRONMENTS.md), [Verzeichnis](../requirements/README.md) und [Matrix](../requirements/REQUIREMENTS_MATRIX.md) gepflegt.

## Prüfungen und Korrekturen

- Lint und Web-Build einschliesslich TypeScript bestanden. Alle 19 WebP-Dateien im Build nachgewiesen.
- `tests/environments.browser.mjs` neu, 3/3 bestanden. Dateiprüfung, Einzelabruf beim Start, zehn Szenen, Wechsel per Tastatur, Überblendung, schnelle Navigation, Themenfokus, ortsfeste Bedienelemente, pausierte Animationen, gespeicherte Einstellungen, kompakte Dateien und Fehlerpfade. Sprachwechsel auf der mobilen Startseite in en, de, fr, it, es und pt.
- `tests/world-bank-full.browser.mjs` um die statische Trainingsszene ergänzt. Alle 24 Welten in sechs Sprachen und Einstieg als Gast mit französischen Fragen geprüft. `tests/shop.browser.mjs` mit fünf Runden, Münzen, Kosmetik und Ausrüstung bestanden.
- `tests/navigation.browser.mjs` verwendet beim eigenständigen Web-Build ausdrücklich eine Testsitzung ohne Anmeldung (HTTP 401). Veraltete Erwartungen zu Shop, Gastfokus, kompaktem Trainingstitel und Position der Desktopnavigation angepasst. Der Spielen-Link bleibt in der Navigation zentriert. Die Positionen mit und ohne Hintergrund stimmten bei 320, 390, 768, 844, 1440 und 1920 Pixeln überein. Zusammen mit `design-system.browser.mjs`, `game-engine.test.mjs`, `match-ui.test.mjs` 13/13 bestanden.
- `core-game.browser.mjs`, `duel-languages.browser.mjs`, `i18n.browser.mjs` und `match-ui.browser.mjs` mit isolierten Testdaten 4/4 bestanden. Unter anderem englisch-portugiesisches Rangduell, Freundeslobby, Wiederaufnahme, 13 Matchbreiten, 45 Zustandsaufnahmen und keine von axe gemeldeten Matchverstösse.
- Sichtkontrolle im Browser für alle Motive, helle und dunkle Darstellung sowie mobile Ausschnitte. Testhinweis über die Szene gelegt, Schatten am hellen Startbild korrigiert, Lesbarkeit der Weltdetails erhöht und dabei aufgetretenen Überlauf von vier Pixeln behoben. Leere Rangliste und Gastansicht der Freunde lassen mehr vom Motiv sichtbar.

## Grenzen und lokaler Start

Die isolierte Vollvorschau gab bei einzelnen Abrufen von `/api/v1/categories/tree` HTTP 500 zurück. Das betraf auch zwei gemeinsame Testläufe nach dem Shop-Test. Der eigenständige Lauf der Weltprüfung bestand. Bei erneuter Abfrage wurden alle 24 Welten geladen. Die genaue Serverursache ist offen. Der getrennte Abruf der Hintergrunddateien funktionierte auch im Fehlerzustand. Direkter Abruf ohne Browser vor dem Testindex 1’874 und 1’913 ms, mit Cache 4–6 ms. Die Prisma-Konfiguration begrenzt die Socket-Wartezeit auf zwei Sekunden. Das ist ein möglicher Einfluss, kein gesicherter Ursachennachweis. Nur im temporären PostgreSQL-Schema der laufenden Vorschau wurde für die Prüfung ein Index `preview_catalogue_options` auf `QuestionOption ("questionId") INCLUDE ("isCorrect")` angelegt und die Tabellenstatistik aktualisiert. Drei Abrufe ohne Cache lieferten danach HTTP 200 in 2’059, 1’869 und 1’866 ms. Die knappe Zeitreserve bleibt ein offener Punkt. Keine dauerhafte Migration und keine Änderung des Servercodes.

Chromium unter Windows mit simulierten Ansichtsgrössen. Bei 1440 × 900 Pixeln blieben die Koordinaten der Wortmarke während 120 requestAnimationFrame-Intervallen konstant. Auf Start und Ranked jeweils rund 60 Aufrufe pro Sekunde. Die Messung erfasst die Callback-Frequenz und erlaubt keine Aussage zu jedem tatsächlich dargestellten Bild. Keine Messung auf physischer Mobilhardware, keine garantierte Bildrate und keine separate Safari- oder Firefox-Abnahme. Keine neuen Übersetzungstexte. Keine GitHub Actions gemäss Auftrag. Kein Produktivdeployment. Freischaltbare persönliche Szenen bleiben eine spätere Erweiterung.

Regulärer Start mit `corepack pnpm dev`. Die geprüfte isolierte Vorschau läuft unter [127.0.0.1:5181](http://127.0.0.1:5181/) gemäss [BANK-Anleitung](BALANCED_BANK.md). Für den Wiederholungslauf auf einer eigenen Vorschau mit aktiviertem Online-Modus und vollständigem Testbestand in einer zweiten PowerShell ausführen.

```powershell
corepack pnpm lint
corepack pnpm --filter @mindclash/web run build:app
node --experimental-strip-types --test --test-concurrency=1 tests/game-engine.test.mjs tests/match-ui.test.mjs tests/design-system.browser.mjs tests/navigation.browser.mjs
$env:WORLD_PREVIEW_PORT = "5181"
$env:WORLD_PREVIEW_FULL = "1"
node --test --test-concurrency=1 tests/environments.browser.mjs tests/shop.browser.mjs tests/world-bank-full.browser.mjs
```

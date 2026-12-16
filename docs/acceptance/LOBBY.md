# MC-009-R6 · Persönliche Startlobby

14. Dezember 2026 · [Auftrag](../requirements/TASK_LOBBY.md) · [Gestaltung](../../DESIGN.md) · Ausgangsstand 0050704 auf feat/final-green-19-2-f

Die Vorgängerprüfung zu [R5](KINETIC.md) und QA-02 bestätigte vor dem Umbau die Navigation, Modusvorschau, das Gasttraining, die Welten und die private Lobby. Vier isolierte Kernspieltests bestanden. Die Inhaltsfreigabe [QA-03](ORDERED_BANK.md) bleibt separat offen.

## Funktion und Grenzen

[CoreHome](../../apps/web/src/app/CoreHome.tsx) verwendet [FlightDeck](../../apps/web/src/app/FlightDeck.tsx), [LaunchSite](../../apps/web/src/app/LaunchSite.tsx), [Pilot](../../apps/web/src/app/Pilot.tsx) und [flight.css](../../apps/web/src/app/flight.css). Die Rakete, der Helm und der Oberkörper bewegen sich unabhängig. Modusfokus wechselt die Lichtfarbe der Plattform. Die Spielauswahl selbst behält R5. Nova, Ion und Lynx werden im Browser getrennt nach Konto und Gast gespeichert. Die Wahl ist kosmetisch, lokal und ohne Einfluss auf die Wertung. Der Kontoavatar bleibt unverändert.

[CoreOnlinePages](../../apps/web/src/app/CoreOnlinePages.tsx) zeigt eigene Kontoergebnisse mit Rang, Matches, Siegen und bei verfügbarer Wertung Genauigkeit. Vor der ersten Gastsitzung führt die Hauptaktion direkt zur Trainingskonfiguration. Für Gäste merkt sich die [Matchseite](../../apps/web/src/match/MatchPage.tsx) im Tab die zuletzt betrachtete abgeschlossene Match-ID je Gastidentität. Der Server bestätigt die Berechtigung erneut beim Abruf. Keine Freigabe neuer Endpunkte, keine Änderung von Faktoren oder persönlichen Daten. Die sechs Kataloge unter apps/web/src/i18n/locales enthalten die neuen Texte.

## Prüfung und Wiederholung

Mit lokaler Konfiguration `corepack pnpm dev` starten und [Startseite](http://localhost:5173/) aufrufen. Mit den Pfeilen einen Anzug wählen, neu laden, Training starten und nach dem Abschluss desselben Matches im gleichen Tab zurückkehren. Die isolierte [Chromium-Prüfung](../../tests/core-game.browser.mjs) läuft nach dem Build mit dem Teststack und `node --env-file=.env --test tests/core-game.browser.mjs`.

- Chromium im Testschema mit Konto und Gast bestanden. Anzug per Tastatur, Erhalt nach Reload, Modusfokus, Statistiken, Kategorien, Botantwort, Lobby und Pyramide. In der isolierten Gastvorschau stimmten nach fünf Fragen alle drei Zähler der Lobby mit dem Ergebnis überein (2 richtig, 3 falsch, 0 ausgelaufen).
- Sechs Sprachen mit 320, 375, 768, 1’024 und 1’440 Pixeln, bei 375 mit 125 Prozent Textgrösse. Kein horizontaler Seitenüberlauf und keine Überschneidung der Anzugsteuerung mit dem Textblock. Axe bei 320 Pixeln ohne gemeldete Verstösse. Bei reduzierter Bewegung keine laufende Lobbyanimation, bei normaler Bewegung fünf. Keine manuelle Screenreader- oder Realgeräteprüfung.
- Web-Build einschliesslich TypeScript, ESLint und Kernspiel-Browsertest bestanden. Die ersten Unit-Durchläufe scheiterten an API-Starts und einer Windows-Dateisperre beim Laden von NestJS. Vollständiger Wiederholungslauf mit 65/65 bestanden. GitHub Actions ausgesetzt.

**MC-009-R6 im geprüften lokalen Umfang ABGESCHLOSSEN.**

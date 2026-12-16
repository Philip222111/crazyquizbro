# ASC-01 bis ASC-03 · Gewinnpyramide, Startlobby und Spielerprofil

15. Dezember 2026 · [Auftrag](../requirements/TASK_ASCENT.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md) · [Vorgänger HUB-01 bis HUB-06](LOBBY_FEEDBACK.md)

**Stand** · Alle drei Spielerabläufe umgesetzt und gezielt geprüft. Offen bleibt ein älterer, separater Browserablauf. Ausgangspunkt war der mit dem Remote abgeglichene Branch `feat/final-green-19-2-f` bei `aa7d529`.

## Vorgängerprüfung

Vor der Änderung bestanden 16 von 18 Prüfungen, darunter Authentifizierung, Auflösungen in sechs Sprachen, mobile Masken, Navigation, Umgebungen, Spielablauf und Quizshow. Die Core-Integration bestand nach separater Wiederholung des unter Windows durch EBUSY abgebrochenen Starts. Der Test `tests/profiles.browser.mjs` wartete schon vor der Änderung nach dem Login auf den Spielernamen als Hauptüberschrift der Startseite. Er enthält auch frühere Profil- und Einstellungsansichten. Er bleibt separat offen. Die neue Prüfung deckt die aktuellen Profilwege ab. Export und Löschung wurden in der Serverintegration geprüft, der vollständige alte Browserablauf dafür ist nicht bestätigt.

## Umsetzung und Entscheidungen

- **ASC-01** · `ShowLadder.tsx` und `ascent.css` ergänzen QuizshowPage und ShowArena. 15 Stufen mit 10 bis 150 Coins aus der gemeinsamen Berechnung, Krone und bei aktiver Sicherung markierten Stufen 5 und 10. Die eigene Figur springt in 960 ms auf die nächste Stufe oder fällt bei Fehler oder Zeitablauf über die erreichten Stufen in höchstens 2240 ms auf den Boden. Im bestehenden Auflösungsfenster entscheidet nur die Servermeldung. Bereits ausgeschiedene Spieler wiederholen den Sturz nicht. Die Sicherung bleibt wirksam. Reduzierte Bewegung zeigt direkt die Endposition. Die separate frühere Teamvariante bleibt unverändert.
- **ASC-02** · FlightDeck, LaunchSite, Pilot, QuickPlay, Navigation und Umgebungsstile setzen das ausgerüstete Outfit auf eine beleuchtete Plattform. Start, Moduswechsel, Inventar, Tipps und Konto sind direkt erreichbar. Neu sind `Daily.tsx`, `daily-puzzle.ts` und der Vertrag in Shared, Core-API und Controller. Drei Rechenaufgaben mit täglich wechselnden Werten, vier Antworten und Erklärung nach gültiger Eingabe. Tageswechsel nach UTC. Der Browser merkt sich die Antwort pro Tab und Konto. Keine Auswirkung auf Rating, XP oder Geldbeutel.
- **ASC-03** · `PlayerShowcase.tsx`, `showcase.css`, ProfilePage, ProfileEditor, CoreOnlinePages, `core-rating.ts` und der gemeinsame Fortschrittsvertrag verbinden Banner, Avatar, Rang, Statistik, Historie und Wissenswelten. Der Server wertet gespeicherte persönliche Ergebnisse aus. 10 XP je richtiger Antwort in abgeschlossenen Spielen und ein Level je 250 XP. Erfolge für die erste richtige Antwort, fünf Treffer in Folge, drei Welten, Pyramidenstufe zehn und zehn Siege. Die Weltenübersicht gruppiert Unterthemen und zeigt tatsächliche Trefferquoten aus regulären Matches. Quizshow-Ergebnisse ergänzen XP und Serie. Kein erfundener Weltrang. Keine zusätzlichen privaten Werte im öffentlichen Profil, keine Datenbankmigration.
- Alle sechs Oberflächenkataloge, einschliesslich der 48 Avatar- und Bannernamen, sowie DESIGN.md und Anforderungsdokumente fortgeschrieben.

## Nachweise

- ASC-01 · Quizshow-Integration und Core-Browserlauf bestanden. Zwei isolierte Sitzungen, Desktop-Aufstieg, mobiler Fehler mit reduzierter Bewegung, 15 Stufen, private Antworten, Sicherung und Jackpot. Der zusätzliche Oberflächenlauf bestand nach Abwarten der Lobbybereitschaft.
- ASC-02 · Core-Integration und Browserlauf bestanden, einschliesslich Tagesrätsel, ungültiger Eingabe, Schnellstart und Moduswechsel. Die drei Prüfungen der grossen Testvorschau bestanden für mobile Masken, Gastspiel mit Kauf und Ausrüstung sowie 24 Welten mit je 1000 Fragen in sechs Sprachen.
- ASC-03 · Core- und Profilintegrationen bestanden einschliesslich Fortschritt, Migration, Eigentümer, Datenschutz, Export und Löschung. `tests/player-showcase.browser.mjs` prüft ein echtes isoliertes Testkonto, leeren Fortschritt, Editor, gespeicherte Auswahl, private Vorschau, zweiten Browserkontext und Barrierefreiheit mit axe. Für den gefüllten Zustand nutzt nur die Browserprüfung eine gekennzeichnete Antwort auf den Fortschrittsabruf. Die Berechnung wurde separat gegen die Testdatenbank geprüft.
- Chromium mit 320, 390, 768, 1440 und 1920 Pixel Breite, sechs Sprachen, Navigation, Tastaturbedienung und reduzierter Bewegung. Navigation nach Korrektur der Spaltenbreiten erneut bestanden. Core-Browserlauf und drei Umgebungstests bestanden. Typprüfungen, Web-Build und ESLint bestanden. Der zusätzliche Katalogtest meldete zunächst die feste Beschriftung XP. Nach Aufnahme in alle sechs Kataloge bestanden alle drei Katalogprüfungen.
- Keine persönlichen Konten, privaten Fragensätze oder produktiven Systeme geändert. Lokale gezielte Prüfungen, keine vollständige Projektsuite, keine physischen Mobilgeräte, Firefox, Safari, Lasttests oder GitHub Actions.

## Lokal starten und prüfen

`corepack pnpm dev` für die Entwicklungsumgebung. Für die getrennte Vollvorschau den [Start der Testbank](BALANCED_BANK.md) mit WORLD_PREVIEW_FULL und WORLD_PREVIEW_ONLINE auf 1 und WORLD_PREVIEW_PORT auf 5183 verwenden. Nur bei gestoppter Vorschau neu starten. Auf der Startseite als Gast das Tagesrätsel lösen. Mit verifiziertem Testkonto über Spielen die Pyramide starten, richtig und danach falsch antworten. Unter /profile das Outfit, die Statistik und die private Vorschau prüfen.

```powershell
corepack pnpm --filter @mindclash/web run build:app
corepack pnpm lint
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/quizshow.integration.mjs tests/core-game.integration.mjs tests/core-game.browser.mjs tests/profiles.integration.mjs tests/player-showcase.browser.mjs tests/i18n.browser.mjs tests/ui-locales.test.mjs tests/navigation.browser.mjs tests/environments.browser.mjs
```

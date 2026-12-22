# MC-R11 · Kategorienwahl vor jeder Frage

[Auftrag](../requirements/TASK_CATEGORY_REEL.md) · [PR 37](https://github.com/Philip222111/crazyquizbro/pull/37) · 22.12.2026

## Stand vor der Veröffentlichung

Die Spielabläufe MC-R11-01 und MC-R11-02 sind mit dem [Serverstand](https://github.com/Philip222111/crazyquizbro/commit/0cb23231c918ea21c30e981b5aa505b105d7d2bc) und dem [Webclient](https://github.com/Philip222111/crazyquizbro/commit/908f130aac597118d09ee3ba9af0e33a20abc220) lokal geprüft. Vor den Änderungen bestanden die vier Prüfungen aus `quality-show` und `mobile-player` auf `854da11`. Dazu gehören die [mobile Bedienung](MOBILE_PLAYER.md) und die [Pyramidenkamera](PYRAMID_CAMERA.md).

## MC-R11-01 · Auswahl und Spielregeln

Der Server zieht den Fragenstapel mit der bestehenden Zufallsauswahl. Zulässige Themen, verfügbare Fragen, Schwierigkeit, Sprachen und Wiederholungsschutz bestimmen die Verteilung. Die Anzeige übernimmt die Wissenswelt der tatsächlich gezogenen Frage. Alle Teilnehmer bekommen dieselbe Auswahl. Bei nur einer zugelassenen Welt bleibt diese fest.

- `apps/server/src/game/reads.ts` liefert im Training, Unranked, Ranked und in der klassischen Pyramide während der Vorbereitung nur die Kategorie der nächsten Frage. Das interne Referenzspiel behält seinen bisherigen Ablauf.
- Die optionale Vorbereitung in `packages/shared/src/quizshow.ts`, `quizshow-state.ts`, `quizshow-view.ts` und `quizshow.service.ts` gibt der Pyramiden-Quizshow nach der Lobby und jeder Auflösung drei Sekunden. Der Server blockiert vorzeitige Eingaben. Er gibt Frage und Optionen zusammen frei und startet dann die volle Antwortfrist. Die Lösung bleibt bis zur Auflösung geschützt. Laufende Räume ohne Vorbereitungsfeld bleiben lesbar. Es gibt keine Datenbankmigration.
- Die Tests in `core-pyramid-teams`, `training`, `quizshow`, `pyramid-languages`, `quality-show-load`, `quality-show`, `hosted-trial` und `ql2-trial` sowie `quizshow-fixture.mjs` berücksichtigen die getrennte Freigabe.

## MC-R11-02 · Bedienung und Darstellung

In `apps/web/src/match` bilden `CategoryReel.tsx`, `category-reel.css`, `reelTopics.ts`, `MatchClock.tsx`, `MatchPage.tsx` und `arena.css` die gemeinsame Leiste. Sie verwendet die vorhandenen Weltsymbole, die neue Grafik `public/art/reel-scenes.svg` und Texte in allen sechs Sprachdateien. Die Karten bremsen über rund 2,3 Sekunden ab. Goldene Pfeile markieren die vergrösserte Karte bis zum Fragenstart. Bei reduzierter Bewegung steht sie bereits in der Mitte. Die Serverzeit bestimmt den Fortschritt auch nach Tabwechsel oder Pause.

`QuizshowPage.tsx`, `ShowArena.tsx`, `ShowTopic.tsx`, `ShowSignals.tsx` und `showSync.ts` koordinieren Freigabe, Ton und Wiedereinstieg. Die Animation des Roboters nach der Antwort bleibt innerhalb der vorherigen Auflösung. Beim Einstieg in eine bereits laufende Frage kann das Studio das Thema kompakt aus dem öffentlichen Kategorienbaum anzeigen. Es verdeckt keine Antworten.

## Prüfungen mit isolierten Daten

| Prüfung | Ergebnis |
| --- | --- |
| ESLint, Typprüfung, Build von Server und Webclient | Erfolgreich. Vite meldet grosse Pakete und entfernt einzelne Kommentare in Zod. |
| Unit-Tests | 169 bestanden. Zwei Prüfungen brauchen private Inhaltsdaten. |
| Training und klassische Pyramide mit Teams | Drei bestanden. |
| Quizshow mit Server-, Sprach-, Last- und Synchronisationsprüfungen | Zwölf bestanden, einschliesslich der separat als Unit-Tests erfassten Synchronisationsprüfungen. HOST-03 und QL2-T benötigen private Daten und wurden übersprungen. |
| Chromium mit Spielabläufen, Wiedereinstieg, Mobilansichten, Barrierefreiheit und Pyramidenkamera | 31 bestanden. |
| Neue Browserprüfung `category-reel.browser.mjs` mit isolierten API-Antworten | Je sieben einschliesslich Untertests in Chromium und WebKit. Geprüft wurden auch Zentrierung und Bremsweg, zweite Frage, Pause, reduzierte Bewegung, spätes Verbinden und ältere Antworten ohne Kategorie. |
| Sichtprüfung | Bildschirmvergleich mit der Vorlage bei 1280 × 800, alle sechs Sprachen bei 375 × 667, schmales Hochformat bei 320 × 568 und Querformat bei 844 × 390. Touch-Emulation, kein physisches Telefon. |

## MC-R11-03 · Veröffentlichung

Der Auftrag umfasst den Merge von PR 37 mit MC-R9 bis MC-R11. Die Veröffentlichung erfordert denselben Merge-Commit als `MINDCLASH_RELEASE_SHA` für Vercel und Render. Die im Repository konfigurierte automatische Bereitstellung des Spielservers ist aus. Beim Vorbereiten dieses Berichts fehlte die Render-Verbindung. Den aktuellen Stand der Veröffentlichung und die geprüften URLs im Pull Request prüfen.

Solange die vorherige API läuft, erhält der Webclient bei gemischten Themen die Kategorie erst beim Fragenstart. Die Leiste bleibt bis dahin neutral. Die bisherige Quizshow besitzt kein vorgeschaltetes Zeitfenster und verwendet die kompakte Anzeige. Für die vollständige synchronisierte Auswahl vor der Frage muss der Spielserver ebenfalls aktualisiert werden.

## Lokal prüfen

Dienste gemäss [Projektanleitung](../../README.md) einrichten und mit `corepack pnpm dev` starten. Die Integrationsprüfungen benötigen eine isolierte Testdatenbank, Redis, Test-Maildienst und installierte Browser.

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=2 tests/*.test.mjs
node --test --test-concurrency=1 tests/{core-pyramid-teams,training}.integration.mjs
node --experimental-strip-types --test --test-concurrency=1 tests/quality-show.test.mjs tests/{quizshow,pyramid-languages,quality-show-load,ql2-trial,hosted-trial}.integration.mjs
node --test --test-concurrency=1 tests/{core-game,quality-show,mobile-player,match-ui,quality-scenarios,category-reel}.browser.mjs
TEST_BROWSER=webkit node --test tests/category-reel.browser.mjs
```

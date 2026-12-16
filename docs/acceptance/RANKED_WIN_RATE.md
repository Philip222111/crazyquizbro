# RANK-03 · Siegquote in der Rangliste

[Auftrag](../requirements/TASK_RANKED_WIN_RATE.md) · 16. Dezember 2026 · Basis `main` bei `53bf47d`

## Vorgängerprüfung und Änderungen

Vor der Umsetzung bestanden alle drei Prüfungen für PLAY-09 mit `core-game.integration.mjs`, `quizshow.integration.mjs` und `core-game.browser.mjs`. Geprüft wurden insbesondere der Einladungsdialog, die Empfängerbindung und der direkte Beitritt zur Pyramide.

- RANK-03a · `apps/server/src/game/core-rating.ts` zählt pro Spieler gewonnene Ergebnisse im Verhältnis zu allen abgeschlossenen gewerteten Ranked-Matches. Ein Unentschieden bleibt im Nenner. Für die Quartalsansicht gilt der bisherige UTC-Filter auf den Abschlusszeitpunkt. Die Weltwertung nutzt dieselben Ergebnisbedingungen für die angezeigten Spieler. Die zusätzliche Kennzahl kommt mit der bestehenden Abfrage. Es gibt keine Änderung am Datenbestand, keine neue Migration und keine zusätzlichen HTTP-Aufrufe pro Spieler.
- RANK-03b · `packages/shared/src/game.ts` ergänzt die öffentliche Ranglistenzeile um `winRate` zwischen 0 und 1 oder `null` ohne Historie. Profilfreigabe, Rangberechnung und Sortierung bleiben erhalten. `apps/web/src/app/RankingVisibility.tsx` nennt die öffentliche Siegquote. Die eigene Platzierung nutzt die vorhandenen persönlichen Ranked-Statistiken.
- RANK-03c · `CoreOnlinePages.tsx`, `rankings.css` und die sechs Sprachkataloge in `apps/web/src/i18n/locales` zeigen eine lokalisierte Prozentangabe mit höchstens einer Nachkommastelle. Bei fehlenden Daten erscheint „—“. Die zusätzliche Spalte steht neben der Matchzahl. Auf schmalen Geräten sind beide Werte beschriftet. [Gestaltungsregel](../../DESIGN.md)

## Nachweise

- Basisbuild, Web-Build, Typprüfung, Lint und 77 Unit-Tests bestanden.
- Beide Integrationsprüfungen für Core und Teams bestanden. `tests/core-game.integration.mjs` prüft ein gewertetes Duell mit Sieg und Niederlage, frühere Unranked-Ergebnisse, die öffentliche Sichtbarkeit sowie ein zusätzliches Test-Unentschieden im Vorquartal. Es senkt die Gesamtquote auf 50 % und lässt die laufende Saison bei 100 %.
- `tests/core-game.browser.mjs` prüft in Chromium an isolierten Daten zwei Siege und ein Unentschieden. Erwartet sind global 66,7 % und im Quartal 100 %. Die Tabelle wurde in sechs Sprachfassungen mit 320, 430 und 860 Pixeln Breite geprüft. Bei der Sichtkontrolle fiel eine versetzte Matchzahl auf. Die mobile Ausrichtung wurde korrigiert und mit einer zusätzlichen Prüfung abgesichert.
- GitHub Actions bleiben gemäss Projektvorgabe pausiert. Tests verwenden die isolierte Umgebung. Es wurden keine produktiven Matchdaten erzeugt oder verändert.

## Lokal starten und prüfen

Mit isoliertem PostgreSQL, Redis und dem privaten Testbestand unter `BALANCED_BANK_TEST_ROOT` ausführen. Die Ansichten unter `/leaderboards` zwischen globaler Rangliste und Quartal umschalten.

```sh
corepack pnpm build:base
corepack pnpm --filter @mindclash/web run build:app
corepack pnpm typecheck
corepack pnpm lint
node --experimental-strip-types --test tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs
node --env-file=.env --test tests/core-game.browser.mjs
corepack pnpm dev
```

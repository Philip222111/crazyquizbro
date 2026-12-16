# RANK-02 · Ranked nur mit öffentlichem Profil

[Auftrag](../requirements/TASK_PUBLIC_RANKED.md) · 16. Dezember 2026 · Basis `d905126` · [Vorgänger RANK-01](RANKING_VISIBILITY.md)

## Änderung und Datenschutz

Der neue Auftrag ersetzt die bisherige anonyme Platzierung. In `core-rating.ts` filtert die Datenbank vor der Platzberechnung. Nur bestätigte, aktive, öffentliche Spielerkonten mit gewerteten Ergebnissen sind global und im Quartal sichtbar. Ein gleich hoher Punktestand teilt sich weiterhin einen Platz. Das private Konto behält seine Wertung und den eigenen Ergebnisverlauf. Nach der erneuten Freigabe werden die Plätze neu berechnet.

`core-online.ts` prüft ein öffentliches Profil für jeden Eintritt in die Ranked-Suche und bei der Auswahl der Gegner. Der Server antwortet auf private Ranked-Anfragen mit HTTP 403. Der Profilwechsel in `profiles.service.ts` und die Zuordnung verwenden dieselbe Transaktionssperre aus `database/matchmaking-lock.ts`. Beim Widerruf wird nur eine noch wartende Ranked-Suche entfernt. Bereits gestartete Matches werden regulär abgeschlossen, damit ein Profilwechsel keine Niederlage annulliert. Das Profil verschwindet beim nächsten Abruf der Rangliste. Unranked, Pyramide, Training sowie bestehende private Revanchen bleiben unverändert. Die gemeinsamen Verträge liegen in `packages/shared/src/api.ts` und `game.ts`. Keine zusätzliche Migration über RANK-01 hinaus.

`Shell.tsx` zeigt den Anfangsdialog auf der Startseite für angemeldete, bestätigte Konten ohne Entscheidung. `RankingVisibility.tsx` erklärt auch beim Direkteinstieg über die Rangliste oder Ranked die Auswahl. Schliessen erteilt keine Freigabe. `OnlinePlay.tsx` ersetzt die gesperrte Suche durch die Möglichkeit zur Freigabe. Nach der Freigabe startet keine automatische Spielsuche. `CoreOnlinePages.tsx`, `rankings.css` und die sechs Sprachkataloge übernehmen die neuen Regeln. Namen im gemeinsamen Spiel bleiben sichtbar.

## Prüfungen

- Vor der Änderung bestanden das Core-Integrationsspiel und der öffentliche Browserlauf (2/2). RANK-01 war auf main, die Veröffentlichung des alten Servers war noch nicht bestätigt.
- Lokale isolierte Tests mit PostgreSQL, Redis und Chromium. Keine fremden Konten oder produktiven Spielergebnisse geändert.
- Neun Integrationstests für Core, Pyramide, Teams, mehrsprachige Duelle und Profilverwaltung erfolgreich. Die zusätzlichen HTTP-Aufrufe erreichten anfangs das Testlimit. Nur die isolierte Core-Testkonfiguration erhielt mehr Spielraum. Der betroffene Test bestand erneut. Geprüft wurden 403, ein veralteter Wartelisteneintrag, lückenlose Platzierung, komplette Ausblendung sowie die Rückkehr mit 1’016 Punkten.
- 77 Unit-Tests, beide Browserläufe für Kaltstart in sechs Sprachen und Spielerprofil, Lint sowie Builds von Shared, Server und Web erfolgreich.
- Typprüfung und vollständiger Core-Browserablauf erfolgreich. Im ersten parallelen Durchlauf lief die 3,5-Sekunden-Prüfung der Pyramidenantwort ab. Der getrennte Wiederholungslauf bestand ohne Änderung dieses Zeitlimits. Geprüft wurden der Startdialog, beide Schaltflächen mit mindestens 44 Pixel Höhe auf Mobilgeräten, die gesperrte und freigegebene Suche sowie der Widerruf mit Warteschlangenbereinigung und gesperrtem Profilaufruf.
- Für die Bankprüfung wurden die beiden testinternen Gegner in `tests/balanced-bank-fixture.mjs` auf öffentlich gesetzt. Den separaten Vollimport der 144’000 Sprachfassungen habe ich für diese Änderung der Zugangskontrolle ausgelassen. Die gewertete mehrsprachige Paarung ist in `fair-pool.integration.mjs` abgedeckt. GitHub Actions bleiben gemäss Projektvorgabe pausiert.

## Lokal starten und prüfen

Mit isolierter Testkonfiguration und `corepack pnpm dev` starten. Mit einem bestätigten Testkonto auf der Startseite anonym wählen, dann `/play?modus=ranked` öffnen, das Profil freigeben und auf `/leaderboards` die Platzierung nach einem Match prüfen. Für den vollständigen Unit-Lauf den privaten Testdatensatz über `BALANCED_BANK_TEST_ROOT` bereitstellen.

```sh
corepack pnpm build:base
corepack pnpm --filter @mindclash/web run build:app
corepack pnpm typecheck
corepack pnpm lint
node --experimental-strip-types --test tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/fair-pool.integration.mjs tests/profiles.integration.mjs
node --env-file=.env --test --test-concurrency=1 tests/core-game.browser.mjs tests/quality.browser.mjs tests/player-showcase.browser.mjs
```

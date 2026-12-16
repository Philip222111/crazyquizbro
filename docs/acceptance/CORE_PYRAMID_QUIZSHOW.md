# Core Game · Pyramide als Online-Quizshow

CORE-16 bis CORE-19 erweitern die Pyramide unter **Spielen**. Der Vorgänger bei `061a5f2` bestand den gesamten Core-Lauf mit drei Prüfungen. [Auftrag](../requirements/TASK_CORE_PYRAMID_QUIZSHOW.md) · [Vorgänger](CORE_PYRAMID_AND_TEAMS.md)

Die Lobby nimmt ein bis zehn verifizierte Spieler auf. Der Host teilt Code oder Link, kann die Lobby öffentlich listen, Einstellungen ändern, Spieler entfernen, starten, pausieren und eine Revanche im selben Raum vorbereiten. Anzeigenamen und Avatare gelten pro Lobby. Teilnehmer können den Stand nach einem Netzunterbruch erneut laden. Die bisherige Spielseite bleibt der Einstieg.

Alle erhalten pro Stufe dieselbe freigegebene Frage mit vier Optionen. Jede Antwort zählt für die Person, die sie abgegeben hat. Sobald alle aktiven Teilnehmer geantwortet haben oder deren individuelle Fristen ablaufen, gibt der Server die Lösung frei. Ausgeschiedene Spieler sehen die folgenden Fragen als Zuschauer. Stufen 5 und 10 sichern den Fortschritt. Ein freiwilliger Ausstieg sichert die erreichte Stufe. Die Siegerehrung sortiert nach gesicherter Stufe, richtigen Antworten und durchschnittlicher Antwortzeit. Mehrere Teilnehmer können Stufe 15 erreichen. Diese Stufenwertung dient als Spielergebnis. Coins und kosmetische Systeme bleiben spätere Produktideen.

50:50, der simulierte Publikumsjoker, die gleichwertige Ersatzfrage und 30 zusätzliche Sekunden sind je Spieler einmal verfügbar. Der Host kann die Joker und Sicherheitsstufen abschalten. Je Stufe lässt sich die Zeit frei einstellen. Der Wert null deaktiviert den Timer. Kategorien filtern den veröffentlichten Bestand der Hostsprache. Bei eingeschalteten Jokern wählt der Server 15 Hauptfragen und je eine Ersatzfrage mit derselben Schwierigkeit und stabilen Antwort-IDs.

## Umsetzung

Die Quizshow speichert Einstellungen, Teilnehmer, Fristen und Resultate transaktional. Sie verwendet das vorhandene Sitzungs- und Fragenmodell. Der Zustand der Lobby wird per authentifiziertem Server-Sent Event synchronisiert. Der Client kann denselben Stand zusätzlich per HTTP abrufen. Moderation und Antworten sind serverseitig an die Lobby und den jeweiligen Teilnehmer gebunden. Richtige Antworten und die Wahl anderer Spieler verbleiben bis zum jeweiligen Freigabepunkt am Server. Der Kontoexport enthält die eigenen Quizshowresultate. Die Kontolöschung anonymisiert die zugehörigen Lobbydaten.

- [Serverregeln](../../apps/server/src/game/quizshow-state.ts), [Lobby und Zustand](../../apps/server/src/game/quizshow.service.ts), [HTTP und Live-Stream](../../apps/server/src/game/quizshow.controller.ts), [Migration](../../apps/server/prisma/migrations/202612120002_pyramid_quizshow/migration.sql)
- [Spielvertrag](../../packages/shared/src/quizshow.ts), [Studio](../../apps/web/src/quizshow/QuizshowPage.tsx), [Arena und Siegerehrung](../../apps/web/src/quizshow/ShowArena.tsx), [Lobby-Ansicht](../../apps/web/src/quizshow/ShowLobby.tsx)

## Lokal starten und prüfen

Mit den vorhandenen Entwicklungsdiensten `corepack pnpm db:migrate` und `corepack pnpm dev` ausführen. `CORE_MULTIPLAYER_ENABLED=true` aktiviert den Modus. [Pyramide öffnen](http://localhost:5173/play?modus=pyramid)

### Prüfungen

- Produktionsbuild mit TypeScript, ESLint und alle 61 Unit-Tests bestanden.
- Alle vier Core-Prüfungen bestanden. Die neue Integration prüfte private und öffentliche Lobbys, Hostrechte, zehn Plätze, einen Solo-Start, Fristen, Pause, vier Joker, 30 verschiedene Fragen im Lauf, Sicherheitsstufen, freiwilligen Ausstieg und zwei Jackpots im selben Match. Sie bestätigte auch Revanche und Kontoexport. [Integration](../../tests/quizshow.integration.mjs)
- Der Core-Browserlauf verwendete 1366 × 900, 390 × 844 und 320 × 740 Pixel bei reduzierter Bewegung. Er prüfte sechs lokalisierte Einstiege, zwei getrennte Quizshow-Sitzungen, Live-Übertragung, geheim gehaltene Antworten, erneutes Laden im laufenden Spiel und die Siegerehrung. Axe meldete in den geprüften Einstiegs- und Lobbybereichen keine WCAG-2-A/AA-Verstösse. [Browserlauf](../../tests/core-game.browser.mjs)
- Beide Navigations- und Sprachregressionen sowie beide Profil-Integrationen bestanden. GitHub Actions bleiben ausgesetzt.
- Die additive Entwicklungsmigration liess die Bestandsanzahl bestehender Konten, Faktoren, Matches und Resultate gleich. Die reguläre Leseprüfung fand in der lokalen Datenbank 15 Haupt- und 15 Ersatzfragen auf Deutsch. Der lokale Einstieg wurde in Chromium auf schmaler und breiter Ansicht geprüft.

Die Prüfungen decken die lokale Entwicklung und isolierte Browserkontexte ab. Öffentliche Bereitstellung, physische Mobilgeräte und Spielfragen in weiteren veröffentlichten Sprachbeständen bleiben gesonderte Abnahmepunkte.

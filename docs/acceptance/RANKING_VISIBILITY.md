# RANK-01 · Öffentliche Weltrangliste

[Auftrag](../requirements/TASK_RANKING_VISIBILITY.md) · 16. Dezember 2026 · Basis `07692f8` · [Vorgänger PLAY-08](BUTTON_HIERARCHY.md)

## Ursache und Verhalten

Die bisherige SQL-Abfrage berechnete die Plätze aller aktiven, verifizierten Teilnehmer und filterte anschliessend private Profile heraus. Dadurch waren Lücken und eine leere Liste trotz Wertungen möglich. Vor dem Rollout lieferten beide öffentlichen Endpunkte HTTP 200 mit jeweils null Zeilen. Daraus lässt sich die Anzahl privater Wertungen nicht ableiten.

- Global zählt die gespeicherte Ranked-Wertung mit mindestens einem gewerteten Match. Pro UTC-Quartal gelten weiterhin der Startwert und die in diesem Zeitraum abgerechneten Ranked-Ergebnisse. Beide Listen zeigen bis zu 100 Spieler. Gleiche Punktzahlen teilen sich einen Platz. Gäste, unbestätigte und inaktive Konten bleiben ausgeschlossen.
- Die Datenbank liefert bei privatem oder fehlendem Profil ausschliesslich Position, Wertung und Matchzahl sowie drei leere Identitätsfelder. Der Client berechnet den Rang über die bestehende Rangfunktion. Nur öffentliche Einträge verlinken das bestehende Spielerprofil. Der öffentliche Profilendpunkt prüft die Freigabe bei jedem Aufruf.
- Beim ersten Besuch der Rangliste bietet der Dialog verifizierten Spielern zuerst die öffentliche Freigabe an. Schliessen lässt das private Profil unverändert und die Frage offen. Beide Entscheidungen gelten kontoweit, auch bei späterem Gerätewechsel. Der Profilknopf und die Datenschutzeinstellungen erlauben spätere Änderungen. Eine explizite Änderung übernimmt bestehende Teilfreigaben und verwendet die Profilrevision als Schreibschutz.
- Die additive Migration markiert bereits öffentliche Profile als entschieden. Bestehende private Profile bleiben privat, bis sie selbst wechseln. Spielstände, Mailadressen, Punkteberechnung und Matchhistorie bleiben unverändert. Der Live-Test verwendet keine künstlichen Einträge.

## Dateien

- `apps/server/` · Prisma-Schema, Migration `202612160002_ranking_visibility`, `core-rating.ts`, `profile-view.ts` und `profiles.service.ts`.
- `packages/shared/src/` · `game.ts` und `player-profile.ts` typisieren die anonymen Einträge und die eigene Sichtbarkeitsentscheidung.
- `apps/web/src/` · `Page.tsx` zeigt alle fünf vorhandenen Datenschutzoptionen. `CoreOnlinePages.tsx`, `RankingVisibility.tsx`, `rankings.css` und sechs Sprachkataloge.
- `tests/` · Datenbankschema, Spiel, Profile, übersetzte Routen und öffentliche mobile Darstellung. Der Schemaabgleich berücksichtigt nun die von der vorhandenen Migration `202612150002_public_trial` angelegte SQL-Tabelle `TrialFingerprint`. Das fehlende Tabellenverzeichnis hatte die erste Datenbankprüfung gestoppt.
- Auftrag, Index und Matrix unter `docs/requirements/` sowie dieser Bericht.

## Lokale Prüfung

In einem isolierten Arbeitsbaum mit lokalem PostgreSQL, Redis, Testkonfiguration und Testkonten. GitHub Actions bleiben gemäss Projektvorgabe pausiert. Für den vollständigen Unit-Lauf verweist `BALANCED_BANK_TEST_ROOT` auf das separat bereitgestellte private Testpaket. Die Prüfungen laden keine produktiven Konten und legen keine öffentlichen Testprofile an.

- Vor der Änderung waren Core-Spiel im Browser und in der Integration sowie die Solo-Presets erfolgreich (3/3).
- Build, Typprüfung, Lint, Diff-Prüfung und 77 Unit-Tests erfolgreich.
- Datenbank, Spiel und Profile erfolgreich (12/12). Ein abgerechnetes Duell erzeugte im Test 1’016 und 984 Punkte. Beide waren anonym sichtbar. Nach Freigabe eines Profils lieferte die API genau einen Namen, global und im Quartal.
- Chromium-Spielablauf und öffentlicher Kaltstart erfolgreich (2/2). Zwei isolierte Konten wählten öffentlich bzw. anonym, luden neu und öffneten das freigegebene Fremdprofil. Nach dem Widerruf in den Datenschutzeinstellungen waren beide Einträge anonym. Beim erneuten Aufruf war auch der bisherige Profillink für das andere Konto gesperrt. Die mobile Tabelle zeigte auch lange Namen in sechs Sprachen ohne horizontalen Überlauf.
- In allen sechs Sprachen bestanden die angemeldeten Routentests mit dem Dialog und beiden Schaltflächen. Der separate, bereits in [ASC-03](ASCENT.md) dokumentierte Altfehler in `tests/profiles.browser.mjs` trat erneut auf. Der Test erwartet nach dem Login den Namen als Hauptüberschrift der Startseite und weitere inzwischen ersetzte Ansichten. Der alte Gesamtablauf bis zum Kontoexport und zur Löschung bleibt offen. Die aktuelle Profilfreigabe prüft `tests/core-game.browser.mjs` separat. Die ältere Testdatei blieb unverändert.
- Keine Tests auf physischen Mobilgeräten oder in weiteren Browser-Engines. Der Auftrag wurde in Chromium mit lokalen Testkonten geprüft.

Mit `corepack pnpm dev` lokal starten und `/leaderboards` aufrufen. Für die Wiederholung mit isolierter Testkonfiguration im Projektstamm gelten folgende Befehle.

```sh
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
node --experimental-strip-types --test tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/database.integration.mjs tests/core-game.integration.mjs tests/profiles.integration.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/core-game.browser.mjs tests/quality.browser.mjs tests/localized-routes.browser.mjs
```

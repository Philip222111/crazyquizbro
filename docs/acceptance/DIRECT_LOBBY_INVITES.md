# PLAY-09 · Direkte Lobby-Einladungen

[Auftrag und Kriterien](../requirements/TASK_DIRECT_LOBBY_INVITES.md) · 16. Dezember 2026 · Basis `main` bei `215f5bd`

## Vorgänger und Bedienung

Vor den Änderungen bestanden die beiden Durchläufe für RANK-02 mit dem Core-Integrationstest und dem vollständigen Core-Browserablauf. Die Ranglisten- und Profilentscheidungen bleiben unverändert.

Gastgeber einer offenen Unranked- oder Pyramiden-Lobby mit freien Plätzen öffnen „Freunde einladen“. Bei einem einzelnen Teilnehmer öffnet auch der freie Platz dieselbe Auswahl. Der Dialog lädt bestätigte Freunde, filtert nach Name oder @Benutzername und zeigt „Eingeladen“ nach erfolgreichem Versand auch beim erneuten Öffnen. Weitere Freunde können direkt im Dialog eingeladen werden. Der Empfänger wählt unter Freunde → Einladungen „Lobby beitreten“. Die geöffnete Freundeseite aktualisiert sich alle acht Sekunden. Es gibt keine externe Benachrichtigung und keine Platzreservierung.

## Umsetzung und Sicherheit

- PLAY-09a/d · Neu sind `apps/web/src/lobby/InviteFriends.tsx` und `invite-friends.css`. `Room.tsx` und `room.css` ersetzen den bisherigen Sprung zum Link. `match/TeamRoom.tsx`, `match/LobbyControls.tsx`, `quizshow/ShowLobby.tsx` und `quizshow/QuizshowPage.tsx` liefern den jeweiligen Raum. Sechs Kataloge in `i18n/locales` und die gemeinsame Gestaltung in `DESIGN.md` dokumentieren die Bedienung. Die Auswahl respektiert die Profilfreigabe und zeigt ein Initial ohne öffentliche Details.
- PLAY-09b · `packages/shared/src/game.ts`, `app/core-api.ts` und `app/Friends.tsx` unterscheiden Match- und Quizshow-Einladungen. Code und Link bleiben eigenständige Optionen. `apps/server/prisma/schema.prisma` und die additive Migration `202612160003_quizshow_invites` ergänzen eine Einladung pro Quizshow-Raum und Empfänger. Match-Lobbys verwenden die bestehende Tabelle. Der Posteingang liefert keinen Lobby-Code.
- PLAY-09c · Unter `apps/server/src/game` prüfen `core.controller.ts`, `lobby-invitations.ts` und `core-online.ts` beim Senden unter Sperre die Gastgeberrolle, offene Plätze, Freundschaft und Ausschlüsse. `quizshow.service.ts` prüft den privaten Beitritt über die Raum-ID gegen das eingeladene Konto und die bestehende Freundschaft. Ein Beitritt verbraucht die Einladung. Volle Lobbys räumen offene Einladungen auf. `core-social.ts` berücksichtigt Sperren und beendete Freundschaften, ohne unabhängige Revanchen beim Entfernen einer Freundschaft zurückzuziehen. `profiles/profiles.service.ts` entfernt die Einladungen bei Kontolöschung.

## Prüfstand

- Strikte Typprüfung, Lint, Server- und Web-Build bestanden. Der erste Server-Build meldete einen falschen Parametertyp für den lesenden Zugriff. Die Auswahl verwendet nun getrennte Lese- und Sperrfunktionen. Alle 77 Unit-Tests bestanden.
- 13 Integrationsprüfungen mit isoliertem PostgreSQL bestanden. Der Testlauf umfasst die 36 Migrationen, Profilverwaltung, Core-Spielablauf und Pyramide. Die Erweiterungen in `tests/core-game.integration.mjs` und `tests/quizshow.integration.mjs` prüfen unter anderem fehlende Rechte, offene Freundschaftsanfragen, doppelten Versand, Widerruf und den privaten Beitritt.
- `tests/core-game.browser.mjs` bestand mit zwei isolierten Konten in Chromium. Geprüft wurden Platz und Seitenknopf, Namenssuche, erneutes Öffnen, Einladungseingang, privater Pyramidenbeitritt, leere Liste nach dem Beitritt und die getrennten Link- und Codeaktionen. Die Auswahl blieb bei 320 Pixeln Breite in allen sechs Sprachen ohne horizontalen Überlauf. Escape gab den Fokus an die auslösende Taste zurück. Die Ansichten für Desktop und Mobilgerät wurden visuell geprüft.
- Die separate Prüfung der älteren Pyramiden- und Team-Lobbys bestand ebenfalls. Nach der Ergänzung der Kontolöschung und des Widerrufs liefen alle vier betroffenen Integrationsprüfungen erneut erfolgreich. Auch die zusätzlichen Browserprüfungen für die Freundeseite und den Kaltstart bestanden.
- GitHub Actions bleiben gemäss Projektvorgabe pausiert. Es wurden keine Einladungen an echte Spieler gesendet. Die Veröffentlichung benötigt die Migration und den aktualisierten Server.

## Lokal nachvollziehen

Mit isolierter Testdatenbank, Redis und privatem Testbestand in `BALANCED_BANK_TEST_ROOT` ausführen. Für den manuellen Test zwei befreundete Testkonten in getrennten Browserprofilen verwenden. Mit dem ersten eine private Lobby öffnen, das zweite einladen und dort unter Freunde → Einladungen beitreten.

```sh
corepack pnpm build:base
corepack pnpm --filter @mindclash/web run build:app
corepack pnpm typecheck
corepack pnpm lint
node --experimental-strip-types --test tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/database.integration.mjs tests/profiles.integration.mjs tests/core-game.integration.mjs tests/core-pyramid-teams.integration.mjs tests/quizshow.integration.mjs
node --env-file=.env --test --test-concurrency=1 tests/core-game.browser.mjs tests/friends.browser.mjs tests/quality.browser.mjs
corepack pnpm dev
```

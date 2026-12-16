# PLAY-06 · Mehrspieler-Lobbys

[Auftrag](../requirements/TASK_MULTIPLAYER_LOBBY.md) vom 16. Dezember 2026. Grundlage ist main bei ef29377 einschliesslich FRIENDS-01 und PLAY-05. Vor der Änderung bestanden fünf Prüfungen für die Spielauswahl, das Mehrspielermenü, den Kernablauf, Teams und die Quizshow.

## Spielablauf und Grenzen

- Pyramide bietet private und öffentliche Räume mit Fragensprache, aktualisierbarem Verzeichnis, Code und Einladungslink. Die Sichtbarkeit startet privat und lässt sich schon beim Erstellen wählen. Der Host verwaltet die Regeln und startet die Partie. Alle sehen die tatsächliche Verbindung. Zurück führt zur Auswahl, der Platz bleibt zur Wiederaufnahme erhalten.
- Unranked erlaubt private Teams, direkte Freundeseinladungen, Codes, Links und öffentliche Spielersuche. In der Pyramide nutzen Freunde Code oder Link, die bestehenden direkten Freundeseinladungen gehören zum Teamspiel.
- Ranked verwendet die gewertete Suche. Ein privater Code führt ausdrücklich zu Unranked. Gewertete Gegner werden weiterhin vom Server zugeteilt. Für Training bleibt der Bot-Einstieg erhalten.
- Bei Einladungen können zehnstellige Codes oder vollständige Links vom eigenen Ursprung eingefügt werden. Ungültige Formate und Links zum falschen Modus werden vor dem Absenden abgefangen. Bei blockierter Zwischenablage bleibt der Text manuell kopierbar.
- Der Warteraum übernimmt pro Teilnehmer den Profilnamen, das Profilbild und die angelegte Kleidung. Für die Pyramide bleiben die im Raum gewählten Namen und Bilder gültig. Die Krone kennzeichnet den Gastgeber. Die Teamansicht zählt bereite Plätze, die Quizshow zählt Verbindungen. Punktevergleiche beginnen erst nach der Vorbereitung.

## Dateien und Sicherheit

Die gemeinsamen Komponenten und Stile in `apps/web/src/lobby/`, `match/TeamRoom.tsx` und die eigene Illustration `public/art/lobby-choices.webp` ergänzen `app/OnlinePlay`, `match/{MatchPage,MatchPanels,LobbyControls}`, `quizshow/{PyramidEntry,QuizshowPage,ShowLobby,api}` und sechs Sprachdateien. [DESIGN.md](../../DESIGN.md) sowie der Anforderungskatalog beschreiben die verbindlichen Regeln.

Die Verträge unter `packages/shared/src/{game,quizshow}.ts` enthalten optionale Angaben für den Warteraum. `apps/server/src/game/{presentation,shop,quizshow.service,quizshow.controller}.ts` lesen die ausgerüsteten Artikel der sichtbaren Teilnehmer gesammelt und prüfen Kauf und Slot. Guthaben, Kaufhistorie und interne Konto-IDs sind kein Bestandteil dieser Erweiterung. Der Server prüft Beitritt, Kapazität, Rollen und Start. Keine neue Migration oder Änderung der Punkteberechnung.

## Prüfung

- Build, Typprüfung und ESLint erfolgreich. Die Unit-Suite ergab 76 bestandene Tests. Ein Test für den privaten Fragenentwurf wurde übersprungen.
- Die drei Integrationstests für Core, Teams und Quizshow bestanden mit isolierten PostgreSQL-Schemas.
- [Chromium mit zwei Testkonten](../../tests/core-game.browser.mjs) prüft unterschiedliche Namen, Avatarfarben, ausgerüstete Anzüge, Gastgeberrolle, Codeformat, Links, Fokus, Teilen, Sichtbarkeit, Bereitschaft und Matchstart. Der Pyramiden-Einstieg wurde in allen sechs Sprachen geprüft. Die Ansichten bei 320, 390 und 1366 Pixeln ergänzen die bestehenden Browserprüfungen.
- Die Browserprüfungen für Freundesmenü, Galerie, Navigation, Kaltstart und mehrsprachiges Ranked sowie fünf zusätzliche Integrationstests für die Fragenauswahl bestanden. Der erste Regressionstest der Matchansicht meldete einen fehlenden Punktgleichstand in der bisherigen Referenzvorbereitung. Der Punktevergleich wird jetzt nur in den neuen Teamwarteräumen ausgeblendet. Nach der Korrektur bestanden der erneute Build, Lint, Lobby-, Ranked- und Matchtest. Die separate Matchprüfung meldete 13 Breiten und keine axe-Verstösse.
- Keine Testpartien oder Freundeseinladungen auf dem Produktionssystem. Keine Prüfung auf physischen Mobilgeräten oder mit einem Screenreader. GitHub Actions blieben ausgesetzt. Die Produktionsprüfung nach dem Push wird im Abschlussbericht festgehalten.

## Lokal prüfen

Mit den isolierten Diensten aus dem [README](../../README.md) und Node 22 zuerst `corepack pnpm build` und `corepack pnpm test:core` ausführen. Für die interaktive Prüfung `CORE_MULTIPLAYER_ENABLED=true` und `TRAINING_ENABLED=true` in der lokalen Testumgebung setzen, `corepack pnpm dev` starten und `/play` in zwei getrennten Sitzungen öffnen. Bilder der Testkonten werden bei gesetztem `LOBBY_SHOTS` ausserhalb des Repositorys gespeichert.

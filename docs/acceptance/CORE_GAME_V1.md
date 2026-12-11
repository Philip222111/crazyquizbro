# Core Game V1.0

Die Umsetzung baut auf dem Gaming-Redesign bei `d468802` auf. Vor Beginn bestanden 61 Unit-Tests. Das Arena- und Atlasmotiv, die vorhandene Typografie, Farbthemen sowie die Darstellung des Match-Fokusmodus werden für die reduzierte Oberfläche weiterverwendet. [Redesign-Abnahme](GAMING_REDESIGN.md) · [Auftrag mit Kennungen](../requirements/TASK_CORE_GAME_V1.md)

## Spielabläufe

- **Start und Spielen.** Start, Spielen, Wissenswelten, Rangliste und Freunde bilden das Hauptmenü. Rangliste und Freunde erscheinen, sobald die Serverfunktion freigegeben ist. Profil, Einstellungen und die verfügbare Administration bleiben im Kontomenü erreichbar. Die Startseite zeigt echten Fortschritt nach absolvierten Matches.
- **Solo und Training.** Je ein Themenfilter, 5, 10 oder 20 Fragen, drei Stufen, 15 Sekunden pro Frage und Standard-Punkte. Das Formular prüft den Bestand automatisch und speichert die letzte Auswahl je Konto und Modus im aktuellen Browser. Für ein Training mit ein bis drei Bots wählt der Server die Persönlichkeiten automatisch. Beide Modi starten die Vorbereitung direkt.
- **Auswahl der Fragen.** Einfach verwendet EASY. Normal mischt EASY und MEDIUM. Schwierig mischt HARD und EXPERT. Unranked und Ranked verwenden zehn Fragen in Normal. Ranked spielt immer 1 gegen 1. Unranked sucht Gruppen der gewählten Grösse von zwei bis vier und bietet private Lobbys mit Code oder persönlicher Einladung.
- **Rangliste und Rückkampf.** Ranked sucht in der Kontosprache und innerhalb von 250 Elo-Punkten. Eine Suche läuft drei Minuten. Das Rating startet bei 1000 mit K-Faktor 32. Divisionen folgen den fünf Dreiergruppen Bronze bis Diamant, danach Master und Mindmaster. Die Rangliste zeigt bis zu 100 öffentliche Profile und das angemeldete Konto sieht seine eigene globale Platzierung. Rückkämpfe starten als private Unranked-Lobby. Ein weiteres gewertetes Duell läuft über die erneute Ranked-Suche.
- **Wissenswelten und Profil.** Der Kartenkatalog lädt aktive Themen aus dem Backend. Suche, Favoriten und thematischer Einstieg verwenden denselben Katalog. Profil, Avatar, Banner, Kurzbeschreibung, Rang, Rating, Matchbilanz, Genauigkeit, beste Kategorien und bis zu zwanzig letzte Resultate stehen im Konto zur Verfügung. Die Einstellungen bündeln die Bedienung in fünf Reitern.
- **Freunde.** Verifizierte Konten können nach Spielern suchen, Anfragen annehmen oder entfernen, Freunde aus einer privaten Lobby einladen sowie Spieler blockieren und melden. Öffentliche Profile unterstützen die Präfixsuche. Private Konten lassen sich mit dem genauen Benutzernamen finden. Profildetails folgen der bestehenden Sichtbarkeit.

## Technik und Sicherheit

Die Spiellogik bleibt im gemeinsamen Matchsystem. Online-Suchen, Lobby-Beitritte und Sozialaktionen verwenden eine transaktionale Datenbanksperre für konkurrierende Änderungen. Der Server prüft die verifizierte Sitzung, den Origin, Ratenbegrenzungen, Mitgliedschaft, Lobbygrösse und Blockierungen. Die Migration ergänzt sechs Tabellen und aktualisiert die Versionsprüfung für Ranked-Fragen. Die Antworten werden nach Freigabe für die jeweilige Sprache eingefroren und erst nach der Runde angezeigt. Rating und Resultat werden in derselben Transaktion geschrieben. Account-Export und Löschung berücksichtigen die neuen persönlichen Multiplayer-Daten.

Die neue Oberfläche liegt vorwiegend unter `apps/web/src/app/Core*` und `apps/web/src/match/LobbyControls.tsx`. Server-Endpunkte stehen unter `apps/server/src/game/core*.ts`. Die bisherige Trainingsoberfläche ist als Entwicklungsvorschau erhalten. Die Implementierungen der Galaxie, Bot-Persönlichkeiten, erweiterten Trainingseinstellungen und redaktionellen Funktionen bleiben im Repository. [Migration](../../apps/server/prisma/migrations/202612110001_core_game/migration.sql)

## Prüfungen

- Der Core-Integrationstest spielt private und gewertete Matches vollständig durch. Er prüft den Beitrittscode, Einladungen, idempotente Lobby-Erstellung, einen blockierten Beitrittsversuch, CSRF, Rating, die Matchhistorie, Datenschutz und die Sprach- und Ratinggrenzen der Suche. [Integrationstest](../../tests/core-game.integration.mjs)
- Der Core-Browsertest prüft auf Desktop und Handy die Navigation, vorhandene Motive, Favoriten, thematischen Direktstart, 3 Bot-Gegner, gespeicherte Auswahl, Tastatureinstellung und eine private Lobby-Einladung bis zum Spielstart. Der Axe-Scan der Startseite meldete null Verstösse für die geprüften WCAG-2-A/AA-Regeln. [Browsertest](../../tests/core-game.browser.mjs)
- Typprüfung, Lint, Produktionsbuild und der Build-Test für den Vercel-Befehl waren erfolgreich. Die separate Browserprüfung für Navigation und Sprachwechsel bestand beide Tests. Der sequenzielle Sammellauf bestand 85 von 86 Fällen, darunter die Spiel- und Punkte-Engine, Kontolöschung, Profile, Training, Wiederverbindung im Match und die lokalisierten Routen in sechs Sprachen. Der verbleibende Core-Browsertest prüfte die Reiternamen vor dem Laden der deutschen Sprachfassung. Danach wartete er auf den lokalisierten Reiter. Der erneute vollständige Core-Lauf bestand beide Tests.
- In der lokalen Entwicklungsdatenbank wurde die Migration auf bestehende Daten angewandt. Davor und danach waren ein Konto, ein Match und 105 publizierte de-CH-Fragen vorhanden. Die Startseite wurde anschliessend auf der laufenden lokalen Instanz geprüft. Die vier Modi und fünf Reiter waren verfügbar.

## Lokal starten

Nach der Einrichtung der Entwicklungsdienste in der privaten `.env` `TRAINING_ENABLED=true` und `CORE_MULTIPLAYER_ENABLED=true` setzen. Die lokale Migration mit `corepack pnpm db:migrate` anwenden. Mit `corepack pnpm dev` starten und [MINDCLASH](http://localhost:5173/) öffnen. `corepack pnpm test:core` verwendet die isolierten Prüfdienste und einen zuvor erstellten Server-Build.

Regulär sind aktuell 105 veröffentlichte Fragen in de-CH verfügbar. Für Matches in weiteren Sprachen sind dort separat freigegebene Fassungen nötig. Die Anmeldung und der Fragenbestand der öffentlichen Vercel-Vorschau hängen vom dort konfigurierten Backend ab.

Die historischen Screenshot- und Browser-Spezifikationen für die früheren Dashboard-, Galaxie-, Profil- und Trainingsoberflächen wurden in dieser Abnahme nicht erneut ausgeführt. Die aktiven V1.0-Abläufe decken die aktualisierten Navigations-, Sprach-, Match- und Core-Spezifikationen ab.

## Kompakte Spieleroberfläche

CORE-10 folgt auf den bestandenen V1.0-Stand `12ffcbe`. Auf der Startseite stehen die vier Moduskarten neben dem Arena-Einstieg. Auf einem Desktop mit 1440 × 900 Pixeln sank die Höhe der Arena im Gastzustand von etwa 451 auf 363 Pixel. Die erste Bildschirmansicht zeigt alle vier Spielmodi und alle sechs hervorgehobenen Wissenswelten. Auf schmalen Geräten ordnen sich die Modi in zwei Spalten. Die Wissenswelten verwenden kürzere Karten. Themenstart und Favorit liegen auf der Detailseite beim Titel. Die Spielkonfiguration sitzt auf breiten Fenstern neben der Modusauswahl. Der Kontozugang und die seitliche Navigation benötigen weniger Platz.

Die Anpassung betrifft die Spieleransichten in `apps/web/src/app`, die Vorschau der Wissenswelten in `apps/web/src/dashboard/KnowledgeDiscovery.tsx` und die Browserprüfung in `tests/core-game.browser.mjs`. Die Oberfläche verwendet die vorhandenen Arena- und Atlasbilder, Barlow Condensed sowie die bestehenden Themenfarben und Einstellungswerte.

Der Core-Integrations- und Browsertest bestand vor und nach der Änderung. Die Browserprüfung verifiziert die parallele Anordnung auf dem Desktop, die Moduskarten bei 320 Pixeln, Suche, Favoriten und den Start eines thematischen Spiels. Für den Einstellungswechsel nutzt sie das Kontomenü in derselben Browsersitzung. Dadurch entfällt die zeitabhängige Prüfung beim Wechsel zwischen Gast- und Kontosprache nach dem Laden der Seite. Typprüfung, Lint, Produktionsbuild, Navigation und Sprachwechsel wurden geprüft. Die zusätzliche lokale Prüfung in Chromium umfasste 320, 390, 1024, 1440 und 1920 Pixel in Hell und Dunkel. Die geprüften Seiten hatten keinen horizontalen Überlauf. Axe meldete in den fünf geprüften Kombinationen keine Verstösse für WCAG-2-A/AA.

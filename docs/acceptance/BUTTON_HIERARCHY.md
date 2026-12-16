# PLAY-08 · Button-Hierarchie im gesamten Spiel

[Auftrag](../requirements/TASK_BUTTON_HIERARCHY.md) · [Gestaltungsregeln](../../DESIGN.md) · 16. Dezember 2026

## Vorgänger und Umfang

Für [PLAY-07](LOBBY_SETTINGS.md) auf `b26cce0` bestanden vor dem Umbau alle sieben Prüfungen aus Designsystem, Modusauswahl, Freunden, Spielablauf und mehrsprachiger Pyramide. Render bestätigte nach zwei abgebrochenen Startversuchen mit Prisma P1002 den erneuten Rollout von `b26cce0` als live. Die öffentliche Bereitschaftsprüfung meldete Datenbank und Redis verfügbar.

Für PLAY-08 erhalten Start, Anmeldung, Lobby, Training, Wissenswelten, Freundesliste, Shop und Ergebnisse gemeinsame Aktionsstile. Der Ranglistenwechsel nutzt dieselbe violette Auswahlleiste wie der Shop. Die vier Spielmodi behalten ihre Motivfarben. Der Shopfilter für bezahlbare Artikel bleibt eine native Checkbox und sieht wie ein Schalter aus. Der Themenkopf fasst Name und Aktionen zusammen. Die leere Rangliste verlinkt zum gewerteten Spiel.

Die Lobby priorisiert mit eingegebenem Code den Beitritt. Erst die vorhandene Validierung lässt den Beitritt zu. Die Ergebnisaktionen stehen beim Punktestand und vor der Statistik. „Spielmodi“ führt nach `/play`. Bei Ranked bleibt die erneute Suche vorrangig, der ungewertete Rückkampf zweitrangig. Bei der Pyramide behält der Host das Recht zur Revanche. Auch die beiden Solo-Voreinstellungen verwenden jetzt die vorhandene serverseitig geprüfte Wiederholung. Die Serverlogik für Berechtigungen, Fragen, Zeit, Punkte und Käufe blieb unverändert. Keine Migration, keine neuen Abhängigkeiten oder produktiven Testdaten.

## Dateien

- Neu unter `apps/web/src` sind `app/SignInActions.tsx` und `match/MatchReward.tsx`. Geändert wurden `design-system/{components,tokens}.css` und `components/ui.tsx`.
- Unter `app` wurden CoreOnlinePages, CorePlay, CoreWorlds, FlightDeck, Friends, ModeGallery, OnlinePlay, Shop sowie die Stile core, flight, friends, mode-gallery, navigation, play-art und shop angepasst.
- Weitere Änderungen betreffen AccountPanel, PlayerWidgets, ProfilePage, Entry, LobbyControls, MatchPage, MatchPanels, TeamRoom, PyramidEntry, ShowArena, UniverseControls sowie die zugehörigen Dashboard-, Lobby-, Match-, Quizshow-, Trainings- und Katalogstile.
- Neu ist `tests/action-style.mjs`. Ergänzt wurden die Browsertests für core-game, friends, play-gallery, shop, solo-presets und training. Die Dokumentation umfasst DESIGN.md, Auftrag, Index, Anforderungsmatrix und diese Abnahme.

## Prüfergebnisse

- Build, Typprüfung, ESLint und 77 Unit-Tests bestanden. Der zusätzliche Inhaltscheck lief mit lokalem Datenpfad. Ein fehlender Icon-Import wurde vor der Schlussprüfung korrigiert.
- Acht Tests aus Designsystem, Freunden, Navigation, Modusauswahl, Pyramidenübersetzung und Shop bestanden. Zusätzlich bestanden der Kaltstart, der vollständige Spielablauf mit zwei Konten, das Bot-Duell mit Wiederholung und die Solo-Partien in sechs Sprachen. Die Messung der Schaltflächen wartet auf das Ende des Farbwechsels. Ein Zeitfehler bei der Antwortbestätigung unter paralleler Last trat im separaten erneuten Lauf nicht auf.
- Chromium prüfte unter anderem Hell- und Dunkelmodus, Tastatur, reduzierte Bewegung, Mobilansichten ab 320 px und ausgewählte Kontraste mittels axe und berechneter Stile. Die Solo-Gäste spielten je fünf Fragen. Auf 1440 × 860 lag die Wiederholung im sichtbaren Bereich. Auf 390 px brachen die Aktionen untereinander um. Ein Gast startete eine weitere Partie mit neuer Match-ID.
- Separater Altfehler in `tests/universe.browser.mjs:85`. Der Test wartet sowohl vor als auch nach PLAY-08 auf die leere Galaxie von UniversePage, während `/universe` CoreWorlds lädt. Gegenprobe mit dem unveränderten Web-Stand aus `b26cce0` und derselben lokalen Testumgebung. Die aktuelle Route ist in core-game mit Suche, Filter, Detailansicht und Spielstart geprüft. Der alte Test blieb unverändert. Andere Browser-Engines und physische Mobilgeräte wurden nicht geprüft.

## Lokal starten und prüfen

Nur mit isolierter Testdatenbank und den lokalen Testdiensten arbeiten. Mit `corepack pnpm dev` und aktivierten Trainings- und Multiplayer-Funktionen starten. In zwei Testsitzungen über `/play` eine Lobby erstellen und per Code beitreten. Zusätzlich in Training fünf Fragen spielen, Wiederholung starten und im Shop den Guthabenfilter umschalten.

```sh
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
node --experimental-strip-types --test tests/*.test.mjs
node --env-file=.env --experimental-strip-types --test --test-concurrency=1 tests/design-system.browser.mjs tests/friends.browser.mjs tests/navigation.browser.mjs tests/play-gallery.browser.mjs tests/pyramid-languages.integration.mjs tests/shop.browser.mjs tests/quality.browser.mjs tests/core-game.browser.mjs tests/solo-presets.browser.mjs tests/training.browser.mjs
```

Für den optionalen Unit-Test der privaten Kurztexte muss `BALANCED_BANK_TEST_ROOT` auf den lokalen Entwurf mit dem Unterordner `worlds` zeigen. GitHub Actions blieben gemäss Projektvorgabe ausgesetzt.

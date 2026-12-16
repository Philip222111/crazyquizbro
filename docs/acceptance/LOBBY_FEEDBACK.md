# HUB-01 bis HUB-06 · Persönliche Lobby und Quizauflösung

15. Dezember 2026 · [Auftrag und Kennungen](../requirements/TASK_LOBBY_FEEDBACK.md) · [Matrix](../requirements/REQUIREMENTS_MATRIX.md)

**ABGESCHLOSSEN für die sechs technischen Änderungen.** Die fachliche Beurteilung und Veröffentlichung der privaten Entwürfe ist ein eigener Vorgang. Ausgangspunkt auf `feat/final-green-19-2-f` war der mit dem Remote abgeglichene Stand `6694062`. Die drei Prüfungen des Vorgängers ENV-01 bis ENV-04, Navigation und die drei Match-UI-Einheitstests bestanden vor den Änderungen. Beim ersten Aufruf des Match-Tests fehlte die Node-Option `--experimental-strip-types`. Der korrigierte Aufruf bestand.

## Umsetzung und Auswirkungen

- HUB-01 · Die Startlobby zeigt Nova mit aktueller Ausrüstung, Inventar, Namen, Fortschritt bzw. Gastresultat und Schnellstart, abhängig von Sitzung und verfügbaren Funktionen. Welten und Modi bleiben über die Navigation erreichbar. Geändert wurden CoreHome, FlightDeck, LaunchSite, flight.css und environment.css.
- HUB-02 · Orbit.tsx entfällt. CorePlay, CoreOnlinePages, OnlinePlay, play-art.css und gaming.tsx zeigen das Rangwappen oder gekreuzte Schwerter und darunter Matches, Siege und Genauigkeit. Mindmaster hat ein eigenes Wappen. Ohne Rang erscheint ein neutrales Schild, als Gast ein Anmeldehinweis. core-rating.ts errechnet die Gesamtwerte und beide Moduswerte gemeinsam aus abgeschlossenen Partien des Kontos. Der gemeinsame Spielvertrag game.ts wurde erweitert. Keine Änderung an Wertung oder Datenbankschema.
- HUB-03 · auth.ts im gemeinsamen Paket setzt die Mindestlänge bei Vergabe und Änderung auf acht Zeichen. Sieben Zeichen werden abgewiesen. Kürzere Passwörter sind leichter zu erraten. Bestehende Passwörter, Faktoren und Zugangskontrollen blieben unverändert.
- HUB-04 · settings/display.ts, SettingsOptions, Page und MatchPage verwenden vorläufig nur die dunkle Darstellung, auch bei alter Auswahl Hell oder System. Qualität, Bewegung und Hintergrund bleiben einstellbar.
- HUB-05 · PuzzleText.tsx und puzzle-text.css zeichnen gefüllte und leere Felder, Rauten und das Reihenfolgezeichen als beschriftete SVGs. Die Quadrate in den Bildbelegen sind Teile der Rätsel. Die Reihen bleiben zusammen. QuestionScreen, AnswerReview und ShowArena verwenden dieselbe Darstellung.
- HUB-06 · QuestionScreen und match.css führen Status, richtige Option und Erklärung in einem Bereich zusammen. Der Rückblick behält den ausführlichen Lösungsweg. briefExplanation.ts formt den bereits freigegebenen Beleg passend zur Aufgabe und Sprache um. Beispiele sind die durchlässigen Positionen einer Maske, Zwischenschritte, Zeitfolgen, Fakten und Rechenwege. Weitere Kurztexte stammen aus der vorhandenen Erklärung. Keine externen Aufrufe und keine neuen Sachbehauptungen aus einer separaten Wissensquelle. Die sechs Sprachkataloge enthalten die zusätzlichen Oberflächen- und Symboltexte. reads.ts, duel-languages.ts, quizshow.service.ts und die Verträge game.ts und quizshow.ts liefern die konkrete Fragensprache für die Auflösung, auch im mehrsprachigen Duell. Die Lösung bleibt bis zur serverseitigen Auswertung gesperrt.

## Prüfungen

- TypeScript für Shared, Server und Web, Vite-Produktionsbuild mit `corepack pnpm --filter @mindclash/web run build:app` und `corepack pnpm lint` bestanden.
- Integration der Spielstatistik 1/1, Konto im Browser und in der Integration 4/4, Navigation 1/1. Geprüft wurden u. a. Passwortgrenzen, Anmeldung, Zurücksetzen, isolierte Konten, frühere Anzeigeeinstellungen und reduzierte Bewegung.
- Core-Spiel, Englisch-Portugiesisch-Duell, Sprachwechsel, Match mit Wiederherstellung und Quizshow 5/5. Kontrolliert wurden auch verfrühte Lösungsanzeige, Tastatur und die getrennten Zusammenfassungen. Manuelle Sichtprüfung in Chromium mit Desktop- und Mobilabmessungen, darunter 390 × 844 für das Maskenrätsel.
- Kombinierter Lauf von Designsystem, Umgebungen, sechs Sprachrouten, Spiellogik, Match-UI, Erklärungen, Maskenrätsel, Shop und Vollbestand zunächst 27/30. Der Designsystemtest erwartete neun Wappen. Für Mindmaster kam eine zehnte, eigenständige Silhouette dazu. Die beiden Backend-Starts für Englisch und Spanisch scheiterten mit einer temporären Windows-Dateisperre in NestJS (EBUSY). Alle drei Nachprüfungen bestanden. Die Gastprüfung umfasste fünf Runden, Münzen, Kauf und Rückkehr in die Lobby. Die Vollvorschau meldete je 1’000 Fragen in 24 Welten pro Sprache.
- Der Test für deutsche Ordnungszahlen deckte eine abgeschnittene Jahrhundertangabe auf. Die Satztrennung wurde korrigiert. Der abschliessende Test für kurze Erklärungen bestand mit privatem Bestand 5/5. Genau 24’000 Texte für jede der sechs Sprachen waren nicht leer, enthielten kein `undefined` und hatten maximal 180 Zeichen. Das prüft weder jede Formulierung noch die fachliche Richtigkeit. Vorhandene Belege liefern teils nur knappe Angaben. Es gab keine manuelle Einzelredaktion der 144’000 Texte.
- Die letzte Wiederholung für Match, Masken, Spiellogik, Kurztexte und Vollbestand ergab 12/13 beim ersten Versuch und 1/1 nach einer weiteren NestJS-Dateisperre beim Backend-Start. Die abschliessende Matchprüfung umfasste 13 Breiten und meldete keine axe-Verstösse in den geprüften Zuständen.
- Neue Tests sind `brief-explanation.test.mjs` und `puzzle-feedback.browser.mjs`. Die bestehenden Browser- und Integrationstests für auth, core-game, design-system, environments, localized-routes und navigation wurden angepasst.
- DESIGN.md, Anforderungsindex, Matrix, Originalauftrag, Task-Datei und dieser Prüfbericht dokumentieren die Änderung. Keine privaten Fragepakete, personenbezogenen Daten oder Zugangsdaten eingecheckt.

## Lokal starten und nachprüfen

Mit den lokalen Diensten und der vorhandenen Umgebung startet `corepack pnpm dev` die reguläre App unter http://localhost:5173/. Für den vollständigen isolierten Bestand gilt die [Anleitung der Bankprüfung](BALANCED_BANK.md). In diesem Lauf wurde Port 5182 verwendet, damit die alte Vorschau auf 5181 und ihre Sitzungen erhalten bleiben. Die neue Testvorschau läuft unter http://127.0.0.1:5182/. Für die nachstehenden Prüfungen muss die Vollvorschau laufen.

```powershell
$env:WORLD_PREVIEW_FULL = "1"
$env:WORLD_PREVIEW_PORT = "5182"
$env:BALANCED_BANK_TEST_ROOT = (Resolve-Path ../mindclash-content/world-bank-balanced-2026-12-14).Path
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/brief-explanation.test.mjs tests/puzzle-feedback.browser.mjs tests/world-bank-full.browser.mjs
```

In der Lobby den Schnellstart mit der Tastatur öffnen. Über Spielen beide Online-Modi mit einem Testkonto vergleichen. Über die Wissenswelten eine Runde zu optischen Täuschungen starten und eine Antwort abgeben. Die Erklärung erscheint einmal und erst nach Freigabe.

**Grenzen.** Bei parallel laufenden Browserprüfungen lieferte der erste Katalogabruf im grossen Testbestand gelegentlich HTTP 500 nahe dem Datenbank-Zeitlimit. Für die isolierte Testvorschau wurde ein temporärer abdeckender Index auf QuestionOption für questionId und isCorrect angelegt und die Statistik aktualisiert. Weitere Prüfungen bestanden. Das ist keine dauerhafte Migration. Keine produktiven Daten geändert. Keine vollständige Lastprüfung oder physischen Mobilgeräte und keine anderen Browser-Engines in diesem Lauf. Gezielt lokale Tests des Auftrags, keine vollständige projektweite Testsuite und gemäss Vorgabe keine GitHub Actions.

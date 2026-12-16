# MC-009-R7 · Hangar und offene Arbeiten

14. Dezember 2026 · [Auftrag](../requirements/TASK_LOBBY_3D.md) · **Lobby ABGESCHLOSSEN** · Ausgangspunkt 13e5ced auf feat/final-green-19-2-f mit origin abgeglichen.

## Shop und Vorgängerprüfung

[Shop](SHOP.md) im Code inklusive 98 Extras in neun Bereichen, drei Basisanzügen, Anprobe, Inventar und Kauf mit erspielten Coins. Die reguläre lokale Datenbank enthält die Migration 202612140005_cosmetic_shop. GET /api/v1/play/shop auf Port 3000 liefert weiterhin 404 RESOURCE_NOT_FOUND. Der vorherige Neustart wurde von der automatischen Ausführungsprüfung blockiert. Beim nächsten sauberen Start mit `corepack pnpm dev` auf [5173](http://localhost:5173/shop) die Route nachprüfen. Bis dahin [Testlobby](http://127.0.0.1:5176/) und [Testshop](http://127.0.0.1:5176/shop) nur mit Testdaten nutzen. Eigenes Testkonto oder Gast, getrennte Datenbank und simulierte Fragenfreigaben. Kein Übertrag erspielter Gegenstände. Echtgeld bleibt auftragsgemäss Vorschau.

## Offene Punkte der Analyse

Abgleich der [Gesamtprüfung](APP_AUDIT_2026_12_14.md) mit [Reihenfolge](../requirements/TASK_ORDERED_IMPROVEMENTS.md) und späteren Abnahmen. Kein neuer Kompletttest.

**Erledigt** [QA-02](WORLD_PLAY.md) ermöglicht fünf englische Fragen in allen 24 Hauptwelten durch zusätzliche Zuordnung vorhandener Fragen. Verfügbarkeiten, Filter, Rückweg aus leeren Unterthemen und Begrenzung der Rundenlänge sind eingebaut. Der Datenbanktest prüft Tabellennamen, die Überschriftenfolge der Übersicht wurde korrigiert. Gasttraining, frühe Auflösung und persönliche Lobby sind vorhanden.

| Paket | Restarbeit |
| --- | --- |
| [QA-03](WORLD_REVIEW.md) · blockiert | Erneut gezählt wurden regulär 5’299 englische und 105 deutsche Veröffentlichungen. Deutsch deckt vier Welten ab, fr/it/es/pt jeweils keine. 63 der 96 Unterthemen waren beim Audit leer. Nur Gaming erreicht regulär 1’000. Im separaten Prüfpaket stehen 18’671 eigenständige Kandidaten in sechs Fassungen. 17 Welten haben 1’000, Sprachen 999, Essen 382, Mystery 139, Mathematik 71, Kuriositäten 29, Handwerk 26, Logik 25. Bis exakt 24’000 fehlen 5’329. Quellen, Rechte, Fakten und Übersetzungen prüfen, pro Sprachrevision autorisiert freigeben und veröffentlichen. Pakete nicht addieren. |
| QA-04 | Erklärungen statt Wiederholung der Antwort, plausible falsche Optionen, vier ähnliche englische Paare mit einem möglichen Lösungskonflikt prüfen. Meldeweg für Wortlaut, Aktualität, Übersetzung und Lösung. |
| QA-05 | Fünf Fragen direkt als Gast starten, Regeln und Dauer vorab zeigen, Themen und Unterthemen auffüllen, Sprachwahl, Favoriten und Weiterspielen verbessern. |
| QA-06 | Online-Wiederholungen vermeiden, Themen fair mischen, zwei gegen vier Optionen und Zeitbonus bei langen Texten prüfen. Zeitfreies Solotraining und Kennzeichnung simulierter Bot-Zeiten. |
| QA-07 | Testuhr und Hintergrundprozesse trennen, Windows-Dateisperren untersuchen, zusammenhängenden grünen Gesamtlauf nachweisen. Browser, Mobilgeräte, Screenreader, Verbindungsverlust, Wiederverbindung und Last prüfen. |
| QA-08 | Auf kleinen Displays Startbutton und Auflösung im Blick halten, Teilnehmerliste einklappen, Antwortstatus, Countdown, Fokus und Ansagen prüfen. |
| QA-09 | Eigene Fehler mit Wahl, Lösung und Begründung nach Freigabe nachlesen, gezielt wiederholen, Punkteberechnung und Bestleistung zeigen. |
| QA-10 | Ton und Animation für Antwort, Führungswechsel, Combo und Ergebnis mit ruhiger Alternative. |
| QA-11 | Lernfortschritt pro Welt, Empfehlungen, Ziele und Wochenrückblick. Zweite Runde, Fehlertraining und Wiederkehr auswerten. |
| QA-12 | Daily Clash mit fünf gemeinsamen Tagesfragen je Sprache und teilbarem Ergebnis ohne Lösungen. |
| QA-13 | Zeitversetzte Freundesduelle mit identischen Fragen und getrennten Antworten. |
| QA-14 | Rangänderung erklären, Wartezeiten messen, Alternativen anbieten, Abbrüche und wiederholte Paarungen prüfen. Unranked mit Themenwahl und Sonderregeln erproben. |
| QA-15 | Blitz und Survival umsetzen und balancieren. |
| QA-16 | Bild- und Audiofragen mit Nutzungsrechten und zugänglichen Alternativen. |
| QA-17 | Pyramide mit kuratierten Expertenfragen, deutlicheren Stufen, Joker-Effekten und persönlichem Rekord ausbauen. |

Vor öffentlichem Betrieb bleiben insbesondere Rechte- und Datenschutzprüfung, Betriebsnachweise für TLS, Mail, Datenbank, Redis, Wiederherstellung und Monitoring, externe Sicherheits- und Lastprüfung sowie Integration über den Pull Request. Vollständigkeit gegenüber dem aktuellen OpenTDB-Bestand nicht verifiziert.

## Umsetzung und Nachweise

[Hangar.tsx](../../apps/web/src/app/Hangar.tsx) zeichnet Fensterrahmen, Stadt, Licht und Plattform. LaunchSite.tsx und flight.css schichten die SVG-Ebenen über einem perspektivischen CSS-Boden. FlightDeck.tsx steuert die Mausparallaxe. Pilot.tsx verwendet radiale Beleuchtung und richtet die Schuhe unten aus. Kein frei drehbares Modell. Keine neuen Abhängigkeiten, Datenzugriffe, Kontoänderungen oder Gameplay-Effekte.

- [Kernspiel in Chromium](../../tests/core-game.browser.mjs) vorher 1/1, nachher 1/1 mit zusätzlicher Prüfung von Bodenmatrix, Plattform und Pilot. [Shop](../../tests/shop.browser.mjs) 1/1 mit fünf Gastfragen, 98 Anproben, Kauf, Neuladen und Krone in der Lobby. Isolierte Daten wie im [Shopbericht](SHOP.md).
- ESLint und Web-Build inklusive Typprüfung erfolgreich. 67/67 Unit-Tests. Lokal mit `corepack pnpm lint`, `corepack pnpm --filter @mindclash/web run build:app` und `node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/*.test.mjs` nachprüfen. Kernspiel mit eingerichtetem Teststack und TEST_DATABASE_URL über `node --experimental-strip-types --env-file=.env --test tests/core-game.browser.mjs`.
- Chromium en/de/fr/it/es/pt bei 320, 375 (125 % Schrift), 768, 1024 und 1440 px ohne Dokumentüberlauf oder Überschneidung von Infobereich und Anzugwahl. Tastaturwechsel über Neuladen erhalten. Axe bei 320 px ohne Meldungen. Sichtkontrolle 320 und 1280. Gegenläufige Mausbewegung in der Vorschau gemessen, bei reduzierter Bewegung keine Verschiebung und null laufende Animationen.
- Für diese Frontendänderung keine erneute vollständige Server-, Geräte- oder Browsermatrix. GitHub Actions bleiben ausgesetzt. QA-03 bleibt das nächste offene Paket der Analyse.

# MC-R9 · Bedienung auf dem Handy

[Auftrag und Kriterien](../requirements/TASK_MOBILE_PLAYER.md) · Branch `feat/mobile-player-layout` · Ausgangsstand [4847f5b](https://github.com/Philip222111/crazyquizbro/commit/4847f5bc94d61e4b1040ac0239519ff12d4b03f8)

## Ausgangspunkt und Umsetzung

Vor den Änderungen bestanden die 19 Prüfungen in `stable-layout`, `quality-visual` und `play-gallery`. Mit aktivem Testhinweis überdeckte die feste Navigation auf dem Startbildschirm dennoch den unteren Rand der Hauptaktion. Das vollständige Trainingsformular war nur mit Scrollen nutzbar.

Die Messungen in CSS-Pixeln stammen aus Chromium bei 390 × 844 mit Touch-Emulation, deutscher Sprache, aktivem Testhinweis, geladenen Schriften und isolierten Browserdaten. Die Positionen beziehen sich auf die Oberkante des sichtbaren Bildschirms ohne Scrollen.

| Element | Ausgangsstand | Neue Ansicht |
| --- | ---: | ---: |
| Duell starten | 722–780 | 375–433 |
| Oberkante der Navigation | 767 | 781 |
| Spiel starten im Bot-Training | 1096–1154 | 691–749 |
| Höhe der Bereichsauswahl in den Einstellungen | 354 | 254 |

- **MC-R9-01** · In `app/FlightDeck.tsx` und `app/flight.css` teilen sich Figur und Überschrift den oberen Bereich. Bei vergrössertem Text stehen sie untereinander. Die Umkleide bleibt über die beschriftete Symboltaste erreichbar. Die untere Navigation berücksichtigt die sicheren Ränder. `design-system/usePageFeedback.ts` erkennt auch Tastaturen, die beide Viewports verkleinern.
- **MC-R9-02** · Moduskarten, Formulare und der Zugang über einen Code nutzen die verfügbare Breite. Im Querformat wechseln passende Ansichten auf mehrere Spalten. In der Lobby sind Teilen, Bereitschaft und Regeln zusammen erreichbar. Duell und Pyramide verwenden dieselbe Prüfung für kurze Antworten in `match/answerLayout.ts`. Lange Antworten und Rätselzeichen behalten mehr Platz. Shop-Kategorien stehen in sichtbaren Reihen. Ranglisten, Freundeslisten, Profile, Anmeldedialoge, Wissenswelten und Einstellungen verwenden kompaktere Abstände und umbrechende Beschriftungen.
- **MC-R9-03** · Die Änderungen betreffen den Webclient, Tests und Dokumentation. Antwortreihenfolge, Punkte, Zeitmessung, Käufe, Animationen und Backend-Verträge bleiben erhalten. Es gab keine Migration produktiver Daten. Für die Integrationsprüfungen wurden isolierte Testkonten, Postgres, Redis und Mailpit verwendet.

## Visuelle und funktionale Prüfung

Alle 83 [Zustände aus MC-R8](../requirements/TASK_MINDCLASH_DESIGN.md) wurden mit Playwright bei 390 × 844 vor und nach dem Umbau aufgenommen. Die Screenshots sind als PDF im Arbeitsauftrag hinterlegt. Für die Codezustände 32a und 35a zeigt der Vergleich das Eingabefeld. Zusätzlich wurde die Dokumentbreite jeder Ansicht bei 320 × 568, 360 × 740, 375 × 667, 390 × 844, 430 × 932, 568 × 320, 844 × 390 und 768 × 1024 geprüft. In allen 664 Kombinationen entsprach sie der Breite des Viewports. Bei der Codeeingabe ist der unsichtbare Auslauf des Zeichenabstands innerhalb des Labels gewollt. Die sechs Ziffern haben jeweils eine sichtbare Zelle.

Für 31 repräsentative Ansichten wurden die Desktopbilder bei 1440 × 900 mit dem Ausgangsstand verglichen. Sichtbare Differenzen betrafen wechselnde Spieltipps, Zeitangaben, Zähler und Rundungsabweichungen. Die Bildmuster in `tests/quality-reference.mjs` wurden nach Sichtprüfung der mobilen Ausschnitte aktualisiert. Schwellenwerte und Treffertests blieben unverändert.

[Der Touchtest](../../tests/mobile-player.browser.mjs) prüft die Erreichbarkeit der Start- und Modustasten, aller Navigationsziele, der Umkleide und den Wechsel zur Eingabe. Chromium und WebKit wurden mit emuliertem Touch und doppelter Pixeldichte geprüft. Dazu kamen Sprachwechsel in de, en, fr, it, es und pt, 200 % Textgrösse, Systemfarben, reduzierte Bewegung, Tastaturfokus und Dialoge. Der Tastaturtest simuliert die Höhenänderung des Viewports. Ein physisches iPhone oder Android-Gerät stand nicht zur Verfügung.

## Prüfergebnis

Die Umsetzung auf [bcd4ad6](https://github.com/Philip222111/crazyquizbro/commit/bcd4ad6bf48e1b8a8b4ba8121a86b0ddd6fb3e73) wurde am 22.12.2026 auf dem Entwicklungsbranch abgenommen. Vercel meldete die geschützte Vorschau als bereit. Der Produktionsstand blieb unverändert.

| Prüfung | Ergebnis |
| --- | --- |
| Lint, Typprüfung und Build | Erfolgreich. Vite meldet weiterhin grosse Bundles. |
| Unit-Tests | 168 bestanden. Zwei inhaltsabhängige Tests wurden ohne den privaten Fragenbestand übersprungen. |
| Navigation, Einstellungen, Spielauswahl, Kontrast, Bewegung und Touch | 30 unterschiedliche Prüfungen in Chromium bestanden. Der neue Touchtest bestand auch mit WebKit. |
| Tagesrätsel, Spiel, Rangliste, Shop, Lobbys, Quizshow und visuelle Szenarien | 38 bestanden. |
| Registrierung, Konto, Profil, Freunde, Sprachwechsel und vollständiger Spielablauf | 5 bestanden. |

Die Anzahl zählt die vom Node-Testrunner gemeldeten Tests inklusive übergeordneter Tests einmal pro Suite. Im ersten Durchlauf meldete der vollständige Spieltest eine zu geringe Höhe der grossen Gasttasten. Im zweiten Durchlauf fiel die mittige Ausrichtung der Matchzahlen auf. Nach dem Entfernen der lokalen Höhenvorgaben und der Korrektur der Ausrichtung bestand der gesamte Ablauf. Ein paralleler Prüflauf verpasste die kurze Sprachüberblendung. Der unveränderte Bewegungstest bestand mit allen sechs Prüfungen im separaten Lauf. Keine Prüftoleranz wurde erhöht.

## Lokal nachvollziehen

Die [Projektanleitung](../../README.md) beschreibt Installation, lokale Dienste und `corepack pnpm dev`. Für die Browserprüfungen sind isolierte Dienste und der Browser aus der Testkonfiguration erforderlich. Für den manuellen Handyvergleich `VITE_PUBLIC_TRIAL=true` setzen und den Spielerbereich mit aktivierten Modi öffnen.

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
node --disable-warning=ExperimentalWarning --experimental-strip-types --test --test-concurrency=2 tests/*.test.mjs
node --test --test-concurrency=1 tests/{mobile-player,stable-layout,quality-prefs,quality-visual,motion,navigation,play-gallery}.browser.mjs
node --test --test-concurrency=1 tests/{quality-daily,quality-review-reading,quality-team-room,quality-queue,quality-ranking,quality-shop,quality-show,quizshow-explanations,quality-scenarios}.browser.mjs
node --test --test-concurrency=1 tests/{auth,core-game,player-showcase,friends,i18n}.browser.mjs
TEST_BROWSER=webkit node --test tests/mobile-player.browser.mjs
```

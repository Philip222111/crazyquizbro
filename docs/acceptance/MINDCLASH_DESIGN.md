# MC-R8 · Abnahme des Spielerbereichs

## Umfang und Ausgangsstand

Die [Arbeitsliste mit allen 83 IDs](../requirements/TASK_MINDCLASH_DESIGN.md) verknüpft die Ansichten mit ihren Routen und Einstiegskomponenten. Der Entwicklungsbranch `feat/mindclash-redesign` basiert auf `origin/main` bei `937081e`. Der vorherige lokale Branch `work` blieb unverändert.

Die Referenz wurde mit `git fetch` aus `design/mindclash-reference` bei `fe4f5ac` geholt. Das über `git show` ausgelesene Archiv wurde ausserhalb des Arbeitsbaums entpackt. Massgebend waren PROMPT.md, views.json, main.css, buttons.html und die 83 HTML-Dateien. Das Archiv enthielt kein separates PDF. Die Umsetzung bis zum Commit `940f3a9` blieb lokal. Der anschliessende Auftrag des Projektinhabers gibt die Integration über einen Pull Request nach `main` und die Veröffentlichung der neuesten Fassung frei. Der Referenzbranch bleibt getrennt.

Der Ausgangsstand wurde als eigene Webanwendung mit denselben isolierten Beispieldaten aufgenommen. Im unveränderten Stand bestanden vier Authentifizierungsprüfungen und zehn Prüfungen für Spielmodi, Freunde, visuelle Eigenschaften, Shop und Quizshow. Der ursprüngliche End-to-End-Test für das Training konnte abhängig vom Antwortzeitpunkt die inzwischen gesperrte Option für 20 Fragen nicht mehr auswählen. Der Test hält jetzt die Verfügbarkeitsantwort gezielt zurück und prüft nach deren Freigabe zusätzlich die Sperre bei nur 16 verfügbaren Fragen. Unter Parallelbelastung aufgetretene Zeitüberschreitungen wurden separat nachgeprüft.

## Umsetzung und geprüfte Unterschiede

- **MC-R8-01** · `apps/web/src/design-system/`, `app/Shell.tsx`, `app/navigation.css` und `environments/environment.css` verwenden gemeinsame Schriften, Aktionsgrössen und Farben. Inter liegt als lokale WOFF2-Datei mit Lizenz unter `apps/web/public/fonts/`. Space Grotesk, Nova, die zehn Szenen und ihre kompakten Fassungen stammen aus dem Spiel.
- **MC-R8-02** · Die Komponenten in `app/`, `auth/`, `lobby/`, `match/`, `quizshow/`, `profiles/` und `settings/` setzen die Ansichten einschliesslich 22a, 32a, 35a, 40a und 46a um. Die neuen Bezeichnungen sind in allen sechs Sprachkatalogen enthalten. Die Coin-Vorschau nutzt skalierbare Illustrationen und bleibt ohne Zahlungsmöglichkeit.
- **MC-R8-03** · Server, Datenbank, gemeinsame Verträge, Routen, Authentifizierungs- und Netzwerkdienste blieben unverändert. Die Prüfung verwendete lokale Testkonten und eine isolierte Datenbank. Anwendungslogik liest keine Vorlagendateien. Der Commit enthält keine Vergleichsbilder, privaten Daten, Archive oder Entwicklungsumgebungen.
- **MC-R8-04** · Playwright hat das Spiel und die Referenzen in Chromium bei 1440 × 900 CSS-Pixeln, DPR 1 und 100 % Zoom mit geladenen Schriften aufgenommen. Für wiederholbare Vergleiche wurden die Bewegung reduziert und Anwendungsantworten im Browser simuliert. Getrennte Tests prüften echte Anmeldungen, Datenbankzugriffe, Matchabläufe und bewegte Übergänge.

### Abweichungen zugunsten bestehender Funktionen

| Bereich | Beobachtung |
| --- | --- |
| Start und Navigation | Das Sprachmenü behält die Flagge. Tagesrätsel, Tipps, Fortschritt und neue Outfits folgen dem tatsächlichen Zustand. Die zusätzlichen Lernziele bleiben unterhalb der Startansicht erreichbar. |
| Konto und Hilfe | Zusätzliche Eingabehilfen, Sitzungsverwaltung, Wiederherstellung, Datenschutztexte, Rechtliches und Kontaktmöglichkeiten bleiben erhalten. Fehlerseiten verlinken die vorhandene Verbindungsprüfung im Systemstatus. |
| Wissenswelten | Live-Kategorien, verfügbare Fragen und Favoriten bestimmen die Inhalte. Bei reduzierter Bewegung entfällt der Kamerasprung im Detail. Bei aktiver Bewegung bleibt der Welt-Zoom erhalten. |
| Training und Lobby | Rechte, Bot-Anzahl, Fragensprache, Zeitlimits und Preise richten sich nach dem Spiel. Private Duelle zeigen die tatsächlichen zehn Fragen mit je 15 Sekunden. Ein vollständiger Code ändert die Hervorhebung, ohne einen Beitritt auszulösen. |
| Match und Quizshow | Die Auflösung bleibt an die bestehende Freigabe gebunden. Automatische Rundenwechsel, Ergebnisse, Rückblick, Teilnehmer und alle 15 Gewinnstufen bleiben verfügbar. Längere Texte, Belohnungen und Gastinformationen können die Seite verlängern. |
| Shop und Community | Der Shop behält Preisschätzung, Filter und echte Anprobe. Die Filterleiste ist mobil horizontal scrollbar. Ranglisten enthalten die persönliche Platzierung. Profil und Einstellungen zeigen alle verfügbaren Wahlmöglichkeiten und behalten die bestehende Speicherlogik. |

## Prüfverfahren

Die externe PDF enthält eine verlinkte Übersicht sowie je Ansicht Vorlage, Ausgangsstand, aktuellen Desktop und eine Mobilaufnahme. Für jede ID wurde die mittlere absolute Differenz der RGB-Kanäle der gerenderten Spielfläche zur jeweiligen Referenz ermittelt. Diese Messung umfasst abweichende Daten, Icons, Illustrationen und Text und ist keine prozentuale Übereinstimmung.

Alle 83 Ansichten wurden bei 1440 × 900, 1366 × 768, 1920 × 1080, 768 × 1024 und 390 × 844 auf Seitenüberläufe geprüft. Vertikales Scrollen bleibt möglich. Die Browserprüfungen betreffen zusätzlich 320 Pixel, Querformat, Textvergrösserung bis 200 %, erzwungene Farben, Kontrast, Tastatur, Touch, Fokus und die Sprachen Deutsch, Englisch, Französisch, Italienisch, Spanisch und Portugiesisch.

Die Regressionstests prüfen insbesondere die Codezustände beider Lobbyarten, das Abbrechen einer Herausforderung ohne Anfrage, das Speichern und Verwerfen eines Profils, die gleichzeitige Erreichbarkeit der Profilwerkzeuge in Ansicht 61 und die Position der Antwortflächen bei der Auflösung. Die zehn verkleinerten Bildreferenzen in `tests/quality-reference.mjs` wurden nach Sichtprüfung der jeweiligen Komponenten aktualisiert. Die Toleranzen blieben unverändert.

## Ergebnisse

Die Abnahme für MC-R8 ist abgeschlossen. Alle 83 Ansichten waren mit lokalen Daten erreichbar. Bei allen 415 Kombinationen aus Ansicht und Fenstergrösse blieb die Seitenbreite innerhalb des Fensters. In allen 83 Desktopvergleichen sank die mittlere absolute RGB-Abweichung zur jeweiligen Vorlage. Im ungewichteten Mittel über die Ansichten sank sie von **20,5 auf 5,91** auf der Skala von 0 bis 255. Die grössten verbleibenden Unterschiede betreffen die Gastansicht des Shops und die Hilfe mit den zusätzlichen rechtlichen Informationen.

Die Antwortflächen blieben in den Aufnahmen 38, 39, 40 und 40a bei 458 × 88 Pixeln sowie in 45, 46 und 46a bei 387 × 78 Pixeln. Auch ihre Positionen waren innerhalb der jeweiligen Gruppe identisch. In 61 lag die Unterkante der Speicheraktion bei 846 Pixeln. Die Wiederholungsaktion steht in der Solo-Auswertung vor den zusätzlichen Gastinformationen und blieb auch bei 1440 × 860 sichtbar.

Lint, Typecheck und Build bestanden. Vite meldete unter anderem die Grössenwarnung für das Hauptpaket über 500 kB. Bei den Unit-Tests bestanden 168 von 170, zwei wurden wegen fehlender privater Fragenbestände übersprungen. Die vollständige Inhaltsprüfung dieser Bestände ist damit offen. Produktivdaten und externe Dienste wurden nicht für Spielaktionen verwendet.

Die folgenden 92 Browserprüfungen in 34 Dateien bestanden in Chromium. Die Zahlen fassen die letzten erfolgreichen Läufe der einzelnen Dateien zusammen. Die Dateinamen sind jeweils um `tests/` und `.browser.mjs` zu ergänzen.

| Bereich | Browserprüfungen | Bestanden |
| --- | --- | ---: |
| Oberfläche, Navigation und Darstellung | `design-system`, `environments`, `i18n`, `motion`, `navigation`, `stable-layout`, `quality-visual`, `quality-prefs`, `quality-recovery`, `quality` | 37 |
| Konten und Profile | `auth`, `login`, `profiles`, `player-showcase`, `name-player` | 6 |
| Spiel und Lernfortschritt | `core-game`, `solo-presets`, `learning`, `duel-languages`, `play-gallery`, `quality-daily`, `lobby-tips`, `quality-queue`, `match-ui`, `quality-team-room`, `quality-review-reading`, `quality-show`, `quizshow-explanations` | 14 |
| Community, Rang und Shop | `friends`, `shop`, `shop-budget`, `quality-shop`, `quality-ranking` | 10 |
| Szenarien und Bildregressionen | `quality-scenarios` | 25 |

Der visuelle Nachweis ist auf die dokumentierten Spielsituationen mit Testdaten begrenzt. Für dynamische Namen, zusätzliche Fortschritte, zufällige Spielinhalte oder jede mögliche Kombination von Einstellungen ist keine pixelidentische Darstellung zugesichert. Die Browserprüfungen ersetzen keine vollständige Prüfung auf realen Endgeräten oder in anderen Browser-Engines.

## Lokal nachvollziehen

Für die üblichen Dienste und den Start gilt die [Projektanleitung](../../README.md). Für die Browserprüfungen sind ausschliesslich isolierte PostgreSQL-, Redis- und Mailpit-Instanzen sowie das vorgesehene Chromium zu verwenden. In der Prüfumgebung wurden die Verbindungen über Umgebungsvariablen bereitgestellt. Die Szenenprüfung verwendete eine lokale Vorschau mit simuliertem Katalog und aktivierten Spielmodi.

```sh
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm build
node --experimental-strip-types --test --test-concurrency=2 tests/*.test.mjs
node --test --test-concurrency=1 tests/quality-visual.browser.mjs tests/stable-layout.browser.mjs tests/motion.browser.mjs tests/quality-scenarios.browser.mjs
node --test --test-concurrency=1 tests/auth.browser.mjs tests/login.browser.mjs tests/core-game.browser.mjs tests/solo-presets.browser.mjs tests/shop.browser.mjs tests/player-showcase.browser.mjs
corepack pnpm dev
```

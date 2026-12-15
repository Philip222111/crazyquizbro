# TIP-01 · Zufällige Spieltipps in der Lobby

15. Dezember 2026 · [Auftrag](../requirements/TASK_LOBBY_TIPS.md) · [Original mit Liste](../requirements/sources/LOBBY_TIPS.md) · [Anforderungsmatrix](../requirements/REQUIREMENTS_MATRIX.md)

## Ausgangslage und Umsetzung

Ausgangspunkt ist der auf GitHub abgeglichene Commit `c47e666` auf `feat/final-green-19-2-f`. Vor der Änderung bestanden 13 von 14 gezielten Prüfungen aus [ASC-01 bis ASC-03](ASCENT.md). Windows meldete EBUSY beim Öffnen eines Moduls während der Profilmigration. Im Einzellauf bestand die Migration, ein weiterer Modulzugriff war temporär gesperrt. Beide Profilintegrationen bestanden gemeinsam beim erneuten Lauf. Der separat dokumentierte historische Browserablauf aus ASCENT blieb ausserhalb dieses Auftrags.

Die neue Komponente `apps/web/src/app/GameTip.tsx` ersetzt in `Daily.tsx` die bisherige Auswahl über drei Punkte. Die sechs Kataloge in `apps/web/src/i18n/locales` enthalten die IDs lobby.tip.001 bis lobby.tip.100 und die Bedienhinweise. Der deutsche Wortlaut entspricht dem Anhang. Die Karte mischt alle vier Bereiche zusammen bei jedem Öffnen der Lobby. Nach 100 Tipps wird neu gemischt, ohne den letzten Tipp sofort zu wiederholen. Es gibt keinen kontoübergreifenden oder dauerhaften Verlauf.

In `apps/web/src/app/flight.css` füllt sich ein Balken innerhalb von acht Sekunden. Sein Animationsende löst den Wechsel aus. Pausieren und das Ausblenden des Tabs halten den Fortschritt an. Weiterblättern oder Sprachwechsel starten den Balken neu. Reduzierte oder abgeschaltete Bewegung lässt den manuellen Wechsel verfügbar. Bei vergrösserter Schrift stehen die Bedienelemente bei Bedarf unter der Überschrift. Keine Backend-, Punkte-, Konten- oder Speicheränderungen. Die Redaktion und der Fragenbestand bleiben unberührt.

## Nachweise

- `tests/core-game.browser.mjs` prüft jetzt das Weiterblättern per Tastatur nach der Tagesrätsel-Auflösung. Der Core-Browserlauf mit isolierten Daten, Navigation, Sprachwechsel und drei Katalogprüfungen bestand mit 6 von 6 Tests.
- `tests/lobby-tips.browser.mjs` prüft in Chromium den achtsekündigen Wechsel in Echtzeit, Pausieren und Fortsetzen, Tastaturfokus, manuelles Weiterblättern, Neustart des Balkens, beide Wege zur Bewegungsreduktion und alle 100 Texte pro Sprache einschliesslich der Grenze zum nächsten Durchlauf. Die Testseite verwendet einen simulierten Gastzugang. Die deutsche Liste wird mit der Originalquelle verglichen.
- Die echte lokale Vorschau zeigte bei 320, 390, 621, 768, 1000, 1001, 1024, 1280 und 1440 Pixeln für die 100 deutschen Texte jeweils eine stabile Kartenhöhe. Bei 200 % Textgrösse und 390 Pixeln brach die Überschrift zunächst zeichenweise um. Nach der Layoutkorrektur blieb sie einzeilig. axe meldete für die Karte bei 390 Pixeln keine WCAG-2-A/AA-Verstösse.
- Web-Build mit Typprüfung und ESLint bestanden. Nach der letzten Layoutkorrektur bestanden der neue Browserlauf und drei Katalogtests erneut (4/4). Die technischen Sprachtests prüfen die Zuordnung und Darstellung, keine unabhängige fachliche Übersetzungsprüfung. Keine Änderungen an Spielregeln, keine Produktionstests, physischen Geräte, weiteren Browser-Engines, projektweite Komplettprüfung oder GitHub Actions.

## Lokal prüfen

Mit `corepack pnpm dev` die Lobby öffnen oder die laufende [lokale Testvorschau](http://127.0.0.1:5183/) nutzen. Unten rechts neben Nova beziehungsweise mobil unter dem Tagesrätsel acht Sekunden warten, pausieren, vorblättern und fortsetzen.

```powershell
corepack pnpm --filter @mindclash/web run build:app
corepack pnpm lint
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/lobby-tips.browser.mjs tests/core-game.browser.mjs tests/ui-locales.test.mjs tests/i18n.browser.mjs tests/navigation.browser.mjs
```

# UX-01 bis UX-03 · Navigation, Anzüge und Vollvorschau

14. Dezember 2026 · [Auftrag](../requirements/TASK_LOBBY_UX.md) · [Vorgänger](LOBBY_3D.md) · Branch feat/final-green-19-2-f, Basis 3988543 mit origin abgeglichen.

## Bedienung und Shop

Shell, LanguageSelect und navigation.css zeigen den Shop und ein kompaktes natives Sprachmenü neben dem Konto. Die Shop-Schaltfläche hat auf kleinen Bildschirmen einen zugänglichen Namen. CoreWorlds, topicAvailability, KnowledgeDiscovery, QuestionLanguage, CorePlay und core.css zeigen eine Sprache pro Karte und eine Dropdown-Auswahl mit den spielbaren Mengen in der Detailansicht. Die Auswahl wird als Fragensprache ins Training übernommen. Das Menü in der Kopfzeile steuert die Oberfläche.

CoreHome, FlightDeck, Shop, useInventory, flight.css, shop.css und der gemeinsame [Katalog](../../packages/shared/src/shop.ts) verwenden Nova als kostenlose Basis. Der alte lokale Anzugschlüssel wird ignoriert. Ion kostet 20 und Lynx 40 Coins. Der zehnte Bereich nutzt dieselbe serverseitige Besitzprüfung und Kauftransaktion wie die bisherigen 98 Extras. Unter dem Piloten öffnet sich das Inventar. Keine Änderung früherer Käufe, der Punktevergabe oder der Echtgeldvorschau. Keine neue Migration.

## Spielbestand und Grenzen

Die bisherige Vorschau wählte fünf Beispiele je Welt und Sprache aus. Die [neue Vorschau](../../tests/world-bank-preview.mjs) lädt bei WORLD_PREVIEW_FULL=1 alle technisch verwendbaren Entwürfe der 24 privaten Weltdateien. [Testaufbau](../../tests/world-bank-fixture.mjs) mit eigenem zufälligem PostgreSQL-Schema in mindclash_test, eigenen Testidentitäten, simulierten Prüfungen und transaktionalem Audit in Blöcken bis 500. Kein produktiver Importpfad. Beim ersten Versuch verhinderte die Datenbank abweichende Zeitstempel. Prüfung und Statuswechsel verwenden jetzt denselben Zeitpunkt.

Die [Spiellogik](../../apps/server/src/game/questions.ts) liest für die Auswahl nur die benötigten Spalten der freigegebenen Version und zählt gültige Optionen ohne vollständige JSON-Aggregation pro Filter. Frühere veröffentlichte Versionen werden weiter aus dem gespeicherten Stand gelesen. Gemessen im vollständigen Testschema rund 2,02 s für den Themenbestand und 1,91 s für die Modussprachen, jeweils eine lokale Einzelmessung. Der Trainingsbestand liefert für jede Kombination der 24 Hauptwelten und sechs Sprachen 1’000 IDs. Bei Unterthemen und Schwierigkeitsfiltern gelten kleinere Mengen.

**Reguläre Veröffentlichung BLOCKIERT.** 24’000 IDs in sechs Sprachen ergeben 144’000 Testfassungen. Darunter sind Varianten aus dem [ursprünglichen Paket](ORDERED_BANK.md). Die konservative [fachliche Prüfauswahl](WORLD_REVIEW.md) mit 18’671 Kandidaten bleibt separat. Für POOL-02/03 fehlen eigenständige Inhalte, Quellenprüfung, Sprachprüfung und autorisierte Freigaben. Keine persönlichen Konten oder regulären Fragen verändert. Der ältere laufende API-Prozess auf Port 3000 benötigt weiterhin den im [Shopbericht](SHOP.md) beschriebenen Neustart.

## Nachprüfung

**UX-01, UX-02 und Vollvorschau ABGESCHLOSSEN.** Beide abschliessenden Chromium-Tests auf Port 5177 bestanden. [Shop](../../tests/shop.browser.mjs) mit fünf Gastfragen, 100 Anproben, Kauf von Ion, Neuladen, Wechsel zurück zu Nova und erneuter Ausrüstung. [Vollbestand](../../tests/world-bank-full.browser.mjs) mit allen 144 Bestandswerten aus der API, deutschem Menü, französischer Fragensprache und Start einer Runde mit 20 Fragen bis zur ersten Antwortauswahl.

- Vorgänger im isolierten Kernspieltest nach Wiederholung bestanden. Eine gelegentlich leere Navigationsliste wird nun direkt in der aufgelösten Navigation gelesen. Gaststatistik nach Typfehler wieder mit Spielerkennung verbunden.
- ESLint, Shared-, Server- und Web-Build einschliesslich Typprüfung bestanden. 67/67 Unit-Tests, 6/6 in Kernspiel-Browser, Online-Integration, Sprachen, Quizshow und Training. [Kernspiel-Browser](../../tests/core-game.browser.mjs) zusätzlich mit Fragensprache im Weltendetail bestanden.
- Chromium mit reduzierter Bewegung, sechs Sprachen bei 320, 375 (125 Prozent Schrift), 768, 810, 1024, 1150 und 1440 Pixeln. Kein horizontaler Dokumentüberlauf auf der Startseite, axe bei 320 ohne gemeldete Verstösse. Tastatur, Inventar- und Shop-Link geprüft. Sichtkontrolle von Shop und Weltdetail bei 320 und 1280 Pixeln. Keine physischen Geräte, anderen Browser-Engines, manuellen Screenreader oder Produktionslasttests. GitHub Actions bleiben ausgesetzt.

Mit eingerichteten lokalen Diensten regulär über `corepack pnpm dev` starten. Für die Vollvorschau die isolierten Testdienste mit TEST_DATABASE_URL und TEST_REDIS_URL verwenden, vorher Shared und Server bauen. ORDERED_BANK_TEST_ROOT auf den privaten Ordner world-bank-ordered-2026-12-14 setzen, WORLD_PREVIEW_PORT=5177 und WORLD_PREVIEW_FULL=1. Mit `node --experimental-strip-types --env-file=.env tests/world-bank-preview.mjs` starten. Erst nach Ausgabe der URL [Testlobby](http://127.0.0.1:5177/) öffnen. Mit denselben Port- und Vollvorschauvariablen in einem zweiten Terminal `node --test --test-concurrency=1 tests/shop.browser.mjs tests/world-bank-full.browser.mjs` ausführen. Konten und erworbene Gegenstände dieser Instanz sind nur Testdaten.

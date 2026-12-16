# SHOP-01 bis SHOP-04 · Kosmetischer Itemshop

14. Dezember 2026 · [Original und Kriterien](../requirements/TASK_SHOP.md) · Vorgänger [Startlobby](LOBBY.md) · Entwicklungsbranch feat/final-green-19-2-f ab 545590d

**Im isolierten Stack ABGESCHLOSSEN. Aktivierung im laufenden regulären Entwicklungsserver BLOCKIERT.** Der Vorgängerlauf mit Kernspiel- und Browsertest bestand 2/2. Die separate Inhaltsarbeit QA-03 ist unverändert offen.

## Umfang

- [Katalog](../../packages/shared/src/shop.ts) und game.ts definieren 98 kostenpflichtige kosmetische Zusätze für Spielcoins und je eine kostenlose Grundausführung pro Bereich. Die drei bisherigen Grundanzüge bleiben im jeweiligen Browser erhalten. Lackierung, Panzerung, Helm, Rückenmodul, Visier, Augen, Emblem, Begleiter und Aura lassen sich unabhängig voneinander ändern. Es gibt keine spielerischen Vorteile.
- [Shop](../../apps/web/src/app/Shop.tsx), shop.css, [Gear](../../apps/web/src/app/Gear.tsx), Pilot, LaunchSite, FlightDeck, flight.css, Shell und main verbinden Anprobe, Kaufbestätigung, Inventar und Lobby. useInventory und core-api laden Zustand und Ausrüstung. Texte stehen in den sechs Sprachkatalogen von apps/web/src/i18n/locales. MatchPanels und ShowArena verlinken vom Ergebnis zum Shop. Die vier Paketgrössen sind eine unverbindliche Vorschau. Keine Zahlungsdaten, Preise in Echtgeld, Zahlungsanbieter oder Auflade-API.
- [Serverlogik](../../apps/server/src/game/shop.ts), core.controller, core-online, lifecycle, reads und quizshow.service. Guthaben aus dem Buchungsjournal ab Einführung des Shops. Neue regulär abgeschlossene Partien geben 10 Coins je richtiger und 4 je falscher Antwort. Ausgelassene Antworten zählen nicht. Die separate Quizshow zahlt 10 je geschaffter Stufe bei Spielabschluss. Keine rückwirkende Gutschrift. Preise zwischen 20 und 160 Coins. Diese Werte sind Implementierungsentscheidungen.
- [Schema](../../apps/server/prisma/schema.prisma) und [Migration](../../apps/server/prisma/migrations/202612140005_cosmetic_shop/migration.sql). CoinEntry mit Primärschlüssel aus Nutzer und Vorgangsreferenz verhindert doppelte Gutschriften und Käufe. Equipment speichert je Nutzer und Bereich einen Gegenstand. Der Spielabschluss schreibt die Belohnung in derselben Transaktion. Der Server sperrt beim Kauf die Nutzerzeile, prüft Sitzung, Guthaben und Katalogpreis und verbucht Kauf und Anlegen zusammen. Die API akzeptiert nur Aktion und Artikel-ID. Gastfortschritt ist ausschliesslich während der entsprechenden Gastsitzung abrufbar. Kein Transfer ins Konto. profiles.service berücksichtigt die neuen Daten bei Export und Anonymisierung.

## Tatsächliche Prüfung

| Lauf | Ergebnis |
| --- | --- |
| Shared- und Server-Build, Web-Build mit Typprüfung und ESLint | bestanden |
| Unit-Tests einschliesslich [Shop](../../tests/shop.test.mjs) | 67/67 nach Korrektur einer fest eingetragenen Coin-Beschriftung |
| Datenbank, [Kernspiel](../../tests/core-game.integration.mjs), Pyramide, [Quizshow](../../tests/quizshow.integration.mjs), Training | 14/14, darunter parallele und wiederholte Käufe, unzureichendes Guthaben, manipulierte Eingabe, getrennte Nutzer und Belohnungen |
| Kernspiel im Browser und [Profile](../../tests/profiles.integration.mjs) | 3/3 bei Wiederholung, einschliesslich Export und Anonymisierung. Ein vorheriger Navigationslauf las eine leere Linkliste. |
| [Shop im Browser](../../tests/shop.browser.mjs) gegen [Testvorschau](../../tests/world-bank-preview.mjs) | 1/1 nach Umstellung auf eigenen Browserkontext für axe. Gast spielt fünf Fragen, öffnet den Shop mit korrektem Betrag, probiert 98 Extras an, bricht einen Kauf ab, kauft die Krone, lädt neu, wechselt zwischen Standard und Krone ohne neue Abbuchung und sieht sie in der Lobby. Die Paketansicht enthält keine Kaufaktion. |
| Chromium | Start über Tastatur, Shop, Inventar und Paketvorschau bei 320, 375, 768 und 1280 Pixeln in sechs Sprachen. Bei 375 Pixeln 125 Prozent Textgrösse. Keine horizontale Überbreite, axe auf der Shopansicht bei 320 Pixeln ohne gemeldete Verstösse. Reduzierte Bewegung geprüft. Keine physischen Geräte, manuellen Screenreader oder weiteren Browser-Engines. |

## Betrieb und Wiederaufnahme

Migration 202612140005_cosmetic_shop wurde in der lokalen Entwicklungsdatenbank angewendet. Beim Generieren hat Windows den Austausch einer geladenen Prisma-DLL blockiert. Vorhandene und neue Engine waren im Hashvergleich gleich, der Client enthielt beide neuen Modelle und der Server bestand die Datenbanktests. Persönliche Konten, Faktoren und Spiele wurden für Tests nicht verwendet. GitHub Actions blieben ausgesetzt.

Die automatische Ausführungsprüfung blockierte den Neustart der API auf Port 3000 und den alternativen Start mit der regulären Datenbank. Keine weitere Begründung ausser der Richtlinienblockade. Die schon laufende API auf Port 3000 kennt die neuen Routen noch nicht. Regulär beim nächsten sauberen Start aus dem Repository mit `corepack pnpm dev` betreiben und [Shop](http://localhost:5173/shop) öffnen. Bei einem neuen lokalen Checkout nach Einrichtung der lokalen Dienste und Konfiguration zuerst `node scripts/database.mjs generate` und `node --experimental-strip-types scripts/database.mjs migrate` verwenden.

Die separate [Testvorschau](http://127.0.0.1:5176/shop) läuft mit eigener API, eigenem PostgreSQL-Testschema, isolierten Konten und simulierten Fragenfreigaben. Nur als Gast oder mit Testkonten verwenden. Zum Wiederholen den lokalen Teststack mit TEST_DATABASE_URL und TEST_REDIS_URL konfigurieren, ORDERED_BANK_TEST_ROOT auf das private Paket world-bank-review-2026-12-14 setzen und WORLD_PREVIEW_PORT=5176 verwenden. Nach dem Build mit `node --experimental-strip-types --env-file=.env tests/world-bank-preview.mjs` starten. In einem zweiten Terminal mit derselben Portvariable `node --test tests/shop.browser.mjs` ausführen. Ohne Portvariable wird der Test übersprungen.

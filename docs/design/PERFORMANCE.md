# Mobile Dashboard-Performance

## Messverfahren

Der lokale Chromium-Labortest öffnet das englische Gast-Dashboard bei 412 × 823 CSS-Pixeln und DPR 1. Für jeden kalten Lauf erzeugt Playwright einen neuen Browserkontext, deaktiviert den Cache und setzt per DevTools-Protokoll 4× CPU-Drosselung, 150 ms Latenz und 200 KiB/s Durchsatz. Beide Produktionsbuilds laufen auf Loopback über Vite Preview. Die API liefert identische isolierte Gastantworten mit leerem Katalog. Je Stand entstehen drei Messungen in der Reihenfolge A–B, B–A, A–B. Nach geladener Dashboardüberschrift, Netzwerkinaktivität und erster LCP-Beobachtung bleibt ein zusätzliches Zeitfenster von 1,5 Sekunden. Chromium misst CLS als grösstes Verschiebungsfenster der Navigation.

Auf dem Testrechner liefen parallel weitere Prüfungen. Die Messungen beschreiben eine gedrosselte lokale Navigation. Für externe Netze, physische Geräte und die Feldmetrik INP stehen keine Messreihen zur Verfügung. Die Zeit von Tastatureingabe bis Serverbestätigung im Match ist separat dokumentiert.

Beide Checkouts mit den versionierten Abhängigkeiten und `corepack pnpm build` vorbereiten. Anschliessend im Redesign-Checkout ausführen.

```sh
node scripts/redesign-performance.mjs ../requirements-01-19 .
```

## Erste Redesign-Prüfung

Chromium 159.0.8154.6. Basisstand 07df4f4. Die historischen 5’144 ms aus Task 19.1 stammen aus einer anderen Messreihe. [Historischer Prüfstand](../PROJECT_STABILIZATION_TASK_19_1.md)

| Lokale Messung | Vorher | Erster Redesign-Build |
| --- | ---: | ---: |
| LCP, drei Navigationswerte in ms | 11 660 / 3 836 / 4 116 | 9 128 / 6 312 / 4 184 |
| Median LCP | 4 116 ms | 6 312 ms |
| CLS je Lauf, gerundet | 0,0199 | 0,0420 |
| LCP-Element | Bild | H2 |
| Initiales JS + CSS, gzip aus Build-Dateien | 256 445 B | 257 744 B |
| Alle geladenen /assets/-Antwortkörper, komprimiert | 276 967 B | 308 748 B |
| Alle geladenen /assets/-Antwortkörper, dekomprimiert | 867 760 B | 972 468 B |
| Asset-Anfragen pro Navigation | 18 | 17 |

Die Entrypoints des ersten Vergleichs waren index-D2F4O-Fb.js + index-CJ555SQg.css und index-BFezG5Cn.js + index-DmtHEgu9.css. Nach dem Redesign lud die Gastansicht über einen statischen Import die für angemeldete Spieler vorgesehene Trainingsstatistik und deren Modulabhängigkeiten. Der Chunk questions-7dsH6dMs.js mass 100 907 Byte unkomprimiert. CLS lag an beiden Ständen unter 0,1. Der LCP-Zielwert von ungefähr 2,5 Sekunden blieb in dieser Reihe offen.

## Nach der Korrektur

Das Dashboard lädt die Statistik jetzt erst für ein angemeldetes Konto. Die kompilierten statischen Imports und der neue Browserlauf bestätigen, dass die an die Statistik gekoppelten zusätzlichen Module beim Gaststart entfallen. Innerhalb des Redesigns sank die komprimierte Assetmenge dadurch von 308 748 auf 275 826 Byte. Es werden keine Webfonts übertragen.

| Vergleich innerhalb der zweiten Messreihe | Basis 07df4f4 | Finaler Redesign-Build |
| --- | ---: | ---: |
| LCP der drei kalten Aufrufe (ms) | 6 500 / 7 968 / 3 776 | 4 996 / 6 340 / 2 776 |
| Median LCP (ms) | 6 500 | 4 996 |
| CLS je Lauf | 0,0199 | 0,0420 |
| LCP-Element | Bild | H2 |
| JS-Einstieg, unkomprimiert / gzip (B) | 781 743 / 247 840 | 784 806 / 248 889 |
| CSS-Einstieg, unkomprimiert / gzip (B) | 34 569 / 8 605 | 35 969 / 8 959 |
| Geladene Asset-Anfragen | 18 | 14 |
| Komprimierte /assets/-Antwortkörper (B) | 276 967 | 275 826 |
| Dekomprimierte /assets/-Antwortkörper (B) | 867 760 | 865 329 |

Die finalen Einstiegsdateien sind index-CZec1lpv.js und index-7cfIxG5w.css. Die letzte Messreihe unterschreitet die Layoutverschiebungsgrenze von 0,1 und zeigt einen niedrigeren LCP-Median. Die Streuung innerhalb und zwischen den beiden Basismessungen erlaubt keine verlässliche Aussage zur Grösse des Zeitgewinns. Der Zielwert von 2,5 s bleibt offen. Für weitere Untersuchungen eignen sich die sechs im Hauptbundle statisch importierten Sprachkataloge und der Zeitpunkt der ersten sichtbaren Dashboardüberschrift.

## Matchlauf

Der echte isolierte Chromium-Matchtest meldete vor der Umgestaltung 773 ms bis zur Vorbereitung und 194 ms vom Tastendruck bis zur Bestätigung durch den Server. Im letzten Lauf wurden 324 ms und 112 ms gemessen. Es handelt sich um einzelne End-to-End-Beobachtungen auf Loopback. Der Test prüfte außerdem 14 Breiten von 320 bis 3 440 CSS-Pixeln, serverseitige Antwortsperren, Unterbrechung, Wiederholung und korrekte Auflösung. Die Zeit bis zur Serverbestätigung enthält Netzwerk- und Backendarbeit.

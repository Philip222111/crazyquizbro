# Performance der Gaming-Oberfläche

Task 19.1 vergleicht die Bundles und dokumentiert sechs neue mobile LCP-Labormessungen. Die Werte streuen auch nach der Stabilisierung stark. Produktions-INP und Mehrinstanzlast bleiben offen. [Messvergleich](PROJECT_STABILIZATION_TASK_19_1.md)

Der [aktuelle Vergleich in 19.2-F](acceptance/GLOBAL_REDESIGN_ACCEPTANCE.md#dashboard-performance) dokumentiert mobile Kaltstarts desselben Cloud-Rechners vor und nach der Katalogaufteilung sowie das Laden der geschützten Trainingskonfiguration nach der Kontoprüfung.

## Qualitätsprüfung nach Task 14

- Eine Seite der administrativen Fragenliste lädt 25 Einträge und einen Folgeseitenindikator in einer SQL-Abfrage. Zuvor benötigte die aktuelle Liste mindestens zwei Abfragen in einer Transaktion.
- Der öffentliche Kategoriebaum verwendet eine rekursive SQL-Abfrage mit dem bisherigen Limit von 2’000 Knoten und acht Ebenen. Zuvor waren bis zu acht SQL-Abfragen für den Baum nötig. Die Prüfung des Plattformstatus erfolgt weiterhin gesondert.
- Ein ausgeblendeter Tab fragt den Plattformstatus nicht periodisch ab. Beim Sichtbarwerden prüft die Shell sofort, danach im 30-Sekunden-Intervall. Der Chromium-Test prüft beide Zustände mit einer simulierten Uhr.
- Der öffentliche JavaScript-Einstieg des Cloud-Produktionsbuilds misst rund 372 kB beziehungsweise 121 kB gzip. Die Fragenverwaltung lädt separat und umfasst rund 139 kB beziehungsweise 41 kB gzip. Bei dieser Prüfung wurden Abfrageanzahl, Polling und Build-Grössen bewertet. Neue mobile LCP- und INP-Werte liegen aus.

## Messbedingungen

Lighthouse 12.8.2 prüfte am 4. Dezember 2026 den Vite-Produktionsbuild in Chrome 158 unter Windows. Die Messseite lief über Vite Preview auf Loopback. NestJS, PostgreSQL und Redis lieferten die echten öffentlichen Entwicklungsdaten. Die Messungen starteten mit einem leeren Browserprofil. Desktop verwendete das Lighthouse-Desktop-Preset. Mobil verwendete die 412 × 823 CSS-Pixel grosse Emulation mit simuliertem Netzwerk von 150 ms RTT und 1638,4 kbit/s Durchsatz sowie vierfacher CPU-Drosselung.

## Laborergebnisse

| Ansicht                  | Performance | Accessibility |    LCP |     CLS |  TBT | Requests |
| ------------------------ | ----------: | ------------: | -----: | ------: | ---: | -------: |
| Dashboard Desktop        |         100 |           100 | 0,65 s | 0,00001 | 0 ms |       16 |
| Dashboard mobil          |          96 |           100 | 2,66 s | 0,00018 | 0 ms |       16 |
| Wissensuniversum mobil   |          94 |           100 | 2,92 s | 0,01692 | 0 ms |       13 |
| Audioeinstellungen mobil |          98 |           100 | 2,32 s | 0,00018 | 0 ms |       12 |

Die Zielwerte für Performance (≥ 90), Accessibility (≥ 95) und CLS (≤ 0,1) sind in diesen Läufen erreicht. Das Dashboard und das Wissensuniversum liegen mobil über dem vorläufigen LCP-Ziel von 2,5 s. Feldmessungen für INP stehen aus. Die Navigationsmessung liefert TBT als eigene Laborgrösse. Nach dem Lighthouse-Lauf waren keine fehlerhaften automatischen Accessibility-Prüfungen in den vier Routen verzeichnet.

## Bundle und Ressourcen

| Vite-Einstieg               |   Task 09 |   Task 10 | Task 09 gzip | Task 10 gzip |
| --------------------------- | --------: | --------: | -----------: | -----------: |
| Initiales JavaScript        | 344,04 kB | 354,60 kB |    111,73 kB |    115,25 kB |
| Initiales CSS               |  24,92 kB |  32,50 kB |      6,54 kB |      8,20 kB |
| JavaScript Wissensuniversum |  24,92 kB |  26,89 kB |      8,27 kB |      9,11 kB |
| CSS Wissensuniversum        |  13,79 kB |  13,79 kB |      3,76 kB |      3,76 kB |

Die Hauptseiten behalten eigene bei Bedarf geladene Chunks. Die Dashboard-Grafik bleibt ein lokales SVG mit rund 1,4 kB Übertragungsgrösse; der Dashboard-Routenlader kündigt den Abruf früh an. Die Galaxie verwendet SVG-Verbindungen und vorhandene Themen-Icons. Ein Regressionslauf mit 24 Planeten mass 12,36 MiB Chromium-JavaScript-Heap und 1270 DOM-Knoten. Der Messpunkt erfasst den Browser-Heap der geöffneten Ansicht. Ob das System langfristig Speicher hält, erfordert eine eigene Zeitreihe.

Die Shell animiert erst nach einem Client-Routenwechsel. Mit hoher Grafikqualität kann ein kurzer Hintergrundeffekt laufen. Systemweite oder lokale Bewegungsreduktion stoppt diese Animation. Die Kamera schreibt Position und Skalierung in CSS-Transforms und prüft die Grenzen je Zeigerbewegung. Audio erzeugt bei Bedarf kurze Oszillatortöne. Der Netzwerkmitschnitt enthält keine Audiodateien.

## Reproduktion

Production-Build mit `pnpm build` erzeugen. Den lokalen Backendprozess mit dem Preview-Origin als erlaubter Origin starten und `pnpm --filter @mindclash/web exec vite preview --host 127.0.0.1` im Web-Workspace ausführen. Lighthouse mit `--only-categories=performance,accessibility --output=json` auf `/`, `/universe` und `/settings?bereich=Audio` anwenden. Für die Desktop-Zeile `--preset=desktop` ergänzen. Die JSON-Berichte dieser Prüfung liegen lokal unter `artifacts/phase-02/`.

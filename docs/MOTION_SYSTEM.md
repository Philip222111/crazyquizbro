# Animationen und Rückmeldungen

| Token                 |  Dauer | Beispiel                                    |
| --------------------- | -----: | ------------------------------------------- |
| `--motion-quick`      |  85 ms | Direkte Navigationsrückmeldung              |
| `--motion-ui`         | 150 ms | Schalter und kurze Übergänge                |
| `--motion-card`       | 185 ms | Karten                                      |
| `--motion-dialog`     | 220 ms | Dialogöffnung                               |
| `--motion-page`       | 155 ms | Neue Route                                  |
| `--motion-feedback`   | 260 ms | Status und visuelle Bestätigung             |
| `--motion-game`       | 560 ms | Spielrückmeldung und optionaler Lichtakzent |
| `--motion-background` |    6 s | Einmaliger dekorativer Lichtverlauf         |
| `--motion-indicator`  | 280 ms | Gleitende Markierung des aktiven Eintrags   |
| `--motion-enter`      | 320 ms | Gestaffelter Seiteneintritt                 |
| `--motion-stagger`    |  45 ms | Abstand zwischen Seitenabschnitten          |

`--ease-out`, `--ease-in-out` und `--ease-glide` steuern den Verlauf. `--ease-glide` bremst weich ab und gilt für Markierungen, Drawer, Dropdowns und die Sidebar. Die Shell animiert Opazität und Position eines neuen Inhalts, ohne den Routeninhalt neu zu montieren. Ein neuer Routenwechsel, Sichtbarkeitswechsel oder Reduced Motion bricht eine laufende Animation ab. Während tatsächlicher Ladezeit bleibt der bisherige Inhalt erreichbar.

`GameFeedback` verarbeitet typisierte Ereignisse und optionalen Anzeigetext. Der optionale Cinematic-Akzent ist dezent, ausblendbar und lässt Klicks passieren. Der Entwicklungsbereich demonstriert Antwort, Timer, Runde, Punkte, Serie, Power-up, Ergebnis, Rang, Level und Achievement. Der Ereignisinhalt stammt in einer späteren Spielintegration aus dem verantwortlichen Fachsystem.

## Gleitende Markierung und Seiteneintritt

`SlidingIndicator` markiert den aktiven Eintrag einer Gruppe. Sidebar, mobile Leiste, Einstellungsnavigation, Ansichtswahl im Wissensuniversum und `Tabs` verwenden ihn. Die Komponente misst das Element mit `aria-current`, `aria-pressed` oder `aria-selected` und gleitet dorthin. Der Container erhält `data-indicator="on"`. Erst dann entfällt der statische Hintergrund des aktiven Eintrags. Für eine neue Gruppe genügen `position: relative`, `isolation: isolate` und die Komponente als erstes Kind.

Beim Routenwechsel setzt `usePageMotion` kurz `data-entering` am Seitencontainer. Kopf und Abschnitte erscheinen dann gestaffelt. Beim Ausklappen der Sidebar setzt `revealRailAfterMotion` für die Dauer von `--motion-card` `data-rail-motion="expand"`. Bis dahin bleiben die Beschriftungen verborgen.

Die Stufe „Reduziert“ verkürzt die Markierung auf 100 ms und lässt den Seiteneintritt weg. „Deaktiviert“ und die Systemeinstellung entfernen alle Übergänge. [Abnahme](acceptance/MOTION_REFINEMENT.md)

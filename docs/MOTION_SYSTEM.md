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

`--ease-out` und `--ease-in-out` steuern den Verlauf. Die Shell animiert Opazität und Position eines neuen Inhalts, ohne den Routeninhalt neu zu montieren. Ein neuer Routenwechsel, Sichtbarkeitswechsel oder Reduced Motion bricht eine laufende Animation ab. Während tatsächlicher Ladezeit bleibt der bisherige Inhalt erreichbar.

`GameFeedback` verarbeitet typisierte Ereignisse und optionalen Anzeigetext. Der optionale Cinematic-Akzent ist dezent, ausblendbar und lässt Klicks passieren. Der Entwicklungsbereich demonstriert Antwort, Timer, Runde, Punkte, Serie, Power-up, Ergebnis, Rang, Level und Achievement. Der Ereignisinhalt stammt in einer späteren Spielintegration aus dem verantwortlichen Fachsystem.

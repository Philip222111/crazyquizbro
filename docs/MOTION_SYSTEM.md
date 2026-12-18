# Animationen und Rückmeldungen

| Token                 |  Dauer | Beispiel                                    |
| --------------------- | -----: | ------------------------------------------- |
| `--motion-quick`      |  85 ms | Direkte Navigationsrückmeldung              |
| `--motion-ui`         | 150 ms | Schalter und kurze Übergänge                |
| `--motion-card`       | 185 ms | Karten                                      |
| `--motion-dialog`     | 220 ms | Dialogöffnung                               |
| `--motion-page`       | 300 ms | Neue Route                                  |
| `--motion-fade`       | 240 ms | Neue Sprache oder gewechselter Reiter       |
| `--motion-feedback`   | 260 ms | Status und visuelle Bestätigung             |
| `--motion-game`       | 560 ms | Spielrückmeldung und optionaler Lichtakzent |
| `--motion-background` |    6 s | Einmaliger dekorativer Lichtverlauf         |
| `--motion-indicator`  | 280 ms | Gleitende Markierung des aktiven Eintrags   |

`--ease-glide` bremst weich ab und gilt für Markierungen, Drawer und Dropdowns. Für Seiten, Sprachen und Reiter steuert `--ease-fade` die Deckkraft. Der neue Inhalt erscheint an seiner endgültigen Position. Die Shell bricht laufende Übergänge bei einem weiteren Wechsel, einem ausgeblendeten Dokument oder aktivierter Systempräferenz für reduzierte Bewegung ab. Während tatsächlicher Ladezeit bleibt der bisherige Inhalt erreichbar.

`GameFeedback` verarbeitet typisierte Ereignisse und optionalen Anzeigetext. Der optionale Cinematic-Akzent ist dezent, ausblendbar und lässt Klicks passieren. Der Entwicklungsbereich demonstriert Antwort, Timer, Runde, Punkte, Serie, Power-up, Ergebnis, Rang, Level und Achievement. Der Ereignisinhalt stammt in einer späteren Spielintegration aus dem verantwortlichen Fachsystem.

## Gleitende Markierung und Seiteneintritt

`SlidingIndicator` markiert den aktiven Eintrag einer Gruppe. Hauptnavigation, mobile Leiste, Einstellungsnavigation und `Tabs` verwenden ihn. Die Komponente misst das Element mit `aria-current`, `aria-pressed` oder `aria-selected` und gleitet dorthin. Der Container erhält `data-indicator="on"`. Erst dann ersetzt die gleitende Linie die statische Linie der Hauptnavigation. Für eine neue Gruppe genügen `position: relative`, `isolation: isolate` und die Komponente als erstes Kind.

Beim Routenwechsel setzt `usePageMotion` kurz `data-entering` am Seitencontainer. Die Kopfzeile bleibt sichtbar. `usePanelFade` erhält die aktuelle Auswahl und gibt eine Ref für den wechselnden Inhalt zurück. Reiter, Eingaben und Fokus bleiben erhalten. Laufende Matches und Quizshows zeigen ihren Zustand sofort. [LAY-04](requirements/TASK_STABLE_LAYOUT.md)

Die Stufe „Reduziert“ verkürzt die Markierung auf 100 ms und lässt den Seiteneintritt weg. „Deaktiviert“ und die Systemeinstellung entfernen alle Übergänge. [Abnahme](acceptance/MOTION_REFINEMENT.md)

# Design-Tokens

`apps/web/src/design-system/tokens.css` ist die gemeinsame Quelle für Farbrollen, Schriften, Schriftgrössen, Gewichte, Zeilenhöhen, Abstände, Rahmen, Radien, Schatten, Transparenz, Hintergrund, Z-Ebenen und Übergänge. Die Tailwind-v4-Breakpoints stehen im selben Stylesheet. `components.css` verwendet diese Rollen und stellt Komponentenstile bereit.

| Gruppe     | Werte und Zweck                                                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Flächen    | `#080B14` Hintergrund, `#101522` Oberfläche, `#151B2B` Karte, `#1C2436` erhöht, `#29334A` Rahmen                                          |
| Marke      | `#8B5CF6` Primär, `#22D3EE` Sekundär, `#6366F1` Interaktion                                                                               |
| Text       | `#F1F5F9` primär, `#94A3B8` sekundär, `#64748B` deaktiviert                                                                               |
| Status     | Grün `#22C55E`, Rot `#EF4444`, Bernstein `#F59E0B`, Blau `#38BDF8`. Badge-Vordergründe nutzen hellere Ableitungen für bessere Lesbarkeit. |
| Wettbewerb | Blau für Spieler 1, Rot für Spieler 2, Türkis für Verbündete, Grau für neutrale und Gold für legendäre Inhalte                            |
| Kontrast   | Primärbuttons nutzen `#6D3CDA` hinter weissem Text. Formularrahmen nutzen `#536078` zur Sichtbarkeit auf dunklen Flächen.                 |

Die Hauptschrift nutzt Inter, falls verfügbar, dann Segoe UI und die Systemschrift. Überschriften nutzen Arial Black mit System-Fallback. Monospace ist für Technik und Tastenkürzel vorgesehen. Werte für Timer, Score und Fortschritt nutzen tabellarische Ziffern. Es werden keine externen Fontdienste angesprochen.

Das Layout staffelt ab 30, 48, 64, 80 und 120 rem. Das Grid verwendet intrinsische Mindestbreiten. Die Showcase-Navigation wechselt bei kleiner Breite in eine umbruchfähige Zeile. Auf Ultrawide ist der Hauptinhalt auf 100 rem begrenzt.

Übergänge verwenden 150 oder 240 ms mit gemeinsamem Easing. Ladeplatzhalter sind zeitlich begrenzt animiert. Bei aktivierter reduzierter Bewegung stehen statische Zustände im Vordergrund. Hintergrundvarianten verwenden CSS-Raster und Lichtflächen. Der Hero nutzt eine statische SVG-Illustration.

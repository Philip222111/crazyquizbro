# Design-Tokens

Die gemeinsamen Farb-, Schrift-, Abstands- und Bewegungsrollen liegen in [tokens.css](../apps/web/src/design-system/tokens.css). Die Gestaltungsvorgaben stehen in [DESIGN.md](../DESIGN.md).

| Rolle | Helles System | Dunkles System |
| --- | --- | --- |
| Hintergrund | #F1F4F2 | #111B1C |
| Arbeitsfläche | #FFFFFF | #192628 |
| Text | #172925 | #EDF6F2 |
| Sekundärtext | #465C56 | #B5C9C2 |
| Primäre Aktion mit weissem Text | #075D52 | #075D52 |
| Fokus | #00675E | #8BDCC9 |
| Formularrahmen | #677E76 | #748D88 |

Systempräferenz und lokaler Kontext bestimmen das verwendete Farbschema. Match und Galaxiekarte haben dunkle Arbeitsflächen. Kategorien behalten ihre eigenen Farben und Symbole. Inter und Segoe UI verwenden lokale Fallbacks. Titel verwenden Arial Narrow und die Systemschrift. Zeit, Ergebnisse und direkte Wertevergleiche verwenden tabellarische Ziffern.

Touchziele verwenden die 44-Pixel-Rolle. Rahmen gruppieren zusammengehörige Daten, Schatten heben Dialoge und schwebende Ebenen ab. Die Tailwind-Breakpoints liegen bei 30, 48, 64, 80 und 120 rem. Bei einem grösseren Viewport bleiben die Lesebreiten begrenzt. Das System berücksichtigt reduzierte Bewegung.

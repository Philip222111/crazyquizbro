# Scoring-Formeln

| Schwierigkeit | Basispunkte bei richtiger Antwort |
| --- | ---: |
| EASY | 100 |
| MEDIUM | 150 |
| HARD | 225 |
| EXPERT | 300 |

Für falsche Antworten und Timeouts betragen alle Punktekomponenten null. Die Scoring-Engine verwirft ungültige autoritative Daten. Zu spät eingegangene Antworten bleiben ausgeschlossen, auch wenn die Eingabe rechnerisch einen Bonus von null ergeben würde.

STANDARD verwendet ganzzahlige Millisekunden und Multiplikatoren in Basispunkten. `10'000` entspricht Faktor 1. Geschwindigkeit und Combo werden getrennt abgerundet.

```text
Restzeit = Antwortzeitlimit - serverseitige Antwortdauer
Speed-Bonus = floor(Basispunkte × 3'500 × Restzeit / (10'000 × Antwortzeitlimit))
Combo-Bonus = floor(Basispunkte × Combo-Bonusfaktor / 10'000)
Rundenpunkte = Basispunkte + Speed-Bonus + Combo-Bonus
```

Der Combo-Bonusfaktor beträgt höchstens 4'500. Reguläre Rundenpunkte erreichen höchstens 180 % der Basispunkte. Bei HARD, fünf Sekunden Antwortdauer, 15 Sekunden Limit und der fünften korrekten Antwort in Folge ergibt sich `225 + 52 + 45 = 322`.

Der Perfect-Match-Bonus beträgt bei mindestens fünf vorgesehenen, vollständig und korrekt gewerteten Runden `floor(Summe der Basispunkte / 10)`. Er wird beim regulären Abschluss einmalig vergeben. Bei PURE_ACCURACY bleiben alle drei Boni null. [Combo-Stufen](COMBO_SYSTEM.md)

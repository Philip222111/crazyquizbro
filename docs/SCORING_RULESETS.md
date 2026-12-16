# Bewertungsregeln und Versionen

| Strategie | Fixierte Version | Basis | Geschwindigkeit | Combo-Bonus | Perfect-Match-Bonus |
| --- | --- | --- | --- | --- | --- |
| STANDARD | STANDARD_V1 | Je Schwierigkeit | Bis 35 % | Bis 45 % | 10 % der Basispunkte ab fünf korrekten Runden |
| PURE_ACCURACY | PURE_ACCURACY_V1 | Je Schwierigkeit | 0 | 0 | 0 |

Die interne Referenz-API erlaubt beide Strategien bei der Match-Erstellung. Ohne Angabe gilt STANDARD. Der Client kann weder eine Regelversion noch Bewertungsparameter wählen. Der Server speichert die zugehörige unveränderliche Version und verwendet dieselbe Version für alle Runden und den Abschluss. Bestehende Task-16-Matches ohne Scoring-Version behalten ihren ursprünglichen Ablauf und ihre Ergebnisse.

Eine Balancing-Änderung erhält einen neuen Eintrag in der Registry. Alte Einträge bleiben für Recovery und Audit erhalten. Die historischen Resultatdaten werden bei der Ausgabe gelesen.

Spätere Modifier werden pro Regelversion und Bewertungsphase zugelassen. Sie benötigen eine serverautorisierte Herkunft, eine Begrenzung, eine feste Reihenfolge und einen eigenen nachvollziehbaren Buchungsgrund. Die aktuellen Strategien wenden keine Modifier an. [Persistenz und spätere Korrekturen](SCORING_PERSISTENCE.md)

# Regelsatz und Konfiguration

Der einzige angebotene Modus heisst `REFERENCE` und verwendet den fixierten Regelsatz `reference/1`. Der Strict-DTO akzeptiert Fragezahl, Haupt- und Unterkategorien, Schwierigkeiten, unterstützten Fragetyp und Zeitfenster. Regelsatzversion, Empfänger einer Antwort und Bewertung stammen aus dem Server.

| Einstellung | Standard | Grenze |
| --- | ---: | --- |
| Runden | 10 | 1 bis 30 |
| Teilnehmer | 1 | 1 bis 4 |
| Antwortzeit | 15 s | 1 bis 120 s |
| Vorbereitung | 3 s | 0,1 bis 15 s |
| Auflösung | 4 s | 0,1 bis 15 s |
| Haupt- und Unterkategorien | Alle zulässigen Kategorien | Je 12 eindeutige IDs |
| Schwierigkeit | EASY, MEDIUM, HARD und EXPERT | Mindestens eine der vier Stufen |
| Fragetyp | MULTIPLE_CHOICE | Single Choice |

Ein Host darf höchstens drei aktive Matches besitzen. Ein Teilnehmer kann höchstens acht aktive Mitgliedschaften haben. Offene Einladungen werden erst nach Beitritt angerechnet. Ein Match wartet höchstens 15 Minuten auf den Start.

`gameRulesets` und `questionHandlers` halten Regelsatz und Fragelogik getrennt. Das Auswertungsergebnis, gemessene Antwortzeiten, Schwierigkeit, Typ, Rundenindex und fixierte Regelversion stehen für Task 17 zur Verfügung. Neue Referenzmatches fixieren zusätzlich die Scoring-Strategie und berechnen die Matchrangfolge. Account-XP bleibt eine spätere Aufgabe. [Bewertungsregeln](SCORING_RULESETS.md)

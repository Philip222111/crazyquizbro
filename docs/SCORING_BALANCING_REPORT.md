# Lokale Balancing-Simulation

`pnpm scoring:simulate` führt 500 reproduzierbare Zehn-Runden-Simulationen mit einem festen Generator-Seed aus. Je Match sehen sechs synthetische Profile dieselben Schwierigkeiten. STANDARD und PURE_ACCURACY verwenden dieselben simulierten Antworten. Die Profile bilden unterschiedliche Trefferquoten, Antwortdauern und Serien ab. Der zufällige Rater hat 25 % Trefferwahrscheinlichkeit unter vier Optionen. Der Perfektionist beantwortet alle Fragen korrekt, seine Zeiten variieren.

| Profil | Richtige je 10 | Ø Punkte STANDARD | Ø Punkte PURE ACCURACY | Ø Speed-Bonus | Ø Combo-Bonus | Ø Perfect-Bonus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Knowledge Expert | 9,30 | 2'354,60 | 1'794,85 | 166,71 | 306,05 | 86,99 |
| Speed Player | 6,01 | 1'577,18 | 1'158,10 | 349,66 | 67,28 | 2,14 |
| Balanced Player | 8,09 | 2'075,37 | 1'561,45 | 304,20 | 182,55 | 27,16 |
| Random Guesser | 2,60 | 668,17 | 493,60 | 167,52 | 7,05 | 0 |
| Streak Specialist | 8,00 | 1'912,52 | 1'547,70 | 249,72 | 115,10 | 0 |
| Perfectionist | 10,00 | 2'889,56 | 1'931,15 | 333,47 | 432,07 | 192,87 |

Im STANDARD gewinnt der Perfektionist 437 der 500 Matches. Der Balanced Player gewann 57 und der Speed Player 6. Der Rater gewann keine dieser Simulationen. Der langsamere Knowledge Expert liegt im Punktemittel klar vor dem Speed Player. Bei einzelnen Matches können Antwortzeiten und schwierige korrekt beantwortete Fragen die Reihenfolge beeinflussen. Bei identischen Basiswerten entscheidet in PURE_ACCURACY erst der definierte Tie-Breaker über die autoritative Antwortdauer.

Die vorgegebenen Werte bleiben erhalten. Die Simulation untersucht sechs synthetische Profile und vier Antwortmöglichkeiten pro Zufallsfrage. Sie ersetzt keine Kalibrierung mit echten Matchdaten, variabler Antwortzahl oder Netzwerklatenz. [Formeln](SCORING_FORMULAS.md)

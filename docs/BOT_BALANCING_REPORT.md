# Reproduzierbare Bot-Simulation

Die Simulationsreihe umfasst 50'000 Entscheidungen, verteilt auf fünf Schwierigkeitsstufen, zwölf Persönlichkeiten, 24 Wissenswelten und vier Frageschwierigkeiten. Je Stufe wurden 1'000 Zehn-Fragen-Matches mit vier Optionen und 15 Sekunden Zeitfenster simuliert. Die Skala vergleicht dieselben Antworten mit STANDARD und PURE_ACCURACY.

| Stufe | Richtig | Timeout | Zeit p10 / Median / p90 ms | Ø Standard | Ø Pure | Combo ≥3 | Perfect |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rookie | 34,81 % | 7,23 % | 9'715 / 11'518 / 13'392 | 651,89 | 592,28 | 21,2 % | 0 % |
| Casual | 50,22 % | 5,25 % | 7'644 / 9'629 / 11'646 | 984,67 | 847,73 | 50,7 % | 0,1 % |
| Competitive | 65,18 % | 3,69 % | 5'357 / 7'371 / 9'337 | 1'394,11 | 1'122,70 | 79,9 % | 0,9 % |
| Expert | 80,62 % | 2,27 % | 3'663 / 5'510 / 7'337 | 1'965,00 | 1'462,58 | 97,3 % | 9,5 % |
| Mindmaster | 89,70 % | 1,09 % | 2'735 / 4'427 / 6'062 | 2'416,72 | 1'683,45 | 99,4 % | 33,1 % |

Zwei lokale Durchläufe der Reihe einschliesslich beider Punkteberechnungen brauchten 247 und 298 ms. Eine getrennte Messung für 50'000 reine Planerentscheidungen ergab 142 ms. Im kontrollierten Vergleich mit denselben Seeds traf Atlas auf Competitive bei mittleren Geografiefragen 1'709 von 2'000 Antworten und bei Gaming 1'288 von 2'000. Das Report-Skript gibt die vollständigen Zählwerte je Wissenswelt, Frageschwierigkeit und Persönlichkeit aus. Schnellere Bots profitieren im Standard von ihren simulierten Sendezeiten. Die Pure-Accuracy-Spalte zählt die schwierigkeitsspezifische Basis. In echten Matches kommen die tatsächliche Scheduler-Dauer und eine andere Fragenauswahl hinzu. Die Messungen bilden keine Verteilung menschlicher Leistung ab. Die Ausgangsparameter bleiben auf Grund der Simulation unverändert.

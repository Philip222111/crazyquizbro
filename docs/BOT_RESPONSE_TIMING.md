# Bot-Antwortzeit

Die Verteilung verwendet den Mittelwert zweier unabhängiger Zufallswerte innerhalb der Zeitspanne der Stufe. Schwierige Fragen können länger dauern. Vertraute Wissenswelten und tempoorientierte Profile verkürzen die Planung. Die Mindestdauer beträgt 550 Millisekunden. Die Timeout-Quote steigt bei schwierigen, unvertrauten und sehr kurzen Fragen.

Die wirkliche Antwortzeit stammt aus der Datenbankuhr, wenn die Engine eine geplante Option verarbeitet. Verzögerungen des Schedulers beeinflussen das Ergebnis wie zeitliche Verzögerungen anderer Befehle. Der Planner verbucht keine Antworten in der Vergangenheit.

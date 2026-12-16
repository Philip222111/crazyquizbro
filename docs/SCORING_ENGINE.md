# Serverseitige Scoring Engine

Task 17 integriert die Bewertung in die Match-Engine von Task 16. `scoring/calculation.ts` berechnet Rundenpunkte, Summen und Rangfolge ohne I/O. `scoring/rules.ts` registriert unveränderliche Versionen. `scoring/persistence.ts` speichert Punkte und Combo-Fortschritt bei der Rundenauswertung und rekonstruiert sie für den Matchabschluss.

Neue Referenzmatches verwenden `STANDARD` oder `PURE_ACCURACY`. Der Server fixiert die Version bei Erstellung. Antwortzeit, Schwierigkeit, Rundenindex und Fragenrevision stammen aus den vorhandenen autoritativen Daten. Während der laufenden Frage zeigt der Snapshot den Stand der bereits ausgewerteten Runden.

Die Rundenauswertung speichert pro Spieler eine Punkteaufschlüsselung. Nach regulärem Abschluss stellt die API Gesamtpunktzahl, Perfect-Match-Bonus, eigene Rundenhistorie und Rangfolge bereit. Scoring bleibt auf die technisch aktivierbare Referenz-API beschränkt. [Formeln](SCORING_FORMULAS.md) · [Matchdaten](MATCH_SCORE_BREAKDOWN.md) · [Abnahme](ACCEPTANCE_TASK_17.md)

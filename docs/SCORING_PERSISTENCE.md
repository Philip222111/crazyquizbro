# Punktehistorie und Wiederanlauf

`Match.scoringVersion` ist ab Erstellung unveränderlich. `PlayerAnswer.scoreBreakdown` ist der Rundenbeleg und verwendet dieselbe eindeutige Antwortidentität wie die Engine. Die Spalte `points` spiegelt dessen total. PostgreSQL schützt gespeicherte Belege vor späterer Änderung und Löschung. Neue Tabellen sind dafür unnötig.

`MatchParticipant.score`, `combo` und `longestCombo` sind laufende Ableitungen. Rundenpunkte, Combo, beantwortete oder abgelaufene Runde und Journal-Einträge werden in derselben Datenbanktransaktion gespeichert. Am Ende wird die Historie mit der ursprünglichen Regelversion und den fixierten Fragen nachgerechnet. Stimmen Daten oder Reihenfolge nicht überein, bricht der Match kontrolliert als fehlerhaft ab.

`MatchResult.scoreSummary` speichert die unveränderliche Schlussabrechnung einschliesslich Perfect-Match-Bonus. Für Rang und Outcome gelten die vorhandenen eindeutigen Resultatdatensätze pro Teilnehmer. Nach Neustart arbeitet der Scheduler vom gespeicherten Zustand weiter. Ein Rollback vor einem Journal-Eintrag lässt weder ein halbes Resultat noch Bonusbuchungen zurück.

`auditMatchScoring` ist ein interner Nur-Lese-Diagnosepfad. Er vergleicht Rundenbelege, Combo, Teilnehmeraggregate und gespeicherte Abschlusswerte. Historische Resultate werden beim Lesen nicht neu bewertet. Eine spätere administrative Korrektur soll eine separate autorisierte und auditierte Buchung ergänzen. Die ursprünglichen Belege bleiben erhalten.

Score-Ereignisse nutzen das gleiche persistierte Versionsjournal wie Task 16. `ROUND_SCORE_CALCULATED`, Meilensteine, Combo-Reset und Perfect-Match-Meldung enthalten eine Teilnehmerreferenz. `MATCH_SCORE_FINALIZED` informiert nach dem Abschluss über die verfügbare Rangfolge. Der bestehende Event-Endpunkt filtert private Ereignisse. Die spätere Socket.IO-Auslieferung kann das Journal erneut lesen und über Ereignis-ID und Version deduplizieren.

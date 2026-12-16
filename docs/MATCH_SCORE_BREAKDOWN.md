# Matchpunkte in der API

Der autorisierte Snapshot `GET /api/v1/matches/:matchId` führt `scoring` mit eigener Teilnehmer-ID, Strategie, Version, aktuellem Punktestand, Combo und längster Combo. Das Feld `scoring.round` enthält erst nach Freigabe den eigenen Rundenbeleg. Dieser enthält Runden-ID und Nummer, Fragenrevision, Schwierigkeit, Ergebnis, Zeitlimit, Antwortdauer und einzelne Punktekomponenten.

Der Abschlussendpunkt `GET /api/v1/matches/:matchId/result` liefert in `scoring` die eigene Summe und die eigenen Runden. Die Rangfolge enthält Match-Teilnehmerreferenz, Rang, Ergebnis und die vier Tie-Breaker-Werte. Die Autorenfassung einer Frage, Accountdaten, Rohantworten anderer Teilnehmer und zukünftige Fragen bleiben ausserhalb dieser Projektion.

Die Rangfolge verwendet Gesamtpunkte absteigend, dann richtige Antworten absteigend, Timeouts aufsteigend und die Summe der Antwortdauer korrekter Antworten aufsteigend. Ein vollständiger Gleichstand teilt den Rang. Das nächste Ergebnis überspringt die belegten Plätze. Eine Teilnehmer-ID ordnet gleichrangige Zeilen ausschliesslich für die Anzeige. Ein eindeutiger erster Rang bei mehreren Teilnehmern erhält `WON`, geteilte erste Plätze `DRAW` und ein Einzelteilnehmer `SOLO`. Abgebrochene oder fehlgeschlagene Matches erhalten kein reguläres Endresultat.

Genauigkeit ist richtige Antworten geteilt durch gewertete Runden einschliesslich Timeouts. Ohne gewertete Runden liefert der Vertrag `null`. Die durchschnittliche Zeit korrekter Antworten wird in ganzen Millisekunden abgerundet. Die schnellste Antwort und der Durchschnitt fehlen bei null korrekten Antworten. Annullierte Runden ohne Auswertung zählen nicht zur abgeschlossenen Historie.

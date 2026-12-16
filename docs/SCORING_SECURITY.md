# Schutz der Matchbewertung

- Die Antwort-DTO erlaubt bei einer Aktion nur Anfragekennung und Option. Punkte, Multiplikator, Schwierigkeit, Strategieversion, Restzeit und Client-Zeit werden abgelehnt.
- Die zwei Referenzstrategien sind ausschliesslich bei der Erstellung auswählbar. Der Server bestimmt die eingefrorene Version. Folgekommandos akzeptieren keinen Strategiewechsel.
- Autoritative Antwortzeit, Deadline und Fragenrevision stammen aus dem vorhandenen Spielzustand. Netzwerkverzögerungen gehen in die gemessene Zeit ein. Es gibt keine von Clients steuerbare Latenzkorrektur.
- Vor Rundenschluss ändert eine gespeicherte Antwort keinen sichtbaren Score, keinen Combo-Wert und erzeugt kein Scoring-Ereignis. Bestätigung und Replay verwenden denselben öffentlichen ACK-Vertrag.
- Private Score- und Combo-Ereignisse sind jeweils nur für den betroffenen Teilnehmer lesbar. Andere Teilnehmerdaten gelangen erst als begrenzte Rangfolge im Endresultat in die Projektion.
- Mehrere Worker verwenden dieselbe PostgreSQL-Zeilensperre und Zustandsversion des Matches. Runde, Antwortauswertung, Punkte und Ereignisse werden gemeinsam bestätigt. Dazu kommen die Eindeutigkeits- und Unveränderlichkeitsregeln für Rundenantwort und Matchresultat.

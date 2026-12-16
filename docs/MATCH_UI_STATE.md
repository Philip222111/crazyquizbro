# Autoritative Daten und lokaler UI-Zustand

Die UI akzeptiert ausschliesslich Snapshots des aktuellen Matches mit einer mindestens gleich hohen Version. Gleiche Versionen dürfen die Zeitreferenz erneuern. Neuere Journal-Ereignisse veranlassen einen Snapshot. Sichtbare Lücken sind möglich, weil private Einträge gefiltert werden. Fragenauswahl, Ergebnis und Punktestand stammen nur aus dem Snapshot.

Auswahl und Sendezustand sind lokal. Die Auswahl bleibt gesperrt, solange eine Anfrage läuft, bereits angenommen wurde oder ihr Ergebnis unklar ist. Beim Wiederholen bleiben Options-ID und Idempotenzschlüssel gleich. Autorisierte Snapshots zeigen nach Reload eine gespeicherte Antwort auch während der offenen Runde. Die Antwort-ID ist nur im eigenen Match-Snapshot sichtbar.

Bei Unterbrechung zeigt die UI Offline beziehungsweise Synchronisierung und den zuletzt bestätigten Stand. Der Server führt seine Zeitplanung fort. Nach Netzrückkehr, Sichtbarwerden des Tabs oder einem neuen Socket-Abonnement wird ein aktueller Snapshot angefordert. Nach Abbruch oder Matchende stoppt die laufende Abfrage.

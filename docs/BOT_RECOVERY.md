# Wiederanlauf und Mehrfachausführung

Nach einem Neustart liest der Scheduler unveränderte Pläne. Ein anderer Worker kann nach einer Unterbrechung denselben Termin übernehmen. Verarbeitete Aufgaben sind über den Verarbeitungszeitpunkt und die eindeutige PlayerAnswer pro Teilnehmer und Frage geschützt. Die Matchzustandsversion hält Snapshots und Ereignisse konsistent.

Eine Antwort wird ausschliesslich innerhalb des offenen Fensters verbucht. Ein nach der Deadline angetroffener offener Auftrag führt zu einem normalen Timeout. Technisch abgelaufene Matches verwenden die vorhandene Recovery- und Abbruchlogik. Bei Abbruch erscheinen keine nachträglichen Bot-Antworten oder regulären Matchresultate.

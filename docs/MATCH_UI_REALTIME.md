# Match-Echtzeitkanal

Der bestehende Socket.IO-Namespace /authenticated verwendet die vorhandene Cookie-, Origin- und Redis-Prüfung. Nur bei aktivierter Referenz-Engine wird match:subscribe angeboten. Das Abonnement enthält Match-ID und letzte Version. Pro Socket ist ein Match zulässig. Jeder Journalabruf prüft die Session und Mitgliedschaft erneut.

match:events überträgt erlaubte Ereignisse des bestehenden Task-16/17-Journals in einer Liste. Der Server liest alle 800 ms und beendet das Abonnement nach einem Endereignis oder Verbindungsende. Dadurch funktioniert die Weitergabe auch bei Auswertung durch eine andere Backend-Instanz. match:unavailable signalisiert den Verlust des Streams. Vor Rundenschluss bleiben Antwortannahmen im Journal privat. Ereignisse enthalten weder Frage noch Lösung.

Der Client verwirft fremde und ältere Versionen. Bei neuen Ereignissen liest er einen autoritativen Snapshot. Ein gebündelter REST-Abgleich läuft im sichtbaren Tab als Rückfall alle 1 s, bei aktivem Socket als Zeit- und Zustandsabgleich alle 5 s. Socket.IO versucht begrenzt, die Verbindung wiederherzustellen. Öffentliche Lobbys oder dauerhafte Multiplayer-Sessions sind spätere Aufgaben.

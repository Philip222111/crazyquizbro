# Scheduler und Wiederanlauf

Eine Instanz prüft bei Aktivierung sofort und danach alle 250 ms bis zu 16 fällige Matches. Der PostgreSQL-Index auf dem nächsten Termin hält die Suche begrenzt. Gleichzeitig laufende Worker überspringen gesperrte Zeilen und versuchen sie beim nächsten Abruf erneut. Fehlgeschlagene Übergänge rollen vollständig zurück und blockieren weitere Matches desselben Abrufs nicht.

Nach einem Neustart führt der Scheduler den aktuell fälligen Übergang anhand des persistierten Zustands aus. Eine verspätete Vorbereitung kann ein neues vollständiges Antwortfenster öffnen. Eine bereits geöffnete Frage behält ihre Deadline. Die Engine wertet bereits gespeicherte Antworten aus und speichert neu entstandene Timeouts einmalig. Nach mehr als 60 Sekunden Verspätung endet ein begonnenes Match kontrolliert mit `FAILED / RECOVERY_EXPIRED`. Inaktive wartende Matches erhalten nach 15 Minuten `CANCELLED / WAITING_EXPIRED`.

Persistierte Ereignisse bleiben nach Neustart lesbar. Der Scheduler protokolliert erfolgreiche Versionen auf Debug-Niveau und zusammenhängende Fehlerfolgen begrenzt. Bei der Beendigung wartet der Server auf den laufenden Abruf, bevor die Datenbankverbindung geschlossen wird.

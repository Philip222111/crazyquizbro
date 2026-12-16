# Bot-Planung und Scheduler

Beim Öffnen der Runde werden die Bot-Pläne in derselben Transaktion mit Fragefreigabe gespeichert. BotTurn verwendet einen zusammengesetzten Primärschlüssel aus Teilnehmer und Matchfrage. Geplante Option und Zeitpunkt sind auf Datenbankebene unveränderlich. Ein bewusst geplanter Timeout hat keinen Eingabezeitpunkt.

Der vorhandene Scheduler orientiert sich am nächsten Bot-Termin oder Rundenschluss. Er verarbeitet unter der bestehenden Matchzeilensperre alle bereits fälligen Pläne der aktiven Runde. Die Buchung, der Verarbeitungszeitpunkt und das sichtbare Fortschrittsereignis werden atomar geschrieben. Fällige Aufgaben werden in vorhandenen Scheduler-Batches gelesen. [Wiederanlauf](BOT_RECOVERY.md)

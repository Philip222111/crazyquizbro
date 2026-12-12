# Trainingssicherheit

Die Trainings-API verlangt die bestehende verifizierte Sitzung. Schreibzugriffe verwenden den erlaubten Origin und den CSRF-Header. Die Matchansicht prüft Mitgliedschaft und Modusfreigabe. Der optionale Schalter TRAINING_ENABLED aktiviert Training unabhängig von der internen Referenz-Engine. Ranked bleibt in Trainingsmatches technisch gesperrt.

Strikte Verträge erlauben nur Profilkennung und Schwierigkeitsstufe als Bot-Parameter. Bot-Pläne, Trefferwahrscheinlichkeiten und Seeds bleiben privat. Nur der vorhandene serverseitige Scheduler hat Zugriff auf die interne Bot-Antwortannahme. Das UI verwendet freigegebene Ergebniswerte. Die Antworten von Menschen und Bots bleiben bis zum Rundenschluss ohne Korrektheit.

Die bestehenden Limits von drei aktiven Matches je Ersteller und acht Mitgliedschaften je Spieler bleiben wirksam. Ein Trainingsmatch enthält höchstens drei Bots und 30 Fragen. 120 Sekunden sind das längste Antwortfenster und auf entspanntes Solo-Training begrenzt. Die Anzahl persistierter Bot-Pläne pro Match liegt damit bei höchstens 90. Die bestehenden Limits und Schutzmechanismen werden auch auf der Trainings-API angewendet.

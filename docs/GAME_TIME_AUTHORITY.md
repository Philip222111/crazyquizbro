# Autoritative Zeit

PostgreSQL liefert die UTC-Zeit über `clock_timestamp()` mit Millisekundenauflösung. Nach dem Sperren des Matchdatensatzes und der Prüfschritte bewertet die Engine die Annahmezeit. Die Regel lautet `startedAt <= now < deadlineAt`. Die Deadline selbst gehört zum geschlossenen Zeitfenster. Ein gespeicherter, identischer Retry liefert weiterhin die ursprüngliche Bestätigung.

Der Server setzt die Antwortdeadline beim tatsächlichen Öffnen. Der Client erhält `serverTime`, geplante beziehungsweise tatsächliche Öffnung und die Deadline zur Anzeige. Die Auflösungszeit beginnt erst, wenn Auswertung und Zeitüberschreitungen gespeichert sind. Der Scheduler nutzt einen lokalen Poll-Timer als Wecksignal. Ausschlaggebend sind die persistierten Zeitpunkte und die Datenbankzeit.

Die Anwendung injiziert die Datenbankuhr. Integrationstests injizieren eine kontrollierte Uhr und überspringen die tatsächliche Wartezeit. [Wiederanlauf](GAME_ENGINE_RECOVERY.md)

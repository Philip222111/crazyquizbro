# Runden-Zustände

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> PREPARING
  PREPARING --> QUESTION_ACTIVE
  QUESTION_ACTIVE --> RESOLVED: Deadline erreicht und ausgewertet
  RESOLVED --> COMPLETED: Auflösungsdauer abgelaufen
  PENDING --> CANCELLED
  PREPARING --> CANCELLED
  QUESTION_ACTIVE --> CANCELLED
  RESOLVED --> CANCELLED
```

Die Match-Erstellung speichert die Reihenfolge und alle Runden. Pro Runde gibt es genau eine fixierte Frage. `PREPARING` enthält den geplanten Öffnungstermin. Beim tatsächlichen Öffnen speichert der Server den Start und die Antwortdeadline. Danach lässt sich die Deadline nicht per Benutzerbefehl verschieben.

Schliessung, Auswertung, Timeouts und Auflösung erscheinen atomar. Das Journal enthält in derselben Datenbanktransaktion erst `QUESTION_CLOSED` und danach `ROUND_RESOLVED`. Während der Auflösungsdauer sehen Teilnehmer die Lösung und ihr eigenes Ergebnis. Erst nach deren Ablauf wechselt die nächste Runde auf `PREPARING`. Nach der letzten Runde folgt `FINISHING`. [Zeitregeln](GAME_TIME_AUTHORITY.md)

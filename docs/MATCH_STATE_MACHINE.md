# Match-Zustände

```mermaid
stateDiagram-v2
  [*] --> WAITING_FOR_PLAYERS
  WAITING_FOR_PLAYERS --> READY: alle bereit
  READY --> STARTING: Host startet
  STARTING --> IN_PROGRESS: erste Frage geöffnet
  IN_PROGRESS --> FINISHING: letzte Runde abgeschlossen
  FINISHING --> COMPLETED: Zusammenfassungen gespeichert
  WAITING_FOR_PLAYERS --> CANCELLED
  READY --> CANCELLED
  STARTING --> CANCELLED
  IN_PROGRESS --> CANCELLED
  FINISHING --> CANCELLED
  WAITING_FOR_PLAYERS --> FAILED
  READY --> FAILED
  STARTING --> FAILED
  IN_PROGRESS --> FAILED
  FINISHING --> FAILED
```

Erstellung prüft und fixiert den Fragenbestand vor dem ersten Matchereignis. Eingeladene wechseln von `INVITED` nach `JOINED` und melden anschliessend `READY`. Der Host ist bei Erstellung `JOINED`. Das Öffnen der ersten Frage setzt die Teilnehmer auf `ACTIVE`. Regulärer Abschluss setzt sie auf `FINISHED`. Bei Abbruch erhalten sie `ABANDONED`. `DISCONNECTED` ist für die spätere Verbindungserkennung vorgesehen.

Terminale Matches haben keine nächsten Termine. Ihr Zustand ist nach Abschluss oder Abbruch unveränderlich. Ein wartender oder bereiter Match läuft nach 15 Minuten ab. Die bestehende grobe Statusspalte bleibt für ältere Abfragen vollständig gefüllt. [Runden](ROUND_LIFECYCLE.md) · [Persistenz](GAME_ENGINE_PERSISTENCE.md)

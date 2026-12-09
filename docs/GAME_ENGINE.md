# Serverseitige Game Engine

Die Game Engine ist ein eigenständiges NestJS-Modul. `engine.ts` nimmt Kommandos entgegen, `domain.ts` enthält Regeln und Zustandsübergänge und `lifecycle.ts` verarbeitet geplante Übergänge. `questions.ts` wählt publizierte Revisionen aus. `store.ts` persistiert Versionen und Ereignisse. `reads.ts` erzeugt explizite, teilnehmerbezogene Projektionen.

Das interne Referenzmatch arbeitet mit einer bis vier authentifizierten Personen. Der Ersteller lädt konkrete bestehende Benutzer-IDs ein. Eingeladene treten bei, alle melden sich bereit und der Host startet. Die Engine öffnet, schliesst und wertet jede Frage serverseitig aus. Die Zusammenfassung enthält richtige, falsche und unbeantwortete Fragen sowie die technische Laufzeit.

## Interne Schnittstelle

Die REST-Routen liegen unter `/api/v1/matches`. Sie sind in Entwicklungs- und Testumgebungen mit `GAME_ENGINE_ENABLED=true` verfügbar. Die Produktionskonfiguration sperrt die Referenz-API. Der Aufruf erfordert die vorhandene Sitzung. Schreibzugriffe prüfen zusätzlich Origin und den vorhandenen CSRF-Header `X-Mindclash-Auth`.

| Methode | Pfad relativ zur Match-API | Funktion |
| --- | --- | --- |
| POST | `/` | Match mit `requestId`, `config` und optionalen `invitees` anlegen |
| GET | `/:matchId` | Eigene Matchansicht lesen |
| POST | `/:matchId/join` | Eine eigene Einladung annehmen |
| POST | `/:matchId/ready` | Eigene Bereitschaft melden |
| POST | `/:matchId/start` | Bereiten Match als Host starten |
| POST | `/:matchId/rounds/:roundId/answer` | `requestId` und `optionId` abgeben |
| POST | `/:matchId/cancel` | Als berechtigter Host oder Administrator abbrechen |
| GET | `/:matchId/result` | Eigene Zusammenfassung nach Abschluss lesen |
| GET | `/:matchId/events?after=42` | Freigegebene Ereignisse seit einer Version lesen |

Weitere Schreibbefehle benötigen jeweils `requestId` als UUID. Für einen neuen Befehl wird eine neue Kennung verwendet. [Regelsatz](GAME_RULESETS.md) · [Tests und lokaler Start](GAME_ENGINE_TESTING.md)

# API-Fehlercodes

Fach- und Infrastrukturfehler nutzen dasselbe Format. Der HTTP-Status trägt die Semantik; erfolgreiche Codes werden nicht für Fehler verwendet. Der Client darf sich am stabilen Code orientieren, nicht am deutschsprachigen Meldungstext.

```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Die angeforderte Ressource wurde nicht gefunden."
  },
  "meta": {
    "requestId": "c6105950-8813-4aa4-ad89-9451b51f5363",
    "timestamp": "2026-12-02T21:00:00.000Z"
  }
}
```

| Status    | Code                | Bedeutung                                                            |
| --------- | ------------------- | -------------------------------------------------------------------- |
| 400       | BAD_REQUEST         | Nicht parsebares oder ungültiges HTTP-JSON                           |
| 400 / 422 | VALIDATION_FAILED   | DTO ungültig; öffentliche GET-DTOs verwenden 400                     |
| 401       | UNAUTHENTICATED     | Authentifizierung erforderlich; Infrastrukturcode für spätere Guards |
| 403       | FORBIDDEN           | Fehlende Berechtigung; Infrastrukturcode für spätere Guards          |
| 404       | RESOURCE_NOT_FOUND  | Unbekannte Route, nicht sichtbare oder fehlende Ressource            |
| 409       | CONFLICT            | Fremdschlüssel, Integritätsverletzung oder Schreibkonflikt           |
| 409       | DUPLICATE_RESOURCE  | Eindeutigkeitsverletzung                                             |
| 413       | PAYLOAD_TOO_LARGE   | Body überschreitet das konfigurierte Limit                           |
| 415       | UNSUPPORTED_MEDIA   | Nicht unterstützter Medientyp oder Body-Kompression                  |
| 429       | RATE_LIMITED        | Rate-Limit erreicht; Retry-After beachten                            |
| 500       | INTERNAL_ERROR      | Unbekannte Fehler ohne interne Meldung                               |
| 503       | SERVICE_UNAVAILABLE | Fehlende Bereitschaft, Datenbankverbindung oder Poolproblem          |
| 504       | REQUEST_TIMEOUT     | Handler-, Body- oder Datenbankfrist überschritten                    |

Bekannte Prisma-Fehler werden zentral übersetzt: P2002 → 409 Duplicate, P2003/P2004/P2034 → 409 Conflict, P2025 → 404, P1008 → 504, Verbindungs-/Poolfehler → 503. Sonstige Fehler werden nicht ungefiltert weitergereicht. Alte Health-Antworten behalten ihren dokumentierten Status-Body. Fehler vor dem Erreichen der HTTP-Anwendung (z. B. syntaktisch ungültige Header auf Socket-Ebene) liegen ausserhalb des JSON-Vertrags.

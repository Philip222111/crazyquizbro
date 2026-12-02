# REST-API

Lokal unter `http://localhost:3000`. Fachrouten liegen unter `/api/v1`; bestehende Systempfade bleiben stabil. Die [Swagger-Oberfläche](http://localhost:3000/api/docs/) und [OpenAPI-JSON](http://localhost:3000/api/docs/json) werden im Entwicklungsmodus aus den Nest-Controllern erzeugt. In Test und Produktion sind beide nicht registriert.

| Methode und Pfad                     | Rückgabe                                                                                            |
| ------------------------------------ | --------------------------------------------------------------------------------------------------- |
| GET /api/health                      | Bestehender Statusvertrag mit Laufzeit und Datenbankstatus, 200 oder 503                            |
| GET /api/version                     | Bestehende Antwort mit Anwendungsversion                                                            |
| GET /api/health/live                 | 200, wenn der HTTP-Prozess antwortet, auch ohne PostgreSQL                                          |
| GET /api/health/ready                | 200 nach Initialisierung und mit erreichbarer DB, sonst 503; wird beim Shutdown sofort nicht bereit |
| GET /api/v1/categories               | Gefilterte, paginierte Liste aktiver Kategorien                                                     |
| GET /api/v1/categories/tree          | Baum erreichbarer aktiver Kategorien, sortiert nach Reihenfolge und Slug                            |
| GET /api/v1/categories/{id}          | Einzelne aktive Kategorie, UUID erforderlich                                                        |
| GET /api/v1/categories/{id}/children | Paginierte direkte aktive Kinder; Elternkategorie muss aktiv sein                                   |

Der Readiness-Check prüft die Verbindung, nicht den Migrationsstand. `pnpm db:status` prüft den separat.

## Konventionen

- Ressourcen: englische Mehrzahl, Kleinbuchstaben, Bindestriche bei Mehrwortnamen. IDs sind UUIDs, Query-Namen sind camelCase. Ein Breaking Change erhält einen neuen URL-Präfix.
- GET/HEAD lesen; POST würde mit 201 anlegen, PATCH mit 200 teilweise ändern, PUT mit 200 ersetzen, DELETE mit 204 ohne Body löschen. In diesem Paket gibt es **keine** öffentlichen Schreib- oder Fragen-Endpunkte. Nicht registrierte Routen bzw. Methoden ergeben 404.
- Neue Antworten: 200 bei erfolgreichem Lesen, 400 bei ungültigem Input, 404 bei nicht vorhandenen oder inaktiven Ressourcen, 429 bei Limitierung, 503 bei nicht verfügbaren Abhängigkeiten. [Fehlercodes](./ERROR_CODES.md) enthält weitere Infrastruktur- und zukünftige Berechtigungsfälle.
- Alle Requests erhalten eine vom Server generierte X-Request-Id. Neue JSON-Antworten enthalten dieselbe ID und eine UTC-Zeit in meta. Die beiden alten Systemrouten behalten ihren JSON-Body; die ID ist dort im Header.

Beispiel einer paginierten Antwort (Beispielwerte, keine Live-Daten):

```json
{
  "success": true,
  "data": [
    {
      "id": "4aa5f285-05f8-4c5f-b84f-57d039255229",
      "slug": "geografie",
      "name": "Geografie",
      "description": "Wissensgebiet: Geografie",
      "iconRef": "globe",
      "themeColor": "#4CAF99",
      "parentId": null,
      "sortOrder": 0
    }
  ],
  "meta": {
    "requestId": "c6105950-8813-4aa4-ad89-9451b51f5363",
    "timestamp": "2026-12-02T21:00:00.000Z",
    "page": 1,
    "limit": 1,
    "total": 24,
    "totalPages": 24
  }
}
```

## Kategorien filtern

- Liste: `level=root|child`, `parentId=<UUID>`, `search=<Name, 1–80 Zeichen>`, `slug=<Kleinbuchstaben/Ziffern, mit Bindestrichen>`. `level=root` und `parentId` schliessen sich aus.
- Liste und Kinder: `page` ab 1; `limit` standardmässig 20, maximal 100; `sort=order|name|slug`; `direction=asc|desc`. Seite und Limit sind serverseitig zusätzlich konfigurierbar. Slug ist der Tie-Breaker bei identischer Reihenfolge bzw. identischem Namen. Leere oder über das Ergebnis hinausgehende Seiten liefern keine Datensätze. `total` zählt aktive Treffer der Filter, nicht nur die aktuelle Seite.
- Baum: `depth=1..8`, Standard 8 inklusive Wurzelebene. Nur vom aktiven Wurzelknoten über aktive Verbindungen erreichbare Knoten werden aufgenommen. Maximal 2'000 Knoten; bei Überschreitung 503 statt eines unvollständigen Baums. Für sehr grosse Kataloge Listen/Kind-Endpunkte verwenden.
- Detail akzeptiert keine Query-Parameter. Unbekannte, mehrfach gesetzte oder falsch typisierte Query-Eigenschaften werden abgelehnt. Suche behandelt Prozent und Unterstrich als normale Zeichen, nicht als Wildcards.

### Manuelle Probe

```powershell
Invoke-RestMethod 'http://localhost:3000/api/health/live'
Invoke-RestMethod 'http://localhost:3000/api/health/ready'
$roots = Invoke-RestMethod 'http://localhost:3000/api/v1/categories?level=root&limit=2'
$first = $roots.data[0].id
Invoke-RestMethod "http://localhost:3000/api/v1/categories/$first/children"
Invoke-RestMethod 'http://localhost:3000/api/v1/categories/tree?depth=2'
```

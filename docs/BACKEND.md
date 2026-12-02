# Backend-Architektur

```mermaid
flowchart LR
  A["Client"] --> B["Middleware: Request-ID, Header, CORS, Rate Limit, Parser"]
  B --> C["Globale DTO-Validierung"]
  C --> D["Controller"]
  D --> E["Fachservice"]
  E --> F["Prisma / PostgreSQL"]
  F --> E
  E --> G["Antwort-Interceptor"]
  G --> H["API-Antwort"]
  B --> J["Standardisierte Fehlerantwort"]
  C --> J
  E --> J
```

- `main.ts` lädt validierte Konfiguration und registriert SIGINT/SIGTERM. `application.ts` setzt globale Infrastruktur und lauscht erst nach Nest-Initialisierung. Im Shutdown wechselt der Health-Zustand auf draining. Der Listener schliesst, laufende Anfragen können fertig werden, verbleibende HTTP-Verbindungen werden nach der Frist geschlossen. Prisma wird nach dem HTTP-Server geschlossen. Kritische Bootstrap-Fehler beenden den Prozess mit Fehlercode.
- `config/`: unveränderter, typisierter Laufzeitwert per DI. `common/`: JSON-Logger, sichere Fehlerklassifizierung, HTTP-Middleware, strikte Zod-Pipe, Antwort-Interceptor, Pagination und OpenAPI-Generator. Keine leeren Module.
- `modules/health` und `modules/version`: Systemrouten mit rückwärtskompatiblen Legacy-Antworten.
- `modules/categories`: schmale Controller und deklarative DTOs; Fachservice mit feldselektierten Prisma-Abfragen, stabilen Seiten und begrenztem Baumaufbau. Listen und Zählung teilen eine Repeatable-Read-Transaktion. Index nach Aktivierung, Eltern-ID, Reihenfolge und Slug.
- `modules/questions`: interner Lese- und Auswahldienst, **kein Controller**. Suche nach Text, Kategorie, Schwierigkeit, Sprache, Typ und Status; IDs oder bereits im Match verwendete Fragen ausschliessbar. Ranked-Auswahl verwendet nur aktuelle, freigegebene Nicht-Seed-Fragen mit aktiver Kategorie. Der bestehende Schreibdienst validiert und versioniert weiterhin. PostgreSQL speichert verlassene Versionen atomar; die interne Projektion enthält Optionen, Quellen und Review-Unterlagen, die explizite öffentliche Projektion nicht.
- `database/`: gemeinsame Prisma-Verbindung, Health-Probe/Deduplizierung, Nutzer- und Redaktions-Transaktionen. Keine neue Persistenzschicht parallel zu Prisma. Tests bleiben im monorepo-weiten Testverzeichnis.

## Konfiguration und Betrieb

| Variable                                         | Standard und Wirkung                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NODE_ENV                                         | development, test oder production; Swagger nur development                                                                                              |
| PORT                                             | 3000, Bindung an Loopback                                                                                                                               |
| DATABASE_URL                                     | In Produktion erforderlich; andernfalls optional, Readiness ohne DB = 503                                                                               |
| WEB_ORIGIN / CORS_ORIGINS                        | Entwicklung standardmässig http://localhost:5173; CORS_ORIGINS als kommagetrennte Liste hat Vorrang. Produktion muss exakte HTTPS-Origins konfigurieren |
| LOG_LEVEL                                        | INFO; DEBUG, INFO, WARN, ERROR                                                                                                                          |
| API_VERSION                                      | 1, andere Werte sind bis zu einer implementierten API-Version ungültig                                                                                  |
| REQUEST_BODY_LIMIT_BYTES                         | 32768; harter Parser- und Grössencheck                                                                                                                  |
| REQUEST_TIMEOUT_MS                               | 8000; begrenzt Body-Einlesen und anschliessend Handler separat; Node begrenzt zusätzlich Header, Keep-Alive und Socket-Inaktivität                      |
| RATE_LIMIT_WINDOW_MS / RATE_LIMIT_MAX            | 60000 / 120; pro unmittelbarer Client-IP pro Prozess                                                                                                    |
| API_PAGE_SIZE / API_MAX_PAGE_SIZE / API_MAX_PAGE | 20 / 100 / 10000                                                                                                                                        |
| VITE_API_URL / VITE_API_TIMEOUT_MS               | http://localhost:3000 / 5000; Budget pro Frontend-Request inklusive maximal einer Wiederholung für geeignete GET-Fehler                                 |

Logging schreibt JSON-Zeilen nach stdout mit Zeitpunkt, Level und Ereignis. Für HTTP werden nur Methode, statisches Routenmuster, Status, Dauer und servergenerierte Request-ID protokolliert; unbekannte Routen erscheinen als unmatched. Fehlerereignisse enthalten sichere Codes, keine Raw-Exception-Texte. Verbindungsereignisse beschreiben den Zustandswechsel, nicht URL oder Credentials.

## Erweiterung in späteren Tasks

Authentifizierung und rollenbasierte Nest-Guards kommen vor privilegierten Controllern; Services erhalten keine fingierten Rollen. Benutzerverwaltung, Spielerprofile, Matchmaking, Multiplayer, Game Engine, Power-ups, Ranglisten, Statistiken, Clans, Freunde, Turniere, Events, Shop, KI-Fragensystem und Administration bleiben getrennte Fachmodule, sobald ihre Arbeitspakete zugeteilt sind.

Task 04 kann die vorhandene Infrastruktur für Konfiguration, Module, Readiness und Shutdown erweitern. Es sind noch kein Redis-Client, WebSocket-Adapter, gemeinsamer Rate-Limit-Speicher oder vertrauenswürdige Proxy-Kette konfiguriert.

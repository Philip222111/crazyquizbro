# Prüfberichte

## Task 03/60 – Backend-Grundarchitektur und REST API

### Vorgängerprüfung vor Änderungen

- **Task 01:** Dokumentation, Start, Installierbarkeit, Build sowie alte Systemverträge geprüft. Chrome-Lauf mit echter API für 360, 768 und 1440 px inklusive Abbruch und Wiederholung erfolgreich.
- **Task 02:** Lockfile-Installation, Build, Typprüfung, Lint, 4 Systemtests und 7 PostgreSQL-Tests bestanden. Beide bisherigen Migrationen wurden in einem frischen Testschema ausgeführt. Die wiederholte Seed-Ausführung bestätigte 24 Hauptkategorien, 72 Unterkategorien, 120 eindeutige Draft-Entwicklungsfragen und 0 redaktionelle Freigaben. Konto-, Kategorie-, Fragen-, Freigabe- und Matchintegrität, Schutz der Lösungen und DB-Health funktionierten. Keine blockierenden Altfehler.

### Endstand Task 03

| Prüfung                                 | Tatsächliches Ergebnis                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installation, Build, Typprüfung, ESLint | `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm typecheck` und `pnpm lint` erfolgreich                                                                                                                                                                                                                                                               |
| Unit-, System- und API-Tests            | `pnpm test`: 10 bestanden, 0 fehlgeschlagen. Konfiguration, Grenzen, Fehlerzuordnung, Liveness/Readiness, Legacy-Verträge, Request-ID, Drosselung, Header, CORS, Body-Limit, Body-Frist, unregistrierte Schreibpfade, bereinigte Logs, kontrollierter HTTP-Shutdown und OpenAPI-Dokument geprüft                                                           |
| PostgreSQL und REST-Integration         | `pnpm test:db`: 9 bestanden, 0 fehlgeschlagen. Alle drei Migrationen und 15 Fachtabellen bestätigt. Erneuter Seed und Task-02-Regeln geprüft. Echte HTTP-Aufrufe der vier Kategorierouten mit Filtern, Umlaut-Seed-Slugs, Suche, Tiefe, stabilen Seiten, inaktiven Kategorien und Fehlern. Alte Fragenversionen, interne Filter und Ranked-Auswahl geprüft |
| Sicherheit                              | `pnpm audit --prod` ohne bekannte Meldungen; lokaler Schlüssel-/Token-Musterscan ohne Treffer. Tests verwendeten nur isolierte PostgreSQL-Schemas, keine bestehenden Benutzerdaten                                                                                                                                                                         |

Separater Upgrade-Test: Die ersten zwei Migrationen in einem isolierten Schema angewendet, Task-02-Daten befüllt, danach nur die dritte Migration ausgeführt. Der SHA-256-Fingerabdruck aller 96 Kategorien und 120 Fragen samt Optionen und Quellen inklusive IDs war vor und nach dem Upgrade identisch.

Chrome: Zwei Durchläufe mit je 360, 768 und 1440 px ohne horizontalen Überlauf. Mit PostgreSQL wurden die echte Versionsantwort und alle 24 Hauptkategorien angezeigt. Ohne Datenbank wurde die 503-Readiness als »Datenbank nicht bereit« angezeigt. Netzwerkfehler, manuelle Wiederholung, erfolgreicher erneuter Abruf und sichtbarer Request-Timeout wurden in beiden Durchläufen geprüft. Der Swagger-Browserlauf überprüfte Titel und gerenderte Kategorienroute.

Behoben und erneut geprüft: Die Browser-Fixture öffnet Prisma nicht im Elternprozess vor der Codegenerierung; Seed und Entwicklungsstart blockieren dadurch unter Windows nicht dieselbe DLL. Der Swagger-Selektor berücksichtigt den Titel mit Versionszusatz. Zusätzliche EBUSY-Sperren im synchronisierten OneDrive-Ordner wurden durch erneute Abnahme mit unverändertem Quellcode und sauberer Lockfile-Installation in einem nicht synchronisierten Windows-Ordner umgangen.

Nicht geprüft: Live-Betrieb unter Produktionslast, tatsächliche POSIX-Signalzustellung (Windows-Umgebung) oder Mehrinstanz-Limits. Der Shutdown-Pfad selbst wurde per HTTP-Integration geprüft. Ausführbare Anfragen und Konfiguration stehen in [API](./docs/API.md) und [Backend](./docs/BACKEND.md).

## Task 02/60 – Datenbank und Datenmodelle

Datum: 2026-12-02. Windows, Node.js 22.14.0, pnpm 10.28.2, Prisma 6.19.3, Docker und PostgreSQL 17.

### Erneute Prüfung von Task 01 vor Implementierung

Die Dokumente, Workspace-Struktur und Konfiguration wurden geprüft. Der unveränderte Stand von Task 01 lag lokal ohne Commit für die Projektdateien vor; der Git-Startcommit blieb unverändert. Lockfile-Installation, separater Build, TypeScript, Lint, beide bestehenden Tests und der Chrome-Lauf bei 360, 768 und 1440 px waren erfolgreich. API-Version, Health, CORS, 404, Browserkommunikation, Fehleranzeige und Wiederholung wurden erneut geprüft. Keine blockierenden Altfehler.

### Endstand Task 02

| Prüfung                                                                       | Ergebnis                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm typecheck`, `pnpm lint` | Alle erfolgreich, keine Typ- oder Lintfehler                                                                                                                                                                                                                                                |
| `pnpm test`                                                                   | 4 bestanden, 0 fehlgeschlagen: Basis-Konfiguration, Status ohne DB-Konfiguration, Version/CORS/404, nicht erreichbare PostgreSQL-Instanz und URL-Schutz                                                                                                                                     |
| `pnpm test:db`                                                                | 7 bestanden, 0 fehlgeschlagen. Beide versionierten Migrationen in einem isolierten Schema angewendet; Migrationsstand, Tabellen und Zeittypen verifiziert                                                                                                                                   |
| Datenintegrität                                                               | Kontonormalisierung, Eindeutigkeit, Profile/Einstellungen, Kategorie-Fremdschlüssel und konkurrierende Zyklen; Optionen, Freigaben, Revisionen und Auditverweise; Ranked-Sperre, Snapshots, Antwortversuche, Match-Fremdschlüssel, Ergebnis-Eindeutigkeit, Löschschutz und Rollback geprüft |
| Seed und persistentes Docker-Volume                                           | Lokales `db:migrate`, `db:status` und zweimal `db:seed` erfolgreich. Abfrage nach Stopp und Neustart: 24 Hauptkategorien, 72 Unterkategorien, 120 Draft-Fragen und 0 freigegebene Seed-Fragen. Testfreigaben nur im anschliessend entfernten Scratch-Schema                                 |
| HTTP-Readiness                                                                | 200 bei erreichbarer PostgreSQL-Instanz; 503 bei fehlender Konfiguration oder nicht erreichbarer DB, ohne Verbindungsdetails                                                                                                                                                                |
| Chrome-Regression                                                             | Beide Läufe erfolgreich, mit echter DB und ohne DB-Konfiguration. Je 360, 768 und 1440 px ohne horizontales Überlaufen. Netzwerkabbruch, Fehleranzeige und erneute Verbindung geprüft                                                                                                       |
| Produktionsaudit                                                              | Nach gezielten Aktualisierungen von `deepmerge-ts` und `effect` meldete `pnpm audit --prod` keine bekannten Schwachstellen                                                                                                                                                                  |

Behoben und erneut geprüft: Prisma-CLI-Auflösung aus dem richtigen Package-Manifest, explizites TypeScript-Stripping für lokale CLI-Aufrufe unter Node 22.14, konsistente asynchrone Validierungsfehler und Browser-Testtiming beim initialen Neustart des API-Watchers. Die gezielten pnpm-Overrides beheben zwei Registry-Meldungen im Prisma-Konfigurationspfad; Build, Migrationen und Tests danach erneut erfolgreich.

Keine Produktionsdaten verwendet oder verändert. Manuelle Reproduktion siehe [Datenbankanleitung](./docs/DATABASE.md). Nicht Teil dieser Abnahme: Studio-Oberfläche manuell bedienen, Lasttests, produktive DB-Rollen/Backups oder weitere Plattformen.

## Task 01/60 – Projektinitialisierung

Datum: 2026-12-02. Windows, Node.js 22.14.0, pnpm 10.28.2 via Corepack, TypeScript 5.9.3. Vorgängerprüfung: sauberer leerer main-Branch; keine bestehende Testsuite, keine Regressionstests aus früheren Tasks möglich.

| Prüfung                                                  | Tatsächliches Ergebnis                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Installation und anschliessend install --frozen-lockfile | Erstinstallation 283 Pakete; Lockfile bestätigt, keine Änderung nötig                                                                                                                                                                                                           |
| pnpm build (als Teil von pnpm test)                      | Shared und NestJS kompiliert, Vite-Production-Bundle erzeugt                                                                                                                                                                                                                    |
| pnpm typecheck / pnpm lint                               | Alle drei Pakete ohne Typfehler; ESLint Exit 0                                                                                                                                                                                                                                  |
| node:test über pnpm test                                 | 2 Tests bestanden, 0 fehlgeschlagen, 0 übersprungen                                                                                                                                                                                                                             |
| Konfigurationsprüfung                                    | Standardwerte, Portüberschreibung, ungültige Ports und Origins geprüft                                                                                                                                                                                                          |
| Integration                                              | Echter Server auf freiem lokalen Port; Health, Prozesslaufzeit, Releaseversion, erlaubte/fremde Origin sowie 404 ohne Stacktrace geprüft                                                                                                                                        |
| node tests/dev-browser.mjs                               | Zentraler Entwicklungsstart mit Vite und NestJS. Chrome: echter Health-Erfolg bei 360, 768 und 1440 px; kein horizontaler Überlauf; gezielt abgebrochene Netzwerkanfrage führt zur Fehleranzeige, Wiederholung nach Freigabe wieder verbunden. Keine unbehandelten Seitenfehler |
| Sicherheit                                               | pnpm audit --prod: keine bekannten Schwachstellen gemeldet. Projektdateien auf gängige Token- und private Schlüsselmuster geprüft: keine Treffer. Dies ist kein vollständiger Sicherheitsaudit                                                                                  |
| Struktur                                                 | Workspace-Pakete, reservierte Verzeichnisse, Beispielkonfiguration und Projektdokumente vorhanden                                                                                                                                                                               |

## Hindernisse und Wiederholungen

- Ein verschachtelter direkter pnpm-Aufruf scheiterte am fehlenden globalen Shim. Interne Aufrufe verwenden Corepack; Build und zentraler Entwicklungsstart danach erfolgreich.
- Die Windows-Sandbox verweigerte esbuild die Auflösung des absoluten Projektpfads. Derselbe Build lief im Benutzerkontext erfolgreich.
- Ein Offline-Installationsversuch unter anderem Sandbox-Konto brach vor einer Neuverknüpfung ab. Die Lockfile-Prüfung im ursprünglichen Installationskontext war erfolgreich.

Manuelle Reproduktion: siehe [Start- und Prüfanleitung](./README.md). Nicht geprüft: Lastverhalten, andere Browser/Betriebssysteme und öffentlicher Produktivbetrieb.

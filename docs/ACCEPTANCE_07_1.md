# Task 07.1 · Lokale technische Abnahme

Prüfdatum 3. Dezember 2026. Ausgangspunkt war der saubere Branch `main` bei `494217f`. PR 1 hatte den Cloud-Implementierungscommit `b9db4b7` bereits integriert. Vor Arbeitsbeginn waren keine PRs offen. Nach der Installation aus dem Lockfile bestanden vor Änderungen zehn Basisprüfungen. Die Vorgängerprüfung von Task 07 umfasste die reale Systemseite und das Routing einschliesslich direkter Aufrufe, History, Gastnavigation, persistenter Einstellungen, Offline- und Fehlerseiten sowie mobiler Navigation.

| Task | Bestand, Fehler und Ergebnis der lokalen Prüfung |
| --- | --- |
| 01 | Workspace, Shared-Paket, Frontend und Backend vorhanden. Lockfile, Build, Typprüfung, ESLint und zehn Basistests erfolgreich. Der Entwicklungsstart liefert Health, Version und Daten aus PostgreSQL im Browser. Der Compose-Aufruf lädt die Root-Konfiguration jetzt explizit. Abgenommen. |
| 02 | Drei Migrationen zuerst auf separater Testinstanz angewendet, anschliessend auf neuer Entwicklungsdatenbank. 15 Fachtabellen, 18 Fremdschlüssel und 43 Indizes einschliesslich Migrationsverwaltung. Neun DB-/REST-Tests prüfen unter anderem Zyklen, Constraints, Transaktionen, Löschschutz und historische Fragenversionen. Zweifacher Seed und direkte SQL-Zählung bestätigen 24 Hauptkategorien, 72 Unterkategorien, 120 Entwürfe, 312 Optionen und null Freigaben. Abgenommen. |
| 03 | REST, Request-IDs, Eingabefehler, sichere Fehlercodes, Logging, CORS, Drosselung, Timeout, Liveness und Readiness geprüft. Reale Kategorienabfragen prüfen Filter, Sortierung und Seiten. Swagger im Browser mit echten Daten geprüft. Interner Fragenzugriff und administrative Schreiboperationen sind nicht öffentlich freigegeben. Der DB-Test nutzt die isolierte Redis-Verbindung für Readiness. Abgenommen. |
| 04 | Zwei Server und unabhängige Clients im selben technischen Raum, Raumisolation, Sitzungsfortsetzung, Rate Limits, Redis-Ausfall und Wiederherstellung bestanden. Ein unbehandelter abgelehnter Redis-Publish konnte den Prozess beenden. Der Adapter behandelt diese asynchrone Ablehnung und zählt Fehler. Der erneute Ausfalltest, drei Echtzeit-Browserläufe und der Lasttest bestanden. Produktionssperre geprüft. Abgenommen. |
| 05 | Die Kriterien stammen aus Task 07.1 Abschnitt 14. Vorhandene Node- und Playwright-Suites ergänzt um isolierte React-Komponentenprüfung, axe, Coverage, unabhängige Prüfbefehle, CI und Artefakt-Upload. Keine zusätzliche Runner-Architektur. Drei moderate transitive Auditbefunde aus der Coverage-Toolchain durch eingegrenzte Versionsauflösungen behoben. Lokale Prüfungen bestanden. |
| 06 | Vier Marken-SVGs, 40 UI-Komponenten, 24 Gaming-Komponenten, sieben Layout-Komponenten, 24 Themen und neun Ränge bestätigt. Windows-ESM-Import für Vite korrigiert. Ghost-Button-Hintergrund und Fokus des Dialogauslösers korrigiert. Drei Browser-Engines prüfen Showcase, Label, Tastatur, Dialog, Status, Reduced Motion, vier Layoutgrössen, Kontrast und Produktionsausschluss. axe meldet auf dem geprüften Showcase keine Verstösse der gewählten WCAG-Tags. Für den Umfang von Task 07.1 abgenommen. |
| 07 | Shell, Sidebar, Mobile-Navigation, Gaststatus, Spielmodusübersicht, Einstellungsgrundstruktur, Fehlerseiten und aktive Routen sind vorhanden. Navigation und reale Systemseite in drei Browser-Engines bestanden. Mobiler Menüauslöser fokussiert sich vor Öffnen des Drawers auch unter WebKit. Abgenommen. |

## Messumgebung und Infrastruktur

Windows 11 Home x64, Intel Core i7-14700F mit 28 logischen Prozessoren, rund 31,8 GiB nutzbarer RAM. Vorhandene Werkzeuge: Git 2.49.0.windows.1, Node 22.14.0, Corepack mit pnpm 10.28.2, Docker Engine 29.6.1, Compose 5.2.0, GitHub CLI und Chrome. Die pnpm-CLI war über Corepack verfügbar. Playwright verwaltet zusätzlich Firefox und WebKit im Benutzerprofil. PostgreSQL 17.12 und Redis 7.4.12 laufen als Linux-Container. Beide Redis-Dienste verweigerten unauthentifiziertes PING. Getrennte Dev- und Testzugänge liegen in der ignorierten lokalen Konfiguration. Es wurden keine bestehenden Anwendungsdaten übernommen oder gelöscht.

Prisma CLI/Client 6.19.3, Ziel `windows`, Engine-Commit `c2990dca591cba766e3b7ef5d9e8a84796e47ab7`. Beide offiziellen Engine-URLs unter `https://binaries.prisma.sh/all_commits/<Engine-Commit>/windows/` lieferten HTTP 200 für `query_engine.dll.node.gz` und `schema-engine.exe.gz`. Generierung, Migration, Laden der nativen DLL und echte Abfragen funktionierten. Der frühere Cloud-403 ist lokal aufgehoben. Parallele Generierung während eines laufenden Backendtests führte unter Windows einmal zu EPERM. Die sequenziellen Standardprüfungen bestanden.

## Prüfprotokoll

`build`, `typecheck`, `lint`, `test`, Frozen-Lockfile-Installation und vollständiges Dependency-Audit erfolgreich. Der abschliessende Audit meldete null bekannte Befunde. Die früheren beiden ESLint-Fehler und der hohe transitive ws-Befund waren im Ausgangsstand bereits korrigiert.

| Abschliessende lokale Prüfgruppe | Bestanden |
| --- | ---: |
| Basis, DB-/REST, Redis und Mehrinstanzbetrieb im Coverage-Lauf | 24/24 |
| React-Komponente, Theme, interaktiver Showcase und Navigation, je Chrome, Firefox und WebKit | 12/12 |
| Browser-End-to-End gegen echte DB/API, je Engine, 360/768/1440 px | 3/3 |
| Zwei unabhängige Echtzeit-Browser-Kontexte mit Transportverlust, je Engine | 3/3 |
| Mehrinstanzlast auf Loopback | 1/1 |
| **Gesamt ohne zusätzliche Wiederholungsläufe** | **43/43** |

Null abschliessend fehlgeschlagene oder blockierte Fälle dieser Matrix. Bei einzelnen Vorläufen traten Windows-Pfadfehler, ein fehlender expliziter axe-Browserkontext, ein Firefox-Seitenabsturz nach dem Scan und eine WebKit-Fokusabweichung auf. Nach der Korrektur der Fixtures, der Fokusbehandlung und der Ausführung des Scans im Anschluss an die Interaktion bestanden die betroffenen Läufe. Der echte HTTP-Fehlerpfad wird im E2E-Test durch gezielte Unterbrechung einer Anfrage geprüft.

Coverage für den kompilierten Server und das Shared-Paket: Statements und Lines 94,12 % (4004/4254), Functions 91,84 % (214/233), Branches 79,35 % (684/862). Die vorläufigen Ziele sind in diesem Messbereich erfüllt. React und die Browser-Bundles sind funktional geprüft und in diesen Prozentwerten nicht enthalten.

## Lastmessung

50 erfolgreiche und null fehlgeschlagene Verbindungen, zwei Backend-Prozesse, fünf Räume zu zehn Clients, zehn kontrollierte Wiederaufnahmen, 50 gesendete Nachrichten, 500 eindeutige Zustellungen, null fremde Zustellungen, Fehlerrate 0 %. Gesamtdauer 3,430 s, Messfenster für Verbindungen, Verkehr und Wiederaufnahme 415 ms. ACK-Zeit: Mittelwert 4,90 ms, Median 4,85 ms, P95 6,35 ms, P99 6,50 ms. Die Prozesse verbrauchten je 78 ms CPU-Zeit, entsprechend je 18,81 % eines logischen Kerns im Messfenster. RSS am Ende 118,72 und 117,63 MiB. Die Messung beschreibt diesen kurzen lokalen Lauf.

## Grenzen und Repository

Die Browserprüfung umfasst Playwright-Engines und simulierte Viewports. Eine manuelle Abnahme mit assistiven Geräten, physische Mobilgeräte, Produktionshosting und spätere Spielfunktionen bleiben eigene Arbeiten. Das HTTP-Rate-Limit gilt pro Prozess. Der Entwicklungsseed enthält ausschliesslich Entwürfe.

Die Implementierung liegt auf `fix/local-acceptance-07-1`, Quellcode-Commits `0da03b5` und `7fcb688`. [Pull Request 2 und seine Prüfungen](https://github.com/Philip222111/crazyquizbro/pull/2) · [Einrichtung und Prüfbefehle](LOCAL_DEVELOPMENT.md)
## Geänderte Dateien und Startverhalten

- `AGENTS.md` hebt die Cloud-Beschränkung auf. `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore` und `eslint.config.mjs` regeln Befehle, Werkzeuge und generierte Artefakte. Neu sind `scripts/local-env.mjs` und `.github/workflows/acceptance.yml`.
- `apps/server/src/realtime/redis-io.adapter.ts` behandelt Publikationsfehler. Die TypeScript-Konfigurationen in Server und Shared legen ihren inkrementellen Buildzustand in den jeweiligen dist-Ordner. Damit schreiben die Watcher beim regulären Start die gerade gebauten Dateien nicht sofort erneut. Der zuvor beobachtete Neustart mit EBUSY unter Windows trat im wiederholten regulären Starttest nicht auf.
- `apps/web/src/app/Shell.tsx`, `apps/web/src/dev/Showcase.tsx`, `apps/web/src/design-system/components.css` und `apps/web/src/dev/showcase.css` enthalten die Fokus-, Kontrast- und Tooltipkorrekturen. Der erste Linux-Lauf zeigte bei 390 px einen Überlauf, der sich lokal mit breiterer Ersatzschrift am Tooltip reproduzieren liess.
- `tests/browser-fixture.mjs` ist neu. Angepasst wurden Designsystem-, Navigations-, Browser-E2E-, Echtzeit-Browser- und Lasttest sowie die System-Fixture unter `tests/`.
- README, Roadmap, Fortschritt, Architektur, Changelog, Sicherheitsbericht, bekannte Probleme und Prüfbericht verweisen auf die lokalen Ergebnisse. Unter `docs/` wurden die Checklisten, Cloud- und Barrierefreiheitshinweise abgeglichen. Neu sind dieses Prüfprotokoll, das lokale Entwicklungshandbuch und die Beschreibungen zu Redis, Echtzeitbetrieb und WebSocket-Protokoll.

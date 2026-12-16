# Änderungen

## MC-009-M1 · Weiche Bewegungen

- Gleitende Markierung des aktiven Eintrags in Sidebar, mobiler Leiste, Einstellungen, Wissensuniversum und Tabs.
- Gestaffelter Seiteneintritt, weiche Overlays und eine Sidebar, die ohne umbrechende Beschriftung ausklappt.
- Neue Tokens für Markierung, Eintritt und Staffelung. „Reduziert“, „Deaktiviert“ und die Systemeinstellung bleiben wirksam. [Abnahme](docs/acceptance/MOTION_REFINEMENT.md)

## Task 19.1 · Projektstabilisierung

- Integrationsstand über Tasks 01–19 mit zusammengeführter Dokumentationshistorie.
- Eigenständiger Web-Build, Vercel-Konfiguration, LF-Shellskripte und isolierte Build- und Deploy-Prüfpfade.
- Optionale gemeinsame Redis-Drosselung für die HTTP-Anwendung.
- Eigene benannte Trainingsvorlagen im Browserspeicher und Wiederholung eines gescheiterten Katalogabrufs.
- Privater Bestand um 106 Single-Choice-Entwürfe erweitert und als geprüftes lokales Git-Bundle gesichert. [Abnahme](docs/PROJECT_STABILIZATION_TASK_19_1.md)

## Task 19 · Trainingszentrum und Quiz-Bots

- Sechs ungewertete Trainingsmodi mit Themenwahl, Vorlagen, Wiederholung und persönlichen Statistiken.
- Zwölf versionierte Bot-Persönlichkeiten mit fünf Stufen, persistenten Entscheidungen und autoritativer Punktevergabe.
- Einstieg über Dashboard, Wissensuniversum und Modusübersicht. Training verwendet die bestehende Matchoberfläche. [Trainingsmodi](docs/TRAINING_MODE.md)

## Task 18 · Interaktive Matchoberfläche

- Eigene Matchroute mit Vorbereitung, Countdown, Single Choice, Zeitfenster, visueller Auflösung, bestätigten Punkten und Grundresultat.
- Authentifizierte Match-Ereignisse, Abgleich nach Reload und Verbindungsunterbrechung, idempotente Antworten.
- Responsive Ansichten, Tastaturbedienung, Audio, Darstellungsoptionen und interne Referenzmatches. [Matchoberfläche](docs/MATCH_UI_ARCHITECTURE.md)

## Task 17 · Dynamisches Punktesystem

- Versionierte STANDARD- und PURE_ACCURACY-Bewertung mit autoritativer Zeit, Combo und Perfect-Match-Bonus.
- Unveränderliche Rundenbelege, idempotente Vergabe und gespeicherte Rangfolge mit geteilten Plätzen.
- Teilnehmerbezogene Score-Projektionen, Diagnose und reproduzierbare Balancing-Simulationen. [Scoring Engine](docs/SCORING_ENGINE.md)

## Task 16 · Serverseitige Game Engine

- Interne Referenzmatches mit validierten Konfigurationen, expliziten Zuständen und fixierten veröffentlichten Fragenrevisionen.
- Transaktionale Single-Choice-Antwortannahme, serverseitige Deadline, Timeouts, Auswertung, Abschluss und Abbruch.
- Persistierte Termine, konkurrierende Scheduler, idempotente Kommandos und ein versioniertes Ereignisjournal. [Game Engine](docs/GAME_ENGINE.md)

## Task 15 · Teilumsetzung

- Offline-Paketvalidator mit Manifest, Abdeckung und Duplikatprüfung.
- Versionierter, wiederholbarer Import über die vorhandenen Redaktionsrouten. Mehrfachauswahl nutzt den vollständigen typisierten Fragenentwurf.
- Administrationsmatrix mit Zahlen zu veröffentlichten Fragen, Quellen und Wiedervorlagen.
- 238 eigenständige Entwürfe separat gesichert. [Fragenpool](docs/INITIAL_QUESTION_POOL.md)


## Qualitätsprüfung nach Task 14

Das Admin-Dashboard und das Content Health Center zählen veröffentlichte Fragen unter der Kategorie der veröffentlichten Version. Fragenliste und öffentlicher Kategoriebaum lesen ihre Daten mit je einer SQL-Abfrage. Die Shell pausiert Statusabfragen bei ausgeblendeten Tabs. Die serverseitige Sitzungsprüfung liest die für die Autorisierung benötigten Felder.

## Task 14

Fragenübersicht, typisierte Editoren, unabhängige Freigabe, Veröffentlichung, Revisionen, Qualitätsprüfung, Dateiaustausch und Abdeckungsmatrix ergänzt.

## Task 13

Admin-Layout, Rollenmatrix, Kontoaktionen, Kategoriepflege, geschützte Fragenansicht, Moderation, Audit, Ankündigungen und serverseitige Plattformsteuerung hinzugefügt. Audit-Ergebnisse lassen sich filtern. Kontomassnahmen halten Zustandswechsel und Sperrfristen fest.

## 5. Dezember 2026 · Task 12.1

Private Profilaufrufe übermitteln das beim Öffnen angezeigte Konto. Der Server weist eine abweichende Sitzung vor dem Lesen, Exportieren, Ändern oder Anonymisieren zurück. Der Profil-Editor und die Vorschau werden beim Kontowechsel neu initialisiert. Die CI wiederholt den Profilablauf mit Firefox und WebKit. Die vorübergehende Cloud-Strategie steht in AGENTS.md.

## Task 12 · 2026-12-04

- Eigenes und öffentliches Profil, Profilbearbeitung, 24 Standardavatare, 24 Banner und neun Profilakzente.
- Wissenspass, Interesse-Signatur, Profil-Vollständigkeit und kontobezogene Synchronisierung.
- Explizite Gastdatenübernahme, serverseitiger Datenschutz, JSON-Datenexport und Kontoanonymisierung.

## Task 11 · 2026-12-04

- Echte Konten mit Argon2id, E-Mail-Verifizierung, widerrufbaren Sitzungen und Passwort-Wiederherstellung.
- Kontorouten, Geräteübersicht und Dashboard mit Basisprofil. Lokale Favoriten und Themenauswahlen sind je Benutzer getrennt.
- Mailpit für Entwicklung und CI sowie verteilte Limits und ein authentifizierter Socket.IO-Namespace.

## Task 10 · 2026-12-04

- Responsive Hauptnavigation für schmale und niedrige Viewports, Safe Areas, Fokusführung und begrenzte Inhaltsbreite auf Ultrawide-Monitoren.
- Globale Bewegungstokens, konsistente Router-Ladezustände und optionale Spielrückmeldungen mit Bewegungsreduktion.
- Zentrale Audioverwaltung mit synthetisierten UI-Effekten, Lautstärke pro Kanal, Stummschaltung und lokaler Persistenz.
- Zweifinger-Zoom und angepasste Zeigersteuerung der Galaxie, lokale Grafikprofile und isolierte Entwicklungsroute für Animationen und Audio.

## Task 09 · 2026-12-04

Interaktive Wissensgalaxie, zwei alternative Ansichten, Suchindex, Filter und Kategorie-Deep-Links ergänzt. Favoriten, Roulette, persönliche Themenauswahl und Vergleich greifen auf den aktiven Kategoriebaum zu. Dashboard-Karten führen direkt in die passende Wissenswelt.


## Task 08 · 2026-12-04

Gaming-Startseite mit Arena-Hero, Schnellstart, gemeinsamem Moduskatalog und echten Wissenswelten ergänzt. Lokale Kompaktansicht, persönliche Entwicklungsansicht und Browserabnahme für Fehlerzustände und den Produktionsausschluss hinzugefügt.


## Task 07.1 · 2026-12-03

Lokaler Stack, getrennte Testdienste, sichere Ersteinrichtung, plattformübergreifende Browser-Fixtures, Komponententest, axe, Coverage, CI und Lastmetriken. Redis-Publish-Fehler, Dialogfokus, Ghost-Button-Kontrast und mobile Tooltip-Anordnung korrigiert. [Abnahme](docs/ACCEPTANCE_07_1.md)


## Task 06 – Globales Designsystem und visuelle Identität, 2026-12-03

- Eigenes MINDCLASH-SVG, horizontale und monochrome Varianten, kompaktes Symbol und Favicon eingeführt.
- Zentrale Design-Tokens, 24 Wissenswelten, neun Rangembleme und wiederverwendbare UI-, Gaming- und Layout-Komponenten ergänzt.
- Interaktiven Entwicklungs-Showcase mit gekennzeichneten Fixtures und automatisierten Chromium-Prüfungen umgesetzt.

## Cloud-Strategie und Task 04, 2026-12-03

- Vorübergehende Cloud-Strategie in AGENTS.md und offene Abnahmekriterien in der Prüfdokumentation erfasst.
- Echtzeit-Validierung und Integrations-Fixtures überarbeitet, Redis-Compose-Start mit restriktiven Leserechten repariert und transitive ws-Abhängigkeit aktualisiert.
- Echte Redis-, Echtzeitbrowser- und Lasttests ausgeführt. Wiederholbare Skripte und offene Prisma-Prüfungen aufgenommen.

## Task 04 – Vorgängerprüfung, 2026-12-03

- Cloud-Prüfung von Task 01 bis 03, PostgreSQL-SQL-Migrationen, Redis-Dienst und Vite-Produktionsbuild dokumentiert. Die vollständige Vorgängerabnahme wartet auf den offiziell benötigten Prisma-Engine-Download.

## Task 03 – Backend-Grundarchitektur und REST API, 2026-12-02

- Health, Version, Kategorien und internen Fragenzugriff als Nest-Module getrennt. Neue Fachrouten unter `/api/v1`, alte Systemantworten unverändert.
- Aktive Kategorien aus PostgreSQL als Liste, Baum, Detail und direkte Kinder mit stabiler Suche und Pagination bereitgestellt.
- Explizite Zod-Validierung, standardisierte JSON-Fehler, Request-IDs, sicheres JSON-Logging, Rate Limits, Header und Fristen ergänzt.
- Additive Migration für Suchindizes und unveränderliche Fragenrevisionen ergänzt. Kein öffentlicher Fragenpool oder Schreib-Endpunkt.
- Typisierten Frontend-Client mit Status, echter API-Version und Kategorien sowie lokale Swagger-Dokumentation hinzugefügt.

## Task 02 – Datenbank und Datenmodelle, 2026-12-02

- PostgreSQL 17, Prisma-Client, zwei versionierte Migrationen und getrennte Compose-Dateien für persistente Entwicklung und isolierte Tests eingerichtet.
- 14 Fachtabellen für Konten, Einstellungen, Kategorien, Versionsfreigaben und dauerhafte Matchergebnisse modelliert.
- Redaktionelle Transaktionen, IDs und Fremdschlüssel, Rank-Zulassung, Kategoriezyklen und unveränderliche Match-Snapshots abgesichert.
- Reproduzierbaren Entwicklungsseed mit 24 Hauptkategorien, 72 Unterkategorien und 120 nicht freigegebenen Fragen ergänzt.
- Datenbankbereitschaft in API und Startseite integriert; Versionsendpunkt unverändert.
- Sicherheitsupdates für zwei transitive Prisma-Konfigurationspakete über gezielte pnpm-Overrides eingebunden.
- Lokale Datenbankbefehle, Integrationsprüfungen, ER-Diagramm und Anonymisierungskonzept dokumentiert.

## 0.1.0 – Task 01, 2026-12-02

- pnpm-Monorepo mit gemeinsamem TypeScript-Vertrag und einer Releaseversion eingerichtet.
- React-Diagnoseseite mit echter Health-Anfrage, Timeout, Fehleranzeige und Wiederholungsaktion implementiert.
- NestJS-System-API, Konfigurationsprüfung, lokale CORS-Allowlist und Logging eingerichtet.
- Build-, Entwicklungs-, Formatierungs-, Lint- und Testabläufe angelegt; Projektregeln, Architektur, Prüfbericht und offene Spezifikationen dokumentiert.
- Keine bestehende Projektdatei ersetzt, kein früheres Produktverhalten verändert.

## Task 07 – Navigation

Application Shell, Desktop-Sidebar, mobile Navigation, Gastmenü und 34 benannte Routen ergänzt. Systemdiagnose nach `/system` verlegt und die Browserregression angepasst. Produktionsrouter, Zurück/Vorwärts und lokale Anzeigeeinstellungen sind durch einen Chromium-Test abgedeckt.

# Entwicklungsroadmap

Am 10. Dezember 2026 läuft die lokale Gesamtabnahme für Tasks 01–19. Das Erreichen von 19/19 setzt die Einzelabnahmen einschliesslich der sechs Sprachen, des Fragenbestands und der überarbeiteten Oberfläche voraus. Task 20 wartet auf ausdrückliche Freigabe. [Prüfstand](docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md)

Stand: 9. Dezember 2026 · Arbeitspakete 14.2-A bis 14.2-D (technische Endabnahme) · Basis `main` @ `b890180`

Die vollständige Roadmap umfasst 60 Haupttasks in zwölf Phasen. Sie wurde mit dem Arbeitspaket 14.2-A übermittelt und ersetzt den früheren Hinweis, der Gesamtplan sei nicht mitgeliefert worden. Das ergänzende Arbeitspaket 07.1 prüfte die technischen Grundlagen von Task 01–07. Task 14.2 ist eine technische Zwischenaufgabe und zählt nicht als zusätzliche Haupttask. Professionelle E-Sport-Funktionen sind vorerst ausgeschlossen.

## Statuslegende

| Status                   | Bedeutung                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| ABGESCHLOSSEN            | Implementierung und dokumentierte Abnahme liegen vor.                                                                  |
| IMPLEMENTIERT            | Code und automatisierte Prüfungen liegen vor; einzelne Abnahmen (Geräte, Screenreader, Produktion) bleiben offen.      |
| TEILWEISE IMPLEMENTIERT  | Nur ein Teil ist umgesetzt oder abgenommen.                                                                            |
| AUSSTEHEND              | Kein Implementierungs- oder Testnachweis im Repository.                                                                |
| ZURÜCKGESTELLT          | Vom Auftraggeber vorerst verschoben.                                                                                    |

Nachweise: `PROGRESS.md`, `TEST_REPORT.md`, `KNOWN_ISSUES.md` und die verlinkten Fachdokumente. Der GitHub-Acceptance-Lauf zu `610ee6b` (Workflow-Lauf `48273423526`) war am 9. Dezember 2026 vollständig erfolgreich (`local-stack`, alle 28 Schritte). Nach dem Merge von PR #11 ist dieser Stand als `b890180` in `main` integriert.

## Historische technische Endabnahme 14.2-C/D · Status der Tasks 01–14

Die folgende Übersicht trennt Implementierung, Integration in `main`, lokale Prüfung, GitHub-CI-Nachweis und verbleibende Einschränkungen. Die Detailstatus stehen in den Task-Zeilen der Phasen 1–3. Die vollständige Roadmap mit 60 Haupttasks bleibt unverändert erhalten.

| Task | Implementiert | In `main` integriert | Lokal getestet | GitHub CI geprüft | Verbleibend |
| --- | --- | --- | --- | --- | --- |
| 01 Projektinitialisierung | Ja | Ja | Ja | Ja | – |
| 02 Datenbank und Datenmodelle | Ja | Ja | Ja | Ja | – |
| 03 Backend-Grundarchitektur und REST API | Ja | Ja | Ja | Ja | – |
| 04 Redis und WebSocket-Grundlage | Ja | Ja | Teilweise (lokale Redis-CRLF-Grenze) | Ja | Native Prisma- und gemeinsame Readiness-Abnahme |
| 05 Tests und Continuous Integration | Ja (Workflow vorhanden) | Ja | Ja (Basissuite, Lint) | Ja | Eigene Task-05-Abnahme nicht dokumentiert |
| 06 Globales Designsystem | Ja | Ja | Ja | Ja | Manuelle Plattform-/Screenreader-Abnahme |
| 07 Hauptnavigation und Seitenstruktur | Ja | Ja | Ja | Ja | – |
| 08 Dashboard und Gaming-Startseite | Ja | Ja | Ja | Ja | – |
| 09 Interaktives Wissensuniversum | Ja | Ja | Ja | Ja | – |
| 10 Responsivität, Animationen und Audio | Ja | Ja | Ja | Ja | Physische Geräte, Safari, Screenreader, INP-Felddaten |
| 11 Registrierung und Authentifizierung | Ja | Ja | Ja | Ja | Externe SMTP-Zustellung, Zielhosting |
| 12 Spielerprofile und Einstellungen | Ja | Ja | Ja | Ja | Individuelle Uploads, Namens-/E-Mail-Änderungen |
| 13 Administrationspanel | Ja | Ja | Ja | Ja | Pflicht-2FA, Speicherfristen, manuelle Screenreader-/Geräteprüfung, Produktions-Bootstrap |
| 14 Fragenverwaltung | Ja | Ja | Ja | Ja | Medienintegration (Bild, Audio, Geografie, Hotspots) |

**Extern blockiert beziehungsweise für spätere Entwicklungsphasen vorgesehen:** Produktionshosting und HTTPS, externe SMTP-Zustellung, verpflichtende 2FA, individuelle Profilmedien, manuelle Barrierefreiheits- und physische Geräteprüfungen, produktionsbezogene Performance- und Datenschutzabnahme sowie alle Aufgaben ab Task 15. Diese Punkte werden in diesem Arbeitspaket nicht eigenständig behoben.

Task 14.2 gilt als abgeschlossen, weil der gemergte Stand `b890180` die vollständige GitHub-Acceptance-Pipeline bestanden hat und die lokale Baseline (`test:unit` 12/12, ESLint) erfolgreich war.

## Zwischenstand 19.1

Die Konsolidierung liegt separat zur Aufnahme in `main` vor. Der aktuelle Status pro Task und die verbleibenden Abnahmen stehen im [Stabilisierungsbericht](docs/PROJECT_STABILIZATION_TASK_19_1.md). Task 19.1 zählt als Zwischenpaket innerhalb der 60 Haupttasks.

## Phase 1 – Projektfundament

| Nummer | Arbeitspaket                    | Inhalt und Nachweis                                                                                                                                                                                                 | Status                  |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 01/60  | Projektinitialisierung          | Workspaces, technische Startseite, NestJS-System-API, Shared-Verträge, Prüfungen und Dokumentation. Ausgangszustand war ein leerer Startcommit; Installation, zentraler Start, System-API, Browserkommunikation, Build, TypeScript, Lint und Tests wurden abgenommen. | ABGESCHLOSSEN           |
| 02/60  | Datenbank und Datenmodelle      | PostgreSQL, Prisma, Migrationen, Entwicklungsdaten und Datenbank-Readiness. PostgreSQL 17 mit 14 Fachtabellen und zwei Migrationen; Seed mit 24 Hauptkategorien, 72 Unterkategorien und 120 Entwurfsfragen.            | ABGESCHLOSSEN           |
| 03/60  | Backend-Grundarchitektur und REST API | Systemprobes, Kategorien, interner Fragenzugriff, API-Client und OpenAPI. Versionierte Kategorie-API, strikte Validierung, Sicherheitsmiddleware, 15 Fachtabellen; 10 Unit-/System-/API- und 9 Datenbank-/REST-Tests sowie beide Chrome-Läufe bestanden. | ABGESCHLOSSEN           |
| 04/60  | Redis und WebSocket-Grundlage   | Echtzeitcode mit echtem Redis, zwei Backend-Prozessen und zwei Browser-Kontexten geprüft. Die native Prisma- und gemeinsame Readiness-Abnahme bleiben offen. [Redis](docs/REDIS.md) · [Echtzeit](docs/REALTIME.md)       | TEILWEISE IMPLEMENTIERT |
| 05/60  | Tests und Continuous Integration | Zentrale Testarchitektur und CI gemäss Task 07.1 Abschnitt 14. Der Aufgabenauftrag und ein ausgewiesener Abnahmestand fehlen. Ein GitHub-Actions-Workflow (`.github/workflows/acceptance.yml`) ist vorhanden und wird für die Abnahmeläufe verwendet; eine Task-05-Abnahme ist nicht dokumentiert. | AUSSTEHEND              |

## Phase 2 – Gaming-Oberfläche

| Nummer | Arbeitspaket                    | Inhalt und Nachweis                                                                                                                                                                                                 | Status                  |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 06/60  | Globales Designsystem und visuelle Identität | Marke und SVG-Assets, zentrale Tokens, 24 Wissenswelten, neun Rangembleme, 40 UI-Exporte, 24 Gaming-Exporte einschliesslich Rangdarstellung und Hintergrund, sieben Layout-Exporte und Entwicklungs-Showcase. Frühere PostgreSQL-Integration und vollständige Plattformabnahme offen. [Designsystem](docs/DESIGN_SYSTEM.md) | IMPLEMENTIERT – ABNAHME OFFEN |
| 07/60  | Hauptnavigation und Seitenstruktur | Alle 34 benannten Produktionsrouten direkt erreichbar; sieben Ansichten mit lokalen oder technischen Funktionen, 27 vorbereitete Fachseiten und 404-Ansicht. Task 07.1 validierte die technischen Grundlagen. [Navigation](docs/NAVIGATION.md) · [Routen](docs/ROUTING.md) | IMPLEMENTIERT           |
| 08/60  | Persönliches Dashboard und Gaming-Startseite | Gaming-Startseite mit Moduskatalog, echten Kategorien, Gastprofil, Aktivitätsvorschauen und Systemstatus. Persönliche Beispieldaten sind der Entwicklungsroute vorbehalten. [Dashboard](docs/DASHBOARD.md)             | IMPLEMENTIERT           |
| 09/60  | Interaktives Wissensuniversum   | Live-Katalog mit 24 Hauptwelten und 72 Unterkategorien; Galaxie, Karten, Liste, Kategoriepfade, Wissens-Kompass, Roulette, lokale Favoriten, Themenauswahl und Vergleich. [Wissensuniversum](docs/KNOWLEDGE_UNIVERSE.md) | IMPLEMENTIERT           |
| 10/60  | Responsivität, Animationen und Audio | Responsive Shell, per Tastatur und Touch bedienbare Galaxie, eigene Bewegungsregeln sowie lokale Grafik- und Audioeinstellungen; Entwicklungsbereich für Soundeffekte. Physische Geräte, Safari, Screenreader und INP-Feldmessungen bleiben offen. [Phase 2](docs/PHASE_02_ACCEPTANCE.md) | IMPLEMENTIERT           |

## Phase 3 – Benutzer und Fragen

| Nummer | Arbeitspaket                    | Inhalt und Nachweis                                                                                                                                                                                                 | Status                  |
| ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| 11/60  | Registrierung und Authentifizierung | Echte Konten mit Argon2id, E-Mail-Verifizierung, Anmeldung, widerrufbaren Sitzungen, Passwortänderung und Wiederherstellung. Dashboard nutzt das Basisprofil aus der Sitzung. 4/4 Auth-Fälle, 27/27 Coverage, Chrome/Firefox/WebKit. [Authentifizierung](docs/AUTHENTICATION.md) | IMPLEMENTIERT           |
| 12/60  | Spielerprofile und Einstellungen | Eigene und öffentliche Profile, 24 Avatare, 24 Banner, Akzentfarben und Wissenspass; Datenschutz und Wissensauswahlen serverseitig; JSON-Export und Kontoanonymisierung. 12.1 führte das Paket ab dem gesicherten Zwischenstand in Codex Cloud fort und sicherte eigene Profilaktionen gegen Sitzungswechsel. Individuelle Uploads sowie Namens- und E-Mail-Änderungen bleiben offen. [Spielerprofile](docs/PLAYER_PROFILES.md) | IMPLEMENTIERT           |
| 13/60  | Administrationspanel            | Admin-Layout, Rollenmatrix, Kontoaktionen, Kategoriepflege, geschützte Fragenansicht, Moderation, Audit, Ankündigungen und serverseitige Plattformsteuerung. Manuelle Screenreader-/Geräteprüfung, Speicherfristen, Pflicht-2FA und Produktions-Bootstrap bleiben offen. [Admin-Panel](docs/ADMIN_PANEL.md) | IMPLEMENTIERT           |
| 14/60  | Fragenverwaltung                | Fragenübersicht, typisierte Editoren, unabhängige Freigabe, Veröffentlichung, Revisionen, Qualitätsprüfung, Dateiaustausch und Abdeckungsmatrix. Die Qualitätsprüfung nach Task 14 ist über PR #8 in `main` integriert. Medienauswertung für Bild, Audio, Geografie und Hotspots folgt mit der Medienintegration. [Fragenverwaltung](docs/QUESTION_MANAGEMENT.md) | IMPLEMENTIERT           |
| 15/60  | Initialer Fragenpool            | 238 neue Entwürfe, alle 24 Wissenswelten und 72 Unterkategorien, versionierter Import und Coverage. 2'162 Fragen fehlen zum Ziel. [Abnahme](docs/ACCEPTANCE_TASK_15.md) | TEILWEISE UMGESETZT |

## Phase 4 – Quiz-Engine

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 16/60  | Serverseitige Game Engine       | IMPLEMENTIERT · interne Referenz-Engine, lokale Abnahme auf dem Task-15-Branch. [Abnahme](docs/ACCEPTANCE_TASK_16.md) |
| 17/60  | Dynamisches Punktesystem        | IMPLEMENTIERT · STANDARD und PURE_ACCURACY, versionierte Bewertung und Rangfolge. [Abnahme](docs/ACCEPTANCE_TASK_17.md) |
| 18/60  | Interaktive Matchoberfläche     | IMPLEMENTIERT · interne Arena mit autoritativen Fragen, Timer, Punkteanzeige und Wiederherstellung. [Abnahme](docs/ACCEPTANCE_TASK_18.md) |
| 19/60  | Trainingsmodus und Bots         | IMPLEMENTIERT · sechs Trainingsmodi und serverseitige Bots. [Abnahme](docs/ACCEPTANCE_TASK_19.md) |
| 20/60  | Matchabschluss und Ergebnisbildschirm | AUSSTEHEND |

## Phase 5 – Echtzeit-Multiplayer

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 21/60  | Multiplayer-Session-System      | AUSSTEHEND |
| 22/60  | Private Lobbys                  | AUSSTEHEND |
| 23/60  | Knowledge Draft                 | AUSSTEHEND |
| 24/60  | Echtzeit-1-gegen-1-Duelle       | AUSSTEHEND |
| 25/60  | Multiplayer-Stabilität          | AUSSTEHEND |

## Phase 6 – Competitive Gaming

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 26/60  | Matchmaking                     | AUSSTEHEND |
| 27/60  | Rangsystem und Ranked Duel      | AUSSTEHEND |
| 28/60  | Erweiterter Knowledge Draft     | AUSSTEHEND |
| 29/60  | Power-up-Engine                 | AUSSTEHEND |
| 30/60  | Erweiterte Power-ups und Pure Ranked | AUSSTEHEND |

## Phase 7 – Spielerfortschritt

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 31/60  | Accountlevel und XP             | AUSSTEHEND |
| 32/60  | Wissens-DNA                     | AUSSTEHEND |
| 33/60  | Matchhistorie und Duel Rewind   | AUSSTEHEND |
| 34/60  | Achievements und kosmetisches Inventar | AUSSTEHEND |
| 35/60  | Ranglisten und Saisons          | AUSSTEHEND |

## Phase 8 – Erweiterte Spielmodi

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 36/60  | Erweiterbare Fragetyp-Engine    | AUSSTEHEND |
| 37/60  | Visuelle und multimediale Fragetypen | AUSSTEHEND |
| 38/60  | Speedrun und Expert Arena        | AUSSTEHEND |
| 39/60  | Team Clash                      | AUSSTEHEND |
| 40/60  | Knowledge Royale                | AUSSTEHEND |

## Phase 9 – Knowledge Conquest

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 41/60  | Strategische Karten-Engine      | AUSSTEHEND |
| 42/60  | Eroberungssystem                | AUSSTEHEND |
| 43/60  | Taktische Erweiterungen         | AUSSTEHEND |
| 44/60  | Boss Raid                       | AUSSTEHEND |
| 45/60  | Innovative Matchmechaniken      | AUSSTEHEND |

## Phase 10 – Freunde und Community

| Nummer | Arbeitspaket                    | Status        |
| ------ | ------------------------------- | ------------- |
| 46/60  | Freunde und soziale Interaktionen | AUSSTEHEND    |
| 47/60  | Chats und Kommunikation         | AUSSTEHEND    |
| 48/60  | Clans                           | AUSSTEHEND    |
| 49/60  | Championship und Turniere        | ZURÜCKGESTELLT |
| 50/60  | Rivalitäten und Ghost Challenge | AUSSTEHEND    |

## Phase 11 – KI und Erweiterungen

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 51/60  | KI-gestützte Fragengenerierung  | AUSSTEHEND |
| 52/60  | Intelligente Qualitätskontrolle | AUSSTEHEND |
| 53/60  | Personalisiertes Trainingszentrum | AUSSTEHEND |
| 54/60  | Quiz Laboratory und Internationalisierung | AUSSTEHEND |
| 55/60  | Living World und dynamische Events | AUSSTEHEND |

## Phase 12 – Veröffentlichung

| Nummer | Arbeitspaket                    | Status     |
| ------ | ------------------------------- | ---------- |
| 56/60  | Fairplay und Anti-Cheat         | AUSSTEHEND |
| 57/60  | Shop und Monetarisierung        | AUSSTEHEND |
| 58/60  | Performance und Skalierbarkeit  | AUSSTEHEND |
| 59/60  | Produktionsinfrastruktur und Datenschutz | AUSSTEHEND |
| 60/60  | Endabnahme und Release          | AUSSTEHEND |

## Statusübersicht

| Bereich        | ABGESCHLOSSEN | IMPLEMENTIERT | TEILWEISE | AUSSTEHEND | ZURÜCKGESTELLT |
| -------------- | ------------- | ------------- | --------- | ---------- | -------------- |
| Tasks 01–14    | 3             | 9             | 1         | 1          | 0              |
| Tasks 15–60    | 0             | 0             | 0         | 45         | 1              |

Die Einordnung stützt sich ausschliesslich auf die im Repository vorhandenen Implementierungs- und Prüfnachweise. Nicht durchgeführte Prüfungen (physische Geräte, Screenreader, Produktionshosting, externer SMTP, Feldmessungen) sind in `KNOWN_ISSUES.md` und den jeweiligen Fachdokumenten festgehalten.

## Vorgezogene Arbeit aus Task 54

Task 19.2-D zieht die Sprachgrundlage für en, de, fr, it, es und pt mit englischem Standard sowie die mehrsprachige Content- und Engine-Integration vor. Task 54 behält das Quiz Laboratory und die abschliessende Prüfung der internationalisierten Anwendung. Sprachübergreifende Mehrspielerpartien gehören zu einer späteren Spielaufgabe. [Anforderungen](docs/requirements/sources/TASK_19_2_D_SIX_LANGUAGES.md) · [Ist-Abnahme](docs/acceptance/TASK_19_2_D.md)

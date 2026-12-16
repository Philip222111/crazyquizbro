# Prüfberichte

## Aktueller Lauf für Task 19.2-F

Die [Regressionstabelle](docs/acceptance/FINAL_GREEN_REGRESSION.md), die [36 internationalen Matchresultate](docs/acceptance/FINAL_GREEN_UPDATE_2.md#internationale-spielprüfung) und die [Sicherheitsprüfung](docs/acceptance/FINAL_GREEN_SECURITY_PRIVACY.md) dokumentieren die Prüfungen vom 10. Dezember 2026. Die nachstehenden älteren Abnahmen nennen die zu ihrem Zeitpunkt vorhandenen Inhalte und Laufzeitumgebungen.

## Task 19.1 · Projektstabilisierung

Die aktuelle Matrix enthält die Nachweise für Clean Build, Workspace-Auflösung, PostgreSQL, isolierten Vollimport, Mehrinstanz-HTTP, die Browser-Spielerreise und die verbleibenden Prüfgrenzen. Die GitHub-Workflow-Ausführung blieb auf Wunsch ausgesetzt. [Aktuelle Prüfung und Messwerte](docs/PROJECT_STABILIZATION_TASK_19_1.md)

## Task 19 · Trainingsmodus und Quiz-Bots

Die Baseline auf 6871fa7 bestand 38/38 Fälle. Der neue Satz enthält drei Unit-Fälle, zwei Trainingsintegrationen, einen Upgrade-Test und einen abgestuften Lasttest bis 50 gleichzeitig aktive Bot-Matches. Die kontrollierten Engine-Fälle prüfen zehn Szenarien einschliesslich verspäteter Bot-Planung und identischer Wiederholung. Der isolierte Datenbank- und Trainingslauf bestand 11/11 nach der Ergänzung des Modells BotTurn im Datenbankschema-Test.

Das echte Fünf-Runden-Duell bestand in Chromium, Firefox und WebKit. Chromium erstellte 16 Screenshots. Der breite Lauf bestand zunächst 67/68 Fälle und deckte den gezielt korrigierten Tabellenzähler auf. Die breite Browserregression erreichte zunächst 14/16. Navigation und Phase-2-Matrix bestanden erneut in getrennten Läufen. Der Dev-E2E-Lauf sowie Build, Typecheck, Lint und Dependency-Audit waren erfolgreich. Die lokale Simulation führte 50'000 reproduzierbare Entscheidungen durch. [Abnahme und Messwerte](docs/ACCEPTANCE_TASK_19.md)

## Task 18 · Interaktive Matchoberfläche

Die Vorgängerbaseline auf 6ace111 bestand Build und 36/36 Fälle. Drei neue Tests prüfen Serverzeit, Snapshot-Reihenfolge und die Annahmegrenzen. Die breite lokale Regression erreichte zunächst 63/64. Der isolierte Scoring-Test bestand anschliessend. Die vorhandenen Browserprüfungen erreichten zunächst 14/15. Der betroffene Profilfall bestand im Einzellauf. Der Dev-E2E-Lauf war auf 360, 768 und 1440 CSS-Pixel erfolgreich.

Der neue Match-UI-Lauf bestand in Chromium, Firefox und WebKit. Chromium lieferte 16 Screenshots. Der Lauf verwendet die tatsächliche Referenz-Engine, PostgreSQL, Redis, zwei Backend-Instanzen und isoliert freigegebene Fragen. Er prüft Antwortannahme, Reload, erneute Zustellung, unberechtigten Zugriff, richtige und falsche Auflösung, Timeout, Combo, Strategie, Abschluss, Abbruch, Touch, Tastatur und Layout. [Abnahme, Browserergebnisse und Messwerte](docs/ACCEPTANCE_TASK_18.md)

## Task 17 · Dynamisches Punktesystem

Die Baseline auf `165d9f5` bestand Build und 21/21 Tests. Shared-, Server- und Web-Build, Typecheck, ESLint und Dependency-Audit waren nach der Implementierung erfolgreich. Der Scoring-Satz enthält sieben Unit-Fälle, drei PostgreSQL-/API-Fälle und einen Upgrade-Test. Sieben vollständige Matchsimulationen, zwei Scoring-Integrationsfälle mit parallelen Workern beziehungsweise separaten Backend-Prozessen und der Recovery-Test prüfen berechnete und persistierte Werte. Der Upgrade-Test migrierte einen laufenden Task-16-Match bei erhaltenem Vertrag.

Lokal bestanden 15/15 Browserprüfungen und der Prebuilt-Dev-E2E-Lauf auf freien Ports. Der erste breite lokale Lauf bestand 59/60 Unit-, API- und Integrationsfälle. Der bestehende Realtime-Test für Lab-Routen und Limits erreichte im ersten breiten Lauf den Backend-Start-Timeout. Alle vier Realtime-Fälle bestanden in der separaten Wiederholung. Der Legacy-Upgrade-Test und der WebSocket-Lasttest bestanden ergänzend. GitHub Actions wurden auf Wunsch ausgelassen.

Die Content-Validierung des privaten Vorgängerbestands ergab 238 formal gültige Entwürfe. Der isolierte Import und dessen Wiederholung bestanden. Der Lasttest für 1, 10 und 50 gleichzeitig aktive Referenzmatches bestätigte eine vollständige Buchung pro Match. [Abnahme mit Testumfang und Messwerten](docs/ACCEPTANCE_TASK_17.md)

## Task 16 · Autoritative Game Engine

Die Baseline auf `b07b594` bestand Build und 15/15 Basistests. Die lokale Engine-Abnahme umfasst sechs deterministische Unit-Fälle und vier Integrationsfälle. Die Zehn-Runden-Simulation prüft zwei Teilnehmer, parallele Worker, genau eine Freigabe je Runde, Sperrgrenzen, Timeouts, alte Revisionen und gespeicherte Ereignisse. Der HTTP-Test prüft das Referenz-API über zwei lokale Backend-Instanzen. Die separate Migration startet mit Daten aus dem Task-15-Schema. Der finale Lauf für Engine, Migration, PostgreSQL, Redaktion und Content-Import bestand 23/23 Fälle. Der Prebuilt-Dev-E2E-Lauf ist lokal auf freien Ports erfolgreich. [Ausführliche Abnahme](docs/ACCEPTANCE_TASK_16.md)

Bei der ersten breiten Regression war eine Datei im OneDrive-Checkout durch Windows belegt (`EBUSY`). Die betroffene Fragenintegration bestand im gezielten Wiederholungslauf. Alle GitHub-Actions-Läufe für Task 16 wurden auf Wunsch ausgelassen.

## Task 15 · Content-Infrastruktur und Entwürfe

Die Baseline auf `b890180` bestand Build, 12 Basistests, 22 Integrationsfälle und zwei Browserfälle. Die neue Infrastruktur umfasst Offline-Vertragsprüfungen und einen API-Test für Stable IDs, Rollback, Wiederholung, Versionskonflikt, Rechte und Audit. 238 private Fragen wurden offline validiert und in ein isoliertes PostgreSQL-Schema importiert. Ein erneuter Lauf erfasste 0 neue Fragen. Alle 120 Entwicklungsfixtures blieben erhalten. Die lokale Browserprüfung für Authentifizierung, Profile, Administration und Fragenredaktion bestand 4/4 Fälle. [Prüfstand und gemessene Laufzeiten](docs/ACCEPTANCE_TASK_15.md)

## Task 14.2-C/D · Technische Endabnahme

Ausgangspunkt war `main` @ `9924fae`. PR #11 (`610ee6b`) war offen, mergebar (`clean`), ohne Branch-Protection und ohne fehlende Pflichtfreigaben; beide `local-stack`-Prüfungen waren erfolgreich. Er wurde als `b890180` nach `main` gemergt. Lokal und `origin/main` stimmen überein.

### GitHub-Acceptance

Der vollständige Lauf [`48273423526`](https://github.com/Philip222111/crazyquizbro/actions/runs/48273423526) zu `610ee6b` wurde ausgewertet. Alle 28 Schritte des Jobs `local-stack` bestanden:

| Bereich | Nachgewiesene Schritte |
| --- | --- |
| Installation und Infrastruktur | `pnpm install --frozen-lockfile`, `env:init`, `infra:test:up` |
| Statische Prüfungen | `build`, `typecheck`, `lint`, `audit:deps` |
| Tests und Coverage | Coverage-Lauf mit Annotation fehlschlagender Tests |
| Administration | Integration und Browser-Tests inkl. Screenshot-Artefakt |
| Fragen | Redaktion, Releases, Import und Abdeckung inkl. Screenshot-Artefakt |
| Design, Navigation, Realtime | Browser- und Lastprüfungen |
| Weitere Oberflächen | Dashboard, Universum, Phase 2, Auth, Profile, E2E |
| Browser-Matrix | Chromium, Firefox und WebKit für den Profilablauf |
| Aufräumen | `infra:test:down` |

Damit sind Build, Typecheck, ESLint, Dependency-Audit, Coverage, Datenbank-, Authentifizierungs-, Profil-, Administrations-, Fragen- und Import- sowie Browser- und Realtime-Prüfungen durch GitHub CI belegt. Umfangreiche Reihen wurden gemäss Auftrag nicht lokal wiederholt.

### Lokale Baseline

| Prüfung | Ergebnis |
| --- | --- |
| `corepack pnpm test:unit` | 12 Tests, 12 bestanden, 0 fehlgeschlagen |
| `corepack pnpm lint` | Erfolgreich (Exit 0) |

### Integration und Grenzen

`610ee6b` ist als Vorfahre von `b890180` enthalten; die sechs PR-Dateien sind in `main` vorhanden. Die lokale Änderung an `infrastructure/redis-start.sh` blieb unverändert. Die in `KNOWN_ISSUES.md` dokumentierten Grenzen (inkrementeller Build, Redis/CRLF, SMTP, Produktionshosting, 2FA, Profilmedien, Barrierefreiheit, physische Geräte, Performance/Datenschutz) bleiben bestehen. Task 14.2 ist damit technisch abgeschlossen; Task 15 wurde nicht begonnen.

## Task 14.2-B · Rate-Limit-Test stabilisieren

Ausgangspunkt war `main` @ `9924fae` nach dem Merge von PR #10. Bearbeitet auf `fix/task-14.2-b-api-test`. Der Test „rate limiting ignores caller-supplied forwarding headers“ schlug zuvor mit „erwartet 200, erhalten 429“ fehl.

**Ursache:** `apps/server/dist` stammte noch vom Klonstand `be3608d` (ein gemeinsamer Rate-Limit-Zähler). Nach dem Pull auf `c0cc08b` waren Test und Shared-Vertrag aktuell, der Server-Dist aber nicht. Die drei `/api/version`-Anfragen erschöpften den gemeinsamen Zähler; die erste Live-Anfrage erhielt 429. Der Fall wurde durch Einsetzen des alten kompilierten `http-security.js` deterministisch reproduziert.

**Korrektur:** `test:unit` baut vor dem Testlauf `build:base`. Der Test meldet bei einem Fehlschlag Index, Status und `RateLimit`-Header und weist auf einen veralteten Build hin. Die Sicherheitsprüfung und die produktive Rate-Limit-Architektur blieben unverändert.

| Prüfung | Ergebnis |
| --- | --- |
| Gezielter Test vor der Korrektur, fünf Läufe | 5/5 bestanden. |
| `tests/api.test.mjs` vor der Korrektur, fünf Läufe | 5/5 bestanden (je 6/6). |
| Deterministische Reproduktion mit altem `http-security.js` | 1/1 fehlgeschlagen, 429 statt 200. |
| Shared-Build | Erfolgreich. |
| `corepack pnpm test:unit` nach der Korrektur | 12/12 bestanden. |
| Gezielter Test nach der Korrektur, zehn Läufe | 10/10 bestanden. |
| Vollständige Basissuite, drei Läufe | 3× 12/12 bestanden. |
| `corepack pnpm lint` | Erfolgreich. |
| Stale-Dist-Fall mit Quelländerung und `test:unit` | 12/12 bestanden; der Build erneuerte den Dist. |
| Zurückgebliebene Testprozesse | Keine gefunden. |

**Verbleibende Unsicherheit:** Ein ausschliesslich ersetztes Dist-Artefakt ohne Quelländerung wird bei aktuellem `.tsbuildinfo` nicht neu geschrieben. Der beobachtete Fehlschlag war ein Quell-/Dist-Versatz nach einem Pull und wird durch den Build erkannt. Die frühere Port-Race-Vermutung ist als Ursache widerlegt; ein doppelter Bind endet auf diesem System mit `EADDRINUSE`.

## Qualitätsprüfung nach Task 14

Ausgangsstand war `8ce0943` auf `feat/mindclash-question-management`. Beide GitHub-Acceptance-Läufe dieses Stands bestanden. Die Review deckt Server, öffentliche Oberfläche, Administration, Sitzungen und bestehende CI-Prüfungen ab. [Ausgangsprüfungen](https://github.com/Philip222111/crazyquizbro/pull/7/checks)

| Prüfung | Ergebnis |
| --- | --- |
| Basisprüfung vor Änderungen | PASSED. 12 Fälle. |
| Shared, Backend und Frontend | PASSED. Paketbuilds und strikte Typprüfungen. Für die lokale Backend-Kompilierung wurden bereits vorhandene schemaabgeleitete Prisma-Typen verwendet. |
| ESLint und Abhängigkeitsaudit | PASSED. Das Audit meldete keine bekannten Schwachstellen. |
| Cloud-Regression | PASSED. 23 Fälle aus Basis-API, Fragetypverträgen, Design, Navigation, Redis und Socket.IO. Der Mehrinstanztest erreichte mit 50 Clients 500 Zustellungen ohne Fehler oder Zustellung in fremde Räume. |
| Chromium-Navigation | PASSED. Verdeckte Ansicht sendet mit simulierter Uhr keine Statuspolls. Sichtbarwerden aktualisiert den Inhalt sofort. Der erste Testlauf verwendete eine Route ohne Ankündigungen und wurde auf das Dashboard korrigiert. |
| Native Prisma-Generierung in Codex Cloud | BLOCKED. Der Download der Prüfsumme für die Linux-Schema-Engine liefert HTTP 403. |
| Native PostgreSQL-Abnahme | Die Acceptance-Pipeline prüft die neue Entwurfskategorie gegenüber der weiterhin veröffentlichten Kategorie sowie den begrenzten Kategoriebaum und die bestehenden Authentifizierungsflüsse. |
| Produktion, Feldmessungen und manuelle Nutzungstests | NOT_RUN. HTTPS, realer SMTP, mobiles LCP und INP, reale Geräte und Screenreader bleiben gesonderte Abnahmen. |

## Task 14 · Redaktionelle Fragenverwaltung

Die Ausgangs-PRs #5 und #6 waren offen. Ihre jeweils zwei Acceptance-Läufe bestanden. Der Task-14-Branch baut auf Admin-Commit `3f11e13518c7b6091ce7266fb28e3765cfd2795f` auf. [PR #7 und GitHub-Prüfungen](https://github.com/Philip222111/crazyquizbro/pull/7/checks)

| Prüfung | Status und tatsächliche Messung |
| --- | --- |
| Basisprüfungen vor Änderungen | PASSED. 10 Tests. |
| Fragetyp- und Austauschverträge | PASSED. Zwei neue unabhängige Tests prüfen 14 Typverträge, Mediengrenzen, Validierung und CSV-Formelmaskierung. |
| SQL-Upgrade | PASSED. Isoliertes PostgreSQL 17 übernahm den Referenzkatalog mit 24 Hauptkategorien, 72 Unterkategorien, 120 Entwürfen und 312 Antworten. 0 Veröffentlichungen. Der reale CI-Seed prüft den Bestand unabhängig. |
| Volltext-Labormessung | PASSED. 10’000 synthetische Entwürfe in einer gesonderten Datenbank, 50 Treffer, LIMIT 26, GIN-Index. Ein warmer EXPLAIN-ANALYZE-Lauf benötigte 0,827 ms im Executor für SQL, ohne HTTP und Browser. |
| Produktionsbuild und Typen | PASSED. Die Redaktion wird verzögert geladen. Gemessen wurden rund 139 kB JavaScript beziehungsweise 41 kB gzip für den Fragen-Chunk. Der öffentliche Einstieg liegt bei rund 371 kB beziehungsweise 121 kB gzip. |
| Erster CI-Vorlauf | FAILED. Typecheck bei isoliertem Schema-Zwischencommit, danach zwei unbenutzte Deklarationen im Backend. Die nachfolgenden Commits korrigieren die Deklarationen und ergänzen die Versionspersistenz. |
| Folgeprüfungen der Redaktion | Die erste Änderung einer geprüften Frage wurde vom unveränderlichen Versionsschutz zurückgewiesen. Version und neuer Inhalt werden nun gemeinsam geschrieben. Die folgenden API-Prüfungen liefen erfolgreich. Ein Browserfehler bei leerer Quellen-URL liess sich mit einer sicheren URL-Prüfung beheben und ist durch einen Schema-Regressionstest abgedeckt. |
| Cloud-Regression | PASSED. 23 Basistests, Fragetyp- und Austauschfälle sowie Design-, Navigations-, Redis- und Mehrinstanztests. |
| Vorausgefüllte Editorfelder | PASSED in isoliertem Cloud-Chromium mit einer Test-API und auf 1’440 sowie 390 px visuell geprüft. Ein vorausgefülltes Feld behält den zugänglichen Namen „Fragetext“. Beim Wechsel vom Editor zur Detailansicht wird der Datensatz neu geladen, damit der neue Entwurf direkt eingereicht werden kann. Die native E2E-Wiederholung ist in PR #7 erfasst. |
| Native Prisma-Laufzeit in Codex Cloud | BLOCKED im unveränderten Executor. SQL, schemaabgeleitete Typen, Frontend und unabhängige Tests sind dort verfügbar. Der GitHub-Workflow stellt den nativen Prüfstack bereit. |
| Manuelle Geräte, Screenreader und Produktionsumgebung | NOT_RUN. |


## Task 13 · Administrationspanel

| Prüfung | Status |
| --- | --- |
| Task 12 am Ausgangscommit `090c139` | PASSED. Zwei bestätigte Acceptance-Checks vor der Wiederaufnahme. |
| Shared, Backend-Kompilierung und Web-Produktionsbuild | PASSED. Im Cloud-Executor wurden schemaabgeleitete Typen ohne native Engine verwendet. |
| Typecheck, ESLint und Abhängigkeitsaudit | PASSED für den ersten vollständigen Verwaltungsstand. Das Audit meldete keine bekannten Schwachstellen. |
| Cloud-Regression | PASSED. 21 Fälle aus Basis-API, Design, Navigation, Redis, WebSocket und Mehrinstanzlast. 50 verbundene Clients, keine Fehlzustellungen. |
| SQL-Migrationen | PASSED. Sieben SQL-Migrationen ergeben 23 Tabellen auf leerem PostgreSQL. Die Administrationsmigrationen wurden auch auf die fünf Vorgängermigrationen mit erhaltenem Testkonto, Profil, Kategorie und Entwurfsfrage angewendet. |
| Früher CI-Anlauf | FAILED. Nach der additiven Migration erwartete der bestehende Ledger-Test noch fünf Migrationen und 19 Tabellen. Die Erwartung wurde auf sechs und 23 aktualisiert. |
| Zweiter CI-Anlauf | FAILED. PostgreSQL lehnte das unquotierte Alias `day` ab. Beide Statistikabfragen wurden nach der Korrektur direkt auf PostgreSQL geprüft. Die beiden administrativen API-Tests bestanden danach in GitHub Actions. Die Browserprüfung traf auf den Axe-Kontext und die Phase-2-Matrix auf erneute Plattformabfragen bei jedem Routenwechsel. Diese Arbeiten werden im PR erneut geprüft. |
| Natives Prisma und Admin-Browserprüfung im Cloud-Executor | BLOCKED. Der unveränderte Executor verfügt über schemaabgeleitete Typen; native Laufzeit und Screenshots mit Testidentitäten werden in der GitHub-Pipeline geprüft. |
| Manuelle Screenreader, reale Geräte, Produktionshosting | NOT_RUN. Diese Abnahmen sind offen. |

Der Webbuild lädt die Admin-Anwendung getrennt. Der Admin-Chunk des Abschlussbuilds umfasst rund 24,4 kB oder 7,9 kB gzip. Die Verwaltungslisten begrenzen SQL- und Antwortumfang auf 25 Datensätze plus Folgeseitenindikator. Profilmeldungen, bestehende Sprachdaten und Administrationsdaten teilen die vorhandene PostgreSQL-Instanz. [PR und Prüfprotokolle](https://github.com/Philip222111/crazyquizbro/pull/6/checks)

## Task 12.1 · Codex Cloud, 5. Dezember 2026

Der geprüfte GitHub-Branch war `feat/mindclash-player-profiles`. Der wiederhergestellte Commit `5bceeccc23964dba59f5ffc0b3d8d41512f91d9a` enthält den vorhandenen Profilstack. Der zugehörige Acceptance-Lauf bestand einschliesslich Migration, Coverage, Authentifizierung, Profilintegration, Chromium und System-E2E. Die Browserergebnisse vom 4. Dezember unten stammen vom damaligen Rechner. [Ausgangslauf](https://github.com/Philip222111/crazyquizbro/actions/runs/47371035883)

| In Codex Cloud ausgeführt | Ergebnis |
| --- | --- |
| Installation anhand des Lockfiles und Aufbau des Teststacks | pnpm 10.28.2 mit Node 24; PostgreSQL, Redis und Mailpit im Healthcheck bereit. Eine SMTP-Testnachricht war über die Mailpit-API abrufbar. |
| Datenbankschema | Alle fünf unveränderten SQL-Migrationen mit psql und Fehlerabbruch in separater leerer PostgreSQL-Datenbank angewendet. 19 öffentliche Tabellen. Der Prisma-Upgrade-Test mit bestehenden Konten läuft in CI. |
| Regulärer Build-Vorlauf | Prisma 6.19.3 erhielt HTTP 403 für die native Linux-Engine. Der erste separate Backend-Typlauf fand die temporär erzeugten Typen am falschen Ausgabeort. Nach Zuordnung zum installierten Client bestanden die Paketprüfungen. |
| Paketbuilds, strikter Typecheck, ESLint, Audit | Shared, Server und Produktionsfrontend erfolgreich gebaut; Typprüfung aller drei Pakete und ESLint erfolgreich. Audit ohne gemeldeten Befund. Die Backend-Kompilierung verwendete schemaabgeleitete Typen ohne native Laufzeit. |
| Unabhängige Tests | 10 Unit-/API-Fälle, 11 Design-, Navigations-, Redis- und Echtzeitfälle sowie 3 Dashboard-/Bewegungs-/Audiofälle bestanden (24 gesamt). Chromium, echte Serverprozesse und Redis kamen zum Einsatz. |
| Browserinstallation | Chromium verfügbar. Der zusätzliche Playwright-Download stoppte bei Firefox mit HTTP 403; für Firefox und WebKit verwendet das Projekt GitHub Actions. |
| Produktions- und Geräteabnahme | Physische Smartphones, Screenreader, echtes Safari, Feld-INP, mobiles Dashboard-LCP, HTTPS, externer SMTP-Dienst, Datenschutzrecht und Backup-Aufbewahrung bleiben offen. |

Bei den ersten Folgeprüfungen scheiterte der Rollentest im Coverage-Schritt: Das Test-Request stellt Standard-Header bereit, aber keine Express-Methode `get`. Der Fehler wurde im Executor reproduziert. Seit `9f99dee` liest die Kontoprüfung den Standard-Header direkt. Danach bestanden der Rollentest und der Produktionscookie-Test zusätzlich zu den 24 obigen Fällen. Der separate Chromium-Systemlauf bestand bei 360, 768 und 1440 px mit echter API, eingeschränkter Datenbankbereitschaft, Timeout und Wiederholung. [CI des korrigierten Codes](https://github.com/Philip222111/crazyquizbro/actions/runs/47510432564) Der Workflow meldet Testfehler jetzt zusätzlich als Check-Annotationen. Die integrierte Prüfumgebung verwendet den nativen Prisma-Client; die Cloud-Prüfungen ohne Engine bewerten keine Datenbankzugriffe. [PR mit aktuellen Checks](https://github.com/Philip222111/crazyquizbro/pull/5)

## Task 12/60 · 4. Dezember 2026

Ausgangspunkt war der saubere und getestete `main`-Commit `be3608d`. PR #4 war zusammengeführt, der GitHub-Lauf auf dem Merge-Commit erfolgreich. Der tatsächliche Diff von Task 11 umfasst 70 Dateien. Vor Task 12 bestanden 10 Basistests und der Authentifizierungsablauf. Ein Windows-Dateisperrenfehler im Backend-Vorlauf verschwand bei der Wiederholung. Die Testgruppen decken teilweise dieselben Fälle ab. [GitHub-Abnahme Task 11](https://github.com/Philip222111/crazyquizbro/actions/runs/47360883436)

| Prüfung | Ergebnis |
| --- | --- |
| Build, Typecheck, ESLint und Abhängigkeitsaudit | Erfolgreich. 10/10 Basistests, keine bekannten verwundbaren Abhängigkeiten gemeldet. |
| Profilintegration | Bestehendes Konto mit gültiger Sitzung aus den vier Vorgängermigrationen blieb nach dem Upgrade funktionsfähig. Geprüft wurden Profil-Backfill, verbindliche Revision, zwei Server, öffentliche Projektion, Besitzgrenzen, ungültige Eingaben, CSRF, Export und Anonymisierung. |
| Browser | Vollständiger Profilablauf in Chrome 158, Playwright Firefox 159 und WebKit 27.2. Der Ablauf deckt Bearbeitung, öffentliche und private Ansicht, Gastdatenübernahme, zwei Browser-Kontexte, geordnete Loadouts, Download und bestätigte Kontolöschung ab. Axe prüfte die Kontoeinstellungen in Chromium. |
| Authentifizierung und System-E2E | 4/4 Authentifizierungsfälle. System-E2E bei 360, 768 und 1440 CSS-Pixeln mit echter API und Datenbank erfolgreich. |
| Entwicklungsdatenbank | Fünfte Migration erfolgreich. Der Referenzbestand enthält weiterhin 24 Hauptkategorien, 72 Unterkategorien und 120 Entwurfsfragen. Zu diesem Zeitpunkt gab es dort keine Konten. |

Die neue Migration korrigiert zusätzlich den älteren Benutzernamen-Constraint für Bindestriche, die Task 11 im Formular bereits erlaubt. Beim ersten Build wurden Typfehler in der Profil-UI behoben. Ein Vorlauf der Coverage traf auf eine Windows-Dateisperre. Die Coverage-Läufe verwenden deshalb eine sequenzielle Testreihenfolge.

Das Browserprotokoll erzeugte 16 lokale PNGs unter `artifacts/task-12/`. Es enthält die vier geforderten Viewports, eigene und öffentliche Ansichten, Editor, Datenschutz, Wissenspass und Signatur, synchronisiertes Loadout, Dashboard und Kontolöschung. Die Visuellprüfung erfasste insbesondere Profilkopf, Katalog und öffentliche Projektion.

Im lokalen Labor dauerten je zwölf Profilabfragen im Median 6,8 ms privat und 5,4 ms öffentlich. Eine transaktionale Änderung von Einstellung und Loadout dauerte 13,7 ms. Der Vite-Einstieg liegt bei 366,67 kB oder 119,69 kB gzip. Das verzögert geladene Profil-Artwork liegt bei 12,57 kB oder 5,01 kB gzip. Das mobile Dashboard erreichte in Chrome mit dem bisherigen Lighthouse-Mobilprofil Performance 95, Accessibility 100, LCP 2,73 s und CLS 0. Der vorläufige LCP-Zielwert bleibt offen.

## Task 11/60 · 4. Dezember 2026

Der Ausgangscommit `3a8a6ac` bestand vor Änderungen 10 Basis- und 26 Integrations-/Browserfälle. Die elf Commits bis Task 10 wurden über PR 3 mit grünen Prüfungen in `main` integriert. Der Authentifizierungsbranch basiert auf Merge-Commit `02725c4`. [PR 3](https://github.com/Philip222111/crazyquizbro/pull/3)

| Prüfung | Lokales Ergebnis |
| --- | --- |
| Build, Typecheck, ESLint, Basistests | Erfolgreich, 10/10 Basistests |
| PostgreSQL-Migration | Vier Migrationen auf isolierten Schemas und neue Auth-Migration erfolgreich auf der vorhandenen Entwicklungsdatenbank. 24 Hauptkategorien, 72 Unterkategorien und 120 Entwurfsfragen danach bestätigt. |
| `pnpm test:auth` | 4/4. Mailpit, echter Browserablauf, parallele Tokenverwendung, Session-Widerruf, Rollen, CSRF, Cookie-Attribute, zwei Server, Socket-Identität und Redis-Ausfall. |
| Zusätzliche Auth-Browserläufe | Je ein vollständiger E-Mail- und Wiederherstellungslauf in Chrome 158, Playwright Firefox 159 und WebKit 27.2. |
| `pnpm test:coverage` | 27/27. Server und Shared mit 94,44 % Statements und Zeilen, 79,00 % Branches und 94,01 % Funktionen. |
| `pnpm test:e2e` | 360, 768 und 1440 CSS-Pixel mit echter API und Datenbank. Anfragetimeout, Fehler und Wiederherstellung bestanden. |
| `pnpm audit:deps` | Keine bekannten verwundbaren Abhängigkeiten gemeldet. |

Vorläufe deckten eine unklare Label-Zuordnung und abgeschnittene mobile Seitentitel auf. Der Start der Sitzungsabfrage wurde auf die Application Shell begrenzt, damit der Designsystem-Showcase unabhängig bleibt. Die Entwicklungsdatenbank blieb bei der Anpassung erhalten. Sporadische OneDrive-/Windows-Dateisperren führten zu einem abgebrochenen Migrations-Vorlauf.

Auf dem lokalen Windows-Rechner dauerten 20 Argon2id-Hashvorgänge im Median 8,5 ms und bei P95 11,8 ms. 20 Verifikationen erreichten 9,0 ms im Median und 12,5 ms bei P95. Vier gleichzeitige Hashes dauerten zusammen 21,9 ms. Zwölf sequenzielle echte Sitzungsabfragen auf zwei lokalen Instanzen brauchten rund 3,3 ms im Median und 5,1 ms maximal. Das initiale JavaScript liegt bei rund 361 kB beziehungsweise 117 kB gzip. Diese Werte stammen aus lokalen Labormessungen.

Die lokal erzeugten Screenshots liegen unter `artifacts/task-11/`. Sie zeigen die Authentifizierungsformulare, Fehler- und Erfolgsansichten, das angemeldete Dashboard und die Sitzungsübersicht. Externe SMTP-Zustellung, rechtliche Veröffentlichungsvoraussetzungen und manuelle Screenreader-Abnahme bleiben offen. [Auth-Tests](docs/AUTH_TESTING.md) · [Sicherheitsmodell](docs/AUTH_THREAT_MODEL.md)

## Task 10/60 · 4. Dezember 2026

Die Vorgängerprüfung begann beim veröffentlichten Task-09-Commit `08cbdff`. Zehn Basistests und 23 Regressionstests liefen vor den Änderungen erfolgreich. Die Regression umfasste Prisma-Migrationen und -Abfragen, PostgreSQL, REST, Redis, WebSocket-Räume, Wiederverbindung, Last, den Designsystem-Showcase, Navigation, Dashboard und das vollständige Wissensuniversum. [GitHub-Abnahme von Task 09](https://github.com/Philip222111/crazyquizbro/actions/runs/47309102775) · [Technische Abnahme 07.1](docs/ACCEPTANCE_07_1.md)

| Prüfung | Ergebnis |
| --- | --- |
| `pnpm build`, `pnpm typecheck`, `pnpm lint` | Produktionsbuild, striktes TypeScript und ESLint erfolgreich |
| `pnpm test` | 10/10 |
| PostgreSQL, Redis, Echtzeit und Browserregression | 23/23 |
| `pnpm test:coverage` | 24/24. Server und Shared erreichen 94,12 % Statements und Zeilen, 79,37 % Branches und 91,84 % Funktionen. |
| `pnpm test:e2e` | 360, 768 und 1440 CSS-Pixel mit realer API und Datenbank, Swagger, Timeout und Wiederherstellung bestanden |
| `pnpm test:phase2` | Je 3/3 in Chrome, Edge, Playwright Chromium, Firefox und WebKit. Unter Windows-WebKit ist der fehlende Audiokontext über die vorgesehene Fehlermeldung abgedeckt. |
| `pnpm audit:deps` | Keine bekannten verwundbaren Abhängigkeiten gemeldet |
| Lighthouse | Vier Produktionsläufe, Performance 94–100 und Accessibility 100. [Messwerte](docs/PERFORMANCE_REPORT.md) |

Der gezielte Phase-2-Lauf überprüft acht Szenarien über 15 Viewports und die übrigen Routeneinträge auf einem schmalen Hoch- und Querformat. Er prüft Fokus, Tastatur, Galaxie-Zoom, UI- und Spiele-Testton, Lautstärke, Stummschaltung, Doppeltrigger, Persistenz, Betriebssystem-Bewegungsreduktion, den Fehlerpfad und den Ausschluss der Entwicklungsfixtures. CDP prüft Zweifinger-Touch und 200 Prozent Visual-Viewport-Vergrösserung in Chromium-basierten Browsern. [Browser-Matrix](docs/BROWSER_COMPATIBILITY.md)

Vorläufe deckten Touch-Zielwahl auf Planeten, den Inhalt zugänglicher Dashboard-Linknamen und Fokuswiederherstellung im Drawer auf. Der frische axe-Kontext vermeidet den Firefox-Absturz des Vorlaufs. Der Test wartet auf die laufende Health-Anfrage vor dem nächsten Seitenaufruf und auf den tatsächlichen Beginn der Routenanimation. Bei sporadischen Windows-Dateisperren wurden betroffene Prüfungen in einem temporären Checkout ausserhalb von OneDrive wiederholt.

Die 25 lokalen PNGs liegen unter `artifacts/phase-02/`. Die Serie umfasst das Dashboard in fünf Abmessungen sowie mobile Navigation, Spielmodi, Galaxie, Karten, Liste, Kategorie-Details, Einstellungen, Lade- und Fehlerzustände und den Entwicklungsbereich.

Manuelle Screenreader- und physische Geräteprüfungen sowie INP-Felddaten bleiben offen. [Prüfblockaden](docs/BLOCKED_CHECKS.md)

## Task 09/60 · 4. Dezember 2026

**Vorgänger und Infrastruktur.** Vor Beginn war der veröffentlichte Dashboard-Stand `2afd244` lokal sauber. Der GitHub-Actions-Lauf 47305398189 war erfolgreich. Vor dem Umbau bestanden 10 Basistests und 22 Integrations- und Browserfälle, einschliesslich Task-08-Dashboard, Navigation, PostgreSQL, API, Redis, Wiederherstellung und Mehrinstanzbetrieb. Die technische Abnahme aus Task 07.1 ist weiterhin im [Abnahmebericht](docs/ACCEPTANCE_07_1.md) belegt. Die native Prisma-Generierung und echte PostgreSQL-Verbindung funktionierten erneut.

**Task 09.** Der neue Browsertest vergleicht 24 aktive Hauptkategorien und 72 Unterkategorien mit dem realen PostgreSQL-Kategoriebaum. Ein isolierter zweiter Datenstand ergänzt eine 25. Welt mit neutralem Theme, eine dritte Hierarchieebene und eine inaktive Kategorie. Er prüft Initialzustand, leeren Katalog, Fehler und Wiederholung, Deep Links, deterministische Positionen, Zoom und Pointer-Verschiebung, drei Ansichten, Auswahlzustand, Sektorfilter, Suche nach «LÄNDER» und «laender», Markierung, Sortierung, Favoriten, Roulette, Themenauswahl bis fünf, Duplikate und veraltete IDs, Vergleich, Dashboard-Verlinkung und das Layout bei 320, 390, 768, 1440 und 1920 Pixeln. Während des Wechsels zwischen Ansichten, Suchfiltern und Detail wurden keine zusätzlichen Kategoriebaum-Anfragen ausgelöst.

**Qualität.** Build, Typecheck, ESLint, Standardtests und Dependency-Audit wurden lokal ausgeführt. Der Audit meldete null bekannte Befunde. Die Regression bestand mit 22/22 Fällen. Das Wissensuniversum bestand in Chrome, Firefox und WebKit. Der System-E2E-Test sowie eine zusätzliche Browserprobe gegen die vorhandene Entwicklungsdatenbank mit 24 Haupt- und 72 Unterkategorien bestanden. GitHub Actions führte unter 47308558230 Build, Typprüfung, Lint, Audit, Coverage sowie alle eingebundenen Browser- und Integrationstests erfolgreich aus. Die öffentliche API bleibt lesend und liefert Kategorie-Metadaten. Die Anzeige verwendet keine produktiven Fortschritts- oder Quizdaten. Tastatur, Fokus, zugängliche Statusangaben, Reduced Motion und axe gehören zur Browserprüfung. Manuelle Screenreader- und physische Gerätetests bleiben als Grenzen dokumentiert. Ein lokaler Vorlauf traf auf das bereits bekannte Windows-Dateilock EBUSY in einer Prisma-Abhängigkeit. Der wiederholte Chrome-Lauf war erfolgreich. Der WebKit-Browsertest verwendet eine per Hit-Test bestätigte freie Kartenfläche als Startpunkt zum Ziehen.

| Vite-Produktionsbuild | Task 08 | Task 09 |
| --- | ---: | ---: |
| Einstieg JavaScript gzip | 111,27 kB | 111,73 kB |
| JavaScript für Einstieg und Wissensroute gzip einschliesslich Lazy-Chunks | 114,73 kB | 125,30 kB |
| CSS für Einstieg und Wissensroute gzip | 7,65 kB | 10,30 kB |

Der Chrome-Entwicklungslauf meldete bei 24 Planeten 10,59 MiB genutzten JS-Heap und 1.255 DOM-Knoten. Das ist eine Momentaufnahme der Entwicklungsansicht. Die Karte transformiert beim Verschieben eine Ebene. Die Suche arbeitet mit dem vorberechneten lokalen Index. Der Task ergänzt weder externe Bilddateien noch Bibliotheken.

**Sichtprüfung.** Aufnahmen unter `artifacts/universe/` zeigen Galaxie, Auswahlpanel, Kategorie und Unterkategorien, Karten, Liste, Suche, Sektorfilter, Favoriten, Roulette, Themenauswahl, Vergleich und mobile Darstellung. Die Desktopaufnahmen verwenden unter anderem 1440 × 900 und 1920 × 1080, die Mobile- und Tabletaufnahmen 390 × 844 und 768 × 1024.

[Architektur und Start](docs/KNOWLEDGE_UNIVERSE.md) · [Galaxie-Layout](docs/GALAXY_LAYOUT.md) · [Themes](docs/CATEGORY_THEMES.md) · [Themenauswahl](docs/KNOWLEDGE_SELECTION.md)

## Task 08/60 · 4. Dezember 2026

**Vorgängerprüfung.** Der Arbeitsbranch basiert auf `e9505ad` aus dem offenen PR 2. Die beiden GitHub-Prüfungen des Vorgängers waren erfolgreich. Vor dem Umbau bestanden 10 Basistests und 20 Datenbank-, REST-, Redis-, Echtzeit-, Last-, Design- und Navigationsprüfungen. Beide offiziellen Prisma-Engine-URLs für Windows lieferten HTTP 200. Client-Generierung, Migration und echte PostgreSQL-Abfragen funktionierten lokal mit Docker und Node 22.14.

**Lokale Prüfungen.** Build, Typprüfung, Lint und Audit bestanden. Der Basislauf meldete 10/10 Tests, der Datenbank-, REST-, Redis-, Echtzeit-, Last-, Design- und Navigationslauf 20/20. Die zwei Dashboard-Fälle bestanden in Chrome, Firefox und WebKit. Navigation wurde ebenfalls in allen drei Engines geprüft. Der separate System-E2E-Lauf prüfte 360, 768 und 1440 Pixel.

**Laufzeit.** Der Dashboard-Test startet PostgreSQL mit leerem Schema und prüft den leeren Katalog. Nach dem Seed prüft er die sechs angezeigten Namen direkt gegen die echte REST-Antwort. Er prüft zusätzlich Lade- und Offlinezustand, isolierten Kategorieausfall, Wiederholung, einen beendeten Backend-Prozess, Gastdaten, Schnellstart, Tastatur, reduzierte Bewegung, lokale Speicherung, persönliche Vorschau und die 404 samt Ausschluss der Fixtures aus den Produktionsdateien. Die Backend-Regression prüft weiterhin REST, Redis, WebSockets und Mehrinstanzbetrieb. Der E2E-Test von `/system` mit echter Datenbank, Swagger und gezieltem Verbindungsfehler bestand.

**Korrekturen.** Der visuelle Durchgang führte zu weniger Leerraum über dem Hero, einer auf Tablets begrenzten Textbreite, sichtbareren Kartenfokussen und einem Schnellstart ohne doppelte Karte für den zuletzt gespielten Modus. Der bestehende Navigationstest verwendet einen zugänglichen Moduslink als Ladebedingung. Im Browser-Test wird nach Navigation zuerst die Fokusübergabe der Shell abgewartet. Die Linux-CI zeigte bei 320 px einen Überlauf durch inhaltsbedingte Mindestbreiten. Die Raster und Widgettexte erhalten deshalb explizit verkleinerbare Spalten und Umbrüche.

**Sicherheit und Barrierefreiheit.** Der vollständige Dependency-Audit meldete null bekannte Befunde. Die Anwendung verwendet öffentliche Kategorie- und Health-Lesezugriffe. Der Test deckt den Ausschluss des persönlichen Beispielspielers aus dem Produktionsbundle ab. Geprüft werden tastaturbedienbare Links, sichtbarer Fokus, textliche Statusmeldungen, Reduced Motion und die ausgewählten WCAG-Tags von axe. Die automatisierte Prüfung ersetzt keine manuelle Prüfung mit assistiven Technologien.

**Screenshots.** Je vier Ansichten der Gastseite und der gekennzeichneten Vorschau bei 390 × 844, 768 × 1024, 1440 × 900 und 1920 × 1080 sowie je eine Gesamtansicht liegen lokal unter `artifacts/dashboard/`. Die Breitenprüfung deckt zusätzlich 320 und 2560 Pixel ab.

| Vite-Produktionsbuild | Vorher | Nachher |
| --- | ---: | ---: |
| Einstieg JavaScript | 340,18 kB (110,50 kB gzip) | 342,67 kB (111,27 kB gzip) |
| JavaScript für die Startseite einschliesslich Einstieg und Lazy-Chunks | 346,01 kB (112,92 kB gzip) | 370,71 kB (121,34 kB gzip) |
| CSS für die Startseite | 25,27 kB (6,63 kB gzip) | 32,75 kB (9,24 kB gzip) |
| Neue Arena-Illustration | – | 2.802 Bytes SVG |

Im Erfolgsfall reicht eine Kategorieabfrage pro Startseitenaufruf. Die bestehende Health-Abfrage wird mit der Shell geteilt. Route und zusätzliche Styles werden bei Bedarf geladen. Die Illustrationen benötigen keine dauerhafte Animation. Neue Bibliotheken waren nicht erforderlich.

[Dashboard-Architektur und Start](docs/DASHBOARD.md) · [Komponenten](docs/DASHBOARD_COMPONENTS.md) · [Datenverträge](docs/DASHBOARD_DATA_CONTRACTS.md)

## Task 07.1 am 3. Dezember 2026

Die lokale Abschlussmatrix umfasst 43 erfolgreiche Fall- und Browserkombinationen. Der [Prüfbericht](docs/ACCEPTANCE_07_1.md) enthält Betriebssystem, Versionen, Abnahmestatus, Seed-Zahlen, Lastmessung, Coverage und Fehlerbehebungen. Die folgenden Einträge dokumentieren frühere Projektstände.


## Task 06/60 – Globales Designsystem und visuelle Identität

**IMPLEMENTIERT – ABNAHME OFFEN.** Cloud Linux x86-64, Node 24.22.3, pnpm 10.28.2 und System-Chromium.

| Prüfung | Ergebnis |
| --- | --- |
| Vorgänger | Vorhandene Node-Test- und Playwright-Suites, ESLint, TypeScript, Lockfile und Vite geprüft. Task-05-Spezifikation und CI-Workflow fehlen. Alle 17 ausführbaren System-, HTTP-, Redis- und Echtzeittests ohne PostgreSQL-Anbindung bestanden. |
| Frontendtoolchain | Lockfile-Installation, Shared-Build, striktes TypeScript und Web-Produktionsbuild bestanden. ESLint erfolgreich. `pnpm audit --prod` meldete keine bekannten Schwachstellen. |
| Designsystem | Zwei Prüfungen bestanden. Theme-Registry und neutraler Fallback, Varianten und Ladezustand, Eingaben, Auswahl, Tabs, Dialogfokus und Escape, Dropdown, Toast, Ergebnisdarstellung, Reduced Motion und Produktionsroute geprüft. Die Dev-Ansicht stellte keine API-Anfragen. |
| Visuelle Prüfung | Vier Screenshots bei 390×844, 768×1024, 1440×900 und 1920×1080 erstellt und geprüft. Kein horizontaler Seitenüberlauf. CTA-Textkontrast erreichte mindestens 4,5:1. Ein Wortumbruch in den Farbfeldern wurde durch kompaktere Beschriftungen korrigiert. |
| Produktion | Der Build enthielt kein Showcase-JavaScript. Der Browser zeigte auf der Showcase-URL im Produktionspreview die technische Standardseite. Gegenüber 230,08 kB JS / 7,41 kB CSS vor Task 06 lagen die Bundles bei 230,11 kB JS / 10,06 kB CSS. Gzip lag bei 72,56 kB JS und 3,37 kB CSS. |
| Ausstehend | Vollständige WCAG- und plattformübergreifende Abnahme, native Prisma-Integration und Vorgängerprüfung mit PostgreSQL. [Prüfmatrix](./docs/BLOCKED_CHECKS.md). |

Beim ersten Web-Build fehlte der Import für die Power-up-Karte. Nach Ergänzung liefen Build und Tests durch. Die Browser-Fixture nutzt bestehenden Vite- und Playwright-Code. Originalgrafiken sind SVG; der Showcase und seine Entwicklungsdaten werden nur im Vite-Entwicklungsmodus geladen.

## Task 04/60 – Redis und WebSocket-Grundlage

**Erster Prüfstand: BLOCKIERT.** Prüfung des unveränderten Anwendungsstands aus `a356d13` am 2026-12-03 in Codex Cloud unter Linux x86-64 mit Node 24.22.3 und pnpm 10.28.2. Die Vorgängerabnahme ist Voraussetzung für Änderungen am Echtzeitcode.

| Bereich | Ergebnis |
| --- | --- |
| Task 01 | Lockfile-Installation, Shared-Build und Web-Produktionsbuild erfolgreich. Der zentrale Entwicklungsstart im Browsertest brach bei der Prisma-Codegenerierung ab. Der Browserlauf und die API-Systemtests bleiben offen. |
| Task 02 | Die isolierte PostgreSQL-17-Instanz war gesund. Alle drei eingecheckten SQL-Migrationen liefen direkt mit `psql` in der Wegwerf-Datenbank durch und erzeugten 15 Fachtabellen. Die Prisma-Migrationshistorie, reproduzierbarer Seed und automatisierte Integritätstests bleiben offen. |
| Task 03 | Modulaufbau, Systemprobes, Kategorie-API, interner Fragenzugriff und Schutz der Lösungen, Validierung, Fehlerbehandlung, Request-Tracking, Logging und OpenAPI wurden im vorhandenen Stand nachvollzogen. Die Laufzeitabnahme von REST, Prisma und Swagger bleibt offen. |
| Reguläre Befehle | `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm test:db`, `pnpm db:migrate`, `pnpm db:status` und `pnpm db:seed` stoppten beim Prisma-Engine-Download. Der Cloud-Proxy beantwortete die Anfragen an `binaries.prisma.sh` mit HTTP 403. |
| Lint und Audit | ESLint meldete zwei unbenutzte Deklarationen in `apps/server/src/realtime/protocol.ts` und `tests/realtime.integration.mjs`. `pnpm audit --prod` meldete einen hohen Befund für transitiv verwendetes `ws` unter 8.23.0, GHSA-37g9-w4hg-h9qr. |
| Redis und Frontend | Der isolierte Redis-7.4-Dienst antwortete mit authentifiziertem `PONG`. Der nicht privilegierte Containerbenutzer konnte das eingebundene Startskript zunächst nicht lesen. Nach Anpassung des Leserechts in diesem Checkout wurde der Dienst gesund. Der Vite-Produktionsbuild enthielt selbst mit gesetztem `VITE_REALTIME_LAB=true` kein Testlabor. |
| Echtzeit und Last | Redis-Backend-Integration, WebSocket-Gateway, Zwei-Instanz-Kommunikation, Wiederverbindungen, Browser-Testlabor und die Prüfung mit 50 Clients bleiben offen. Es liegen keine gemessenen Anwendungslatenzen oder Lastwerte vor. |

Für die Fortsetzung muss die laufende Cloud-Umgebung den offiziellen Prisma-Download von `binaries.prisma.sh` erlauben. Danach die Vorgängerprüfung mit der isolierten Datenbank und dem Browsertest wiederholen. Der vorhandene Redis- und Socket.IO-Entwurf wird daran anschliessend gegen Task 04 geprüft. Lokale Startbefehle für den Vorläufer stehen in der [Datenbankanleitung](./docs/DATABASE.md#lokaler-start).

### Fortgesetzte Cloud-Prüfung

Nach Anpassung der Cloud-Strategie wurde mit Schema-Codegenerierung ohne native Engine weitergeprüft. Alle Workspaces liessen sich auf diesem Weg bauen und typprüfen. Die 10 Unit-, System- und HTTP-Tests bestanden. Die echte Redis-Integration, vier Echtzeit-Netzwerktests, ein Chromium-Lauf mit zwei unabhängigen Browser-Kontexten und ein 50-Client-Lasttest bestanden ohne PostgreSQL-Anbindung. Die native Datenbankabnahme bleibt offen.

Der letzte Lauf nutzte zwei Backends auf einem Cloud-Linux-Executor mit AMD EPYC 9V74 und vier effektiven CPU-Kernen laut Cgroup-Quota. In fünf Räumen waren 50 Clients verbunden, keine Anmeldung scheiterte. Zehn Verbindungen wurden getrennt und fortgesetzt. 50 bestätigte Nachrichten erzeugten 500 Zustellungen und keine Fremdraumzustellung. Gemessene ACK-Zeiten lagen bei 2,5 ms Minimum, 7,2 ms Median, 10,9 ms p95 und 11,3 ms Maximum. Dauer rund 1,88 s. CPU-Zeit der Backends rund 129 und 157 ms, Abschluss-RSS rund 103 und 102 MiB. Das misst Loopback ohne Produktionsnetz.

Behoben und erneut geprüft wurden zwei Lintbefunde, der Redis-Compose-Start bei strengem Skriptleserecht, eine unpassende Origin in der Produktions-Fixture und der Produktionsaudit-Befund für ws. Der Redis-Recovery-Test hatte beim ersten kombinierten Lauf ein Timeout, bestand danach allein und im kombinierten Lauf. Die vollständige Task-04-Abnahme bleibt ausstehend.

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

## Tagesabschluss Task 01–07

| Prüfung | Ergebnis im Cloud-Checkout |
| --- | --- |
| Shared-, Server- und Web-Typecheck | Bestanden mit vorhandenen generierten Prisma-Typen |
| Production-Webbuild | HTML 0,62 kB, CSS 25,25 kB, Einstieg 340,16 kB JS, Seitenchunk 5,83 kB JS. Gzip 0,38 / 6,62 / 110,48 / 2,42 kB |
| ESLint und pnpm audit | Erfolgreich, keine bekannten Schwachstellen gemeldet |
| Server-, API-, Redis- und Echtzeitregression | 17 bestanden. Reale Prozesse und Redis, zwei Browserkontexte, 50 Clients in fünf Räumen, zehn Wiederverbindungen, keine raumfremden Nachrichten |
| Designsystem | Zwei Tests bestanden, einschliesslich Entwicklungs-Showcase und Produktionsausschluss |
| Produktionsnavigation | Ein zusammenhängender Chromium-Test bestanden. 34 Deep Links, Browserhistorie, gespeicherte Sidebar, mobiles Mehr-Menü, Escape, 404 und gesperrte Entwicklungsrouten |
| Browserregression ohne Datenbank | Systemstatus bei 360, 768 und 1440 px, Fehler, Timeout und Wiederholung bestanden, mit vorkompiliertem Backend |
| Screenshots | Spielmodusübersicht bei 390 × 844, 768 × 1024, 1440 × 900 und 1920 × 1080; reproduzierbar mit NAV_SCREENSHOT_DIR und pnpm test:navigation |

Die nativen Prisma-Standardläufe und der Browserlauf mit PostgreSQL bleiben offen. Die frühere Abnahme von Task 01–03 ist historisch dokumentiert. Die Cloud-Prüfungen oben beschreiben den aktuellen Checkout.

## Task 19.2-F · Prüfungen vom 10. Dezember 2026

Die [Regressionstabelle](docs/acceptance/FINAL_GREEN_REGRESSION.md) führt bestätigte lokale Läufe, Wiederholungen und offene Umgebungsprüfungen. Die [Gesamtabnahme](docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) bezieht die Ergebnisse auf die einzelnen Tasks. Frühere Zählungen beziehen sich auf den damaligen Produktstand.

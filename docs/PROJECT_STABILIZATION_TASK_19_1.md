# MINDCLASH · Task 19.1 · Projektstabilisierung

**Stand 9. Dezember 2026. Zwischenabnahme BLOCKIERT.** Die lokale Entwicklungsbasis und die nachweisbaren Korrekturen sind technisch nutzbar. Für die Gesamtabnahme fehlen der vollständige redaktionelle Fragenpool, autorisierte Publikationen, die Integrationsfreigabe und Betriebsabnahmen. [Ausgangsreview](PROJECT_REVIEW_TASK_19.md)

## Repository und Konsolidierung

Die Prüfung startete auf dem Task-19-Produktstand `f6e3370` und seiner Review-Dokumentation `f9ecbe2`. `main` steht auf `b890180`. Der Integrationsbranch `fix/mindclash-task-19-1` enthält die gestapelten PRs #13–#17 und PR #12. `git range-diff` bestätigte, dass `36295b7` aus #12 dieselben fünf Dokumentationsänderungen führt wie `29be463` in der Task-15-Kette. Der Merge `5a107dc` löste die drei Konflikte in `KNOWN_ISSUES.md`, `PROGRESS.md` und `TEST_REPORT.md` mit den fortgeschriebenen Task-19-Dateien. Sein Ergebnisbaum stimmt mit dem vorherigen Review-Commit überein. Er fügt ausschliesslich die fehlende Abstammung hinzu. [PR #12](https://github.com/Philip222111/crazyquizbro/pull/12) · [PR #13](https://github.com/Philip222111/crazyquizbro/pull/13) · [PR #17](https://github.com/Philip222111/crazyquizbro/pull/17)

Die Arbeit entstand in einem separaten Checkout ausserhalb von OneDrive. Das ursprüngliche unstaged Redis-Skript wurde erhalten. Der Integrationsbranch ist gepusht und im offenen [Draft-Pull-Request #18 gegen main](https://github.com/Philip222111/crazyquizbro/pull/18) zur Prüfung. Die älteren PRs bleiben als Verlauf erhalten. Die lokale Merge-Simulation gegen `main` meldet keine Konflikte. Die Produktintegration in `main` bleibt bis zur Freigabe offen. GitHub Actions wurden auf Wunsch ausgelassen. Die vorhandene Workflow-Datei enthält Prüfpfade für den selbständigen Web-Build, das gemeinsame HTTP-Limit, Game Engine, Scoring, Match-UI und Training.

## Status je Review-Fund

Die Statuswerte beziehen sich auf die konkrete Korrektur. Im geprüften Umfang wurde kein P0 nachgewiesen. Sieben Befunde wurden behoben und getestet, davon drei P1, drei P2 und ein P3. Externe Hosting-, Redaktions- und Geräteabnahmen bleiben offen.

| Fund | Vorher | Status | Korrektur, Nachweis oder verbleibende Voraussetzung |
| --- | --- | --- | --- |
| P1 · Doppelte Historie und Konflikte um PR #12 | Drei Dokumentationskonflikte mit Task 19 | BEHOBEN UND GETESTET | Patch-Äquivalenz und unveränderten Ergebnisbaum von `5a107dc` geprüft. Alle Vorgänger sind Vorfahren des Integrationsbranches. |
| P1 · Integration Tasks 15–19 in `main` | Fünf offene Drafts | TEILWEISE BEHOBEN | Gemeinsamer Branch und Integrations-PR gegen `main`. `main` bleibt bis zur Freigabe auf Task 14. |
| P1 · Soll von 2'400 Fragen | 238 Entwürfe, 2'162 fehlten | TEILWEISE BEHOBEN | 106 neue Single-Choice-Fragen in vier Welten. 344 strukturell validiert, 2'056 fehlen. |
| P1 · Reguläre Spielbarkeit und redaktionelle Qualität | 0 freigegeben, 0 spielbar | TEILWEISE BEHOBEN | Neuer Bestand mit 34 beleggestützten Fragen und 72 formalen Lösungen. Alle bleiben DRAFT. Unabhängige Redaktion, tatsächliche Rollenfreigabe und Publikation fehlen. Das Flag bleibt unverändert. |
| P1 · Privater Fragenbestand ohne Remote | Eine lokale Git-Arbeitskopie | TEILWEISE BEHOBEN | Ausgangs- und aktueller Stand als vollständige Git-Bundles ausserhalb des öffentlichen Workspace gesichert. `git bundle verify` und Wiederherstellung der Ausgangssicherung erfolgreich. Kein ausdrücklich autorisierter privater Remote angegeben. |
| P1 · Lokale Migrationen | 10/14 angewendet | BEHOBEN UND GETESTET | Alle vier fehlenden Migrationen auf `127.0.0.1:5432/mindclash_dev` angewendet. Tabellen-ID-Vergleiche für Konten, Profile, Fragen und Matches blieben identisch. Die Datenbank meldet 14/14. Die zunächst veraltete lokale Verbindungsdatei wurde nur im neuen Arbeitsbaum auf den laufenden Dev-Container abgestimmt. Das Datenbankkonto wurde nicht geändert. |
| P1 · Shared-TypeScript-Auflösung im Web-Build | `TS2307` aus sauberem `apps/web`-Build reproduziert | BEHOBEN UND GETESTET | Web-Workspace baut Shared selbst. Root-Build erzeugt Prisma und Shared vor Server, anschliessend baut er Web. Der Test belegt eine gültige SPA, konfigurierte API-URL, Direktpfade, Assetantworten und Ausschluss eines privaten Sentinels. |
| P1 · Vercel-Projekt, HTTPS und SMTP | Deployment fehlgeschlagen, externer Betrieb ungeprüft | EXTERN BLOCKIERT | Root-Konfiguration, SPA-Rewrite, öffentlicher HTTPS-API-Origin und Backend-Vorbereitung sind versioniert. Für die tatsächliche Prüfung fehlen Zielumgebung, Domains und SMTP. [Hosting](DEPLOYMENT_PREPARATION.md) |
| P2 · Veraltete Dist-Dateien | Manipulierter Output konnte bei aktuellem TypeScript-Buildcache überleben | BEHOBEN UND GETESTET | Shared und Nest erzeugen ihre Ausgaben bei regulären Builds erneut. Artefaktproduktion und TypeScript-Checks sind explizit geordnet. |
| P2 · Windows-Checkout mit CRLF | Redis-Container konnte Skript nicht parsen | BEHOBEN UND GETESTET | LF per Git-Attribut. Frischen Windows-Checkout und Linux-Shellparser im vorhandenen Redis-Image geprüft. |
| P2 · Prisma-/OneDrive-Dateisperren und belegte Ports | Parallele Generierung und feste Dev-Ports behinderten Tests | TEILWEISE BEHOBEN | Getrennter Arbeitsbaum, sequenzieller Buildpfad und Prebuilt-E2E auf eigenen Ports. Windows kann weiterhin eine DLL sperren, die in einem laufenden Backend geladen ist. |
| P2 · Projektstatus und fehlende CI | Historische Cloud-Blockaden und offene Bereiche waren vermischt | TEILWEISE BEHOBEN | Frühere Prüfungen bleiben erhalten. Aktueller Status und neue Workflow-Schritte ergänzt. GitHub-Ausführung auf Wunsch ausgesetzt. |
| P2 · HTTP-Limits pro Prozess | Jede API-Instanz hatte einen eigenen Zähler | BEHOBEN UND GETESTET | Optional gemeinsamer atomarer Redis-Zähler für Anwendungspfade. Zwei Backend-Prozesse teilen Zähler und Zeitfenster. Bei Redis-Ausfall antwortet die Anwendung mit 503, Liveness bleibt erreichbar. Proxy-Header bleiben unvertrauenswürdig. |
| P2 · Proxy-Topologie und Match-Journal | Reales Mehrinstanz- und Ingress-Lastprofil fehlt | WEITERHIN OFFEN | Lokale WebSocket-, Match-, Redis- und Scheduler-Tests decken vorhandene Grenzen ab. Repräsentative Deployment-Last und Per-Client-Identität am Ingress noch offen. |
| P2 · Admin-2FA und Datenschutzbetrieb | Rollen vorhanden, Produktionsfreigabe offen | WEITERHIN OFFEN | Rollen-, Sitzungs- und Datenzugriffsregressionen geprüft. Vor einer privilegierten Produktion fehlen verpflichtende 2FA mit Recovery, Bootstrap, Speicherfristen und Backup-/Löschprozesse. |
| P2 · Profile, Name und E-Mail | Uploads und Änderungen fehlen | WEITERHIN OFFEN | Profilbearbeitung, Datenschutz, Export und Löschung behalten ihre bestehenden Verträge. Kontowechsel und Medien erfordern eigene verifizierte Sicherheits- und Speicherpfade. |
| P2 · Barrierefreiheit und Geräte | Automatisierte Browser- und axe-Nachweise, kein physischer Gerätepark | TEILWEISE BEHOBEN | Neue Trainingsvorlagen mit Labels und Statusmeldung. Automatisierter Tastatur-, Responsive- und axe-Nachweis für den geprüften Umfang. Physisches Safari, mobile Geräte und Screenreader offen. |
| P2 · Formate ausser Single Choice | 14 im Redaktionsvertrag, 1 im Match | BEWUSST FÜR SPÄTERE TASK VORGESEHEN | Medienpublikation und weitere autoritative Renderer bleiben gemäss Aufgabenplan ausstehend. |
| P3 · Eigene Trainingsvorlagen und Rückkehr nach Ladefehler | Nur Systemvorlagen und letzte Konfiguration | BEHOBEN UND GETESTET | Bis zu zwölf Namen pro Konto im Browserspeicher. Speichern, Laden nach Reload und Entfernen. Katalog kann nach Fehler erneut geladen werden. Routenwechsel setzen Bot-/Themenkonfiguration passend zurück. |
| P3 · Training, Match-Historie und weitere geplante Funktionen | Teilbereiche in der Oberfläche vorbereitet | BEWUSST FÜR SPÄTERE TASK VORGESEHEN | Vollständiger Ergebnisbildschirm, Match-Historie, Musikassets, Account-XP, Ranked und weitere Spielmodi bleiben den vorgesehenen Haupttasks zugeordnet. |
| P3 · Mobiler LCP und Balancing | Historischer Labormesswert über 2,5 s. Bots und Scoring mit simulierten Profilen geprüft. | WEITERHIN OFFEN | Neue Bundlewerte und deterministische Simulationen sind belegt. Ein reproduzierbarer LCP-Gewinn und reale INP- oder Balancing-Felddaten sind offen. |
| P3 · Tooling und Health | Vorherige Hinweise zu ESLint, übersprungenen Installationsskripten und Health ohne Migrationsanzeige | TEILWEISE BEHOBEN | Frozen Lockfile, Build und Audit bestehen lokal. Prisma-Generierung läuft explizit. Migrationsdiagnose über `db:status`. Keine breite Toolchain-Umstellung. |

## Abnahmematrix 01–19

| Task | Gegenstand | Nachweis auf konsolidiertem Stand | Gesamtstatus |
| --- | --- | --- | --- |
| 01 | Projektinitialisierung | Workspace, Frozen Install, System-API, Web und Dev-E2E | Vollständig abgeschlossen |
| 02 | Datenbank und Datenmodelle | 14 Migrationen, Seed, Constraints und Testisolation | Vollständig abgeschlossen |
| 03 | Backend und REST | API-Suite, Swagger, Fehlerfälle und separater Redis-Limit-Test | Vollständig abgeschlossen |
| 04 | Redis und WebSockets | Mehrinstanztest, 50 Verbindungen, Linux-Skriptparser | Vollständig abgeschlossen |
| 05 | Testinfrastruktur und CI | Tests lokal ausgeführt, Workflow ergänzt | Abnahme offen. Ursprüngliche Task-Spezifikation fehlt. Neue GitHub-Runs sind ausgesetzt. |
| 06 | Designsystem | Showcase, Fokus, Layout, axe und Entwicklungsgrenzen geprüft | Abnahme offen für physische und assistive Geräte |
| 07 | Hauptnavigation | Direkte produktive Pfade, Navigation und Fehlerzustände | Vollständig abgeschlossen |
| 08 | Dashboard | Browser-Regression, Gast- und Profilzustände, responsive Funktion | Vollständig abgeschlossen im ursprünglichen Fachumfang |
| 09 | Wissensuniversum | Live-Katalog, Kategorien und Übergang von der Wissenswelt zu Training | Vollständig abgeschlossen im ursprünglichen Fachumfang |
| 10 | Responsivität, Animation und Audio | Emulation und Browser-Matrix | Abnahme offen für Geräte, Screenreader und Felddaten |
| 11 | Registrierung und Authentifizierung | Mailpit, Login, Sitzungen, Ausloggen und Profilzustände | Abnahme offen für externes SMTP und HTTPS |
| 12 | Spielerprofile | Profiländerung im durchgängigen Spielerpfad, Profilregressionen | Abnahme offen für Medien und Kontodatenänderungen |
| 13 | Administration | Rollen, Prüfpfade, richtige Datenbank und Audit | Abnahme offen für Produktions-2FA und Betriebsprozesse |
| 14 | Fragenverwaltung | Freigabepfade, Import-/Exportregression und geschützte Revisionen | Abnahme offen für Medienformate und manuelle Prüfungen |
| 15 | Startpool | 344 neue Content-Entwürfe, Validator und isolierter Vollimport | Teilweise umgesetzt. 2'056 Entwürfe und redaktionelle Freigabe fehlen. |
| 16 | Game Engine | Migration und Upgrade, Transaktionen, Timer, Abbruch, Recovery und Last | Lokale Regression bestanden. Integration und regulärer Pool offen. |
| 17 | Scoring | Beide Regelversionen, persistierte Scores, Regression und Simulation | Lokale Regression bestanden. Integration und Feldkalibrierung offen. |
| 18 | Matchoberfläche | Browserprüfung, Server-Timer, Antworten, Reload, Punkte und Abschluss | Lokale Regression bestanden. Integration und regulärer Pool offen. |
| 19 | Training und Bots | Echte Browser-Duelle, Vorlagen, Statistik, Wiederholung, mehrere Gegner und Upgrade | Lokale Regression bestanden. Integration, Freigabe und regulärer Pool offen. |

Damit bleiben sieben Haupttasks vollständig abgeschlossen, elf mit offener Gesamtfreigabe und eine teilweise umgesetzt. In `main` sind 14 Tasks vertreten. Auf dem konsolidierten Branch sind alle 19 vertreten. Die bestehende Roadmap zählt weiterhin 60 Haupttasks.

## Privater Content und tatsächliche Spielbarkeit

| Kennzahl | Review | Task 19.1 |
| --- | ---: | ---: |
| Eigene neue Content-Fragen | 238 | 344 |
| Strukturell validierte Content-Fragen | 238 | 344 |
| Single-Choice-Entwürfe | 181 | 287 |
| Fehlend zum Ziel | 2'162 | 2'056 |
| Haupt-/Unterkategorien | 24/72 | 24/72 |
| Freigegeben, publiziert oder regulär spielbar | je 0 | je 0 |
| Spielmodi mit isolierten Fixtures | 6 | 6 |
| Regulär startbare Modi in der geprüften Umgebung | 0 | 0 |

Die 106 zusätzlichen Entwürfe verteilen sich auf Mathematik (40), Logik und Rätsel (32), Weltraum (19) und Technologie (15), mit 34 Primärquellen-Vergleichen durch die Autorenschaft und 72 in den Antworten ausgeführten formalen Lösungswegen. Fünf Originalquellen-Stichproben aus Task 15 bleiben historische Nachweise. Der aktualisierte Bestand enthält 260 ausstehende Quelleinträge und 84 formale Lösungswege. Unabhängig redaktionell bestätigt wurden 0 Fragen. Die Gesamtverteilung beträgt 65 EASY, 98 MEDIUM, 112 HARD und 69 EXPERT. Der Struktur- und Duplikatvalidator meldet null Probleme. Die redaktionelle Quellenfreigabe bleibt ausstehend. [NASA-Sonnensystem](https://science.nasa.gov/solar-system/solar-system-facts/) · [NASA-Weltraummissionen](https://science.nasa.gov/mission/webb/) · [IETF HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)

Ein isoliertes Testschema importierte alle 344 Entwürfe nach dem Dry Run, bewahrte 120 gekennzeichnete Entwicklungsentwürfe und fügte beim wiederholten Import null Einträge hinzu. Dazu kamen die produktionsnahen Schutztests für Wiederholung und Änderungen. Die lokale reguläre Entwicklungsdatenbank enthält weiterhin 120 Entwicklungsentwürfe. Die Browser-Suites verwenden geprüfte Testkonten und ausdrücklich publizierte Fixtures in eigenen Schemas. Sie belegen keinen regulären veröffentlichten Trainingsmatch. Die Content-Historie ist getrennt vom öffentlichen Produktrepository. Die private vollständige Sicherung liegt mit verifiziertem Head unter `%LOCALAPPDATA%/Mindclash-Editorial`. Für einen privaten GitHub-Push wird die ausdrücklich freigegebene Zieladresse benötigt.


## Prüfnachweise und Messwerte

| Prüfung | Tatsächlicher Nachweis |
| --- | --- |
| Ausgangsstand | Frozen Lockfile erfolgreich. Eigenständiger Web-Aufruf ohne Shared-Dist reproduzierte TS2307. Root-Build und 36/36 Baseline-Fälle bestanden. |
| Build, Typecheck und ESLint | Shared, Backend und Web vollständig gebaut. Typprüfung und ESLint nach allen Quelländerungen erfolgreich. Erzwungener veralteter Testoutput von Shared und Server in getrennten Ausgabeverzeichnissen wurde neu erzeugt. |
| Standalone-Hosting | `test:web-build` 1/1. Prüft den Buildbefehl aus `vercel.json`, API-Konfiguration, drei Direktlinks, JavaScript-Assets und privaten Sentinel. Ein zusätzlicher Scan fand keinen der 344 privaten Fragetexte ab 30 Zeichen im Produktions-JavaScript und keine getrackte Datei unter `content/questions/`. |
| Backend und Datenbank | Erster breiter Lauf 72/73. Der neue private Bundle-Test entdeckte, dass eine noch nie importierte Frage in Revision 2 die Erstimport-Regel verletzte. Korrektur im privaten Paket und präzisere Testdiagnose. Vollimport-Wiederholung 2/2. Konsolidierter Gesamtlauf 75/75. Enthält alle Unit- und Backend-Integrationen, PostgreSQL, Redis, Realtime, Upgrade-Pfade und den Vollimport. |
| Redis und WebSocket | Gezielte Redis- und Realtime-Suite 7/7. Zwei Prozesse mit gemeinsamem Anwendungslimit und ein Redis-Ausfall-Szenario. Der Statuspfad bleibt separat. Dev-E2E auf 360/768/1'440 CSS-Pixeln parallel zu den bereits belegten Standardports bestanden. |
| Browser-Matrix | Breiter Chromium-Lauf 15/16. Im Universum löste sich der Retry-Button während des Klicks. Gezielter erneuter Lauf ohne gleichzeitige Änderungen 1/1. Dev-E2E mit echter API, Katalog, Swagger, Timeout und Wiederherstellung bestanden. |
| Vollständiger Spielerablauf | Je 1/1 auf Chromium, Firefox und WebKit. Registrierung, Mailpit-Bestätigung, Login, Profiländerung, Welt auswählen, eigenes Preset speichern und nach Reload laden, Bot-Duell, richtige und falsche Antworten, Punkte, Rundenreload, persistiertes Resultat, Trainingsstatistik, Wiederholung, Bot-Arena und Logout. Zusätzlicher Chromium-Lauf mit unterbrochenem Katalogabruf, Wiederherstellung und Entfernen des Presets 1/1. |
| Accessibility | axe im Chromium-Lauf für das Vorlagenpanel bestanden. Weitere automatische Prüfungen der bestehenden Browser-Suites ausgeführt. Physische Geräte und manuelle Assistenztechnik bleiben offen. |
| Build-Skript und Sicherheit | Neuer Windows-Checkout enthält Shellskripte mit LF. Syntaxprobe mit `/bin/sh -n` im vorhandenen Redis-Linux-Image bestanden. Dependency-Audit ohne bekannte Befunde. Neue Rate-Limit- und Systemtests separat 12/12. |
| GitHub Actions und Produktion | GitHub Actions auf Wunsch ausgelassen. Vercel-Zielprojekt, externe Mailzustellung, TLS, Produktionsrollen und tatsächliche Publikation in einer regulären Umgebung ausstehend. |

Der durchgängige Browserlauf erzeugte 17 Chromium-Aufnahmen mit 320/390/768/1'440 CSS-Pixeln als geprüften Viewportbreiten. Vergleichsaufnahmen liegen lokal unter `%LOCALAPPDATA%/Mindclash/artifacts/task-19-1/{before,after}`. Für die Konfiguration liegen dieselben Ansichten `03-individuelle-konfiguration.png` vor. `17-eigene-trainingsvorlage.png` zeigt die neuen Felder und die sichtbare Bestätigung. Das Panel verwendet vorhandene Formfarben, Abstände und Button-Stile. Die direkte Katalognachbesserung zeigt einen Status und einen ausführbaren erneuten Ladeversuch.

Die reproduzierbare Bot-Simulation verarbeitet 50'000 Entscheidungen. Trefferquoten von Rookie bis Mindmaster reichen von 34,81 bis 89,70 Prozent. Die Scoring-Simulation berechnete zusätzlich 200'000 isolierte Bewertungsfälle mit Prüfsumme 58'200'000. Regelversionen, Antwortfristen und Score-Persistenz kommen aus dem bestehenden Server. Die Messwerte rechtfertigten keine Änderung der Bewertungsparameter.

| Messwert | Vorher | Nachher | Umfang |
| --- | ---: | ---: | --- |
| Versionierte Quellcodedateien | 216 | 218 | Wie im Review, ohne Assets und Tests |
| Deklarierte Node-Testfälle | 90 | 93 | Zählt registrierte Fälle ohne Multiplikation nach Browser und Viewport. Dazu der eigenständige Dev-E2E-Ablauf. |
| Initiales Web-JavaScript | 373,53 kB / 122,04 kB gzip | 373,53 kB / 122,04 kB gzip | Vite-Produktionsbuild |
| Trainings-JavaScript | 12,51 kB / 4,35 kB gzip | 15,17 kB / 5,23 kB gzip | Separat geladene Route mit eigenen Vorlagen |
| Mobiler Dashboard-LCP lokal | 6'056 ms Median | 5'144 ms Median | Drei kalte Gastläufe je Stand, Chromium, 412 × 823, CPU 4×, 150 ms Netzwerklatenz, 200 KiB/s. Starke Schwankung von 2'052 bis 8'608 ms. Das Zwischenziel 2,5 s ist nicht nachgewiesen. |
| Import der verfügbaren Privatpakete in ein Testschema | 238 Fragen / rund 8,8 s Bestätigung im damaligen Lauf | 344 Fragen / rund 3,94 s Bestätigung, 18 Batches | Je einzelner lokaler Lauf. Unterschiedliche Systemlast, daraus folgt kein belastbarer Geschwindigkeitsgewinn. |

Die Build- und Lastresultate sind Labormessungen. Der Datenbank-, Scheduler- und Realtime-Code wurde durch die vorhandenen Transaktions-, Recovery-, Upgrade- und Lastprüfungen ausgeführt. Für weitere Laufzeitoptimierungen fehlen belastbare Engpassdaten aus einer integrierten Umgebung. Score und Review-Quellvertrag bleiben unverändert.

## Lokal starten und prüfen

Befehle im Repository-Stamm auf dem Integrationsbranch ausführen. Die lokale `.env` muss zu den vorhandenen Entwicklungs- und Testcontainern gehören. `env:init` ist für eine neue Umgebung ohne bestehende lokale Konfiguration vorgesehen.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm infra:up
corepack.cmd pnpm db:status
corepack.cmd pnpm db:migrate
corepack.cmd pnpm dev
```

Die lokale Webadresse und Ports stehen in der Vite-Ausgabe. `/training` benötigt eine verifizierte Sitzung, das Trainingsflag und geeignete veröffentlichte Fragen. Für einen kompletten isolierten Spielerablauf die bestehende Testumgebung nutzen.

```powershell
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:training:browser
corepack.cmd pnpm test:web-build
```

[Lokale Entwicklung](LOCAL_DEVELOPMENT.md) · [Trainingstests](TRAINING_TESTING.md) · [Hosting-Vorbereitung](DEPLOYMENT_PREPARATION.md)

## Abschlussentscheidung

1. **Behoben** sind die duplizierte Integrationshistorie, Shared-Auflösung, reproduzierbare Artefaktproduktion, CRLF bei frischen Windows-Checkouts, die vier fehlenden lokalen Migrationen und das gemeinsame HTTP-Limit bei aktivierter Redis-Konfiguration.
2. **Weiter offen** sind insbesondere der restliche Content-Ausbau, unabhängige Quellenabnahme und Publikation, Pflicht-2FA, sichere Kontodatenänderungen, Medien, Produktionsbetrieb, physische Geräte und Felddaten.
3. **Vervollständigt** wurden im Training eigene benennbare Vorlagen auf dem Gerät, Wiederaufnahme nach einem Katalogfehler und der Einstieg bei gewechselter Trainingsroute.
4. **Sichtbare Änderungen** sind das lokale Vorlagenpanel mit beschrifteten Feldern und die Retry-Aktion am Trainingsstatus.
5. **Reguläre Spielbarkeit** bleibt bei 0 startbaren Modi. Der isolierte Spielerablauf ist vollständig nachgewiesen.
6. **GitHub** enthält die Produktarbeit über den Integrationsbranch und den offenen Draft [#18 gegen main](https://github.com/Philip222111/crazyquizbro/pull/18). Das gewöhnliche Merge-Verfahren bleibt offen.
7. **Privater Bestand** ist zweifach lokal gesichert, in der privaten Git-Arbeitskopie und als vollständiges Git-Bundle. Der private GitHub-Remote fehlt.
8. **`main`** steht weiterhin auf dem Tech-Stand nach Task 14. Entsprechende Merge-Prüfungen und Freigaben bleiben ausstehend.
9. **Externe Voraussetzungen** sind ein autorisiertes privates GitHub-Ziel, unabhängige Redaktionsfreigaben, Hosting mit HTTPS und externer Mailzustellung sowie geeignete Geräte für manuelle Abnahmen.
10. **Task 20** kann technisch auf dem Integrationsbranch mit isoliertem Stack aufbauen. Die reguläre Produktabnahme bleibt blockiert. Task 20 wurde hier nicht begonnen.

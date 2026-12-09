# MINDCLASH · Gesamtprojekt-Review nach Task 19

**Stand 9. Dezember 2026 · Review-Basis `f6e3370` · GitHub-Standardbranch `b890180`**

`main` enthält die zusammengeführte Entwicklung bis Task 14. Die GitHub-Branches für Tasks 15–19 bilden eine offene PR-Kette. Auf deren Spitze existiert ein technisch funktionsfähiger lokaler Quizbetrieb mit serverseitigen Fragen, Zeit, Wertung und Bots. Drei Browser-Engines haben ein vollständiges Fünf-Runden-Duell gegen echte API und Datenbank bestanden. Der geprüfte reguläre Bestand umfasst **0 veröffentlichte Fragen**. Der private Startpool liefert **238 von 2'400 Entwürfen**. Im Arbeitsstand für Task 20 sind Serverresultate bereits verfügbar.

## 1. Repository und GitHub-Sicherung

| Entwicklungsstand | Lokaler und entfernter Commit | Pull Request und Basis | Integration |
| --- | --- | --- | --- |
| `main` | `b890180` | [#11](https://github.com/Philip222111/crazyquizbro/pull/11) | Gemeinsamer Stand für Tasks 01–14, mit den unten aufgeführten Abnahmegrenzen |
| `docs/task-14.2-cd-final-acceptance` | `36295b7` | [#12](https://github.com/Philip222111/crazyquizbro/pull/12) → `main` | Offen. Die Dokumentationsänderung wurde als `29be463` in die Task-15-Kette übernommen. |
| `feat/mindclash-initial-question-pool` | `b07b594` | [#13](https://github.com/Philip222111/crazyquizbro/pull/13) → `main` | Draft. Enthält den öffentlichen Infrastruktur- und Dokumentationsstand. |
| `feat/mindclash-game-engine` | `165d9f5` | [#14](https://github.com/Philip222111/crazyquizbro/pull/14) → Task 15 | Draft |
| `feat/mindclash-dynamic-scoring` | `6ace111` | [#15](https://github.com/Philip222111/crazyquizbro/pull/15) → Task 16 | Draft |
| `feat/mindclash-interactive-match-ui` | `6871fa7` | [#16](https://github.com/Philip222111/crazyquizbro/pull/16) → Task 17 | Draft |
| `feat/mindclash-training-and-bots` | `f6e3370` | [#17](https://github.com/Philip222111/crazyquizbro/pull/17) → Task 18 | Draft. Enthält die gesamte Task-15–19-Kette und liegt 16 Commits vor `main`. |

Die Remote-Refs wurden mit `git ls-remote` verglichen. Alle deklarierten Basen der Draft-Kette sind Vorfahren des jeweiligen Head-Commits. GitHub meldete die sechs offenen PRs #12–#17 gegen ihre jeweiligen Basen als zusammenführbar. GitHubs Liste aller PRs vor dem Review-Push bestätigt die Merges #1–#8, #10 und #11. #7 und #8 wurden über Zwischenbranches integriert. Die Nummer #9 erscheint in der öffentlichen PR-Liste nicht. [PR-Übersicht](https://github.com/Philip222111/crazyquizbro/pulls?q=is%3Apr)

**Integrationsrisiko.** Eine lokale Merge-Simulation zwischen den Spitzen von #12 und #17 mit `git merge-tree --write-tree` ergibt Konflikte in `KNOWN_ISSUES.md`, `PROGRESS.md` und `TEST_REPORT.md`. Das betrifft die spätere Zusammenführung der zwei Pfade. Die bereits in #13 enthaltene Fassung von #12 muss beim Integrationsentscheid berücksichtigt werden. Die Simulation hat keinen Branch gemergt.

**Lokale Arbeit.** Die Produkt-Worktrees für Tasks 15–19 lagen auf den gepushten Commits. Der ursprüngliche Arbeitsbaum auf #12 enthält eine ungestagte Änderung an `infrastructure/redis-start.sh`. Sie blieb im ursprünglichen Arbeitsbaum. Die privaten Fragenpakete liegen im lokalen Content-Repository auf `cdbadf0`. Es hat keinen konfigurierten Remote. Die öffentliche Git-Historie enthält die Infrastruktur, Testfixtures und aggregierte Zahlen. Der Paketpfad `content/questions/` ist ignoriert. Die Adresse für das gewünschte private GitHub-Repository fehlt. Der Review-Bericht liegt auf `docs/project-review-task-19` mit Task 19 als Basis.

**GitHub Actions.** Für die Head-Commits der PRs #2–#8, #10–#13 ist je ein erfolgreicher Acceptance-PR-Lauf belegt. Für #1 wurde am erfassten Head kein PR-Lauf gefunden. #11 bestand 28/28 Schritte. Der aktuelle `main`-Commit und der aktuelle Head von #13 haben zudem erfolgreiche Push-Läufe. Für die aktuellen Heads von #14–#17 meldet GitHub null Läufe für `push` und `pull_request`. Diese Läufe wurden auf Wunsch ausgelassen. Die lokale Abnahme ist im Testabschnitt dokumentiert. [#11 Acceptance](https://github.com/Philip222111/crazyquizbro/actions/runs/48273423526) · [main Push](https://github.com/Philip222111/crazyquizbro/actions/runs/48278987788) · [#13 PR](https://github.com/Philip222111/crazyquizbro/actions/runs/48294832162) · [#13 Push](https://github.com/Philip222111/crazyquizbro/actions/runs/48294819907)

## 2. Status der Tasks 01–19

Die Einstufung gilt für die dokumentierte Task-Spezifikation. Ausgewiesene spätere Produktfeatures schliessen eine frühere Task-Abnahme nicht aus. Bei Tasks 16–19 gilt die jeweilige technische Abnahme für den Entwicklungsbranch. Die Gesamtfreigabe berücksichtigt den offenen Integrationspfad und die fehlenden redaktionellen Fragen.

| Tasknummer | Aufgabenname | Implementierungsstatus | Teststatus | GitHub-Status | Fehlende Funktionen | Bekannte Fehler oder Grenzen |
| ---: | --- | --- | --- | --- | --- | --- |
| 01 | Projektinitialisierung | VOLLSTÄNDIG ABGESCHLOSSEN | Workspace-Installation, Build, TypeScript, Lint, Systemseite und Browserkommunikation abgenommen | In `main`, #1/#2 | — | — |
| 02 | Datenbank und Datenmodelle | VOLLSTÄNDIG ABGESCHLOSSEN | Echte PostgreSQL-Migrationen, Seed-Wiederholung und Integritätsfälle abgenommen | In `main`, #1/#2 | — | Seed enthält ausdrücklich nur Entwürfe |
| 03 | Backend-Grundarchitektur und REST API | VOLLSTÄNDIG ABGESCHLOSSEN | API, Datenbank, OpenAPI, Health, Fehler- und Browserpfade abgenommen | In `main`, #1/#2 | — | Rate Limit pro Prozess. Siehe P2. |
| 04 | Redis und WebSocket-Grundlage | VOLLSTÄNDIG ABGESCHLOSSEN | Gemeinsamer Stack, zwei Prozesse, Wiederaufnahme, Ausfall, Schutz und 50 Testclients erfolgreich in 07.1 und späterer Regression | In `main`, #1/#2 | — | CRLF kann einen neuen lokalen Redis-Start verhindern. Ältere Roadmap nennt inzwischen bestandene Checks offen. |
| 05 | Tests und Continuous Integration | IMPLEMENTIERT – ABNAHME OFFEN | Zentrale Tests, Coverage, axe, Playwright und Workflow tatsächlich ausgeführt. Kriterien aus 07.1 erfüllt. | In `main`, #2/#3, Acceptance erfolgreich | Vollständige ursprüngliche Task-05-Spezifikation für den Abgleich fehlt | Für neuere Branches gibt es absichtlich nur lokale Nachweise. |
| 06 | Globales Designsystem und visuelle Identität | IMPLEMENTIERT – ABNAHME OFFEN | Showcase, Kontrast, Fokus, Layout und Ausschluss im Produktionsbuild automatisiert geprüft | In `main`, #2/#3 | Manuelle assistive und physische Plattformabnahme | Automatisierte Stichprobe deckt nur die getesteten Oberflächen ab. |
| 07 | Hauptnavigation und Seitenstruktur | VOLLSTÄNDIG ABGESCHLOSSEN | Direkte Pfade, Navigation, History, Fokus, mobiler Drawer und 404 abgenommen | In `main`, #1–#3 | Geplante Fachseiten sind eigene spätere Pakete. | Spätere Chrome-Navigationsregression im gebündelten Playwright Chromium erfolgreich wiederholt. |
| 08 | Persönliches Dashboard und Gaming-Startseite | VOLLSTÄNDIG ABGESCHLOSSEN | Gast- und Fehlerzustände, Live-Kategorien und Produktionsausschluss von persönlichen Beispielen in Phase 2 abgenommen | In `main`, #3. Kontoanbindung #4. | Dynamische Community-, Rang- und Fortschrittswerte sind spätere Fachfeatures. | Kategorien benötigen API und Katalog. Mobiler LCP überschritt im historischen Labortest das Zwischenziel. |
| 09 | Interaktives Wissensuniversum | VOLLSTÄNDIG ABGESCHLOSSEN | Galaxie, Liste, Karten, Suche, Auswahl, Tastatur und Touch-Emulation abgenommen | In `main`, #3. Kontopräferenzen #5. | Öffentliche Fragenaggregate, Aliasdaten und Spielerfortschritt sind spätere Erweiterungen. | Manuelle Geräte- und Screenreader-Abnahme übergreifend offen. |
| 10 | Responsivität, Animationen und Audio | IMPLEMENTIERT – ABNAHME OFFEN | Responsive Matrix, Reduced Motion, lokale Audio-/Grafikpräferenzen und Produktionsfilter geprüft | In `main`, #3 | Physische Geräte, Safari auf macOS, Screenreader, INP-Felddaten und spätere Musikassets | Historischer mobiler LCP 2,73 s. |
| 11 | Registrierung und sichere Authentifizierung | IMPLEMENTIERT – ABNAHME OFFEN | Registrierung, Mailpit, Bestätigung, Login, Sitzungswechsel und Schutzpfade lokal geprüft | In `main`, #4 | Externe SMTP-Zustellung, Produktions-HTTPS und Freigaben | Ein lokales Testpostfach bestätigt den Versandpfad. Zustellung im Zielhosting bleibt offen. |
| 12 | Spielerprofile, Individualisierung und Einstellungen | IMPLEMENTIERT – ABNAHME OFFEN | Profil- und Datenschutz-Regression sowie kontogebundene Aktionen geprüft | In `main`, #5 | Eigene Medien, Name und E-Mail ändern, operative Medienlöschung und manuelle Abnahme | Reale Medien- und Backup-Löschpfade stehen aus. |
| 13 | Sichere Administration und Plattformverwaltung | IMPLEMENTIERT – ABNAHME OFFEN | Rollen, API, Migration, Audit und Browserpfade geprüft | In `main`, #6 | Pflicht-2FA, Speicherfristen, Produktions-Bootstrap und assistive Abnahme | Privilegierte Konten brauchen vor öffentlichem Betrieb die dokumentierten Nacharbeiten. |
| 14 | Fragenverwaltung und redaktioneller Workflow | IMPLEMENTIERT – ABNAHME OFFEN | Editor, Freigabe, Import, Revisionen, Abdeckung und Rollen geprüft | In `main`, #7/#8 | Freigabe und Spielauswertung für vier Medienformate, physische und assistive Abnahme | Der Editor kann mehr Formate verwalten, als die Engine in Matches auswertet. |
| 15 | Initialer umfangreicher Fragenpool und Content-Infrastruktur | TEILWEISE IMPLEMENTIERT | 238 geprüft, Validator-Tests **3/3** im Review, Erst- und Wiederholungsimport isoliert bestanden, kein 2'400er-Lauf | Öffentlicher Draft #13. Private Lösungsdateien nur lokal versioniert. | 2'162 Entwürfe, Fachreview, Freigabe und privater GitHub-Remote | 0 Freigaben. Der veröffentlichte Laufzeitpool ist leer. |
| 16 | Serverseitige Game Engine und autoritative Match-Zustandsmaschine | IMPLEMENTIERT – ABNAHME OFFEN | Engine, echte Transaktionen, Recovery, Zeitgrenzen und lokale Last abgenommen | Draft #14 auf #13 | Integration in `main`, breitere Fragenformate und regulärer Fragenbestand | Windows-Dateisperre im ersten Regressionstest. Gezielter Wiederholungslauf bestanden. |
| 17 | Dynamisches Punktesystem und kompetitive Bewertung | IMPLEMENTIERT – ABNAHME OFFEN | Regeln, persistente Belege, reproduzierbares Balancing, Upgrade und gezielte Realtime-Wiederholung bestanden | Draft #15 auf #14 | Integration in `main`, Kalibrierung mit echten Spielerdaten. Ranked, XP und Power-ups folgen später. | Ein Realtime-Starttimeout im breiten Lauf, isoliert erfolgreich wiederholt. |
| 18 | Interaktive Matchoberfläche und vollständiges visuelles Quiz-Erlebnis | IMPLEMENTIERT – ABNAHME OFFEN | Echter Matchablauf, Fokus, responsive Ansichten und Wiederaufnahme im isolierten Stack bestanden | Draft #16 auf #15 | Integration in `main`, vollständige öffentliche Ergebnisansicht und Multiplayer folgen in Fachpaketen. | Fremder Scoring-Test schlug beim ersten Migrationslauf fehl, anschliessend bestanden. Skalierung des Match-Journals offen. |
| 19 | Trainingsmodus, intelligente Quiz-Bots und Konfiguration | IMPLEMENTIERT – ABNAHME OFFEN | 5/5 Trainingsfälle, drei echte Browser-Duelle, getrennte Last und Upgrade, 50'000 simulierte Entscheidungen | Draft #17 auf #16 | Integration in `main`, ausreichend freigegebene Fragen und Betriebsfreigabe | Feature standardmässig aus. Der reguläre Pool kann kein Match füllen. |

Quellen für die Einordnung sind die [Roadmap](../ROADMAP.md), die [Abnahme 07.1](ACCEPTANCE_07_1.md), die [Phase-2-Abnahme](PHASE_02_ACCEPTANCE.md), die [technische Endabnahme](FINAL_ACCEPTANCE_CHECKLIST.md) und die Einzelabnahmen [15](ACCEPTANCE_TASK_15.md), [16](ACCEPTANCE_TASK_16.md), [17](ACCEPTANCE_TASK_17.md), [18](ACCEPTANCE_TASK_18.md) und [19](ACCEPTANCE_TASK_19.md).

## 3. Funktionsübersicht am geprüften Task-19-Stand

| Bereich | Voll funktionsfähig im jeweiligen Prüfumfang | Teilweise umgesetzt oder abhängig | Platzhalter und geplante Pfade |
| --- | --- | --- | --- |
| Technisches Fundament | pnpm-Workspace mit React/Vite, NestJS und gemeinsam typisierten Verträgen. PostgreSQL/Prisma, Migrationen, Seeds, Redis, Socket.IO, OpenAPI, Validierung, Fehlermapping, Health und rollenbasierte Routen. | Zielhosting, Reverse-Proxy-Konfiguration, Beobachtbarkeit und Produktionslast sind offen. | Technisches Echtzeitlabor und Seed sind Entwicklungswerkzeuge. |
| Designsystem und Benutzeroberfläche | Gemeinsame Tokens, Komponenten und Zustände, Branding, 24 Themen, neun Rangembleme, responsive Navigation, Bewegungs-/Grafikoptionen, lokale Audioeinstellungen und Match-Sounds. | Physische Geräte und assistive Technologien offen. Audioassets für Musik und Ambience fehlen. | Showcase sowie Bewegungs- und Audiolabor sind als Entwicklungsansichten begrenzt. |
| Dashboard und Navigation | Desktop-/Mobile-Shell, Navigation, Verlauf, Fehleransichten, Gast- oder Sitzungsprofil, Live-Kategorien, Systemstatus und Einstieg ins Training. | Persönliche Rang-, Fortschritts-, Aktivitäts-, Community- und Matchübersichten sind nur im Umfang der vorhandenen Datenquellen angebunden. | Katalog zeigt geplante Spielmodi. Persönliche Beispieldaten sind auf den Entwicklungsmodus begrenzt. |
| Wissensuniversum | 24 Welten, 72 Unterkategorien, Galaxie/Karten/Liste, Suche und Filter, Kategoriepfade, Kompass, Roulette, Favoriten, Vergleich und Themenauswahl. Server speichert Profilpräferenzen für angemeldete Nutzer. | Öffentliche Fragenstatistik, Synonyme, Fortschritt und spätere Wissensmechaniken fehlen. | Vorbereitungspunkte für spätere Auswertung zeigen keinen erspielten Fortschritt. |
| Authentifizierung | Registrieren, Mailbestätigung, Login, Logout, Sitzungsprüfung und Widerruf, Passwortwechsel, Wiederherstellung und erneute Anforderung. Argon2id und serverseitige Prüfungen. | Externe SMTP-Zustellung, Hosting, TLS und produktionsspezifische Abläufe stehen aus. | Mailpit ist der lokale Testempfänger. |
| Profile | Eigene und öffentliche Profile, vorgefertigte Avatare und Banner, Farbe, Wissenspass, Sichtbarkeit und Datenschutz, kontogebundene Einstellungen, JSON-Datenauszug und Kontoanonymisierung. | Eigene Medien, Benutzername-/E-Mail-Änderungen und langfristige Aufbewahrung. | Profileinstellungen kennzeichnen spätere Möglichkeiten. |
| Administration | Rollen- und Berechtigungsprüfung, Kontoverwaltung, Kategorien, geschützte Fragenübersicht, Moderation, Audit, Ankündigungen, Feature- und Wartungssteuerung. | Pflicht-2FA, betriebliche Speicherfristen und finaler Admin-Bootstrap. | Eigene Entwicklungs- und Testkonten sind beschriftet. |
| Fragenverwaltung | Redaktioneller Editor, strukturierte Verträge, Varianten, Versionierung, unabhängige Prüfung, Veröffentlichung, Austausch, Duplikat- und Qualitätsprüfung, Quellenpflege und Abdeckungsmatrix. | 14 redaktionelle Formate. Vier Medienformate sind für die Publikation gesperrt. Die Match-Engine wertet derzeit einen Fragetyp aus. | Beispiele und Entwicklungsfragen sind getrennt. |
| Initialer Fragenpool | Versioniertes Format, Manifest, Offline-Validierung, Coverage, Dry Run und idempotenter Batch-Import. | 238 private Entwürfe, 2'162 fehlen. Keine redaktionelle Freigabe. | 120 vorhandene Entwicklungsfragen tragen ihre Test-Kennzeichnung. |
| Game Engine | Engine wählt publizierte Versionen, friert Snapshots ein, validiert Mitgliedschaft und Antworten, kontrolliert Zeit und Zustände, wertet serverseitig aus, speichert Matchjournal und stellt Sessions wieder her. | Interner `REFERENCE`-Modus und Trainingsbetrieb. Realtime-Skalierung und öffentliche Wettbewerbsräume stehen aus. | Internes Referenzlabor und Testzugänge sind Entwicklungswerkzeuge. |
| Punktesystem | Versionierte Regeln `STANDARD` und `PURE_ACCURACY`, Grundpunkte, Tempo, Combo, Rangfolge, Gleichstandsregeln sowie persistente Rundendetails. | Balancing auf simulierten Daten. Trainingspunkte verändern keine Ranglistenwertung. | Ranked-Wertung, Account-XP und Power-ups sind spätere Funktionen. |
| Matchoberfläche | Autoritative Matchdaten, Live-Timer, Single Choice, Zustände für abgegebene Antworten, Auflösung, Punktedetails, Rangliste, erneuter Verbindungsaufbau und Ergebnisvorschau. | Ausgebaute Ergebnisdarstellung, langfristige Historie und weitere Antworten-Renderer stehen aus. | Entwicklungsarena ist separat, kommende Wettbewerbsmodi sind als geplant dargestellt. |
| Trainingsmodus | Schnell, individuell, entspannt, thematisch, Bot-Duell und Bot-Arena. Kategorien, Schwierigkeit, Fragenzahl, Zeitlimit, Bewertungsstrategie, sechs mitgelieferte Vorlagen, letzte Konfiguration, Wiederholung, Fehlertraining und persönliche Statistik. | Freigabe über `TRAINING_ENABLED` und ausreichend publizierte Fragen. Separat benennbare Vorlagen und vollständige Historie stehen aus. | Übungsdaten aus den Browser- und Integrationstests leben in isolierten Schemas. |
| Computergegner | 12 Persönlichkeiten, fünf Stufen, planbare Verzögerung, abhängig von Schwierigkeit und Profil modellierte Treffer, ein bis drei Bots. Persistente Bot-Züge durch dieselbe Antwort- und Zeitlogik wie Menschen. | Reale Treffer- und Wartezeitverteilungen müssen im späteren Betrieb kalibriert werden. | Die 50'000 Bot-Entscheidungen sind reproduzierbare Simulationen. |

## 4. Fragenbestand und redaktionelle Qualität

| Quelle | Vorhanden | Neu für Task 15 | Strukturell validierte neue Fragen | Redaktionell geprüft | Veröffentlicht | Regulär spielbar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Lokales privates Content-Repository | 238 Entwürfe | 238 | 238 | 0 | 0 | 0 |
| Aktuelle lokale Entwicklungsdatenbank, per SQL gelesen | 120 markierte Entwicklungsentwürfe | 0 importiert | — | 0 | 0 | 0 |
| Historischer isolierter Testimport | 358 Entwürfe | 238 importiert | 238 | 0 | 0 | 0 |

Die zwei verfügbaren Bestände umfassen 358 Einträge über zwei getrennte Speicherorte. Die isolierte Importprüfung zeigt, dass sie zusammengeführt werden können und der zweite gleiche Import 0 zusätzliche Zeilen erzeugt. Browser-Suites veröffentlichen ihre Spiel-Fixtures temporär im Testschema. Für eine Produktionsdatenbank liegt kein Inventarnachweis vor. Die Review-SQL-Transaktion war read-only. Sie fand 24 Haupt- und 72 Unterkategorien und 10 von 14 angewendeten Migrationen. Lokal fehlen die vier Branch-Migrationen `202612090001_question_content`, `202612090002_game_engine`, `202612090003_dynamic_scoring` und `202612090004_training_and_bots`.

**Ziel 2'400.** 238 entsprechen 9,92 Prozent, es fehlen 2'162. Geografie erreicht 100 Fragen. Die übrigen 23 Hauptwelten haben je sechs. Alle 72 Unterkategorien sind vertreten. Die Verteilung beträgt 49 EASY, 68 MEDIUM, 69 HARD und 52 EXPERT. Weltraum hat keine EASY-Frage.

| Format | Private Entwürfe | In regulären Matches technisch auswertbar |
| --- | ---: | --- |
| Single Choice (`MULTIPLE_CHOICE`) | 181 | Ja, mit zwei bis sechs Optionen und genau einer richtigen Option, gültiger veröffentlichter Revision und aktiver Kategorie |
| Mehrfachauswahl, Wahr/Falsch, Freitext, Zahl | 13 / 7 / 11 / 17 | — |
| Schätzen, Reihenfolge, Zuordnung, Lückentext, Zeitstrahl | 1 / 2 / 3 / 1 / 2 | — |
| Bild, Audio, Karte, Hotspot | je 0 | — |

Die Zahl der vom Redaktionstypvertrag unterstützten Formate beträgt **14**. Die Engine verarbeitet derzeit **1** Fragetyp. Neue private Einträge belegen **10** Formate. Die Abnahme von Task 15 erwähnt Single Choice und Wahr/Falsch als mögliche Lesepfad-Formate. Der Laufzeitvertrag von Task 16–19 akzeptiert derzeit Single Choice. [Inhaltsabdeckung](CONTENT_COVERAGE_REPORT.md) · [Regelsatz](GAME_RULESETS.md)

Die Offline-Validierung ergab 0 Strukturprobleme, 0 exakte Kennungs- oder Textduplikate und 0 Kandidaten nach der konfigurierten Ähnlichkeitsprüfung. 226 Quellen sind vorgeschlagen, zwölf Lösungen formal belegt. Fünf Antworten wurden in Task 15 anhand ihrer Originalquellen stichprobenweise geprüft und sind weiterhin `TO_CHECK`. Ein Entwurf hat ein Gültigkeits- und Wiedervorlagedatum. Die frische Prüfung meldete 0 ausstehende Wiedervorlagen und 0 abgelaufene Einträge im geprüften Bestand. **238 von 238 sind für die Freigabe blockiert.** Fachliche Richtigkeit, Quellen- und Rechteprüfung bleiben redaktionelle Aufgaben. [Quellenpolitik](CONTENT_SOURCE_POLICY.md) · [Task-15-Abnahme](ACCEPTANCE_TASK_15.md)

## 5. Tatsächliche Spielbarkeit

| Ablauf | Isolierter Test mit echten Diensten | Regulärer Stand |
| --- | --- | --- |
| Konto erstellen, bestätigen, anmelden | Ja. Registrierung, Mailpit und verifizierte Sitzung getestet. | Lokaler Stack unterstützt es. Zustellung und Zugang im Zielhosting sind offen. |
| Training starten | Ja. Reale Trainings-API erstellt Server-Matches aus explizit freigegebenen Fixtures. | 0 von 6 Modi im geprüften regulären Bestand startbar. Flag standardmässig aus und publizierter Pool leer. |
| Fragen beantworten, Timer, Rundenwechsel und Lösung sehen | Ja. Browser-Duell durch fünf Runden, serverseitige Antwortfrist, Auflösung und neue Runde. Negative Pfade separat geprüft. | Benötigt eine aktive Trainingsfreigabe und genügend geeignete publizierte Fragen pro Auswahl. |
| Punkte, Speed und Combos | Ja. Serverbelege, beide Bewertungsstrategien und Zeitgrenzen geprüft. | Ergebnis ist ungewertetes Training. |
| Gegen Bots spielen | Ja. Ein Bot im Browser, bis zu drei Bots in der echten Arena-Integration. | Gleiche Freigabe- und Pool-Abhängigkeiten wie Solo-Training. |
| Match abschliessen und Resultate wieder abrufen | Ja. Server speichert Rundenauswertung, Endrang, Resultat und Trainingsstatistik. Upgrade- und Recovery-Test erfolgreich. | Eine technische Ergebnisansicht und Wiederholung existieren. Präsentationsumfang für den expliziten Ergebnis-Task bleibt offen. |
| Unterschiedliche Bildschirmgrössen | Ja. Trainingsbrowser bei 320, 390, 768 und 1'440 CSS-Pixeln, separate Dev-E2E-Matrix bei 360, 768 und 1'440. | Automatisierte Viewports. Physische Geräte und Safari auf macOS bleiben offen. |

**Urteil.** Der Entwicklungsbuild ist im Teststack mit geeigneten Fragen von der Anmeldung bis zum Ergebnis spielbar. Der geprüfte reguläre Stand bietet noch kein eigenständig startbares Quiz. [Trainingstests](TRAINING_TESTING.md) · [Matchoberfläche](MATCH_UI_TESTING.md)

## 6. Technische Prüfungen

| Prüfung | Ergebnis und Nachweis | Einordnung |
| --- | --- | --- |
| Build, Typecheck, ESLint | Shared, Server und Web erfolgreich. Abschliessende Task-19-Protokolle für vollständigen Build, Typecheck und Lint vorhanden. | Bestanden, jüngste lokale Task-19-Abnahme |
| Unit, API, Integration | Startbasis 38/38. Breiter Task-19-Lauf zunächst 67/68. Der Tabellenzähler erwartete 27 Modelle am Stand vor `BotTurn`. Die Korrektur und der kombinierte DB-/Trainingstest bestanden mit 11/11. | Historischer Einzeltest fehlgeschlagen, danach gezielt bestanden. Die vollständige breite Suite wurde im Review nicht wiederholt. |
| Datenbank und Migrationen | Kombinierte DB-/Trainingsfälle 11/11. Getrennter Last- und Upgrade-Lauf 2/2, laufendes Scoring-Match von Task 18 bleibt beim Upgrade erhalten. Im Review nur lesende Inventarabfragen. | Isolierte Abnahme bestanden. In der regulären lokalen Entwicklungsdatenbank sind 10/14 Migrationen angewendet. |
| Redis und WebSockets | Gemeinsame Readiness, Raumschutz, Wiederaufnahme und zwei Instanzen in 07.1 geprüft. Lokaler Lastnachweis mit 50 Verbindungen in 07.1 und Task 17. Der gezielte Realtime-Wiederholungslauf in Task 17 ergab 4/4. Sechs Dev-/Testcontainer im Review gesund, darunter beide Redis-Dienste. | Bestanden im jüngsten dokumentierten Funktionslauf. Containerstatus bestätigt aktuelle Verfügbarkeit, separate Lastprüfung im Review ausgelassen. |
| Browser-E2E | Task 19 zunächst 14/16. Der einzelne Navigationsfall bestand im gebündelten Chromium. Der korrigierte Routentitel unter `/play/bots` bestand in der Phase-2-Matrix 3/3. Dev-E2E auf drei Breiten bestanden. Das reale Fünf-Runden-Training lief in Chromium, Firefox und WebKit. | Fehler der Vorläufe dokumentiert, betroffene Fälle gezielt bestanden. |
| Dependency-Audit | Task-19-Audit meldete keine bekannten Schwachstellen. | Bestanden im damaligen Lauf. Keine neue Audit-Abfrage im Review. |
| Game Engine | Persistenz, Ablauf, serverseitige Zeitgrenzen, Nicht-Offenlegung, Rollback, Konkurrenz, Match-Recovery und Last bis 50 kontrollierte Matches in den jeweiligen Abnahmen. | Bestanden. Task 19 prüft über dieselbe Engine zusätzliche reale Spielabläufe. |
| Scoring | Beide Bewertungssysteme, Runde, Tempo, Combo, Rangfolge, Belegpersistenz, Doppelschutz und Upgrade. Task 17 verzeichnet 59/60 im breiten Lauf und den gezielten Realtime-Nachlauf 4/4. | Fachtests bestanden. Ausstehend ist die Kalibrierung mit Nutzungsdaten. |
| Match-UI | Task 18 mit 15 Browserfällen, Fokus, Antwortschutz, reconnect, Schmalansichten und drei Engines. Im Task-19-Duell mit den echten Engine-Zuständen und autorisierten Ergebnissen erneut erprobt. | Bestanden |
| Training und Bots | 5/5, davon drei Unit- und zwei Integrationsfälle mit zehn Szenarien. Separat 2/2 für Last und Upgrade. 50'000 simulierte Entscheidungen mit Trefferquoten von 34,81 bis 89,70 Prozent. Lokaler Lastversuch bis 50 gleichzeitige Ein-Runden-Matches. | Bestanden. Simulation und Datenbanklast haben eigene Messgrenzen. |
| Content-Validierung | Im Review `node --test tests/question-content.test.mjs` 3/3. Erneute Offline-Inspektion auf dem privaten Paket mit 238 Einträgen, 0 Strukturproblemen und 238 Freigabesperren. Erst- und Wiederholungsimport früher isoliert bestanden. | Bestanden für den vorhandenen Bestand. Der 2'400er-Lauf ist mangels Bestand blockiert. |
| GitHub Acceptance | Erfolgreiche vorhandene Actions-Läufe für den integrierten Stand und Task 15. Kein Lauf für die neuesten Heads der Tasks 16–19. | Auf Wunsch nicht ausgeführt. Bestehende Checks im Review nur gelesen. |
| Vercel | Nutzerprotokoll für `main` (`b890180`) mit `apps/web` als Root zeigt `TS2307` für `@mindclash/shared` und nachgelagerte Typfehler. | Der gemeldete Deployment-Build ist fehlgeschlagen. Keine erneute Bereitstellung ausgeführt. |
| Produktions- und manuelle Abnahme | Echte externe Mailzustellung, Daten einer Produktionsinstanz, Produktionslast, Geräte mit Safari auf macOS oder iOS, physische Android-Geräte, Screenreader und INP-Felddaten fehlen in der Review-Umgebung. | Extern blockiert durch fehlendes Zielhosting, passende Geräte oder Zugang. Manuelle Freigabe offen. |

Lokale Nachweise zu Task 19 stammen aus der Reportfassung am geprüften Branch und den vorhandenen Build-, Browser-, Audit- und Testlogs. Für den Review wurden Lücken mit GitHub-Abgleich, Merge-Simulation, aktueller SQL-Inventur, Offline-Validierung und drei gezielten Content-Tests geprüft. Testergebnisse aus sich überschneidenden Läufen wurden nicht addiert. [Prüfbericht](../TEST_REPORT.md) · [Allgemeine Abnahme](FINAL_ACCEPTANCE_CHECKLIST.md) · [Task 18](ACCEPTANCE_TASK_18.md) · [Task 19](ACCEPTANCE_TASK_19.md)

**Sicherheitsnachweis.** Geprüft sind im vorhandenen Umfang Sitzungs- und Rollenpfade, Besitzprüfung von Training und Resultaten, serverseitige Frist und Punkte, die Trennung aktiver Fragen von den Lösungen sowie der Ausschluss privater Pakete. Trainings-Bots durchlaufen dieselbe Antwortannahme wie Menschen. Matchfragen legen die Lösung erst bei der Auflösung offen. Für den öffentlichen Betrieb bleiben die unten aufgeführten Freigaben relevant. [Authentifizierung](AUTH_SECURITY.md) · [Admin-Sicherheit](ADMIN_SECURITY.md) · [Engine-Sicherheit](GAME_ENGINE_SECURITY.md) · [Training](TRAINING_SECURITY.md)

## 7. Fehler, Risiken und technische Schulden

P0 steht für kritische Sicherheits- oder Datenverlustprobleme, P1 für Blockaden oder schwere Funktionsgrenzen, P2 für nicht blockierende Fehler und P3 für Optimierungen oder spätere Ausbaustufen. Im geprüften Umfang wurde kein P0 nachgewiesen.

| Prio | Problem und betroffene Dateien oder Module | Ursache | Auswirkung | Empfohlene Korrektur | Vor Task 20 erforderlich? |
| --- | --- | --- | --- | --- | --- |
| P1 | Offene Integrationskette und Konfliktrisiko zwischen #12 und #17. `PROGRESS.md`, `TEST_REPORT.md`, `KNOWN_ISSUES.md` | Branch #12 und die Task-15-Kette beinhalten Teile derselben Endabnahme in verschiedenen Commits. | `main` enthält weder Match-Engine noch Scoring, Match-UI oder Training. Separate Zusammenführung erzeugt nachweislich Dokumentkonflikte. | `f6e3370` als explizite Arbeitsbasis benutzen. Vor Integration #12 mit seiner übernommenen Fassung vergleichen, dann die Produkt-PRs mit nachvollziehbarer Historie zusammenführen und die Basen prüfen. | Ja für die Wahl der Arbeitsbasis. Merges sind für eine separate Task-20-Entwicklung auf #17 nicht nötig. |
| P1 | 0 regulär spielbare Fragen, 2'162 Entwürfe fehlen. `content/questions/`, `scripts/question-content.mjs`, Fragenredaktion und Engine-Auswahl | Quellen und Inhalte warten auf Redaktion und Publikation. Entwicklungsfragen sind von der Auswahl ausgeschlossen. | Training findet aktuell keine Runde. 181 private Single-Choice-Entwürfe sind potenzielle Kandidaten nach Prüfung. | Privat sichern, fachlich prüfen und einen für alle vorgesehenen Trainingsparameter ausreichend breiten Satz geeigneter Single-Choice-Fragen publizieren. Auf 2'400 ausbauen und dann einen vollständigen Import-/Abdeckungstest durchführen. | Vor regulärer Spielbarkeitsabnahme. Task-20-Entwicklung kann vorhandene isolierte Fixtures verwenden. |
| P1 | Privater Startpool ohne Remote. Lokales Content-Repository und `.gitignore` | Adresse des gewählten privaten GitHub-Repositorys fehlt. | 238 Entwürfe sind lokal versioniert, die ausgelagerte GitHub-Sicherung fehlt. | Zugriff auf das private Ziel bereitstellen und gezielt den privaten Content-Verlauf sichern. | Vor vollständiger Task-15-Abnahme, unabhängig von der isolierten Task-20-Entwicklung. |
| P1 | Im aktiven Entwicklungscontainer fehlen vier Migrationen. `apps/server/prisma/migrations/`, `scripts/database.mjs` | Auf der Dev-Datenbank ist noch der Task-14-Migrationsstand installiert. | Ein Task-19- oder Task-20-Server wird dort bei Zugriff auf neuere Tabellen oder Spalten scheitern. Isolierte Testschemata wurden separat migriert. | Vor einem lokalen Produkttest mit dem gewählten Checkout `db:status` prüfen und die vier Migrationen in der gewünschten Dev-Datenbank ausführen. | Ja, vor einem Test gegen diese Dev-Datenbank. Der separat migrierte Teststack ist für die Entwicklung nachgewiesen. |
| P1 | Vercel-Build auf `main` mit `apps/web` bricht ab. `apps/web/package.json`, `packages/shared/package.json`, Root-`package.json`, `pnpm-workspace.yaml` | Das Nutzerprotokoll belegt fehlende Shared-Typen. Die Paketexports zeigen auf `dist`. Der Web-Build allein enthält keinen Shared-Build. Daraus folgt als naheliegende Ursache der Build-Reihenfolgefehler oder eine fehlende Sicht auf das Workspace-Paket. | TypeScript meldet danach u. a. `Set<unknown>` und implizites `any`. Es liegt kein erfolgreicher Vercel-Build vor. | Workspace im Build verfügbar machen, Shared vor Web kompilieren und Clean Build prüfen. Danach SPA-Direktlinks und API-Verbindung im Preview testen. | Vor einer Web-Bereitstellung. [Vercel-Monorepos](https://vercel.com/docs/monorepos/monorepo-faq) · [Build-Konfiguration](https://vercel.com/docs/builds/configure-a-build) |
| P1 | Öffentliches Hosting und betriebliche Anmeldung offen. `apps/web/src/config.ts`, `apps/server/src/config/runtime-config.ts`, Auth und Infrastruktur | Standard-API ist localhost. Produktions-URL, passender HTTPS-/CORS-/Cookie-/Socket-Betrieb, Bereitstellung von PostgreSQL und Redis, SMTP und aktiviertes Training wurden im Zielhosting nicht abgenommen. | Ein erfolgreicher statischer Web-Build ergibt allein noch keinen nutzbaren Dienst. | Server, Datenbank, Redis, Mail und Frontend-Build für ein Zielhosting konfigurieren. Einen echten Konto- und Spielablauf unter den Ziel-Domains abnehmen. | Vor öffentlicher Abnahme. |
| P2 | Windows-/OneDrive-Checkout mit CRLF und Dateisperren. `infrastructure/redis-start.sh`, Prisma-Generierung, `node_modules` | Linux interpretiert das eingebundene CRLF-Shellskript falsch. Windows sperrt genutzte Prisma- oder Paketdateien bei parallelen Prozessen. | Redis in einem frischen Checkout oder einzelne Build-/Teststarts können scheitern. Gesunde laufende Container verdecken den Startfehler. | Shellskripte per Git auf LF festlegen und Prisma-Generierung sequenziell prüfen. Den bekannten lokalen LF-Checkout für Reproduktion dokumentieren. | Bedingt. Vor einer frischen Windows-Stackprüfung mit betroffenem Checkout. |
| P2 | Unterschiedliche Aussagen in Projektübersichten und technische Regressionen mit erfolgreichem Nachlauf. `ROADMAP.md`, `KNOWN_ISSUES.md`, `TEST_REPORT.md`, DB- und Browser-Testskripte | Cloud-403 und ältere Abnahmetexte blieben teilweise stehen. Starre Modellzahl, temporäre Dateisperren, Browserprotokoll und Startup-Timeout haben historische Vorläufe betroffen. | Leser können alte Blockaden oder Vorlauffehler für aktuelle Produktfehler halten. | Statusstände je Umgebung abgleichen. Testmatrix auf einem sauberen integrierten Checkout reproduzieren. Bundled Chromium für den dokumentierten Navigationsfall verwenden. | Vor integrierter Abnahme. |
| P2 | Privilegierter Betrieb und Datenschutz. Admin, Auth, Profilmedien, Audit und Betriebsprozesse | Pflicht-2FA, Speicherfristen, Admin-Produktionsbootstrap, operativer Löschpfad für Medien und Backups sowie Freigaben fehlen. | Offen im öffentlichen Betrieb mit echten Konten und Daten. | Vor Produktionsfreigabe bearbeiten und verifizieren. | Nein für isolierte Ergebnisentwicklung. |
| P2 | Barrierefreiheit, Geräte und Latenzfelder. `apps/web/src/design-system/`, `apps/web/src/match/`, Dashboard, Administration und Profile | Testumfang beschränkt sich auf automatisierte Engines, emulierte Viewports und ausgewählte axe-Regeln. | Physische Eingaben, Screenreader-Verhalten und reale INP-Werte bleiben ungeprüft. | Echte Geräte, Safari auf macOS, Screenreader und Feldmessungen in die Produkterprobung aufnehmen. | Nein für isolierte Ergebnisentwicklung. |
| P2 | Prozessbasierte HTTP-Limits und Socket-Journal-Skalierung. Server-HTTP-Schutz, Realtime, Game-Journal | HTTP-Limit gilt pro Prozess und unmittelbarem Peer. Match-Sockets nutzen begrenztes Abfragen des Datenbankjournals. | Reverse Proxy und mehrere Instanzen verändern das effektive Limit. Regelmässige Abfragen erzeugen DB-Last. | Zieltopologie, passende Proxy-/Limitregelung und Mehrinstanzlast mit realistischen Matchmustern prüfen. | Vor öffentlicher Mehrinstanzfreigabe. |
| P2 | Medien und zusätzliche Fragenformate. `packages/shared/src/questions.ts`, Admin-Editor, Game-Handler | Verträge sind breiter als die in Matches implementierten Handler. Medienpublikation bleibt gesperrt. | Inhalte ausserhalb Single Choice können den regulären Spielpool aktuell nicht erweitern. | Pro Format Renderer, autoritative Auswertung, Tests und kontrollierte Publikationsfreigabe ergänzen. | Nein bei Verwendung geprüfter Single-Choice-Fragen. |
| P3 | Historisches Performance-Zwischenziel beim mobilen Dashboard verfehlt. Dashboard und `docs/PERFORMANCE_REPORT.md` | Dokumentierter Labor-LCP 2,73 s. Eine aktuelle Ursachenmessung im Review fehlt. | Möglicherweise längerer Seitenstart auf schwächeren Geräten. | Auf integriertem Stand erneut messen und den nachgewiesenen Engpass beheben. | Nein. |
| P3 | Produktionsbalancing, Musik, Profil-Uploads, vollständige Matchhistorie und verwaltbare persönliche Vorlagen. Apps für Spiel, Audio und Profile | Simulation ersetzt Spielertelemetrie. Mehrere Funktionen sind spätere Facharbeiten. | Kleinere Auswahl, begrenzte Personalisierung und bisher unkalibrierte Felddaten. | Gemäss Fachpaketen nachziehen und gegen reale Nutzung kalibrieren. | Nein. |
| P3 | Altlasten in Tooling und Betriebsanzeigen. `eslint.config.mjs`, inkrementeller TypeScript-Build und Health | Historische Hinweise betreffen Toolchain-Support, übersprungenes esbuild-Lifecycle-Skript, manuell manipuliertes Dist und fehlende Migrationsanzeige in Health. | Normaler Build, Lint und Tests sind nachgewiesen. Künstlicher Dist-Versatz kann bei frischem Buildstatus persistieren. | Toolchain bei geplanter Wartung prüfen. Saubere Buildumgebung und `db:status` für Migrationsabgleich verwenden. | Nein. |

Referenzen für bereits bekannte Grenzen sind [KNOWN_ISSUES](../KNOWN_ISSUES.md), [Umgebungsgrenzen](BLOCKED_CHECKS.md), [lokale Infrastruktur](LOCAL_DEVELOPMENT.md), [Browser-Kompatibilität](BROWSER_COMPATIBILITY.md) und [Match-Realtime](MATCH_UI_REALTIME.md).

## 8. Projektstatistik am Commit `f6e3370`

| Kennzahl | Anzahl | Zählmethode |
| --- | ---: | --- |
| Versionierte Dateien | 449 | `git ls-files` im sauberen Produkt-Checkout |
| Quellcodedateien | 216 | Versionierte TS/TSX/JS/MJS/CSS/HTML/Prisma/SQL unter `apps/server`, `apps/web`, `packages/shared` und `scripts`. Öffentliche Assets, Tests, Doku, generierter Output und Root-Toolkonfiguration sind separat. |
| Quellcodezeilen | 40'016 | Physische Zeilen dieser Dateien einschliesslich Kommentaren und Leerzeilen |
| Testdateien und Testcode | 49 MJS-Dateien, 11'022 Zeilen | Dateien unter `tests/` einschliesslich Fixtures und Hilfen, physische Zeilen nach derselben Methode |
| Automatisierte deklarierte Testfälle | 90 in 37 Dateien | Statische Node-Testregistrierungen, keine Multiplikation pro Browser, Viewport, Parameter oder Wiederholung. Der separat gestartete Dev-Browser-Ablauf ist zusätzlich vorhanden. |
| Prisma-Modelle | 28 | `model`-Deklarationen in `apps/server/prisma/schema.prisma` |
| Datenbankmigrationen | 14 | Versionierte SQL-Migrationsverzeichnisse. Davon sind 10 in der gelesenen lokalen Dev-Datenbank angewendet. |
| REST-Endpunkte | 82 | Nest-Handlerdeklarationen im Quellcode. 42 GET, 33 POST, 6 PATCH und 1 DELETE. Socket-Ereignisse und separat gemountete Swagger-Endpunkte sind ausgeschlossen. |
| Frontend-Routen | 37 produktive Pfadmuster | 35 eindeutige Katalogpfade plus `/match/:matchId` und `/admin/*`. Hinzu kommen der 404-Fallback und fünf Entwicklungsrouten. Verschachtelte Admin- und Kategoriepfade zählen über ihr Elternmuster. |
| React-Komponenten | 212 | AST-basierte Zählung von PascalCase-Funktionen und entsprechenden Variablendeklarationen mit JSX in `apps/web/src/**/*.tsx`. Enthält private und Entwicklungs-Komponenten. |
| Fragen | 238 + 120 | 238 neue private Entwürfe und 120 markierte DB-Entwicklungsentwürfe. Getrennte Speicherorte. |
| Bot-Persönlichkeiten und Stufen | 12 und 5 | Registrierte Profile und Schwierigkeitsparameter im Trainingsvertrag |
| Tatsächlich spielbare Modi | 0 regulär, 6 technisch startbar mit geeigneten Fixtures | Trainingstypen im Registry-Vertrag, Startprüfung gegen vorhandenen Pool. Der interne Referenzmodus zählt separat als Testwerkzeug. |

## 9. Fortschritt und weitere Freigabe

```text
Tasks im Review       [■■■■■■■■■■■■■■■■■■■] 19 von 19
Gesamtumfang geprüft   [■■■■■■░░░░░░░░░░░░░░] 19 von 60    31,7 %
In main vertreten     [■■■■■■■■■■■■■■░░░░░] 14 von 19    73,7 %
Abnahmestatus 01–19    [■■■■■■■▒▒▒▒▒▒▒▒▒▒▒░]  7 vollständig, 11 Abnahme offen, 1 teilweise
Phase 4               [■■■■░]                  4 von 5 technisch implementiert
Fragenziel            [■■░░░░░░░░░░░░░░░░░░] 238 von 2'400 Entwürfen, 9,92 %
Reguläres Training    [░░░░░░]                 0 von 6 Modi mit geprüftem Bestand spielbar
```

In der Statuszeile steht ■ für vollständig, ▒ für implementiert mit offener Abnahme und ░ für teilweise. Die Gesamtzeile misst geprüfte Tasknummern, keine prozentuale Fertigstellung der Software. Anteile im Balken sind gerundet.

1. Für einen Auftrag an der Ergebnisdarstellung den gepushten Task-19-Stand als Basis festhalten. Vor einer Demonstration gegen den regulären lokalen Container die fehlenden Migrationen prüfen und anwenden oder den bereits isoliert migrierten Teststack verwenden.
2. Für die Übernahme nach `main` die offenen PRs in Abhängigkeitsreihenfolge prüfen. Die doppelte Endabnahme aus #12 zuerst inhaltlich mit der in #13 enthaltenen Fassung abgleichen. Nach der Integration die betroffenen lokalen Prüfungen wiederholen.
3. Für spielbares Angebot die private Sicherung herstellen, geeignete Single-Choice-Fragen redaktionell freigeben, Training aktivieren und einen echten Startpfad samt Ergebnis prüfen. Die übrigen 2'162 Entwürfe und ihre Abnahme gehören zum vollständigen Task-15-Ziel.
4. Für eine öffentliche URL Workspace-Build, Backend-Betrieb und Produktionsanforderungen gezielt im Hosting abnehmen.

### Lokale Reproduktion

Im Task-19-Checkout mit Node 22.14 oder neuer und laufendem Docker ausführen. Eine neue Umgebung benötigt einmal `corepack.cmd pnpm env:init`. Vor dem Start in der privaten `.env` bei Bedarf `TRAINING_ENABLED=true` setzen. Die Dev-Migrationen gelten für die lokale Entwicklungsdatenbank.

```powershell
corepack.cmd pnpm install --frozen-lockfile
corepack.cmd pnpm infra:up
corepack.cmd pnpm db:status
corepack.cmd pnpm db:migrate
corepack.cmd pnpm dev
```

Danach die URL aus der Vite-Ausgabe öffnen, ein lokales Testkonto bestätigen und zu `/training` navigieren. Ohne geeignete publizierte Fragen zeigt die Oberfläche den verfügbaren Pool. Ein vollständiger reproduzierbarer Lauf mit vorhandenen Testfixtures nutzt die getrennte Prüfinfrastruktur.

```powershell
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
corepack.cmd pnpm test:training
corepack.cmd pnpm test:training:browser
node --test tests/question-content.test.mjs
```

Der Browserlauf verwendet eine vorhandene Playwright-Runtime und isolierte veröffentlichte Testfragen. [Lokale Entwicklung](LOCAL_DEVELOPMENT.md) · [Trainingsprüfung](TRAINING_TESTING.md) · [Content-Import](CONTENT_IMPORT_WORKFLOW.md)

### Antworten zur Zwischenabnahme

- **Sind alle bisherigen Entwicklungen auf GitHub gesichert?** Der versionierte Projektcode bis Task 19 ist gesichert. Für die 238 privaten Inhaltsentwürfe mit Lösungen besteht nur eine lokale Git-Sicherung. Die ungestagte Änderung im ursprünglichen Arbeitsbaum ist ebenfalls lokal.
- **Ist MINDCLASH eigenständig spielbar?** Der Entwicklungsbuild ist mit ausdrücklich veröffentlichten Testfragen und aktivem Training vollständig spielbar. Im geprüften regulären Bestand gibt es 0 veröffentlichte Fragen und keinen startbaren Modus.
- **Welche Tasks sind vollständig abgeschlossen?** Nach ihren dokumentierten Kriterien 01, 02, 03, 04, 07, 08 und 09. Die lokale Einzelabnahme der Tasks 16–19 ist bestanden, die Gesamtfreigabe steht offen.
- **Was muss vor Task 20 behoben werden?** Eine belastbare Arbeitsbasis ist der gepushte Task-19-Head. Für Tests gegen den aktuellen Dev-Container fehlen vier Migrationen. Für Arbeit auf einem gemeinsamen Branch muss die PR-Kette integriert sein. Für öffentliche Spielabnahme fehlen zuerst veröffentlichte Fragen, Hosting und Freigabe.
- **Ist das Projekt bereit für Task 20?** Ja, für isolierte Entwicklung auf dem Task-19-Branch mit dem nachgewiesenen Teststack. Auf `main` fehlen die Schnittstellen. Die reguläre Abnahme bleibt bis zur Integration und zu einem spielbaren freigegebenen Fragenbestand offen.

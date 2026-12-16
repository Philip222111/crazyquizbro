# Bekannte Probleme und Grenzen

## Task 19.2-C.1 · Ausstehende persönliche Veröffentlichung

Die technische Abnahme aller sechs Modi mit privaten Originalfragen ist bestanden. Für das Spielen in `mindclash_dev` steht die persönliche Inhaltsentscheidung aus. Dort wurden 120 technische Entwürfe und null importierte oder veröffentlichte Inhaltsfragen gemessen. Die Trainingsaktivierung wartet auf den erforderlichen Pool. Der beim Test entdeckte Liveness-Fehler bei ausgefallener Produktionsdatenbank sowie die unbeabsichtigte Übernahme lokaler Redaktionseinstellungen durch allgemeine Testprozesse wurden korrigiert und erneut geprüft. [Abnahme und drei persönliche Schritte](docs/acceptance/TASK_19_2_C_1.md)

## Aktueller Stand nach Task 19.1

- Die historischen Einträge zu den ausstehenden lokalen Migrationen und CRLF bei neuen Checkouts sind durch 14/14 Migrationen und die LF-Regel für Shellskripte abgelöst. Bereits vorhandene Arbeitsbäume behalten ihre lokalen Dateien.
- Der frühere Typauflösungsfehler aus Vercel ist mit einem eigenständigen lokalen Web-Build geprüft. Projektumstellung, externe SMTP-Zustellung, TLS und eine tatsächliche Hosting-Abnahme stehen aus.
- Es fehlen 2'056 neue Entwürfe bis zum ursprünglichen Fragenziel. Alle 344 vorhandenen Inhaltsfragen warten auf Freigabe. Die vorhandenen Bundles sichern den privaten Bestand lokal. Für GitHub ist weiterhin ein autorisiertes privates Ziel erforderlich.
- Ohne veröffentlichten Fragenbestand bleiben alle sechs Trainingsmodi in der regulären Entwicklungsdatenbank unstartbar. Produktions-2FA, Geräteprüfungen und Felddaten stehen aus.
- HTTP-Anwendungslimits können bei mehreren Prozessen Redis gemeinsam nutzen. Die tatsächliche Proxy-Topologie, Match-Journal-Last und Regeln des Ingress sind gesondert abzunehmen.

[Status je Review-Fund](docs/PROJECT_STABILIZATION_TASK_19_1.md)

## Task 19 · Training und Bots

- Produktionsfreigabe hängt an TRAINING_ENABLED und einem geeigneten redaktionell veröffentlichten Fragenbestand. Task 15 besteht aus 238 Entwürfen und 0 Veröffentlichungen.
- Statistiken sind eine persönliche Trainingsübersicht. Benannte eigene Vorlagen und eine vollständige Matchhistorie sind spätere Erweiterungen.
- Der Trainings-Draft baut auf dem offenen PR #16 auf. GitHub Actions werden wie gewünscht ausgelassen. [Abnahme](docs/ACCEPTANCE_TASK_19.md)

## Task 18 · Interaktive Matchoberfläche

- Der Referenzmodus setzt eine verifizierte Sitzung, den internen Feature-Schalter und freigegebene Single-Choice-Fragen voraus. Task 15 enthält weiterhin keine publizierten redaktionellen Fragen.
- Match-Events verwenden das persistierte Journal und eine pro Socket begrenzte Abfrage. Produktionsskalierung und die vollständige Wiederverbindungsarchitektur folgen in späteren Aufgaben.
- Die drei Vorgänger-PRs bleiben Merge-Abhängigkeiten. GitHub Actions sind auf Wunsch ausgelassen. [Abnahme](docs/ACCEPTANCE_TASK_18.md)

## Task 17 · Scoring

- Bewertungswerte stammen aus einem reproduzierbaren synthetischen Balancing-Test. Spielerdaten und Netzwerklatenz erfordern später eine eigene Kalibrierung.
- Der Referenzmodus bleibt intern. Ranked-Wertung, Account-XP und Power-ups folgen in späteren Aufgaben.
- Der offene Engine-PR #14 und dessen Vorgänger sind die Merge-Abhängigkeiten. GitHub Actions wurden auf Wunsch ausgelassen. [Abnahme](docs/ACCEPTANCE_TASK_17.md)

## Task 16 · Serverseitige Game Engine

- Der interne Referenzmodus verwendet Single Choice. Spielbare Oberfläche, dynamische Punkte, Verbindungsstatus und Socket.IO-Broadcast folgen in späteren Tasks.
- Der Task-15-Pool enthält 238 Entwürfe. Ohne publizierte, gültige Single-Choice-Fragen in aktiven Unterkategorien meldet die Engine einen zu kleinen Pool.
- Die Engine ist auf dem offenen Task-15-Branch aufgebaut. GitHub Actions wurden auf Wunsch ausgelassen. Die lokale Lastprüfung erfasst den Teststack mit kleinen Fragenpools. [Abnahme](docs/ACCEPTANCE_TASK_16.md)

## Task 15 · Initialer Fragenpool

- **Bestand und Redaktion:** 2'162 Entwürfe fehlen. Fünf Antworten wurden mit Originalquellen abgeglichen, zwölf formale Lösungsnachweise wurden berechnet. Vollständiger fachlicher Review und redaktionelle Freigabe sind offen.
- **Externe Abhängigkeit:** Für die Lösungsdateien fehlt die Adresse eines privaten GitHub-Repositorys. Das öffentliche Repository sichert Infrastruktur, Tests und aggregierte Berichte.
- **Laufzeitgrenzen:** Die Testdatenbank wurde mit 238 Entwürfen geprüft. Ein 2'400-Fragen-Lauf und die spätere Auswertung erweiterter Formate in Matches stehen aus.

## Task 14.2-C/D · Technische Endabnahme

Die technische Endabnahme ist erfolgreich. PR #11 wurde nach `main` gemergt (`b890180`); der GitHub-Acceptance-Lauf `48273423526` bestand alle 28 Schritte, und die lokale Baseline (`test:unit` 12/12, ESLint) war erfolgreich. Die folgenden Grenzen bleiben bewusst bestehen und wurden in diesem Arbeitspaket nicht eigenständig behoben:

- **Inkrementeller TypeScript-Build:** Ein ausschliesslich manuell manipuliertes Dist-Artefakt ohne Quelländerung wird bei aktuellem `.tsbuildinfo` nicht zwingend neu erzeugt. Ein Quell-/Dist-Versatz nach einem Pull wird erkannt.
- **Lokale Redis-Prüfung unter Windows/OneDrive:** CRLF-Zeilenenden im eingebundenen `infrastructure/redis-start.sh` verhindern den Containerstart lokal. Die Echtzeitprüfungen laufen in GitHub Actions.
- **Externe SMTP-Zustellung:** Der Entwicklungsstack nutzt Mailpit; echte Zustellung und rechtliche Texte bleiben vor einer öffentlichen Bereitstellung zu prüfen.
- **Produktionshosting und HTTPS:** Zielhosting, TLS und produktionsbezogene Konfiguration sind nicht Teil des lokalen Stacks.
- **Pflicht-2FA und Recovery:** Lokal implementiert und mit isolierten Konten geprüft. Die persönliche Einschreibung des ersten lokalen Administrators und die Produktionsfreigabe stehen aus. [Abnahme 19.2-A](docs/acceptance/TASK_19_2_A.md)
- **Individuelle Profilmedien:** Uploads sowie Namens- und E-Mail-Änderungen warten auf ihre vollständigen Speicher- und Sicherheitsabläufe.
- **Manuelle Barrierefreiheitsprüfung:** Screenreader- und WCAG-2.2-AA-Abnahme stehen aus.
- **Physische Geräteprüfungen:** iOS, Android und Safari auf macOS liegen ausserhalb der lokalen Windows-Prüfmatrix.
- **Produktionsbezogene Performance- und Datenschutzabnahme:** Reale INP-Felddaten, Lastprofile und Datenschutzfreigaben stehen aus.

## Task 14.2-B · Rate-Limit-Test

- **Behoben – veralteter Server-Dist:** `tests/api.test.mjs` · „rate limiting ignores caller-supplied forwarding headers“ schlug mit „erwartet 200, erhalten 429“ fehl, weil `apps/server/dist` noch vom Klonstand `be3608d` stammte. Dieser Stand verwendete einen gemeinsamen Zähler für Status- und Anwendungsanfragen. Nach dem Pull auf `c0cc08b` waren Test und Shared-Vertrag aktuell, der Server-Dist aber nicht. Der Fall wurde mit dem alten kompilierten `http-security.js` deterministisch reproduziert. `pnpm test:unit` baut jetzt vor dem Testlauf `build:base`; der Test meldet bei einem Fehlschlag Index und `RateLimit`-Header und weist auf einen veralteten Build hin.
- **Nicht die Ursache:** Die Weiterleitungsheader umgehen das Limit nicht (`trust proxy` deaktiviert, Standardschlüssel `request.ip`). Die frühere Port-Race-Vermutung erklärt den 429 nicht; ein doppelter Bind wird auf diesem System mit `EADDRINUSE` abgewiesen. Testprozesse wurden nach den Läufen nicht zurückgelassen.
- **Restgrenze:** `tsc` erkennt einen Quell-/Dist-Versatz anhand des Inhalts. Ein ausschliesslich manipuliertes Dist-Artefakt ohne Quelländerung wird bei aktuellem `.tsbuildinfo` nicht neu geschrieben; dieser künstliche Fall ist nicht Teil des normalen Pull-Ablaufs. [Analyse](docs/TASK_14_2_ANALYSIS.md)
- **Lokale Redis-Prüfung unter Windows/OneDrive:** Der Redis-Container startet mit CRLF-Zeilenenden im eingebundenen `infrastructure/redis-start.sh` nicht (`/bin/sh: illegal option -`). Ursache ist `core.autocrlf=true` ohne passende `.gitattributes`-Regel für Shellskripte. Workaround: Datei mit LF auschecken oder einen Linux-Checkout verwenden. Kein Fehler des Anwendungscodes; die Echtzeitprüfungen werden in GitHub Actions ausgeführt.
- In Task 14.2-B wurden keine produktiven Authentifizierungs- oder Rate-Limit-Funktionen verändert.

## Task 14

Bild, Audio, Geografie und Hotspots sind als redaktionelle Datensätze vorbereitet. Veröffentlichung und autoritative Spielauswertung folgen mit der Medienintegration. Manuelle Geräte- und Screenreaderprüfungen bleiben offen.

## Task 13

Für das Admin-Panel stehen manuelle Screenreader-Prüfung, physische Geräte, Speicherfristen, die Produktivabnahme der 2FA und der Produktions-Bootstrap noch aus. [Prüfungen](docs/ADMIN_TESTING.md)

## Cloud-Abnahme ab 5. Dezember

In diesem Executor fehlen die nativen Prisma-Engines. Der offizielle Download liefert HTTP 403. GitHub Actions führt den vollständigen Datenbank- und Browserpfad aus. Das mobile Dashboard verfehlte beim letzten dokumentierten Labortest den vorläufigen LCP-Zielwert (2,73 s). Reale INP-Felddaten stehen noch aus. [Prüfblockaden](docs/BLOCKED_CHECKS.md)

## Stand nach Task 12

- Individuelle Uploads, Benutzernamensänderungen und E-Mail-Änderungen warten auf ihre vollständigen Speicher- und Sicherheitsabläufe.
- Externe SMTP-Zustellbarkeit, HTTPS im Zielhosting, rechtliche Datenschutzfreigaben und manuelle Screenreader-Abnahme bleiben für die Bereitstellung zu prüfen. [Medien](docs/PROFILE_MEDIA_STORAGE.md)

## Stand nach Task 11

- Externe SMTP-Zustellbarkeit, rechtliche Texte und Zielhosting werden vor einer öffentlichen Bereitstellung geprüft. Der Entwicklungsstack nutzt Mailpit.
- Bei Versandfehlern oder Prozessneustart kann ein Link erneut angefordert werden. [E-Mail-Dienst](docs/EMAIL_SERVICE.md)

## Stand nach Task 10

- Physische iOS- und Android-Geräte, Safari auf macOS und echte Bildschirmtastaturen bleiben ausserhalb der lokalen Windows-Prüfmatrix. [Browser-Kompatibilität](docs/BROWSER_COMPATIBILITY.md)
- Eine manuelle Prüfung mit Screenreadern und repräsentative Feldmessungen für INP stehen aus. [Barrierefreiheit](docs/ACCESSIBILITY.md) · [Performance](docs/PERFORMANCE_REPORT.md)
- Hintergrundmusik und Ambience setzen später freigegebene Audioquellen voraus. Kontosynchronisierung und die Anbindung autoritativer Spielereignisse folgen in den Fachpaketen. [Offene Integration](docs/PENDING_INTEGRATION.md)

## Stand nach Task 09

Der Kategoriebaum verwendet die bestehenden Grenzen von acht Ebenen und 2.000 aktiven Knoten. Der öffentliche Vertrag enthält derzeit keine Aliasnamen, öffentlichen Fragenaggregate oder Spielerfortschritte. Physische Geräte und manuelle assistive Technologien wurden im automatisierten Browserlauf nicht geprüft.


## Stand nach Task 08

Die Kategorieauswahl hängt von der API und einem befüllten Katalog ab. Die Startseite zeigt bei Gastbesuch geplante Modusinformationen und bei fehlender Verbindung separate Widgetzustände. Manuelle Screenreader- und physische Gerätetests liegen ausserhalb des automatisierten Dashboard-Prüfprotokolls. [Integration](docs/PENDING_INTEGRATION.md)


## Aktueller Stand 07.1

Der frühere Prisma-403, die gemeinsame Readiness und die lokale Browserintegration sind geklärt. Unter Windows eine laufende Backend-Instanz vor erneuter Prisma-Generierung beenden. HTTP-Limits pro Prozess, manuelle Screenreaderprüfung und das spätere Hosting bleiben gesondert zu betrachten. [Prüfmatrix](docs/ACCEPTANCE_07_1.md)

## Historische Einträge


- Keine bekannten abnahmeblockierenden Fehler in Task 01.
- Die vollständige ursprüngliche Projektbeschreibung und die vollständigen Inhalte von Task 05 sowie Task 07–60 fehlen. Keine Spielregeln oder Arbeitspakete ergänzend erfunden.
- ESLint 9 meldet bei Installation das Ende seines Supportzyklus. Lint funktioniert; ein Wechsel der Toolchain sollte separat auf Kompatibilität geprüft werden.
- pnpm meldet ein übersprungenes esbuild-Installationsskript. Build und Browserstart mit den installierten Plattformbinärdateien wurden auf Windows geprüft; andere Betriebssysteme sind nicht getestet.
- Statusanzeige: Ergebnis der letzten Prüfung, kein kontinuierliches Monitoring. Health meldet keinen Migrationsstand; dafür `pnpm db:status` verwenden.
- Die Seed-Fragen sind nicht redaktionell geprüft und bleiben DRAFT. Die Wahr/Falsch-Validierung unterstützt derzeit deutsche und englische Optionsbeschriftungen.
- Das Rate Limit arbeitet pro Prozess. Hinter einem Reverse Proxy teilen sich gemäss aktueller Konfiguration alle Requests vom selben unmittelbaren Peer dessen Limit.
- Fragenversionen, die bereits vor der dritten Migration überschrieben wurden, werden nicht erfunden. Bestehende Match-Snapshots bleiben erhalten; danach verlassene Versionen werden separat archiviert.
- Windows/OneDrive kann bei der wiederholten Prisma-Codegenerierung EBUSY-Dateisperren verursachen. Bei Bedarf aus einem nicht synchronisierten lokalen Ordner mit unverändertem Lockfile installieren und starten; die abschliessenden Browserläufe waren dort erfolgreich.

- Die Cloud-Netzwerkregel blockiert native Prisma-Engine-Downloads. Die PostgreSQL-Ende-zu-Ende-Prüfungen bleiben ausstehend. [Prüfmatrix](./docs/BLOCKED_CHECKS.md)
- Die grundlegenden Showcase-Interaktionen und Layouts wurden in Chromium geprüft. Vollständige Browser-, Screenreader- und WCAG-2.2-AA-Abnahme steht aus. [Barrierefreiheit](./docs/ACCESSIBILITY.md)

## Stand nach Task 07

Der Gastzustand hat keine serverseitige Sitzung. 27 benannte Seiten zeigen ihren Planungsstatus. Der jeweilige Browser speichert Anzeigepräferenzen lokal. Die erneute PostgreSQL-/Prisma-Abnahme sowie die gemeinsame Readiness mit Redis bleiben ausstehend. [Prüfblockaden](docs/BLOCKED_CHECKS.md)

## Task 19.2-C · BLOCKED_EXTERNAL

Für die Import-CLI fehlt eine eigene autorisierte Redaktionssitzung. In der regulären DB existiert ein bestätigter ADMIN mit eingerichtetem Faktor. Die unabhängige Review verbietet die eigene Freigabe als Autor oder letzter Bearbeiter. 0/6 reguläre Spielabnahmen, Ergebnis- und Statistiknachweise sowie Matchscreenshots ausstehend. Die technische Wiederholung der Basis- und Folgerevisionen bestand im isolierten Stack. [Auflösung und Nachweise](docs/acceptance/TASK_19_2_C.md)

## Redesign · mobile Startleistung

Der mobile LCP des Dashboards verfehlt in der gedrosselten lokalen Messreihe weiterhin das Ziel von ungefähr 2,5 s. Ein zusätzlicher Download der kontogebundenen Trainingsstatistik für Gäste wurde entfernt. Feldwerte für INP, manuelle Screenreader- und physische Gerätetests sind offen. [Messbedingungen und Zahlen](docs/design/PERFORMANCE.md)

## MC-009-M1 · Vercel-Vorschau des Redesign-Stands

Die Vercel-Vorschauen der Redesign-Commits melden „Deployment has failed“. Das gilt zum Beispiel für `39b37c9` und `2428bbb`. Die Vorschauen von `feat/final-green-19-2-f` laufen durch. Die Build-Logs liegen im Vercel-Team des Projektinhabers und waren aus dieser Umgebung nicht einsehbar.

Laut den Hosting-Unterlagen auf `feat/final-green-19-2-f` ist `VITE_API_URL` im Vercel-Projekt auf `same-origin` gesetzt. Die Prüfung in `apps/web/vite.config.ts` dieses Stands verlangt eine HTTPS-Adresse. Lokal bricht der Build mit `VERCEL=1` und `VITE_API_URL=same-origin` mit dieser Meldung ab: „Set VITE_API_URL to the public HTTPS origin of the MINDCLASH API.“ Mit der Render-Adresse aus den Unterlagen läuft er durch. Auf `feat/final-green-19-2-f` übernimmt eine Same-Origin-Weiterleitung über `vercel.ts` diese Aufgabe.

Es gibt zwei Möglichkeiten, über die der Projektinhaber entscheidet:

- Er setzt eine Preview-Variable nur für den Arbeitsbranch. Die Seiten und Animationen sind dann sichtbar, das Backend nicht. [Anleitung](docs/VERCEL_BRANCH_PREVIEW.md)
- Die Same-Origin-Konfiguration wird mit der Integration von Pull Request 20 übernommen.

Ohne Backend zeigt die lokale Vorschau alle Bewegungen. [Anleitung](docs/acceptance/MOTION_REFINEMENT.md#lokale-vorschau-und-prüfung)

Weitere offene Punkte:

- Schliessanimationen für Dialoge, Drawer und Menüs fehlen.
- Firefox und WebKit sind nicht geprüft.
- Die Übertragung der „Header“-Menübuttons auf die Sidebar wartet auf Bestätigung.

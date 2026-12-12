# Lokale Regression für Task 19.2-F

Stand vom 10. Dezember 2026 auf dem Final-Green-Entwicklungszweig, ausgehend von `d0ead9b`. Die Läufe verwenden PostgreSQL 17, Redis 7.4 und Mailpit 1.27.8. PostgreSQL-Prüfungen erzeugen eigene Schemas in `mindclash_test`. Der Prisma-Client 6.19.3 verwendet die aus seinem festgelegten Engine-Commit gebauten nativen Engines. Die Browserprüfungen verwenden echtes Chromium.

| Lokaler Lauf | Bestandener Nachweis |
| --- | --- |
| Unit-, HTTP- und Systemtests | 60 von 60 bestanden, keine übersprungen. Geprüft wurden unter anderem die sechs Sprachkataloge, sichere API-Projektionen, Matchzustände, Antwortfenster, Scoring und Bot-Verhalten. |
| Vercel-Standalone-Build | 1 von 1. Der Build erzeugte das Shared-Paket und das Web-Bundle. Deep Links lieferten dieselbe HTML-Seite, die künstliche private Markierung fehlte im Bundle. |
| PostgreSQL | 9 von 9. 20 Migrationen, wiederholbarer Seed, zyklusfreie Kategorien, Constraints, Versionshistorie, Rollen, Readiness und echte REST-Abfragen. |
| Upgrade aus Task 15, 16 und 18 | 3 von 3. Separate Builds der Originalcommits `b07b594`, `165d9f5` und `6871fa7`. Bestehende Daten und laufende Matches wurden mit dem neuen Stand erneut gelesen. |
| Sicherheits-Upgrades | 2 von 2. Bestehende Konten, historische Matches und vorhandene Faktoren blieben bei den Migrationen erhalten, der privilegierte Sitzungsnachweis musste neu erfolgen. |
| Sprachschema-Upgrade | 1 von 1. Bereits veröffentlichte deutsche Revisionen, Options-IDs, Kontoeinstellungen und Ergebnis blieben erhalten. |
| Authentifizierung und Datenschutz | 3 von 3 Auth-Integrationsprüfungen und 1 von 1 Auth-Browserreise nach der Mailpit-Korrektur, 5 von 5 Kontoänderungsprüfungen, 2 von 2 Profilintegrationsprüfungen und 1 von 1 Chromium-Profilreise mit zwei Browserkontexten, Kontodatenänderungen, Export und Löschung eines isolierten Testkontos. |
| Redaktion und Administration | 2 von 2 Administrationstests, 1 von 1 Fragenverwaltungsintegration, 1 von 1 transaktionaler Content-API-Test, 2 von 2 Solo-Redaktionstests. Die Solo-Redaktion prüfte Import/Wiederholung, Freigabe, Veröffentlichung und Audit. Die zwei echten privaten Paketprüfungen bestanden ohne Skip in separaten temporären Verzeichnissen. Der reguläre Frageneditor bestand seine Chromium-Reise mit getrennten Autoren- und Reviewkonten, Folgeversion und Veröffentlichung. Der reguläre Paketbefehl `test:admin` bestand mit 5 von 5 Prüfungen. Er umfasst die zusätzliche 16-Schritte-Administrationsreise mit demselben isolierten Admin. Sie prüfte Benutzer- und Kategorienänderung, Autor und Zweitprüfer, Solo-Publikation, Content Health, Audit sowie echte 401- und 403-Antworten. |
| Sprachen | 2 von 2 Tests für gespeicherte Sprache und alle sieben Transaktionsmails in sechs Sprachen. 1 von 1 für Sprachrevisionen, Berechtigungen und sprachgebundene Auswahl. |
| Scoring, Engine und Matchoberfläche | 4 von 4 Engine- und 3 von 3 Scoring-Integrationen. Bei je 1, 10 und 50 gleichzeitigen Spielen bestanden sowohl die Engine-Lastprüfung als auch die Bot-Lastprüfung. Im echten Chromium-Match mit Reload, serverseitiger Auflösung und Ende bestand 1 von 1. |
| Training | 2 von 2 Integrationen für den Lebenszyklus, Arena, drei Duelle, Auswahl, Berechtigungen, Rekonstruktion, Abbruch und Wiederholung. |
| Private Solo-Redaktion bis Spielabschluss (C.1) | 7 von 7 im Chromium-Test. Import von 352 privaten Fragen, lokale Freigabe und Veröffentlichung aller 105 geeigneten Revisionen mit je fünf API-Stapeln. 120 technische Entwürfe blieben erhalten. Ein Konto beendete sieben Spiele in den sechs Modi. Die Statistik meldete 32 richtige, sieben falsche und eine abgelaufene Antwort sowie eine längste Serie von sechs. Laufzeit 744 Sekunden. |
| Internationaler Originalbestand | Ergänzend zum C.1-Lauf bestanden alle 36 Kombinationen aus sechs Sprachen und sechs Trainingsmodi in Chromium. [Abnahmebericht](FINAL_GREEN_UPDATE_2.md) |
| Liveverbindungen | 4 von 4 Integrationen, 1 von 1 Chromium-Test. Bei einem Lastlauf über zwei Server und fünf Räume empfingen 50 Clients 500 Nachrichten. Zehn Clients nahmen Verbindungen wieder auf. Es gab keine Fremdzustellung. |
| Faktoren | 3 von 3 Integrationstests für TOTP, privilegierte Sitzungen, Einmal-Recovery und Audit. |
| Redis | 1 von 1 für atomare Operationen, Pub/Sub, TTL und Wiederverbindung. 2 von 2 für die gemeinsamen HTTP-Limits und Liveness beim Redis-Ausfall. |
| Chromium | Unter anderem 3 Designsystemprüfungen, 1 Navigationsprüfung, 1 Adminreise, 1 Universumsprüfung, 2 Dashboardprüfungen und 3 Phase-2-Prüfungen bestanden. Phase 2 umfasst die responsive Matrix, Web Audio und Ausschluss der Entwicklungsfixtures aus dem Produktionsbundle. |
| Deterministische Simulationen | 50.000 Entscheidungen mit zwölf Bot-Persönlichkeiten, je 10.000 pro Schwierigkeitsstufe. Trefferquoten für Rookie, Casual, Competitive, Expert und Mindmaster lagen bei 34,81 %, 50,22 %, 65,18 %, 80,62 % und 89,70 %. Die Punkte-Simulation berechnete 200.000 Einzelwertungen mit Prüfsumme 58.200.000. |
| Werkzeugprüfungen | ESLint und pnpm-Audit auf dem Ausgangsstand erfolgreich. Das Registry-Audit lieferte null bekannte Advisories für 500 Abhängigkeiten. Der Entwicklungsbrowser prüfte die echte API, Kategorien, Swagger, drei Viewports, Fehleranzeige und Wiederholung. |

Der unveränderte Paketbefehl `corepack pnpm test:coverage` bestand mit 79 von 79 Tests in 171,9 Sekunden. Die Messung umfasst alle gebauten Server- und Shared-Dateien sowie die Unit-/HTTP-Fälle und die Integrationen für PostgreSQL, Redis, Realtime, Auth und Profile. Zeilen und Statements erreichten 72,43 % (10.214/14.101), Verzweigungen 78,67 % (1.719/2.185) und Funktionen 73,48 % (535/728). Der Befehl erzeugt `coverage/coverage-summary.json` und `coverage/lcov.info`. Die Browser- und Lastprüfungen liefen separat.

## Reproduzierte Fehler

Die Loopback-SMTP-Verbindung war erreichbar, aber Mailpit lieferte die SMTP-Begrüssung zeitweise erst nach 3,8 bis 4,0 Sekunden. Nodemailer brach nach den vorgesehenen 2,5 Sekunden ab. Der SMTP-Transport meldete `ETIMEDOUT / Greeting never received`. Ein lokal erzeugter Account hatte damit zeitweise keinen Bestätigungslink. In den beiden lokalen Compose-Stacks ist Reverse-DNS für Mailpit nun ausgeschaltet. Am neu gestarteten Testdienst lieferten zehn Verbindungen unmittelbar die SMTP-Antwort 220. Die SMTP-Zeitlimits des Produkts bleiben wirksam.

Die lokale Solo-Redaktionssuite verwendete zuvor die private Katalogdatei im persönlichen Homeverzeichnis. Das schlug hier bereits beim Anlegen des Ordners fehl. Drei private Suites verwenden nun pro Test ein eigenes temporäres Verzeichnis. Vorbereitung und lokaler Server erhalten denselben expliziten Katalogpfad, der SHA-256-Nachweis bleibt Teil des Ladevorgangs.

Ein Engine-Test nahm beim gleichzeitigen Ablauf einer Antwortfrist implizit an, dass der erste Scheduler-Poll die Zeilensperre bekommt. Der Scheduler verwendet `FOR UPDATE SKIP LOCKED`. Der Test prüft jetzt den parallelen Poll und den ersten Poll nach der Freigabe zusammen. Bei identischer Serverzeit muss genau eine Auflösung stattfinden.

Die Spielerreise in `tests/training.browser.mjs` prüft zusätzlich die gebundene Sprachwahl, Avatar, Banner, Datenschutz, Favorit und Themenauswahl nach Reload. Beim Fünf-Runden-Duell erwartet sie drei richtige, eine falsche und eine abgelaufene Antwort sowie eine längste Serie von drei. Chromium bestand sowohl den Lauf mit synthetischen Physikfragen als auch die durchgehende 27-Schritte-Reise mit Originalfragen. Für die zweite Variante importierten die MFA-Testkonten zehn validierte, unterschiedliche deutsche Multiple-Choice-Einträge aus dem privaten Paket über die Redaktions-API. Alle fünf gespielten Fragen trugen eine der zehn kanonischen IDs. Die Browseranzeige der Endpunktzahl entsprach dem Datenbankwert. Das Dashboard öffnete das abgeschlossene Ergebnis erneut und startete anschliessend ein neues Match. Der Runner erfasste für diesen vollständigen Testfall 144,6 Sekunden.

## Wiederholung auf einem eingerichteten Entwicklungsgerät

Die Standardbefehle verwenden die isolierten lokalen Testdienste und den regulären Build. `CONTENT_TEST_ROOT` ist der absolute Pfad zum getrennten privaten Content-Checkout mit dem Verzeichnis `international/open-quiz-bank`. Der deutsche Test prüft bei gesetztem Pfad die kanonischen IDs aller fünf ausgewählten Matchfragen. In diesem Modus erstellt die Suite keine Screenshots.

```sh
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm test:unit
corepack pnpm test:coverage
node --env-file=.env --test tests/training.browser.mjs
CONTENT_TEST_ROOT=/pfad/zum/mindclash-content node --env-file=.env --test tests/training.browser.mjs
CONTENT_TEST_ROOT=/pfad/zum/mindclash-content node --env-file=.env --test tests/private-training.browser.mjs
```

## Grenzen der Prüfung

Frühversuche mit fehlenden Prisma-Engines, nicht rechtzeitig zugestellter Testpost, gleichzeitigem Vite-Hot-Reload und überlastetem Vier-Kern-Testrechner sind keine Funktionsabnahmen. Der erste C.1-Browserlauf erreichte die Anzeige der 105 freigegebenen Revisionen nicht rechtzeitig. Der unveränderte Redaktionsablauf bestand bei der Wiederholung, alle zehn Entscheidungspakete antworteten mit HTTP 201 und null Ausschlüssen. Die Ursache des ersten Timeouts blieb offen. Die Matrix nennt die erfolgreichen Wiederholungsläufe. Separate Integrations- und Browserprüfungen können dieselbe Funktion abdecken. In Chromium bestandene Prüfungen gelten jeweils für die tatsächlich aufgerufenen Wege. Firefox und WebKit brachen beim Abruf der Playwright-Browser mit HTTP 403 ab. Das offizielle Containerimage war auflösbar, seine Layer konnten aufgrund des gesperrten Registry-Zielhosts nicht geladen werden. GitHub Actions wurde für diesen Auftrag nicht gestartet.


## Browser-Nachprüfung am 10. Dezember 2026

Geprüfter Produktstand `90d2e228e0f1a8b96d98d26c9d0d154b80015659`. Firefox ESR 153.8.0 (GeckoDriver 0.36.0) und WebKitGTK 2.54.3 (natives GTK-Browserwidget unter Xvfb) bestanden jeweils 18 Gastansichten. Dashboard, Training, Wissensuniversum, Login, Einstellungen und Admin-Zugriffsschranke wurden bei 390 × 844, 1024 × 480 und 1400 × 900 auf Überschriften und horizontalen Dokumentüberlauf geprüft. In beiden Engines blieb die französische Gastpräferenz nach dem Wechsel zu Training erhalten. WebKit benötigte für diese Prüfung ein beschreibbares, isoliertes Browserprofil. Die Playwright-Hostdownloads liefern weiterhin HTTP 403. In beiden Engines bestand ausserdem ein abgeschlossenes Training mit Anmeldung, fünf richtig beantworteten privaten Originalfragen und einem in PostgreSQL gespeicherten Resultat. Firefox bestand in 130,7 Sekunden, WebKitGTK in 77,3 Sekunden. Die Testkonten und Spielstände lagen in separaten Testschemata. Die Stichproben decken die vollständigen Playwright-Suiten und Apples Safari auf einem physischen Gerät nicht ab.

Der lokale Vercel-Standalone-Test bestand erneut in 17,4 Sekunden. GitHub meldet weiterhin einen fehlgeschlagenen Vercel-Status. In der regulären Cloud-Datenbank wurden erneut 120 technische Entwürfe, null veröffentlichte Fragen, null Konten und null Matches gemessen. Der nächste Schritt für diesen Bestand ist eine persönliche Redaktionsentscheidung. [Wiederaufnahme](FINAL_GREEN_RESUME.md)

## Zusammenführung von Cloud und Windows am 11. Dezember 2026

Der gemeinsame Entwicklungsbranch ist `feat/final-green-19-2-f`. Merge `b3432af` verbindet die Cloud-Basis `cf70b4f` mit dem lokalen Stand `e3f8ea2`. Er enthält das Redesign, die lokale Fragenredaktion in sechs Sprachen, den revisionsgebundenen Dublettenabgleich und die historischen Bestandsberichte. Der bestehende [PR #20](https://github.com/Philip222111/crazyquizbro/pull/20) führt die Produktintegration.

| Prüfung | Ergebnis |
| --- | --- |
| Unit-Tests vor dem Merge | 57 lokal, 60 im Cloud-Checkout. |
| Build, Typprüfung und ESLint | Bestanden. |
| Unit- und Integrationstests nach dem Merge | 61 Unit-Tests und alle 22 ausgewählten Integrationstests über Erstlauf und gezielte Wiederholungen bestanden. Ein Windows-Dateizugriff mit EBUSY und eine geerbte SMTP-Einstellung hatten den Erstlauf unterbrochen. |
| Browser mit Edge | 12 Tests über Erstlauf und gezielte Wiederholungen bestanden. Die sechs Sprachläufe prüfen je 20 Routen mit einem isolierten Konto und 2FA. Die Trainingsfunktion wird dafür in der Testkonfiguration aktiviert. Beim portugiesischen Wiederholungsfall war zuvor ein Windows-Dateizugriff mit EBUSY fehlgeschlagen. |
| Wikidata-Stichprobe | Das übernommene Auditskript verifizierte lokal 372 kanonische Fragen, 2.232 Sprachfassungen und 8.928 Antworttexte gegen eingefrorene Daten. |
| Lokale Entwicklungsdatenbank | Migration 21 erfolgreich angewendet. Vor und nach der Migration waren ein Konto und 105 veröffentlichte Fragen vorhanden. Dashboard, Trainingsnavigation und API-Bereitschaft am regulären lokalen Einstieg geprüft. |

Die Fragen- und Datenbankprüfungen verwendeten isolierte Testdaten. Der bestehende private Contentstand bleibt im privaten Repository. Dieser Lauf deckte die geänderten Wege auf Windows und Edge ab. Die vollständige Produktionsabnahme, Live-Hosting und erneute Gesamtläufe mit Firefox, WebKit und allen privaten Paketen sind im Final-Green-Nachweis und in der [Wiederaufnahme](FINAL_GREEN_RESUME.md) dokumentiert.

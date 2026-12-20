# AUD19 · Prüfbericht vom 20.12.2026

[Auftrag und Kennungen](../requirements/TASK_AUDIT_19.md) · Entwicklungszweig `feat/abschluss-audit-19` · GitHub Actions ausgesetzt.

**Gesamtabnahme BLOCKIERT.** [Alle 90 Entscheidungen und nächste Prüforte](AUDIT_STATUS.md) · [Gesamtprüfung und Wiederaufnahme](#gesamtpruefung)

## Ausgangspunkt A01

Windows, Node 22.14.0 und pnpm 10.28.2. GitHub main und Codebasis a96f3b7, Arbeitsliste lokal und remote 3d95e70. Der saubere private Zweig stand lokal auf baf55e7 und remote auf b7b483d. Build, Typprüfung und ESLint bestanden vor Produktänderungen. Das Schnellprofil ergab 126 von 129 bestanden, ein Render-Test fehlgeschlagen, zwei private Prüfungen ausgelassen. In der zusammengefassten Fehlerliste fehlte der Pfad. Die Einzelprüfung von Laptop und Release bestätigte 5/6. Docker-Testdienste PostgreSQL, Redis und Mailpit sind unabhängig vom Entwicklungsbestand gestartet. Der Vorgänger LAY bleibt bis zur Browserprüfung einschliesslich Firefox und bis zum Auslieferungsnachweis im jeweiligen Umfang offen.

## A01–A06 · Testgrundlage

LAY-Ausgangsläufe mit Tests für Layout und Bewegung ergaben Chromium 16/16 und WebKit 16/16. In Firefox scheiterten neun Ansichten an .app-mark, dazu der Sammeltest. Dieses Ergebnis reproduziert den Fehler bei unverändertem Vorgängercode. Keine erneute Veröffentlichung.

A02 testet LF und CRLF einschliesslich fehlender und aktivierter Schalter. A03 erkennt auch maskierte Windows-Pfade und gibt nur Testdatei und Position aus. A04 privater Fast-forward auf b7b483d, Prüfvorschau mit Manifest 85fd8a78…3377a8. Vollprofil 130/130 ohne Auslassung auf Arbeitsstand nach 27b44b9. A05 vor dem Laptopstart bei abweichenden Revisionen, lokaler Arbeit und fehlendem Netz warnen, ohne den Bestand zu überschreiben. A02, A03 und A05 mit node --test tests/laptop.test.mjs tests/quality-release*.test.mjs 8/8 bestanden. A06 öffentlicher HOST-03-Prüflauf per MINDCLASH_PUBLIC_SMOKE=1 mit tests/public-host.browser.mjs prüft 17 Einzelpunkte unabhängig. Nur die Mindestmenge blieb rot. Der Sammeltest ist damit erwartungsgemäss ebenfalls rot. Der Mengennachweis verbleibt in B und C.

## E01–05 · Einstieg

E01 Navigation, Layout und Bewegung mit jeweils 17/17 Tests in Chromium, Firefox und WebKit nach Breitenkorrektur. E02 prüft Kontowechsel, nicht verfügbaren Speicher und Neuladen. Sechs isolierte Gäste spielten in sechs Sprachen nach dem Neuladen 30 Fragen. E05 zusätzlich im Anmeldeablauf einen verlorenen Weiterleitungsparameter korrigiert. Zwei Login-Browsertests bestanden. E03 Erstnutzerprüfung bleibt offen. Die neuen Prüfungen in tests/stable-layout.browser.mjs, tests/login.browser.mjs, tests/quality-shop.browser.mjs und tests/solo-presets.browser.mjs mit Node im Testsystem ausführen.

## B und C · Zwischenstand

Die öffentliche Erhebung bestätigt die Lücken aus der Liste, die ersten Abrufe scheiterten mit 504 und 500. Die privaten Skripte scripts/audit-bank.mjs und scripts/audit-bank-review.mjs liefern Auswertung und Einzelbögen für die menschliche Prüfung. Synthetische Prüffälle tests/audit-bank-review.test.mjs 4/4. Die Q3-Prüfung mit isoliertem Bestand und Wiederholungsschutz bestand beide Tests. 144 isolierte Trainingsstarts sind kein Nachweis einer redaktionellen Freigabe.

## H und I · Konten und Projektnachweise

H01 node --env-file=.env scripts/check-help-pages.mjs meldet alle drei fehlenden HTTPS-Ziele ausschliesslich per Variablenname. Test tests/audit-help.test.mjs bestanden. Die Betreiber müssen freigegebene Adressen und Zuständigkeit bereitstellen. H02 bis H04, H06 und H08 kombiniert 30/31, Ausfall bei der alten Fixture des Wiederherstellungstests. Untertests zu Login, Wiederherstellung, Mailpit, Moderation, Profilauskunft, Löschung und Browserrichtlinie bestanden mit isolierten Konten. Externe Mailzustellung, Betreiberzugänge und Produktivmigrationen sind nicht belegt.

I05 verlinkt 31 historische Nachweise zu ihren geprüften Git-Objekten auf 884a149. Für Vercel und Faktoreinstellungen sind aktuelle Implementierungen referenziert. tests/requirements-links.test.mjs prüft alle lokalen Dateilinks unter docs/requirements und bestand nach der Korrektur. I06 aktueller Branch feat/abschluss-audit-19, Integration über main. Aktive Modi Training, Pyramide, Unranked und Ranked. Einstieg gemäss [Gerätewechsel](../DEVICE_HANDOFF.md) und [Freigabe](../QUALITY_RELEASE.md). Die Originale 01–14 bleiben als Rekonstruktion gekennzeichnet.

## Bestand und Spielbetrieb

[B01–C10](AUDIT_BANK.md) dokumentiert die Vergleiche und die Prüfschritte für die Redaktion. Der Zwischenstand mit 35 Entwürfen wurde später durch den Stand mit 96 neuen Aufgaben ergänzt. Die Regressionsläufe für persönliche Verläufe, Tauschen und Sprachwechsel ergänzen die Simulation. [D01–D05, F01–F06, H05–H08 und I02](AUDIT_ONLINE.md) trennt lokale Messungen von offenen Nachweisen an der Zielinstallation.

## Konten, Schnittstellen und Lernen

Die Anfragelast der synthetischen Profilsuite löste HTTP 429 aus. Die isolierte Instanz nutzt jetzt wie die Moderationssuite 500 Anfragen pro Zeitfenster. Die Anwendungslimits sind unverändert. Der Lauf mit beiden Trainingsintegrationen und der Profilsuite bestand nach der Anpassung. In den Zeittests haben nur die zwei kurzlebigen Testsitzungen eine längere Gültigkeit. Die Fälle prüfen 24, 72 und 168 Stunden, die Millisekunde vor Fälligkeit, Auswahl nach Sprache, getrennte Spieler und vier richtige Wiederholungen.

## Bedienung und Spielrückmeldungen

[E01–E05, G01–G06, I04, K16–19](AUDIT_UI.md) enthält die lokalen Ergebnisse und Grenzen. K16 ist inzwischen auch an die bestätigte persönliche Bestleistung gebunden. Die Shop-Schätzung in c6e6908 nutzt zwei Beispielszenarien und den tatsächlichen Kontostand. Die Commitzeile beschreibt den Bezug zur eigenen Historie fälschlich.

## I01 und I03 · Verträge und Zuständigkeiten

Die gemeinsamen Antwortschemata prüfen Training (Katalog, Verfügbarkeit, Statistiken, Lernen und Befehle), Match (Zustand, Ergebnis, Befehlsbestätigung und bestehendes Meldeticket) sowie öffentliche und eigene Profile, Bearbeitung, Vorschau, Löschbestätigung und Export. Der Export prüft die Version 1 und die Konto-ID. Öffentliche Profile verwerfen unbekannte Felder. Historische Antworten ohne schemaVersion bleiben lesbar. Der Client behandelt ungültige Antworten über die vorhandenen Fehlerpfade. Verifikation mit tests/audit-contracts.test.mjs, tests/training.integration.mjs und acht Browserdateien für Profile, Lernen, Freunde, Spielernamen, Sprachen, Warteschlange, visuelle Prüfung und Szenarien. Die Browsergruppe ergab 37/37. [I03](AUDIT_ONLINE.md) begründet die gemeinsamen Beschriftungen und den Erhalt der übrigen Module.

## Grenzfälle beim Einstieg

B13 unter 5 Aufgaben zeigt den verfügbaren Anteil, ab 5 ist der Einstieg möglich. Der explizite Wechsel zur Oberwelt bleibt wählbar. G03 mit Textauswahl und zweitem Tab in allen sechs Sprachen geprüft. Ausführliche Nachweise unter [Bedienung](AUDIT_UI.md).

## Onlinebetrieb

D02 Aufruf, Ausfall und Wiederholung mit 429, 502, 503, 504 und Offline im Browser sowie mit mehreren Lesern und Abbruch getestet. Die Nachweise für Suche, Pyramide, Team, isolierte Kontolöschung und die noch ausstehenden Messungen am Proxy stehen im [Betriebsbericht](AUDIT_ONLINE.md). Die Simulation des Matchmakings zeigt besonders bei acht Teilnehmenden ein Risiko langer Wartezeiten. Keine Änderung der Spielregeln.

## Rangprüfung

F05 Der gezielt beendete Testprozess hatte die letzte Buchung noch nicht bestätigt. Nach Rücknahme der Transaktion und Neustart wurden im Zweierspiel genau zwei Resultate sowie zwei Belohnungen erfasst. [Messung und lokaler Aufbau](AUDIT_ONLINE.md).

## H01-R1 · Hilfe vor der Anmeldung

Delegierte [Entscheidung](../requirements/TASK_AUDIT_19.md) vom 20.12.2026 für den Einladungstest in der Schweiz ab 18 Jahren. Für den eigenen Webhost werden die drei Pfade /help/privacy, /help/terms und /help/contact verwendet. Transport und Zielhost folgen der bestehenden Installation. Freigegebene, vollständige HTTPS-Ziele in VITE_PRIVACY_URL, VITE_TERMS_URL und VITE_CONTACT_URL übersteuern die Verweise. Das externe Prüfskript kontrolliert weiterhin die separate Freigabe dieser externen Adressen. Es prüft keine Rechtskonformität.

Das öffentlich sichtbare Projekt hat eine aktive [Fehlerliste](https://github.com/Philip222111/crazyquizbro/issues). Der Kontakttext verweist dorthin nur für unpersönliche technische Fehler. Kontofragen gehen vertraulich an die einladende Testleitung. Beim Öffnen der Kontaktseite erfolgt kein automatischer Abruf bei GitHub. Keine Kontaktdaten aus Konten oder Git-Metadaten übernommen. Keine externe Nachricht verschickt. Der Browsertest tests/operator.browser.mjs besuchte alle drei Seiten mit Rückweg in sechs Sprachen bei 320 Pixeln vor der Registrierung im separaten Fenster und angemeldet mit isoliertem Profil. Die bestehende Prüfung tests/quality-recovery.browser.mjs deckt externe und ungültige Ziele ab.

Vor dem öffentlichen Betrieb die Identität und Kontaktadresse der tatsächlich verantwortlichen Stelle, Empfänger, Dienstleister, mögliche Verarbeitungsländer, Aufbewahrung und rechtliche Prüfung bestätigen. Die Prüfgrundlage bilden die Hinweise des EDÖB zur [Informationspflicht](https://www.edoeb.admin.ch/de/informationspflicht) und zur [Datenschutzerklärung im Internet](https://www.edoeb.admin.ch/de/datenschutzerklaerungen-im-internet). Keine Angabe über nicht verifizierte Betreiber oder einen überwachten privaten Posteingang. Keine öffentliche Auslieferung veranlasst.

## K01–K19 · Entscheidungen und Tests

Die Umsetzung aller 19 Vorschläge ist im delegierten Umfang lokal geprüft. [Lernen und persönliche Auswertungen](AUDIT_LEARNING.md), [Guthaben und Schätzung](AUDIT_ONLINE.md) sowie [Reaktionen und Darstellung](AUDIT_UI.md) enthalten Regeln und Grenzen. Ausstehende Überprüfungen auf physischen Geräten bleiben unter G und D offen. Keine neue Haupttask.

Bei B14 und C05 wurden Fragenimport, Transaktionsabbruch, mehrsprachige Bindung, Abweisung veralteter Aufgaben, redaktionelle Warteschlange und historische Referenzen überprüft. Der Test tests/question-locales.integration.mjs prüft die letzte gültige UTC-Millisekunde einschliesslich beider Nachbarn. Tests für Spielmechanik, Qualitätsprofil, Fragenimport und Sprachbindung zusammen 11/11 bestanden. tests/training.integration.mjs prüft zusätzlich eine echte Korrektur an einer synthetischen Frage. Die neue Übung bindet Version 2, die frühere Partie bleibt auf Version 1. Beide Trainingstests bestanden.

<a id="gesamtpruefung"></a>

## Z01–Z03 · Ergebnis des Auftrags AUD19 vom 20.12.2026

**BLOCKIERT für die Gesamtfreigabe.** Die [Einzelentscheidungen zu allen 90 Kennungen](AUDIT_STATUS.md) und die [Matrix mit den 33 offenen Q3-Ausgangspunkten](../requirements/REQUIREMENTS_MATRIX.md) ordnen Tests, verbleibende Lücken und Zuständigkeiten zu. Die 48 lokal geprüften Punkte schliessen alle 19 beauftragten K-Funktionen ein. 42 Punkte bleiben offen, darunter die beiden Schritte zur Löschung. Bei B01 mit der Freigabeübersicht des Betreibers fortsetzen. Die erste fachliche Priorität liegt auf Logik, Handwerk und Mathematik. Die zusätzliche Simulation im [Bestandsbericht](AUDIT_BANK.md) findet dort bei über 90 Prozent der Ziehungen eine kürzlich gesehene Aufgabenfamilie.

### Gegenstand und Versionen

Der [Wortlaut und die delegierte H01-Entscheidung](../requirements/sources/AUDIT_19_2026_12_20.md) und [AUD19 mit C-R1, K-R1 und H01-R1](../requirements/TASK_AUDIT_19.md) erhalten die am 20.12. festgelegten Anforderungen. Der Auftrag bleibt innerhalb der Haupttasks 01–19. Es gab keinen Beginn einer Haupttask 20, keine Aktivierung von GitHub Actions, keine Zusammenführung in main und keine Veröffentlichung. Das frühere lokale Admin-Panel bleibt entfernt. Für neue Konten und Gäste gilt Englisch als Hauptmenüsprache.

| Umfang | Stand und Prüfort |
|---|---|
| Vorgänger und Ausgang | main a96f3b7, Liste 3d95e70. A01 und E01 enthalten die früheren Fehler und ihre Nachprüfungen. |
| Anwendung | [Änderungen von 3d95e70 bis e745a7e](https://github.com/Philip222111/crazyquizbro/compare/3d95e7039d0045c623be384e705bde637022406e...e745a7e44786470f3d2bf110826b63182f6066db) auf feat/abschluss-audit-19. 54 neue und 119 geänderte Dateien, keine Löschung. Der Diff zeigt die vollständige Dateiliste. Die anschliessenden Ergänzungen betreffen die Nachweise und deren Tests. |
| Privater Ausgang | feat/world-question-bank b7b483d, Q3-Manifest 85fd8a78f8698fb3a6b95f8823f478a6fc1f63c0997691c44996e0e2923377a8, sauberer Arbeitsbaum im Vollprofil. |
| Getrennter Vorschlag | feat/audit-19-content def128a, Manifest 78d069f6f9349fed5db0bcf7e131d6e5e89d80043a4457591046129776f7f7cd. 96 neue Entwürfe und 281 zusätzliche sprachliche Kürzungen. Alle neuen Fassungen PENDING. |
| Öffentlicher Test | 21’064 je Sprache, acht Welten unter 1’000. Mindestziel um 2’936 verfehlt. Teilweise fehlerhafte oder langsame Erstabrufe. Die öffentlichen Leseprüfungen belegen keine Auslieferung des Entwicklungsstands. |
| Produktion | Keine Freigabe. Insbesondere sind die Inhaltsprüfung, Geräteabnahme, Zuständigkeiten und die Nachweise des Providers ausstehend. |

### Architektur und Produktentscheidungen

- **Spiel und Konten.** Transaktionen, Zeit, Wertung, Freigabe der Lösung und Preisentscheidung bleiben serverseitig. Die getrennten Module für Suche, Mitgliedschaft und persönliche Projektion sind in [I02 und I03](AUDIT_ONLINE.md) beschrieben. Die gemeinsame Antwortprüfung verwirft ungültige Daten. Die Lernansicht verwendet eigene abgeschlossene Ergebnisse. Der private Vorschlag und Lösungspakete bleiben ausserhalb des Produktprojekts. Keine Datenbankmigration oder neue Laufzeitabhängigkeit für diesen Auftrag.
- **Produktideen.** Tages- und Wochenziele verwenden UTC und rein kosmetische Erfolge. Titel bleiben lokal pro Konto, Wiederholungstermine richten sich nach 24, 72 und 168 Stunden. Für die Einstufung als beherrscht gelten mindestens 80 Prozent, zehn Familien und drei Partien. [Lernbericht](AUDIT_LEARNING.md), [Kosten und Kauf](AUDIT_ONLINE.md) sowie [Bedienung und Atmosphäre](AUDIT_UI.md) dokumentieren die weiteren Schwellen, Ausnahmen und Nachweise. Diese Entscheidungen wurden innerhalb der beauftragten Produktideen getroffen.
- **Inhalt.** Für jede Fassung sind sieben begründete Höchstwertungen, ein unabhängiger Blindversuch, Quellen- und Rechtebelege sowie eine persönliche Entscheidung im geschützten Verfahren erforderlich. Im privaten Entwurf ist keine der 144’000 Sprachprüfungen als abgeschlossen nachgewiesen. Die 432 von 432 Blitzkombinationen gelten rechnerisch für mindestens fünf Aufgaben bei freier Stufe. 155 haben keine Reserve. Sie sind keine Zusage für das öffentliche Spiel.
- **Betrieb.** Schweizer Einladungstest ab 18 Jahren, vertrauliche Anliegen über die Einladung, ausschliesslich unpersönliche technische Meldungen über die öffentliche Fehlerliste. Die Hilfeseiten stellen keine bestätigte rechtliche Betreiberidentität dar. Bei H04 wurden Scan, Rollen und Rücknahmen nur mit synthetischen Konten geprüft. Keine produktive Erstberechtigung vergeben. Private Profile, Anmeldefaktoren, Spielhistorien und Resultate wurden für die Arbeiten weder benötigt noch verändert.

### Z02 · Lokale Regression

Windows, Node 22.14.0, pnpm 10.28.2. Die Anwendung stand beim integrierten Lauf auf e745a7e. Das Vollprofil bestätigte saubere Arbeitsbäume für App und Q3. Die Zahlen sind je Lauf getrennt, da sich die Prüfungen überschneiden.

| Prüfung | Ergebnis |
|---|---|
| Build, Typprüfung und ESLint | Alle Exitcode 0. Vite meldet für das Hauptpaket 587,58 kB, gzip 192,66 kB. |
| pnpm audit --prod | Exitcode 0, keine bekannten Schwachstellen gemeldet. |
| Schnell- und Vollprofil | Schnell 159/161 mit den zwei vorgesehenen privaten Auslassungen. Voll 161/161 ohne Auslassung. |
| Gruppe A | 47/47. Dazu gehören Anmeldung, Wiederherstellung, Online-Spiel, alle Teamgrössen, Training, Abbruch, Revanche, Sprachwechsel, Pyramide, Shop und Layout. |
| Gruppe B | 37/37. Kontozugang, sechs Sprachen, visuelle Prüfung, Zeitabläufe, Lesbarkeit, Touch und Browserrichtlinien. |
| Gruppe C | 12/12. Gespeicherte Trainingswahl, zwei Backend-Prozesse, Wiederaufnahme, Punkte und Abschluss im Spielserver. |
| Ergänzungsgruppe D | 11/11. Freunde, Profile, Hilfeseiten vor und nach Anmeldung, Lernfortschritt, Namen, Moderation, Bestandsvorschau, Offlinepfad und Shopkosten. |
| Layout und Bewegung | Nach der Shopkorrektur auf 74cf692 Chromium 17/17, Firefox 17/17 und WebKit 17/17. |
| Fragen, Inhalte und Fairness | [Belastbarkeit der Entwürfe, Blindbögen, Rechenwege und isolierte Starts](AUDIT_BANK.md). Das technisch geprüfte Q3-Paket und AUD19 Plus getrennt eingesetzt. |
| Betrieb und Ausfälle | [Einzelversuche](AUDIT_ONLINE.md) mit zwei Serverprozessen, TCP-Unterbruch, harter Beendigung, Wiederanlauf, 100 Verbindungen, Sicherung, Migration, acht quittierten lokalen Alarmmeldungen und simulierten Spielersuchen. Keine Belastungsprobe öffentlicher Dienste. |

Im ersten Durchlauf schlug der Sprachwechsel wegen eines fehlenden Erfolgsfelds fehl. Ein synthetischer Sprint lieferte einen unvollständigen Spielzustand. Nach Anpassung der Testantworten an den echten Vertrag bestanden diese Fälle samt HTTP-Wiederholung und Sperrfrist mit 4/4. Die strikte Validierung blieb erhalten. Die Shopfilter verschoben sich um rund 22 px. Nach Reservieren der nötigen Zeilenhöhe bestand der unveränderte Layouttest. Beim ersten zusätzlichen Moderationslauf war eine lokale Nest-Datei vorübergehend durch Windows gesperrt (EBUSY). Der nächste isolierte Lauf samt Namensfilter bestand mit 7/7. Zwei eingetragene Zeiteinheiten waren zuvor am Sprachtest gescheitert. Sie verwenden jetzt die Übersetzungskataloge.

Physische Geräte, Screenreader, reale Ton- und Energiemessung, Tests mit fünf unvorbereiteten Erstnutzern, unabhängige Sprach- und Fachprüfungen, echte Zustellung und Betreiberfreigaben wurden mangels entsprechender Geräte, Personen und verifizierter Betriebszugänge nicht durch Testdaten ersetzt. Für die kleine Rangsuche 4 gegen 4 lieferte die Simulation keine Partie. Die Regeln wurden dafür nicht verändert.

### Reproduktion und Wiederaufnahme

Im Projektstamm nach [Geräteeinrichtung](../DEVICE_HANDOFF.md) und Bereitstellung der isolierten Testdienste ausführen. Für das Vollprofil vorher gemäss [Betriebsanleitung](../QUALITY_RELEASE.md) die zum Q3-Manifest passende Prüfvorschau erzeugen und im Prozess BALANCED_BANK_TEST_ROOT setzen. Den anderen Bestand ausschliesslich für die im Bestandsbericht benannten Vergleiche nutzen. Lokal startet die Anwendung mit `corepack pnpm dev`. Für Tests eigene Instanzen, Wegwerfschemas und Mailpit verwenden.

~~~powershell
git status --short --branch
git rev-parse HEAD
git ls-remote origin refs/heads/feat/abschluss-audit-19
git diff --name-status 3d95e70 e745a7e
corepack pnpm infra:test:up
corepack pnpm build
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm audit --prod
$env:CONTENT_TEST_ROOT = (Resolve-Path ../mindclash-content).Path
node scripts/quality-release.mjs quick
node scripts/quality-release.mjs full
# A
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/motion.browser.mjs tests/navigation.browser.mjs tests/play-gallery.browser.mjs tests/core-game.integration.mjs tests/core-game.browser.mjs tests/core-pyramid-teams.integration.mjs tests/quizshow.integration.mjs tests/pyramid-languages.integration.mjs tests/fair-pool.integration.mjs tests/duel-languages.browser.mjs tests/login.integration.mjs tests/training.integration.mjs tests/quality-shop.browser.mjs tests/names.integration.mjs
# B
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/web-security.browser.mjs tests/quality.browser.mjs tests/quality-scenarios.browser.mjs tests/quality-visual.browser.mjs tests/i18n.browser.mjs tests/login.browser.mjs tests/quality-review-reading.browser.mjs
# C
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/solo-presets.browser.mjs tests/realtime.integration.mjs tests/scoring.integration.mjs tests/game-engine.integration.mjs
# D
node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/profiles.browser.mjs tests/friends.browser.mjs tests/shop-budget.browser.mjs tests/learning.browser.mjs tests/operator.browser.mjs tests/names-moderation.browser.mjs tests/name-player.browser.mjs tests/names-scan.integration.mjs tests/quality-recovery.browser.mjs
$previous = $env:TEST_BROWSER
try {
  foreach ($engine in 'chromium','firefox','webkit') {
    $env:TEST_BROWSER = $engine
    node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/stable-layout.browser.mjs tests/motion.browser.mjs
    if ($LASTEXITCODE -ne 0) { throw $engine }
  }
} finally {
  $env:TEST_BROWSER = $previous
}
node --test tests/requirements-links.test.mjs
git diff --check
~~~

### Ergänzende Mess- und Dokumentationstests

Nach den integrierten Läufen wurden ausschliesslich Nachweise und Tests ergänzt. [Ressourcen je Einstieg](AUDIT_ONLINE.md) erfasst vier Seiten und zwei Cachezustände. Der [Lesbarkeitstest](../../tests/quality-review-reading.browser.mjs) kontrolliert zusätzlich, dass die Auflösung einer synthetischen Multiplikation vor der Antwort fehlt und nach der Bestätigung beide Teilprodukte sowie die Summe zeigt. Er bestand bei 320 px und doppelter Schriftgrösse in allen sechs Sprachen in Chromium, Firefox und WebKit. [Dokumentationstest](../../tests/requirements-links.test.mjs) prüft lokale Anforderungslinks, die 33 Q3-Einträge sowie alle 90 eigenständig auffindbaren AUD19-Entscheidungen.

Gemeinsame Wiederholung mit `node --experimental-strip-types --env-file=.env --test --test-concurrency=1 tests/lobby-load.browser.mjs tests/quality-review-reading.browser.mjs tests/requirements-links.test.mjs` bestand 5/5. Der zusätzliche lokale Abgleich prüfte 344 Dateiverweise aus Arbeitsliste, Wiederaufnahmestand und AUD19-Berichten sowie alle 90 Kennungen auf den passenden Abschnitt und Status. Alle 90 ursprünglichen Aufgabenbeschreibungen stimmen mit 3d95e70 überein.

### Letzte Nachprüfung des Teststands 656328a

Der [Nachweisstand](https://github.com/Philip222111/crazyquizbro/commit/656328ab3eb243b7265f52eb8986f352d4af5b39) ergänzt gegenüber e745a7e drei Testdateien und Projektdokumentation. Der Anwendungscode ist gleich geblieben. ESLint und die Prüfung der Produktionsabhängigkeiten bestanden. Nach Aufnahme des zusätzlichen Dokumentationstests erreichte das Schnellprofil 160/162 mit zwei vorgesehenen privaten Auslassungen und das Vollprofil **162/162** mit null Auslassungen. Beide Arbeitsbäume meldeten einen sauberen Stand, die private Q3-Revision und das Manifest blieben gleich. Die vier lokalen Regressionsgruppen auf dem identischen Anwendungscode umfassten 107 erfolgreiche Prüfungen.

### Z04 und Z05 · Sperre

Die Vollständigkeitsprüfung bezieht sich auf die Dokumentation der Arbeiten. Die Voraussetzungen zur Löschung sind nicht erfüllt. Die Arbeitsliste bleibt erhalten. Die eingehenden Nennungen im Anforderungsarchiv verweisen auf die unveränderlichen Ausgangskriterien und den Auftrag. Alle aktuellen Ergebnisse lassen sich über die Matrix und die Einzelentscheidungen ohne die temporäre Datei erreichen. Bei einer Fortsetzung die protokollierten Revisionen abgleichen, die offenen Nachweise ergänzen und vor einem Pull Request die Regression und die Prüfung der Löschreife wiederholen.

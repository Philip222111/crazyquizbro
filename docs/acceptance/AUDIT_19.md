# AUD19 · Laufendes Abnahmeprotokoll ab 20.12.2026

[Auftrag und Kennungen](../requirements/TASK_AUDIT_19.md) · Entwicklungszweig `feat/abschluss-audit-19` · GitHub Actions ausgesetzt.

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

[B01–C10](AUDIT_BANK.md) dokumentiert die Vergleiche und die Prüfschritte für die Redaktion. Die 35 neuen Aufgaben sind Entwürfe. Die Regressionsläufe für persönliche Verläufe, Tauschen und Sprachwechsel ergänzen die Simulation. [D01–D05, F01–F06, H05–H08 und I02](AUDIT_ONLINE.md) trennt lokale Messungen von offenen Nachweisen an der Zielinstallation.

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

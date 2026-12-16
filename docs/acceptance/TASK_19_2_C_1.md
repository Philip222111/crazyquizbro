# Task 19.2-C.1 · Lokale Solo-Redaktion und reguläre Spielbarkeit

**Technische Spielabnahme ABGESCHLOSSEN · 6/6 Modi, 9. Dezember 2026.** Playwright hat mit dem privaten Originalbestand in der isolierten Testdatenbank sieben Matches abgeschlossen und einen laufenden Wiederholungsmatch abgebrochen. In der persönlichen Entwicklungsdatenbank stehen Import, Quellenbestätigung und Veröffentlichung durch den Inhaber aus. [Ursprünglicher Auftrag](../requirements/sources/TASK_19_2_C_1_WORK_ORDER.md) · [Auftrag zur isolierten Abnahme](../requirements/sources/TASK_19_2_C_1_TECHNICAL_ACCEPTANCE.md)

## Vorgänger und Datenstand

Der Entwicklungsbranch startete bei `7a71902`, das private Content-Repository bei `711e1ed`. Der in 19.2-C festgestellte Mangel an einer zweiten Person ist für die lokale Entwicklung durch die ausdrückliche Entscheidung des Projektinhabers gelöst. Die unabhängige Prüfung bleibt Voraussetzung für die öffentliche Produktion. Die Einzelprüfungen und das zurückgestellte Duplikatrisiko sind im Vorgängerbericht belegt. [Abnahme 19.2-C](TASK_19_2_C.md)

| Messgrösse | Reguläres Gerät | Isolierter Volltest mit privatem Originalbestand |
| --- | ---: | ---: |
| Fragen im privaten Basisbestand | 352, davon 295 Single Choice | 352 |
| Fachlich einzelgeprüft / vorbereitete Folgerevisionen | 106 / 105 | 105 Kandidaten zugeordnet |
| Importierte Inhaltsfragen / importierte Folgerevisionen | 0 / 0 | 352 / 105 |
| Lokal freigegeben / veröffentlicht / von der Engine verfügbar | 0 / 0 / 0 | 105 / 105 / 105 |
| Technische Entwicklungsentwürfe | 120 | 120 |
| Spielbare Trainingsmodi | 0 von 6 | 6 von 6 vollständig durchgespielt |

Die 105 Kandidaten enthalten 23 leichte, 51 mittlere, 28 schwere und 3 Expertenfragen. Der lokale Katalog bindet Basis, Folgepaket, Zielkategorien und Einzelbelege an einen SHA-256-Wert. Für 247 Basisfragen fehlt eine geeignete vorbereitete Folgerevision. Sie bleiben nach dem Import Entwürfe. Private Fragenpakete und persönliche Sitzungsdaten liegen ausserhalb des Produktrepositorys.

`mindclashadmin` ist aktiv, hat eine bestätigte E-Mail-Adresse, die Rolle ADMIN und einen registrierten zweiten Faktor. PostgreSQL, Redis und Mailpit melden sich gesund. Die Solo-Seite, Administration, Anmeldung, Passwort-Wiederherstellung, Mailpit und API-Bereitschaft antworteten lokal mit HTTP 200. Der private Katalog antwortete ohne Sitzung mit HTTP 401.

## Persönlicher Ablauf auf diesem Gerät

1. Als `mindclashadmin` die [lokale Solo-Redaktion](http://localhost:5173/admin/questions/local) öffnen und bei Aufforderung den eigenen zweiten Faktor bestätigen. **Importvorschau öffnen** und **Basis und Folgerevisionen importieren** wählen. Die Oberfläche prüft die Wiederholung beider Importstufen.
2. Unter **Solo-Freigabe** die Lösung, Erklärung, Quelle und Revision der gewünschten Fragen prüfen. Die geeigneten Revisionen auswählen, die eigene Begründung eintragen, die Quellenprüfung bestätigen und **Ausgewählte Revisionen lokal freigeben** wählen.
3. Unter **Veröffentlichung** die freigegebenen Revisionen erneut auswählen, die Veröffentlichung begründen, bestätigen und **Ausgewählte Revisionen veröffentlichen** wählen. Das Ergebnis führt die betroffenen Versionen einzeln auf.

Das Training wird lokal aktiviert, sobald die letzte bestätigte Veröffentlichung mindestens eine Minute zurückliegt und der reguläre Pool zehn Fragen für Schnelltraining sowie fünf in mindestens einer Themenwelt bereitstellt. Der gestartete einmalige lokale Prozess prüft im Abstand von 15 Sekunden, setzt das Trainingsflag, löst den Neustart des API-Watchers aus und prüft die Bereitschaft und die Trainingsroute. Auf einem neu gestarteten Gerät nach dem normalen Entwicklungsstart mit `node scripts/enable-training-after-publication.mjs` erneut starten. [Trainingszentrum](http://localhost:5173/training) · [API-Bereitschaft](http://localhost:3000/api/health/ready) · [Einrichtung und Import](../CONTENT_IMPORT_WORKFLOW.md)

## Umsetzung und Sicherheitsprüfung

| Bereich | Nachweis |
| --- | --- |
| Zulässige Umgebung | Standard aus. Nur expliziter Entwicklungsbetrieb, Loopback-Bindung, lokale Web-Origins, zugelassene lokale DB und passender Katalog. Produktionskonfiguration mit Solo-Flag schlägt fehl. Eine Produktionsinstanz lehnt beim Start einen Datenbestand mit aktuell solo veröffentlichten Revisionen ab. |
| Sitzung | Geschützte Admin-Routen und erneute Rollen-/Faktorprüfung im Schreibvorgang. Anonym, normale Spieler, Redaktion ohne Adminrecht sowie Admin ohne privilegierten Faktor wurden abgelehnt. |
| Herkunft und Eignung | Privater Commit, Einzelnachweis, Lösung, Quellen und importierter Versionsstand werden abgeglichen. Ungeeignete, veraltete und archivierte Fragen sind ausgeschlossen. Gründe sind je Frage sichtbar. |
| Entscheidungen | Auswahl und eigene Begründung für beide Aktionen. Maximal 20 pro Import und 25 pro Freigabe- oder Veröffentlichungsbatch. Quelle, Version, tatsächlicher Akteur, Entscheidung und Batch werden protokolliert. |
| Historie und Wiederholung | Freigabe erzeugt eine neue Arbeitsversion. Eigene Freigabe ist als lokale Solo-Entwickler-Freigabe gekennzeichnet. Erneute identische Entscheidung liefert das gespeicherte Ergebnis. Geänderter Inhalt mit derselben Batch-ID wird abgelehnt. Eine zweite Veröffentlichung sowie die Standardveröffentlichung einer Solo-Freigabe werden blockiert. |
| Standardredaktion | Unabhängige Freigabe, Veröffentlichung, unveränderliche Versionshistorie und Import des bestehenden Workflows erneut getestet. Der bestehende Datenbanktrigger berücksichtigt die ausdrücklich lokale Herkunft. |

## Tatsächlich ausgeführte Prüfungen

### Isolierte technische Spielabnahme reproduzieren

Der Nachtrag T19.2-C.1-E2E verwendet den privaten Checkout und den lokalen PostgreSQL-, Redis- und Mailpit-Teststack. Die Testkonten durchlaufen Registrierung, E-Mail-Bestätigung, den vorgesehenen Erst-Admin-Bootstrap und für die Redaktionssitzung das zweite Merkmal. Playwright bedient die Fragenverwaltung und anschliessend mit einem normalen Spielerkonto das Trainingszentrum. Der Test protokolliert nur Zählwerte, Spielkennungen und Punkte. [Autorisierter Nachtrag](../requirements/sources/TASK_19_2_C_1_TECHNICAL_ACCEPTANCE.md)

```powershell
corepack.cmd pnpm infra:test:up
corepack.cmd pnpm build
$env:CONTENT_TEST_ROOT = (Resolve-Path ../mindclash-content).Path
node --env-file=.env --test tests/private-training.browser.mjs
```

Jeder Lauf erzeugt sein eigenes Schema in `mindclash_test`, einen privaten Testkatalog mit den Kategorie-IDs dieses Schemas und eigene Browsersitzungen. Nach Ende räumt der Test diese Ressourcen auf. Die reale Entwicklungsdatenbank und die persönlichen Sitzungen sind davon getrennt.

### Fehlerbehebungen im Nachtrag

- Die konfigurierte Solo-Redaktion des lokalen Geräts wirkte in zwei Systemtests mit absichtlich unerreichbarer oder fehlender Datenbank hinein. Die allgemeinen Testserver setzen ihre eigene Redaktionskonfiguration jetzt ausdrücklich. Beide betroffenen Fälle und der vollständige Unit-Lauf bestanden anschliessend.
- Beim Produktionsstart führte ein PostgreSQL-Ausfall zum Prozessabbruch während der Prüfung auf lokale Veröffentlichungen. Die Liveness bleibt jetzt erreichbar. Readiness und Anwendungszugriff auf die Datenbank bleiben gesperrt, bis die Prüfung erfolgreich war. Beim Wiederverbinden prüft der Dienst die Veröffentlichungen. Ein über einen lokalen TCP-Proxy simulierter Ausfall, die Wiederverbindung, eine nachträgliche Solo-Veröffentlichung und die bestehende Produktionsstartsperre wurden erfolgreich geprüft.
- Der erste Browserlauf traf im Zeitwähler auf eine zu eng formulierte Testauswahl. Playwright wählt das Kombinationsfeld jetzt über seine Rolle und die sichtbare Bezeichnung. Der Test liest die serverseitig festgelegte Runde, antwortet über die Oberfläche und vergleicht die sichtbare Auswertung mit den gespeicherten Ergebnissen.
- Ein zusätzlicher Volltest verglich alle 105 veröffentlichten Fragetexte sowie sämtliche Antwortoptionen und Richtigmarkierungen mit den privaten Folgerevisionen. Dieser Abgleich und der Aktivierungstest bestanden mit 2/2.

### Regression mit den Korrekturen

Der Browserlauf verwendet dieselben gültigen Trainingskonfigurationen wie ein Spieler. Das Schnelltraining setzt zehn leichte oder mittlere Fragen. Das individuelle Training verwendet die Schwierigkeits-Challenge mit fünf schweren Fragen, das themenbezogene Training beschränkt den Pool auf Mathematik. Im entspannten Training gilt Pure Accuracy mit zwei Minuten Antwortzeit und vorzeitigem Rundenschluss nach der Antwort. Der Browser wartet auf die tatsächlichen Zustandswechsel und die Auflösung des Servers.

| Modus im erfolgreichen Gesamtlauf | Runden | Richtig | Falsch | Timeout | Punkte | Längste Combo | Beobachtung |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Schnelltraining | 10 | 9 | 1 | 0 | 1560 | 6 | Timer zählt herunter. Neuladen vor und nach der ersten Antwort erhält den Matchzustand und sperrt die gespeicherte Antwort. |
| Individuelles Training | 5 | 4 | 1 | 0 | 1193 | 3 | Fünf Expertenfragen bei nur drei verfügbaren abgewiesen. Alle fünf gespielten Fragen hatten Schwierigkeit HARD. |
| Entspanntes Training | 5 | 4 | 1 | 0 | 600 | 3 | Rundenergebnis und Pure-Accuracy-Gesamtpunktzahl gespeichert. |
| Themenbezogenes Training | 5 | 3 | 1 | 1 | 530 | 3 | Fünf Mathematikfragen. Eine unbeantwortete Frage wurde nach Ablauf mit null Punkten gewertet. |
| Bot-Duell | 5 | 4 | 1 | 0 | 734 | 3 | Ein Bot antwortete fünfmal. Zwei Ergebniszeilen und die Schlussrangfolge wurden geprüft. |
| Bot-Arena | 5 | 4 | 1 | 0 | 722 | 3 | Zwei Bots gaben zehn Antworten ab. Drei Ergebniszeilen und die Schlussrangfolge wurden geprüft. |
| Vollständige Wiederholung des individuellen Trainings | 5 | 4 | 1 | 0 | 1193 | 3 | Neue Match-ID über „Noch einmal spielen“. Abschluss zählte einmal zusätzlich. |

Die Trainingsstatistik des normalen Testspielers ergab **7 abgeschlossene Matches, 32 richtige Antworten, 7 falsche Antworten, einen Timeout und eine längste Combo von 6**. Der zusätzlich während der ersten Runde abgebrochene Duell-Wiederholungsmatch erzeugte null Ergebniszeilen und erhöhte die Statistik nicht. Für jede Runde wurden die gespeicherten Punkte mit ihrer Aufschlüsselung verglichen. Die angezeigten Gesamtpunkte entsprachen dem gespeicherten Spielergebnis. Playwright meldete 7/7 bestandene Tests einschliesslich des übergeordneten Tests, Laufzeit rund 11 Minuten und 15 Sekunden.

Der vollständige Produktbuild, die Typprüfungen von Shared, Server und Web sowie ESLint bestanden. Alle 37 Unit-Tests und alle 31 Tests des kombinierten Integrationslaufs mit PostgreSQL, Redis, Realtime, 2FA, beiden Redaktionswegen, privatem Paketimport, Game Engine, Scoring und Training bestanden. Vor der Korrektur schlug der Produktionstest fehl. Zwei weitere Suiten des ersten kombinierten Laufs trafen beim Lesen installierter Node-Abhängigkeiten auf Windows-Dateisperren. Der neue kombinierte Lauf lief vollständig durch.

Die separate Matchoberflächenprüfung bestand in Chromium. Sie prüfte auch eine unterbrochene Antwortübertragung, die identische Wiederholung, Wiederherstellung des Matches, vorzeitigen Abbruch und Schutz der Lösung bis zum Rundenschluss. Der System-E2E bestand bei 360, 768 und 1440 Pixeln mit simuliertem Netzausfall, erneutem Laden und Zeitüberschreitung. Diese ergänzenden Tests verwenden ihre eigenen Testdaten.

### Prüfungen der ursprünglichen Implementierung

- Vor der Implementierung 7/9 im kombinierten Ausgangslauf. Windows meldete Dateisperren beim Laden von Abhängigkeiten. Die betroffenen Suiten bestanden bei separater Wiederholung mit 3/3.
- Produktbuild, Typecheck für Shared, Server und Web sowie ESLint bestanden. 18 Migrationen in der regulären Entwicklungsdatenbank. Die neue Migration wurde auf den vorhandenen Datenbestand angewendet.
- 37/37 Unit-Tests bestanden. Der bestehende Browserablauf mit separatem Autor, unabhängiger Redaktion, Versionierung und Import bestand mit 1/1.
- 22/23 im kombinierten Integrationslauf für Datenbank, 2FA, Fragen, Content, Solo-Redaktion und Training. Die von einer Windows-Dateisperre betroffene Standardredaktionssuite bestand im Einzellauf mit 1/1.
- Solo-Konfiguration und Browserablauf mit Import, beiden Bestätigungen, Revisionen, ausgeschlossenen Fragen, Replay und Audit in Chromium, Firefox und WebKit jeweils 2/2. Der erste WebKit-Lauf traf beim Start der Testdatenbank auf eine Dateisperre. Die Wiederholung bestand.
- Privater Volltest auf isoliertem PostgreSQL mit beiden Originalpaketen. Beide Importwiederholungen schrieben null zusätzliche Fragen. Je 105 lokale Freigaben und Veröffentlichungen, anschliessend 105 tatsächlich über die Trainings-API verfügbare Fragen. Das ist ein Nachweis des technischen Ablaufs.
- Volltest und Aktivierungstest zusammen 2/2. Getestet wurden der fehlende veröffentlichte Bestand, falsche Katalogzuordnung, Wartefrist und ein ausreichender Pool, ausserdem das Setzen des lokalen Flags unter Erhalt benachbarter Einstellungen. Der Node-Watcher übernahm in einem temporären Prozess die neue Einstellung beim Neustart. Der lesende Aufruf `node scripts/enable-training-after-publication.mjs --check` meldete im regulären Checkout den ausstehenden Pool.

## Dateien und Wiederaufnahme

Die Produktänderungen betreffen `apps/server/src/admin/questions/`, die Konfiguration und den Produktionsstart unter `apps/server/src/`, den Migrationstrigger, den gemeinsamen Batchgrenzwert, die Fragenverwaltung unter `apps/web/src/admin/questions/`, die private Vorbereitung, die lokale Aktivierung und die Integrationstests. Die Dateiliste des Implementierungscommits liefert `git show --stat 59c9fe3`. Der zugehörige Sicherungsstand ist über `git log -1 --format=%H -- docs/acceptance/TASK_19_2_C_1.md` auflösbar. Privater Remote-Stand auf `main` ist `711e1ed1aba9b026f23d7b170563491820ccd44e`.

Der Nachtrag verwendet `tests/private-training.browser.mjs` für Bootstrap, Browserimport und die Spielerreise sowie `tests/private-training-match.mjs` zur Kontrolle von Rundenspiel, Ergebnisanzeige und gespeicherten Antworten. Commit `c71b375` enthält die Korrekturen für Datenbank-Readiness und Testkonfiguration sowie den Vergleich der privaten Antworten. In der persönlichen Umgebung stehen Import und die bewussten Inhaltsentscheidungen des Inhabers aus. Die lokale Trainingsaktivierung wartet auf ausreichend veröffentlichte Fragen. [Wiederaufnahme](TASK_19_2_RESUME.md)

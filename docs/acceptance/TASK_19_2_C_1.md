# Task 19.2-C.1 · Lokale Solo-Redaktion und reguläre Spielbarkeit

**BLOCKIERT für die reguläre Spielabnahme, Stand 9. Dezember 2026.** Der Inhaber kann in seiner eigenen privilegierten Sitzung importieren, die Quellen bestätigen und Revisionen veröffentlichen. Die integrierte Solo-Redaktion und der vollständige Paketlauf sind technisch geprüft. Beim letzten Lesen der regulären Datenbank war noch keine persönliche Entscheidung eingegangen. [Auftrag des Projektinhabers](../requirements/sources/TASK_19_2_C_1_WORK_ORDER.md)

## Vorgänger und Datenstand

Der Entwicklungsbranch startete bei `7a71902`, das private Content-Repository bei `711e1ed`. Der in 19.2-C festgestellte Mangel an einer zweiten Person ist für die lokale Entwicklung durch die ausdrückliche Entscheidung des Projektinhabers gelöst. Die unabhängige Prüfung bleibt Voraussetzung für die öffentliche Produktion. Die Einzelprüfungen und das zurückgestellte Duplikatrisiko sind im Vorgängerbericht belegt. [Abnahme 19.2-C](TASK_19_2_C.md)

| Messgrösse | Reguläres Gerät | Isolierter Volltest mit privatem Originalbestand |
| --- | ---: | ---: |
| Fragen im privaten Basisbestand | 352, davon 295 Single Choice | 352 |
| Fachlich einzelgeprüft / vorbereitete Folgerevisionen | 106 / 105 | 105 Kandidaten zugeordnet |
| Importierte Inhaltsfragen / importierte Folgerevisionen | 0 / 0 | 352 / 105 |
| Lokal freigegeben / veröffentlicht / von der Engine verfügbar | 0 / 0 / 0 | 105 / 105 / 105 |
| Technische Entwicklungsentwürfe | 120 | 120 |
| Tatsächlich abgenommene reguläre Trainingsmodi | 0 von 6 | Separater Funktionstest |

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

- Vor der Implementierung 7/9 im kombinierten Ausgangslauf. Windows meldete Dateisperren beim Laden von Abhängigkeiten. Die betroffenen Suiten bestanden bei separater Wiederholung mit 3/3.
- Produktbuild, Typecheck für Shared, Server und Web sowie ESLint bestanden. 18 Migrationen in der regulären Entwicklungsdatenbank. Die neue Migration wurde auf den vorhandenen Datenbestand angewendet.
- 37/37 Unit-Tests bestanden. Der bestehende Browserablauf mit separatem Autor, unabhängiger Redaktion, Versionierung und Import bestand mit 1/1.
- 22/23 im kombinierten Integrationslauf für Datenbank, 2FA, Fragen, Content, Solo-Redaktion und Training. Die von einer Windows-Dateisperre betroffene Standardredaktionssuite bestand im Einzellauf mit 1/1.
- Solo-Konfiguration und Browserablauf mit Import, beiden Bestätigungen, Revisionen, ausgeschlossenen Fragen, Replay und Audit in Chromium, Firefox und WebKit jeweils 2/2. Der erste WebKit-Lauf traf beim Start der Testdatenbank auf eine Dateisperre. Die Wiederholung bestand.
- Privater Volltest auf isoliertem PostgreSQL mit beiden Originalpaketen. Beide Importwiederholungen schrieben null zusätzliche Fragen. Je 105 lokale Freigaben und Veröffentlichungen, anschliessend 105 tatsächlich über die Trainings-API verfügbare Fragen. Das ist ein Nachweis des technischen Ablaufs.
- Volltest und Aktivierungstest zusammen 2/2. Getestet wurden der fehlende veröffentlichte Bestand, falsche Katalogzuordnung, Wartefrist und ein ausreichender Pool, ausserdem das Setzen des lokalen Flags unter Erhalt benachbarter Einstellungen. Der Node-Watcher übernahm in einem temporären Prozess die neue Einstellung beim Neustart. Der lesende Aufruf `node scripts/enable-training-after-publication.mjs --check` meldete im regulären Checkout den ausstehenden Pool.

## Dateien und Wiederaufnahme

Die Produktänderungen betreffen `apps/server/src/admin/questions/`, die Konfiguration und den Produktionsstart unter `apps/server/src/`, den Migrationstrigger, den gemeinsamen Batchgrenzwert, die Fragenverwaltung unter `apps/web/src/admin/questions/`, die private Vorbereitung, die lokale Aktivierung und die Integrationstests. Die Dateiliste des Implementierungscommits liefert `git show --stat 59c9fe3`. Der zugehörige Sicherungsstand ist über `git log -1 --format=%H -- docs/acceptance/TASK_19_2_C_1.md` auflösbar. Privater Remote-Stand auf `main` ist `711e1ed1aba9b026f23d7b170563491820ccd44e`.

Die persönliche Browsersitzung konnte über die verfügbare Gerätesteuerung nicht bedient werden. Offener Schritt ist die bewusste Entscheidung des Inhabers in der regulären Administration. Nach der Veröffentlichung Schnelltraining, individuelles, entspanntes und themenbezogenes Training sowie Bot-Duell und Bot-Arena regulär starten und abschliessen. Fragenanzeige, Antworten, Timer, Punkte, Combos, Bot-Antworten, Ergebniszeilen, Statistik und erneutes Spielen sind dort noch abzunehmen. [Wiederaufnahme](TASK_19_2_RESUME.md)

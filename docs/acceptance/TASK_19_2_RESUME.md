# Task 19.2 · Wiederaufnahme nach dem ersten Umsetzungspaket

Für Task 19.2-F gelten der [aktuelle Wiederaufnahmestand](FINAL_GREEN_RESUME.md) und der [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md). Die folgenden Bestands- und Laufzeitwerte stammen aus früheren Arbeitspaketen.

Entwicklungsbranch `docs/requirements-01-19`, Basis `af1bb48`. Privater Stand `f1401e9`. Für den neuesten gesicherten Produktcommit `git ls-remote origin refs/heads/docs/requirements-01-19` verwenden. Der [Originalauftrag](../requirements/sources/TASK_19_2_WORK_ORDER.md) und die [Matrix](../requirements/REQUIREMENTS_MATRIX.md) sind verbindlich. Die alten Taskberichte dokumentieren ihren jeweiligen Zeitpunkt.

## Aktueller Einstieg · Task 19.2-C.1

Die lokale Umgebung besitzt den vorbereiteten privaten Katalog für 352 Fragen und 105 Folgerevisionen. Die technische Spielabnahme läuft automatisiert mit diesem Bestand im Teststack. Für den persönlichen Spielbetrieb in der Adminsitzung die Vorschau und den Import auslösen, nach Quellenprüfung die gewünschten Revisionen lokal freigeben und separat veröffentlichen. Die Ergebnisse je Modus und die automatische Trainingsaktivierung stehen im [Prüfbericht mit lokalen URLs](TASK_19_2_C_1.md).

## Historischer Einstieg · Task 19.2-C

Am 9. Dezember 2026 waren Konto, Bestätigung und persönlicher Faktor eingerichtet. Privater Stand `711e1ed`. 106 Fachnachweise, 105 vorbereitete Revisionen. Ursache für 0/6 reguläre Modi sind der ausstehende Import durch eine echte Redaktion und die unabhängige Freigabe. Die nachfolgende Liste dokumentiert den früheren Stand. [Ausführbarer Ablauf und lokale URLs](TASK_19_2_C.md) · [Wissenswelten](REGULAR_TRAINING_AVAILABILITY.md)

## Wiederaufnahme in Prioritätsreihenfolge

1. **T13-009 und T19.2-19.** Pflicht-2FA, Recovery und lokaler Bootstrap wurden in 19.2-A umgesetzt. Der Projektinhaber richtet den ersten persönlichen Faktor ein. [Abnahme und Anleitung](TASK_19_2_A.md)
2. **T19.2-17 und T12-009.** Kontoänderungen, Mailpit, historische Profilnamen, Export und Anonymisierung sind Gegenstand des [Berichts zu 19.2-B](TASK_19_2_B.md).
3. **T15-051.027 und T19.2-22 bis -27.** Remote-Sicherung PASS. Im privaten Repo liegen 352 Entwürfe, 295 Single Choice. 65 EASY, 100 MEDIUM, 115 HARD, 72 EXPERT. Offline-Validierung und Manifest stimmen. Isolierter Import von 352 Entwürfen in 18 Batches, unveränderte 120 technische Fixtures, Wiederholung ohne neue Daten. Für 2'400 fehlen 2'048 eigenständige Fragen. Die Redaktion muss fachliche Prüfung, unabhängige Freigabe und Veröffentlichung im Workflow durchführen. Keine Publikation allein aufgrund erfolgreicher Schema-Prüfung.
4. **T19.2-40 bis -42.** Reguläre DB bei Prüfung: 120 technische Entwürfe, null veröffentlicht. Ein lokales Konto für den vom Projektinhaber benannten Erstzugang ist registriert; Bestätigung und Rollenstatus vor Verwendung im laufenden System prüfen. Nach zugelassenem Erstzugang den Ablauf aus [Gerätewechsel](../CROSS_DEVICE_DEVELOPMENT.md) ausführen, zuerst Dry Run, dann Import. Jede Konfiguration benötigt mindestens so viele verschiedene zulässige Revisionen wie gewählte Runden. Für Quick Brain 5, Schnellstart 10, Marathon 30. Kategorie, Format, Schwierigkeit und zeitliche Gültigkeit vor jedem Spiel beachten. Alle sechs regulären Abnahmen bleiben offen.
5. **T19.2-15, -38, -43 bis -46, -48 und -51 bis -57.** Dashboard-LCP vergleichbar nachmessen, 320–3440 px, manuelle Bedienung und Akustik prüfen. Bot-Arena aktuell maximal drei Gegner bei vier Engine-Teilnehmern. Fünferbetrieb bleibt bis zum Last-, Scheduler- und UI-Nachweis offen. Alle IDs der individuellen Altmatrizen ohne erfolgreichen Einzelnachweis einzeln prüfen. Finale Gesamtregression, Einzelabnahmen, PR-Freigabe und Merge stehen aus. PR 12 offen, PRs 13–18 offene Entwürfe, main bei b890180. Keine Actions ausführen.

## Fehlbestand je Wissenswelt bis 100

| Wissenswelt | Vorhanden | Fehlt |
| --- | ---: | ---: |
| Geografie | 100 | 0 |
| Mathematik | 54 | 46 |
| Logik und Rätsel | 38 | 62 |
| Weltraum | 25 | 75 |
| Technologie | 21 | 79 |
| Jeweils Geschichte, Wissenschaft, Sport, Film und Serien, Musik, Natur und Tiere, Literatur, Sprachen, Gaming, Wirtschaft, Politik, Psychologie, Essen und Trinken, Kunst und Kultur, Medizin, Aktualität, Handwerk, Kuriositäten und Mystery | je 6 | je 94 |

## Verifizierter Umfang

Produktänderungen an Datenschema, API, Weboberfläche und CLI sind mit Commit `43a6134` gesichert. Der Standalone-Web-Build nach der Vercel-Konfiguration bestand. Die gehärtete Vorschau und der Vollimport inklusive Wiederholung bestanden zusammen 6/6 Tests. Der CLI lehnt leere, vertauschte und fremde erfolgreiche Vorschauzeilen vor der Bestätigung ab. Negative Bootstrap-Prüfung mit unpassender Konto-ID erfolgreich. Für die persönliche Kontoübernahme die tatsächliche lokale Mailpit-Mail bestätigen und über Passwort vergessen ein eigenes Kennwort setzen. Zugangsdaten und private Fragen gehören nicht in diese Berichte.

Frozen-Installation und 34 Ausgangstests bestanden. Build, Shared-/Server-/Web-Typecheck, ESLint und Dependency-Audit erfolgreich. 15 Migrationen auf der lokalen Entwicklungsdatenbank. Drei getrennte Schema-Upgrades mit ihren jeweils gebauten Vorgänger-Checkouts erfolgreich. Die 21 übrigen Datenbank-, Redis-, Realtime-, Game- und Scoring-Prüfungen des kombinierten Stack-Laufs bestanden. Die drei anfänglichen Upgradefehler im kombinierten Lauf hatten fehlende Vorgängerpfade als Ursache. Mit GAME_PREVIOUS_ROOT, SCORING_PREVIOUS_ROOT und TRAINING_PREVIOUS_ROOT auf die Stände 15, 16 und 18 bestanden alle drei.

11 zusätzliche Integrations- und Lasttests für Administration, Authentifizierung, Mail, Redaktion, Realtime, Engine und Training bestanden. Bot-Simulation mit 10'000 Entscheidungen je Schwierigkeit ausgeführt. Zwei Profilintegrationstests bestanden, einschliesslich eigener Vorlagen in zwei Sitzungen und auf zwei Servern, Versionskonflikt, Ablehnung überzähliger oder ungültiger Vorlagen und Isolation fremder Konten. Chromium, Firefox und WebKit haben die Vorlage in einer separaten Anmeldung ohne gemeinsamen Webspeicher geladen und das vollständige Fixture-Duell mit Ergebnis und Wiederholung bestanden. Chromium prüfte den Vorlagenbereich zusätzlich mit axe. [Vorlage](task-19-2-images/trainingsvorlage.png) · [mobiles Trainingszentrum](task-19-2-images/trainingszentrum-mobil.png)

Verbleibende externe Produktionsnachweise sind SMTP-Zustellung, öffentliches HTTPS, Hosting, reale Last, physische Geräte und manueller Screenreader. Die lokale Entwicklungsarbeit an den oben genannten Pflichtfunktionen bleibt unabhängig davon offen.

Die abschliessende Unit-Suite dieses Zwischenstands bestand 35/35 Tests. Nach der Anzeigenamenkorrektur bestanden der kombinierte Profil-/Trainings-Browserlauf (2/2, Chromium) und der separate Engine-Lauf (2/2), einschliesslich des Vergleichs des historischen Matchresultats vor und nach der Vorlagenlöschung. Die zusätzlichen Firefox- und WebKit-Läufe betreffen den Stand der Vorlagensynchronisierung vor der letzten Dashboard-Textkorrektur.

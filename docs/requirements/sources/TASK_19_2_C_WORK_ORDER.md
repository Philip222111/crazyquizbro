# MINDCLASH – TASK 19.2-C
# REGULÄRE SPIELBARKEIT, CONTENT-IMPORT UND REDAKTIONELLE FREIGABE

## 1. Ausgangsstand

Produktrepository:

https://github.com/Philip222111/crazyquizbro

Entwicklungsbranch:

docs/requirements-01-19

Zuletzt bestätigter Produktcommit:

c6dc2871ab8820553f5f645d58675c585ba81893

Privates Content-Repository:

https://github.com/Philip222111/mindclash-content

Branch:

main

Zuletzt bekannter Content-Commit:

f1401e9

Aktuell dokumentierter privater Fragenbestand:

- 352 eigenständige Fragenentwürfe.
- 295 Single-Choice-Fragen.
- 24 Wissenswelten.
- 2'048 fehlende Fragen zum späteren Gesamtziel von 2'400.

Überprüfe den tatsächlichen neuesten Stand beider Repositories.

Task 19.2-A und Task 19.2-B wurden technisch lokal abgeschlossen.

Der Projektinhaber hat das lokale Administratorkonto mindclashadmin eingerichtet und erfolgreich auf das Administrationspanel zugegriffen.

Die lokale Entwicklungsumgebung läuft laut letztem Bericht.

## 2. Hauptziel

MINDCLASH muss nach diesem Arbeitspaket erstmals mit regulären freigegebenen Content-Fragen lokal spielbar sein.

Die bisherigen isolierten Testmatches belegen bereits, dass die technischen Spielmechaniken funktionieren.

Nun müssen die tatsächliche reguläre Entwicklungsdatenbank, die redaktionelle Fragenverwaltung und sämtliche sechs Trainingsmodi erfolgreich miteinander verbunden werden.

Ziel:

6 von 6 regulär spielbare Trainingsmodi.

Erstelle nicht lediglich einen weiteren Review-Bericht.

Führe die erforderlichen Import-, Prüfungs-, Konfigurations- und Korrekturarbeiten tatsächlich durch.

## 3. Abgrenzung

Dieses Arbeitspaket umfasst noch nicht die Erstellung aller fehlenden 2'048 Fragen.

Diese umfangreiche Content-Arbeit folgt separat in Task 19.2-D.

Verwende primär die bereits vorhandenen 352 Fragenentwürfe.

Erstelle zusätzliche Fragen nur dann, wenn eine konkrete kleine Inhaltslücke den vollständigen Spieltest eines vorgesehenen Modus verhindert.

Beginne nicht mit:

- Task 19.2-D.
- Task 19.2-E.
- Task 19.2-F.
- Task 20.
- Multiplayer.
- Ranked.
- Account-XP.
- Neuen Hauptspielmodi.

## 4. Verbindliche Dokumentation

Lies:

- AGENTS.md
- docs/CROSS_DEVICE_DEVELOPMENT.md
- docs/CONTENT_IMPORT_WORKFLOW.md
- docs/QUESTION_IMPORT_EXPORT.md
- docs/QUESTION_MANAGEMENT.md
- docs/requirements/TASK_14.md
- docs/requirements/TASK_15.md
- docs/requirements/TASK_19.md
- docs/requirements/REQUIREMENTS_MATRIX.md
- docs/acceptance/TASK_19_2_RESUME.md
- docs/acceptance/TASK_19_2_A.md
- docs/acceptance/TASK_19_2_B.md
- docs/requirements/sources/TASK_19_2_WORK_ORDER.md

Bearbeite insbesondere die Anforderungen:

- T19.2-26.
- T19.2-27.
- T19.2-40.
- T19.2-41.
- T19.2-42.

Verwende die tatsächlichen Anforderungsdefinitionen aus dem Repository.

## 5. Arbeitsregeln

- Bestehende Game Engine erhalten.
- Bestehende Scoring Engine erhalten.
- Bestehende Matchoberfläche erhalten.
- Bestehende Administrator-2FA erhalten.
- Keine Umgehung redaktioneller Berechtigungen.
- Keine Manipulation von Kontoverifikationen.
- Keine direkten unautorisierten Statusänderungen in der Datenbank.
- Keine Verwendung technischer Entwurfsfragen als produktiver Fallback.
- Keine erfundenen fachlichen Prüfungen.
- Keine erfundenen menschlichen Freigaben.
- Keine destruktiven Datenbankoperationen.
- Keine öffentliche Veröffentlichung der privaten Fragenpakete.
- Keine persönlichen Zugangsdaten des Projektinhabers anfordern.
- Keine GitHub Actions ausführen.

## 6. Lokale Entwicklungsumgebung

Überprüfe:

- Tatsächlichen Produktbranch.
- Tatsächlichen Produktcommit.
- PostgreSQL.
- Redis.
- Mailpit.
- Backend.
- Frontend.
- Lokale .env.
- Aktuellen Datenbankstand.
- Sämtliche 17 bisherigen Migrationen.
- Vorhandene aktive Kategorien.
- Vorhandene Benutzerkonten.
- Administratorstatus.
- Aktive Feature Flags.

Verwende die reguläre lokale Entwicklungsdatenbank mindclash_dev beziehungsweise die tatsächlich eindeutig identifizierte vorgesehene Entwicklungsdatenbank.

Verändere keine Produktionsdatenbank.

Erhalte das vorhandene Administratorkonto, dessen Faktor und sämtliche persönlichen Einstellungen.

## 7. Privates Content-Repository anbinden

Verwende das vorhandene private Repository:

https://github.com/Philip222111/mindclash-content

Beide Repositories besitzen bereits bestätigte Lese- und Schreibberechtigungen.

Falls der Content-Checkout auf diesem Gerät fehlt, klone das private Repository über den autorisierten GitHub-Zugang.

Verwende den dokumentierten konfigurierbaren Content-Pfad.

Keine hartcodierten gerätespezifischen Dateipfade.

Erstelle kein weiteres Repository.

Verändere nicht dessen private Sichtbarkeit.

## 8. Vollständigen Content-Bestand validieren

Führe die vorhandenen Content-Prüfungen aus.

Insbesondere:

- Manifest.
- Schema-Versionen.
- Eindeutige Kennungen.
- Vollständige Fragestellungen.
- Antwortdefinitionen.
- Kategoriezuordnung.
- Schwierigkeitszuordnung.
- Fragetypen.
- Duplikaterkennung.
- Quellenmetadaten.
- Zeitliche Gültigkeit.
- Antworterklärungen.

Ermittle die tatsächliche Anzahl:

- Vorhandener Entwürfe.
- Strukturell gültiger Fragen.
- Single-Choice-Fragen.
- Formal überprüfter Fragen.
- Sachlich überprüfter Fragen.
- Noch nicht überprüfter Fragen.

Ein bestandener Strukturvalidator ist kein Nachweis sachlicher Richtigkeit.

## 9. Ersten regulären Fragenbestand vorbereiten

Wähle aus den vorhandenen Single-Choice-Fragen einen ausreichend grossen Anfangsbestand.

Empfohlenes Zwischenziel:

Mindestens 100 fachlich überprüfte, für die Veröffentlichung geeignete Single-Choice-Fragen.

Dieses Zwischenziel ist keine künstliche Obergrenze.

Verwende mehr geeignete Fragen, wenn sie mit tatsächlichen Prüfnachweisen bereitgestellt werden können.

Berücksichtige:

- Unterschiedliche Wissenswelten.
- EASY.
- MEDIUM.
- HARD.
- EXPERT.
- Schnelltraining mit zehn Fragen.
- Kurze Matches mit fünf Fragen.
- Standardmatches.
- Längere Matches.
- Themenbezogene Matches.
- Bot-Duelle.
- Bot-Arena.

Ermittle anhand der tatsächlichen Game-Engine- und Trainingsregeln, welche Fragenmengen je Konfiguration benötigt werden.

Eine Konfiguration darf nur als verfügbar dargestellt werden, wenn ausreichend unterschiedliche zulässige Fragen existieren.

## 10. Fachliche Fragenprüfung

Überprüfe die ausgewählten Fragen tatsächlich auf:

- Sachliche Richtigkeit.
- Eindeutigkeit.
- Genau eine richtige Antwort.
- Plausible falsche Antwortoptionen.
- Verständliche Antworterklärung.
- Geeignete Schwierigkeitszuordnung.
- Verlässliche Quellen.
- Zeitliche Aktualität.

Priorisiere zunächst Fragen, deren Lösungen zuverlässig und reproduzierbar überprüft werden können.

Dazu gehören beispielsweise:

- Formal lösbare Mathematikfragen.
- Eindeutige Logikaufgaben.
- Geografische Grundlagen.
- Überprüfbare astronomische Grundlagen.
- Technische Grundlagen.

Bei Quellenprüfungen verwende tatsächlich zugängliche zuverlässige Quellen.

Erfinde keine Quelleninhalte.

Fragen mit unklaren oder nicht ausreichend überprüfbaren Lösungen bleiben Entwürfe.

Korrigiere tatsächlich nachgewiesene Inhaltsfehler im privaten Content-Repository.

## 11. Regulären Content-Import vorbereiten

Verwende den bestehenden autorisierten Importmechanismus.

Überprüfe zuerst:

- Tatsächlichen Content-Pfad.
- Manifest.
- API-Konfiguration.
- Zielumgebung.
- Importberechtigungen.
- Erforderlichen Sitzungs- und 2FA-Nachweis.

Führe zunächst einen vollständigen Dry Run aus.

Dokumentiere:

- Neu zu erstellende Entwürfe.
- Bereits vorhandene identische Entwürfe.
- Neue Revisionen.
- Konflikte.
- Ungültige Einträge.

Behebe tatsächliche Importprobleme.

Die bestehende Schutzregel gegen unvollständige Importvorschauen muss erhalten bleiben.

## 12. Regulären Fragenimport durchführen

Importiere die vorhandenen privaten Content-Pakete in die eindeutig identifizierte lokale Entwicklungsdatenbank.

Verwende ausschliesslich den bestehenden autorisierten Importablauf.

Erhalte die vorhandenen 120 technischen Entwicklungsfragen.

Diese bleiben weiterhin entsprechend ihrer Kennzeichnung von regulären Matches ausgeschlossen.

Der Import muss reguläre Content-Fragen zunächst als Entwürfe anlegen beziehungsweise ihre bereits vorhandenen zulässigen redaktionellen Zustände respektieren.

Keine ungeprüfte Veröffentlichung.

Führe anschliessend einen Wiederholungsimport durch.

Es dürfen keine unbeabsichtigten zusätzlichen Duplikate entstehen.

## 13. Redaktionellen Freigabeworkflow durchführen

Verwende den bestehenden Ablauf:

- DRAFT.
- IN_REVIEW.
- APPROVED.
- PUBLISHED.

Beachte die tatsächliche Rollen- und Berechtigungsarchitektur.

Fragen dürfen ausschliesslich veröffentlicht werden, wenn die erforderlichen fachlichen Prüfungen und redaktionellen Freigaben tatsächlich vorliegen.

Wenn der bestehende Workflow eine ausdrücklich autorisierte und auditierte Freigabe durch eine einzelne verantwortliche Person vorsieht, darf diese Möglichkeit nur nach tatsächlicher Entscheidung des Projektinhabers verwendet werden.

Keine fingierte unabhängige Prüfung.

Keine künstlichen Review-Konten zur Umgehung der redaktionellen Regeln.

## 14. Mitwirkung des Projektinhabers minimieren

Das persönliche lokale Administratorkonto mindclashadmin wurde bereits eingerichtet.

Der Projektinhaber kann die Administration verwenden.

Bereite sämtliche technisch und fachlich unabhängig möglichen Schritte vollständig vor.

Falls eine persönliche administrative Sitzung oder eine ausdrückliche redaktionelle Freigabe erforderlich ist:

- Erkläre genau, welche geprüften Fragen zur Freigabe bereitstehen.
- Nenne die tatsächlich vorhandene Administrationsseite.
- Gib eine kurze konkrete Schritt-für-Schritt-Anleitung.
- Verwende vorhandene autorisierte Sammelaktionen, sofern diese vorgesehen sind.
- Fordere keine Passwörter, TOTP-Geheimnisse, Recovery-Codes oder Sitzungscookies im Chat an.

Falls eine geeignete Sammelaktion bereits implementiert ist, verwende sie.

Falls der bisherige Aufgabenbereich eine Sammelfreigabe vorsieht, diese aber noch nicht zuverlässig funktioniert, behebe die tatsächliche Funktionslücke.

Der Projektinhaber soll nicht unnötig Hunderte technische Einzeloperationen ausführen müssen.

Die fachliche Freigabeentscheidung muss trotzdem tatsächlich erfolgen.

## 15. Content Health Center

Überprüfe im bestehenden Administrationspanel:

- Gesamtzahl der Fragen.
- Entwürfe.
- Fragen in Prüfung.
- Freigegebene Fragen.
- Veröffentlichte Fragen.
- Kategorienabdeckung.
- Schwierigkeitsabdeckung.
- Quellenstatus.
- Qualitätswarnungen.
- Tatsächlich spielbare Fragen.

Behebe nachgewiesene falsche oder irreführende Kennzahlen.

Strukturell gültige Entwurfsfragen dürfen nicht als regulär spielbare Fragen gezählt werden.

## 16. Fragenverfügbarkeit

Überprüfe die tatsächliche autoritative Fragenauswahl der Game Engine.

Eine reguläre Frage ist nur verwendbar, wenn:

- Die Hauptkategorie aktiv ist.
- Die Unterkategorie aktiv ist.
- Die Frage veröffentlicht ist.
- Die Revision gültig ist.
- Der Fragetyp unterstützt wird.
- Die Antwortdefinition vollständig ist.
- Die zeitliche Gültigkeit erfüllt ist.
- Keine redaktionelle Sperre besteht.

Prüfe, ob die freigegebenen Fragen tatsächlich von der Trainings-Engine ausgewählt werden können.

Behebe vorhandene Integrationsfehler.

## 17. Trainingsfeature aktivieren

Überprüfe die bestehende Konfiguration von TRAINING_ENABLED und gegebenenfalls administrative Feature Flags.

Aktiviere die bereits implementierten Trainingsmodi in der ausdrücklich vorgesehenen lokalen Entwicklungsumgebung, sobald die Content-Voraussetzungen erfüllt sind.

Keine öffentliche Produktfreigabe.

Aktiviere keine noch nicht entwickelten späteren Spielmodi.

## 18. Reguläre Spielbarkeit – Schnelltraining

Starte einen vollständigen tatsächlichen regulären Match.

Prüfe:

- Schnellstart.
- Geeignete Fragenverfügbarkeit.
- Tatsächliche veröffentlichte Fragen.
- Countdown.
- Frageanzeige.
- Antwortkarten.
- Serverseitige Antwortannahme.
- Timer.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Punkte.
- Combo.
- Matchabschluss.
- Gespeichertes Ergebnis.

Verwende keine isolierten technischen Testfixtures als Ersatz für den regulären Bestand.

## 19. Reguläre Spielbarkeit – Individuelles Training

Prüfe:

- Auswahl einer oder mehrerer Wissenswelten.
- Schwierigkeitsauswahl.
- Fragenanzahl.
- Antwortzeit.
- Bewertungsstrategie.
- Eigene Trainingsvorlagen.
- Start.
- Vollständigen Matchablauf.
- Gespeichertes Ergebnis.

## 20. Reguläre Spielbarkeit – Entspanntes Training

Prüfe:

- Entspannten Regelsatz.
- PURE_ACCURACY.
- Korrekte Zeit- beziehungsweise Fortsetzungslogik.
- Keine Speed-Boni.
- Keine Combo-Punkteboni.
- Antworterklärungen.
- Vollständigen Matchabschluss.

## 21. Reguläre Spielbarkeit – Themenbezogenes Training

Prüfe:

- Einstieg aus dem Wissensuniversum.
- Auswahl einer tatsächlich ausreichend abgedeckten Wissenswelt.
- Verwendung korrekter Kategorien.
- Ausschluss fremder Kategorien.
- Start.
- Vollständigen Matchablauf.
- Gespeichertes Resultat.

## 22. Reguläre Spielbarkeit – Bot-Duell

Prüfe:

- Bot-Auswahl.
- Bot-Persönlichkeit.
- Bot-Schwierigkeit.
- Tatsächliche Bot-Teilnehmeridentität.
- Serverseitige Bot-Antworten.
- Bot-Zeitverhalten.
- Menschliche Antwortannahme.
- Punktevergleich.
- Combo.
- Gewinner beziehungsweise Unentschieden.
- Gespeichertes Resultat.

## 23. Reguläre Spielbarkeit – Bot-Arena

Prüfe:

- Mehrere Computergegner.
- Tatsächliche zulässige Teilnehmergrenzen.
- Identische Fragen für sämtliche Teilnehmer.
- Unabhängige Bot-Antworten.
- Punkteberechnung.
- Rangfolge.
- Vollständigen Matchabschluss.

Die bisherige Teilnehmergrenze bleibt unverändert, sofern keine konkrete Funktionskorrektur erforderlich ist.

Die geplante Erweiterung auf bis zu fünf Bots wird separat in Task 19.2-E behandelt.

## 24. Trainingsstatistiken

Überprüfe nach den regulären Matches:

- Anzahl abgeschlossener Trainingsmatches.
- Beantwortete Fragen.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Genauigkeit.
- Beste Punktzahl.
- Längste Combo.
- Kategorienstatistik.
- Schwierigkeitsstatistik.
- Bot-Siege.
- Bot-Niederlagen.
- Unentschieden.

Verwende tatsächliche gespeicherte Resultate.

Keine künstlichen Statistikwerte.

Verwende nach Möglichkeit gesonderte autorisierte lokale Abnahmekonten, damit die persönlichen Trainingsstatistiken des Projektinhabers nicht durch automatisierte Testabläufe verfälscht werden.

## 25. Fragenverfügbarkeitsmatrix

Erstelle einen Bericht mit:

- Wissenswelt.
- EASY.
- MEDIUM.
- HARD.
- EXPERT.
- Veröffentlichte Single-Choice-Fragen.
- Tatsächlich spielbare Single-Choice-Fragen.
- Unterstützte Matchlängen.

Überprüfe die verfügbaren Kombinationen.

Bei zu kleinem Fragenpool muss die Oberfläche verständlich reagieren.

Sie soll die tatsächlich maximal verfügbare Fragenanzahl und geeignete Alternativen anzeigen, soweit die bestehende Architektur dies unterstützt.

Nicht jede Kombination muss bereits mit dem ersten Content-Teilbestand verfügbar sein.

Die sechs vorgesehenen Trainingsmodi müssen jedoch mit mindestens einer geeigneten regulären Konfiguration vollständig spielbar sein.

## 26. Fehlerbehebung

Behebe alle tatsächlich während des regulären Betriebs festgestellten blockierenden Fehler.

Beispielsweise:

- Fehlerhafte Fragenverfügbarkeit.
- Fehlerhafte Feature Flags.
- Fehlende Trainingsfreischaltung.
- Fehlerhafte Kategoriezuordnung.
- Ungültige Antwortoptionen.
- Falsche Statusübergänge.
- Fehlerhafte Matchkonfiguration.
- Nicht funktionierende Startaktionen.
- Fehlerhafte Ergebnisdarstellung.
- Fehlende Statistikaktualisierung.

Keine grundlegende Neuimplementierung funktionierender Systeme.

## 27. Browserprüfungen

Prüfe die regulären Trainingsfunktionen im tatsächlichen Frontend.

Verwende Chromium vollständig.

Prüfe Firefox und WebKit entsprechend der vorhandenen Infrastruktur.

Berücksichtige:

- Desktop.
- Smartphone-Viewport.
- Navigation.
- Trainingszentrum.
- Fragenanzeige.
- Antwortkarten.
- Ergebnis.
- Erneut spielen.

Erstelle tatsächliche Screenshots mindestens eines regulären Solo-Trainings, eines Bot-Duells und einer Bot-Arena, sofern die jeweiligen Modi erfolgreich starten.

## 28. Gezielte technische Regression

Führe die für dieses Arbeitspaket relevanten Prüfungen aus:

- Content-Validierung.
- Content-Import.
- Wiederholungsimport.
- Fragenverwaltung.
- Redaktioneller Workflow.
- Berechtigungen.
- Administrator-2FA.
- Game Engine.
- Scoring.
- Training.
- Bots.
- Build, Typecheck und ESLint bei Quellcodeänderungen.

Vermeide unnötige vollständige Wiederholungen unabhängiger, bereits erfolgreich geprüfter Bereiche.

Die endgültige Gesamtregression folgt separat in Task 19.2-F.

## 29. Verbindliche Abnahmekriterien

Task 19.2-C gilt als vollständig erfolgreich, wenn:

- Das private Content-Repository eingebunden ist.
- Der vorhandene Fragenbestand validiert wurde.
- Der reguläre Import erfolgreich war.
- Keine unbeabsichtigten Duplikate entstanden sind.
- Ein ausreichend grosser Fragenbestand fachlich geprüft wurde.
- Die notwendigen redaktionellen Freigaben tatsächlich erfolgt sind.
- Geeignete Single-Choice-Fragen veröffentlicht sind.
- Die Trainingsmodi lokal aktiviert sind.
- Schnelltraining vollständig funktioniert.
- Individuelles Training vollständig funktioniert.
- Entspanntes Training vollständig funktioniert.
- Themenbezogenes Training vollständig funktioniert.
- Bot-Duell vollständig funktioniert.
- Bot-Arena vollständig funktioniert.
- Matchresultate gespeichert werden.
- Trainingsstatistiken korrekt aktualisiert werden.
- Keine bekannten blockierenden Fehler im geprüften regulären Spielablauf bestehen.

Ziel:

6/6 regulär spielbare Trainingsmodi.

Falls eine tatsächlich notwendige persönliche Freigabe noch fehlt, kennzeichne diesen konkreten Schritt als BLOCKED_EXTERNAL.

Schliesse dennoch sämtliche unabhängig möglichen Import-, Prüfungs- und Korrekturarbeiten ab.

## 30. Dokumentation und GitHub

Erstelle:

docs/acceptance/TASK_19_2_C.md

docs/acceptance/REGULAR_TRAINING_AVAILABILITY.md

Archiviere diesen Entwicklungsauftrag:

docs/requirements/sources/TASK_19_2_C_WORK_ORDER.md

Aktualisiere:

- REQUIREMENTS_MATRIX.md.
- TASK_19_2_RESUME.md.
- TASK_19_2_EXECUTION_PLAN.md.
- FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md.
- PROGRESS.md.
- KNOWN_ISSUES.md.

Sichere sämtliche Produktänderungen im öffentlichen Produktrepository.

Sichere sämtliche privaten Fragenkorrekturen, Quellenprüfungen und gegebenenfalls neu erstellten Content-Fragen im privaten Content-Repository.

Verifiziere beide Remote-Stände.

Lokale Datenbankinhalte werden nicht öffentlich eingecheckt.

Dokumentiere nachvollziehbar, wie die erforderlichen freigegebenen Inhalte bei einem späteren Gerätewechsel sicher wiederhergestellt beziehungsweise erneut autorisiert importiert werden können.

Keine GitHub Actions.

## 31. Abschlussbericht

Berichte:

- Tatsächlichen Produktcommit.
- Tatsächlichen Content-Commit.
- Anzahl vorhandener privater Fragen.
- Anzahl Single-Choice-Fragen.
- Anzahl importierter Fragen.
- Anzahl fachlich überprüfter Fragen.
- Anzahl redaktionell freigegebener Fragen.
- Anzahl veröffentlichter Fragen.
- Anzahl tatsächlich spielbarer Fragen.
- Anzahl veröffentlichter Fragen pro Wissenswelt.
- Anzahl vollständig geprüfter regulärer Trainingsmodi.
- Tatsächliche Testergebnisse.
- Behobene Fehler.
- Verbleibende Funktionsprobleme.
- Eventuell notwendige persönliche Freigabeaktionen.
- GitHub-Sicherungsstatus.

Beantworte abschliessend ausdrücklich:

Ist MINDCLASH jetzt mit regulären freigegebenen Content-Fragen lokal spielbar?

Sind alle sechs Trainingsmodi tatsächlich nutzbar?

Beginne nicht mit Task 19.2-D oder Task 20.

Lass die reguläre lokale Entwicklungsumgebung nach Möglichkeit weiterlaufen, damit der Projektinhaber das Spiel selbst ausprobieren kann.
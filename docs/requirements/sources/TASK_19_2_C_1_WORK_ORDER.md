# MINDCLASH – TASK 19.2-C.1
# AUTORISIERTER SOLO-ENTWICKLER-REDAKTIONSMODUS UND REGULÄRE SPIELBARKEIT

## 1. Entscheidung des Projektinhabers

Ich entwickle MINDCLASH momentan allein.

Ich autorisiere deshalb ausdrücklich die Implementierung eines kontrollierten Solo-Entwickler-Redaktionsmodus für die lokale Entwicklungsumgebung.

Ich möchte keine zweite reale Person organisieren müssen, um mein eigenes Spiel lokal testen zu können.

Die unabhängige redaktionelle Prüfung für einen späteren öffentlichen Produktionsbetrieb soll erhalten bleiben.

Es handelt sich um eine bewusst vorgesehene und protokollierte lokale Freigabemöglichkeit, nicht um eine fingierte unabhängige redaktionelle Prüfung.

## 2. Ausgangsstand

Produktrepository:
https://github.com/Philip222111/crazyquizbro

Branch:
docs/requirements-01-19

Bekannter Produktcommit:
7a71902

Privates Content-Repository:
https://github.com/Philip222111/mindclash-content

Branch:
main

Bekannter Content-Commit:
711e1ed

Aktueller Bestand:

- 352 private Fragenentwürfe.
- 295 Single-Choice-Fragen.
- 106 fachlich einzeln geprüfte Fragen.
- 105 für die Freigabe vorbereitete Fragenrevisionen.
- Null regulär importierte Fragen.
- Null veröffentlichte Fragen.
- Null regulär spielbare Trainingsmodi.

Das persönliche lokale Administratorkonto mindclashadmin ist eingerichtet, bestätigt und besitzt eine funktionierende 2FA.

Lies:

- AGENTS.md
- docs/acceptance/TASK_19_2_C.md
- docs/acceptance/REGULAR_TRAINING_AVAILABILITY.md
- docs/CONTENT_IMPORT_WORKFLOW.md
- docs/QUESTION_MANAGEMENT.md
- docs/requirements/TASK_14.md
- docs/requirements/REQUIREMENTS_MATRIX.md

## 3. Kontrollierter Solo-Redaktionsmodus

Implementiere eine ausdrücklich konfigurierte lokale Freigabemöglichkeit für Einzelentwickler.

Anforderungen:

- Standardmässig deaktiviert.
- Ausschliesslich für ausdrücklich zugelassene lokale Entwicklungsumgebungen.
- In Produktionsumgebungen nicht aktivierbar.
- Serverseitige Durchsetzung.
- Ausschliesslich für autorisierte Administratoren.
- Gültiger privilegierter 2FA-Sitzungsnachweis.
- Erneute bewusste Bestätigung vor der Selbstfreigabe.
- Nachvollziehbare Begründung.
- Versionsgebundene Freigabe.
- Vollständige Audit-Protokollierung.
- Eindeutige Kennzeichnung als Solo-Entwickler-Freigabe.
- Keine Kennzeichnung als unabhängige Prüfung.

Verwende die vorhandene redaktionelle Architektur.

Prüfe zuerst, ob eine geeignete ausdrücklich autorisierte Einzelpersonen-Ausnahme bereits vorhanden ist. Erweitere diese gegebenenfalls, statt eine zweite widersprüchliche Architektur zu entwickeln.

Die standardmässige unabhängige Freigaberegel bleibt unverändert.

Keine gefälschten Benutzerkonten.

Keine fingierten Reviewer.

Keine direkten Datenbankmanipulationen zur Umgehung des Workflows.

## 4. Benutzeroberfläche

Ergänze die vorhandene Fragenverwaltung um eine klar erkennbare lokale Solo-Entwickler-Freigabe.

Zeige:

- Ob der Modus aktiviert ist.
- Welche Fragen zur Freigabe geeignet sind.
- Welche Prüfungen bereits vorliegen.
- Welche Quellen noch geprüft werden müssen.
- Welche Fragen nicht freigegeben werden dürfen.
- Welche Revision ausgewählt wurde.

Die Oberfläche muss erklären, dass diese Freigabe keine unabhängige redaktionelle Produktionsprüfung ersetzt.

## 5. Sammelfreigabe und Sammelveröffentlichung

Implementiere eine sichere Sammelaktion für mehrere geeignete Fragenrevisionen.

Die bisherige Beschränkung auf einzelne Freigabe- und Veröffentlichungsaktionen führt bei umfangreichen Fragenpaketen zu unnötigem manuellem Aufwand.

Anforderungen:

- Mehrfachauswahl.
- Kontrollierte Batch-Grössen.
- Vorschau der betroffenen Fragen.
- Anzeige der tatsächlich zulässigen Fragen.
- Anzeige ausgeschlossener Fragen und ihrer Gründe.
- Bewusste administrative Bestätigung.
- Serverseitige Prüfung jeder einzelnen Revision.
- Schutz vor zwischenzeitlichen Versionsänderungen.
- Keine Freigabe ungeprüfter Fragen.
- Keine unkontrollierte Massenveröffentlichung.
- Nachvollziehbare Ergebnisse pro Frage.
- Audit-Protokollierung.
- Idempotente Wiederholbarkeit.

Beachte die bestehenden Berechtigungen und Statusübergänge.

Veröffentlichte Revisionen müssen weiterhin unveränderlich bleiben.

## 6. Content-Import vereinfachen

Der bisherige CLI-Import benötigt eine autorisierte Sitzung.

Ergänze einen geeigneten benutzerfreundlichen Importablauf über die bestehende Administrationsoberfläche beziehungsweise eine geeignete sichere bestehende Schnittstelle.

Ziel:

Ich soll den regulären Fragenimport auslösen können, ohne Sitzungscookies, Passwörter oder 2FA-Geheimnisse manuell an Codex übergeben zu müssen.

Verwende die bestehende authentifizierte Browsersitzung und die vorhandenen geschützten Import-Endpunkte.

Berücksichtige:

- Private Content-Pakete.
- Importvorschau.
- Validierung.
- Bestätigung.
- Basisimport.
- Folgerevisionen.
- Wiederholungsimport.
- Konflikterkennung.
- Verständliche Fehleranzeige.

Keine öffentlichen Content-Dateien.

Keine unkontrollierten Server-Dateisystemzugriffe über öffentliche API-Endpunkte.

## 7. Vorhandenen Content übernehmen

Verwende die 352 vorhandenen privaten Fragen.

Berücksichtige insbesondere die bereits vorbereiteten 105 Fragenrevisionen unter:

revisions/19.2-c/

Lies die zugehörigen privaten fachlichen Prüfnachweise.

Überprüfe die tatsächlichen Kandidaten und ihre verbleibenden Quellenanforderungen.

Erfinde keine zusätzlichen Prüfnachweise.

Die übrigen nicht ausreichend geprüften Fragen bleiben Entwürfe.

Importiere den Bestand über den autorisierten regulären Importweg.

Erhalte sämtliche 120 technischen Entwicklungsfragen.

Führe einen Wiederholungsimport durch und überprüfe, dass keine unbeabsichtigten Duplikate entstehen.

## 8. Freigabe vorbereiten

Bereite die fachlich ausreichend geprüften Fragen für meine bewusste lokale Sammelfreigabe vor.

Falls hierfür meine persönliche Sitzung erforderlich ist, gib mir eine möglichst kurze Anleitung mit der tatsächlich funktionierenden lokalen URL.

Ich möchte nach Möglichkeit nur:

1. Die vorbereiteten Fragen überprüfen.
2. Die lokale Solo-Freigabe bewusst bestätigen.
3. Die zulässigen Fragen gesammelt veröffentlichen.

Die Freigabe darf nicht ohne die erforderlichen tatsächlichen Prüfnachweise erfolgen.

Fordere keine Zugangsdaten, Sitzungscookies, Authenticator-Schlüssel oder Wiederherstellungscodes im Chat an.

## 9. Training aktivieren

Sobald ausreichend geeignete Fragen tatsächlich veröffentlicht sind:

- Aktiviere TRAINING_ENABLED in der vorgesehenen lokalen Entwicklungsumgebung.
- Starte die erforderlichen Dienste kontrolliert neu.
- Überprüfe die tatsächliche Fragenverfügbarkeit.
- Prüfe den Start aller sechs vorgesehenen Trainingsmodi.

Die Trainingsmodi sind:

- Schnelltraining.
- Individuelles Training.
- Entspanntes Training.
- Themenbezogenes Training.
- Bot-Duell.
- Bot-Arena.

## 10. Reguläre Spielbarkeit abnehmen

Führe nach erfolgter autorisierter lokaler Freigabe vollständige Matches mit regulären Content-Fragen durch.

Prüfe:

- Fragenverfügbarkeit.
- Matchstart.
- Fragenanzeige.
- Antwortannahme.
- Timer.
- Punkte.
- Combos.
- Bot-Antworten.
- Matchabschluss.
- Gespeicherte Resultate.
- Trainingsstatistiken.
- Erneutes Spielen.

Verwende keine isolierten Fixtures als Ersatz für die reguläre Spielbarkeitsabnahme.

Ziel:

6/6 regulär nutzbare Trainingsmodi.

## 11. Sicherheitsprüfungen

Teste mindestens:

- Selbstfreigabe ohne aktivierten lokalen Modus wird abgelehnt.
- Selbstfreigabe durch einen normalen Benutzer wird abgelehnt.
- Selbstfreigabe ohne gültige privilegierte 2FA wird abgelehnt.
- Solo-Modus in Produktionsumgebung wird abgelehnt.
- Ungeprüfte Fragen werden nicht freigegeben.
- Archivierte Fragen werden nicht unkontrolliert veröffentlicht.
- Veraltete Revisionen werden abgelehnt.
- Doppelte Veröffentlichung wird verhindert.
- Sammelaktionen respektieren sämtliche Berechtigungen.
- Audit-Einträge werden korrekt erzeugt.
- Unabhängige redaktionelle Standardfreigabe funktioniert weiterhin.

Führe relevante Build-, Typecheck-, Lint-, Integrations- und Browserprüfungen aus.

## 12. Dokumentation und Sicherung

Dokumentiere diese ausdrücklich autorisierte Erweiterung als neue Anforderung des Projektinhabers.

Erstelle:

docs/acceptance/TASK_19_2_C_1.md

Aktualisiere die ursprüngliche Task-19.2-C-Abnahme, die Anforderungsmatrix und die Fortsetzungsdokumentation.

Sichere sämtliche Produktänderungen auf GitHub.

Sichere private Content-Änderungen ausschliesslich im privaten Content-Repository.

Verifiziere beide Remote-Stände.

Keine GitHub Actions.

## 13. Abschluss

Bearbeite sämtliche unabhängig möglichen technischen Arbeiten vollständig.

Falls noch eine persönliche administrative Bestätigung erforderlich ist, nenne mir exakt die notwendigen wenigen Schritte.

Lass die lokale Entwicklungsumgebung weiterlaufen, soweit dies möglich ist.

Berichte:

- Umgesetzter Solo-Redaktionsmodus.
- Sammelfreigabe.
- Sammelveröffentlichung.
- Anzahl importierter Fragen.
- Anzahl fachlich geprüfter Fragen.
- Anzahl veröffentlichter Fragen.
- Anzahl tatsächlich spielbarer Fragen.
- Anzahl regulär spielbarer Trainingsmodi.
- Sicherheitsprüfungen.
- GitHub-Sicherungsstatus.
- Noch notwendige persönliche Aktionen.

Beginne nicht mit der Erstellung des vollständigen 2'400-Fragen-Pools.

Beginne nicht mit Task 19.2-D oder Task 20.

Das Ziel ist, die bisherige redaktionelle Blockade für meinen autorisierten lokalen Einzelentwicklerbetrieb sauber zu lösen und MINDCLASH regulär spielbar zu machen.
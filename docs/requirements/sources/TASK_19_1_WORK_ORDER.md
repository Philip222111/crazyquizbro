# MINDCLASH – TASK 19.1
# UMFASSENDE FEHLERBEHEBUNG, PROJEKTSTABILISIERUNG UND QUALITÄTSOPTIMIERUNG

## 1. Hauptauftrag

Du bist der verantwortliche Senior Full-Stack Developer, Software Architect, Game Developer, UI/UX Designer, Security Engineer und Quality Assurance Engineer für MINDCLASH.

Unterbrich vorübergehend die reguläre Entwicklung neuer Hauptfunktionen.

Deine Aufgabe besteht darin, sämtliche bisher entwickelten Funktionen aus Task 01–19 systematisch zu überprüfen, vorhandene Fehler zu beheben, unvollständige Implementierungen zu vervollständigen und die Gesamtqualität des Projekts erheblich zu verbessern.

Arbeite den vollständigen Gesamtprojekt-Review ab.

Erstelle nicht lediglich eine weitere Analyse oder eine Liste möglicher Verbesserungen. Führe die tatsächlich notwendigen Implementierungs- und Korrekturarbeiten durch.

Ziel ist ein möglichst stabiler, konsistenter, sicherer, hochwertiger und tatsächlich spielbarer Entwicklungsstand.

## 2. Verbindliche Ausgangsgrundlage

Repository:

https://github.com/Philip222111/crazyquizbro

Gesamtprojekt-Review:

docs/PROJECT_REVIEW_TASK_19.md

Review-Commit:

f9ecbe2818400dd251e640b122310ef030ea2481

Zuletzt geprüfter Produktstand:

f6e3370

Branch:

feat/mindclash-training-and-bots

Verwende den tatsächlich aktuellsten kompatiblen Entwicklungsstand.

Lies den vollständigen Review-Bericht und sämtliche relevanten Abnahmedokumente der Tasks 01–19.

Jeder im Review aufgeführte Fehler, jede technische Schuld und jedes offene Abnahmekriterium muss einzeln berücksichtigt werden.

## 3. Aktuelle Probleme laut Review

- Nur sieben Haupttasks vollständig abgeschlossen.
- Elf Haupttasks mit offener Gesamtfreigabe.
- Task 15 teilweise umgesetzt.
- Tasks 15–19 noch nicht in main integriert.
- Offene Pull Requests #12–#17.
- Dokumentationskonflikte zwischen Entwicklungsbranches.
- 238 statt 2'400 neuer Fragen.
- 2'162 fehlende Fragen.
- Keine veröffentlichten regulären Fragen.
- Keine regulär startbaren Spielmodi.
- Privater Fragenbestand ohne GitHub-Remote.
- Vier fehlende lokale Datenbankmigrationen.
- Fehlgeschlagener Vercel-Build.
- Fehlende Shared-Build-Artefakte.
- Redis-CRLF-Probleme.
- Windows-/OneDrive-Dateisperren.
- Teilweise widersprüchliche Dokumentation.
- Fehlende GitHub-CI-Nachweise für Tasks 16–19.
- Offene Produktionsanforderungen.
- Offene Sicherheitsverbesserungen.
- Offene Barrierefreiheitsprüfungen.
- Offene Performance-Optimierungen.
- Unvollständige Funktionen innerhalb bisheriger Tasks.

Überprüfe, welche Probleme weiterhin bestehen.

Bearbeite nicht blind bereits behobene Fehler erneut.

## 4. Arbeitsstrategie

Teile den Auftrag intern in sinnvolle Arbeitspakete auf:

A. Repository-Integration.

B. Build- und Infrastrukturstabilität.

C. Datenbank und Migrationen.

D. Content-Sicherung und Fragenpool.

E. Game Engine und Scoring.

F. Trainingsmodus und Bots.

G. Frontend und Design.

H. Sicherheit und Datenschutz.

I. Performance und Barrierefreiheit.

J. Automatisierte Gesamtprüfung.

K. Dokumentation und abschliessende GitHub-Sicherung.

Bearbeite die Arbeitspakete eigenständig in technisch sinnvoller Reihenfolge.

Erstelle regelmässig Zwischencommits.

Falls einzelne Arbeiten extern blockiert sind, setze sämtliche unabhängig möglichen Arbeiten fort.

## 5. Repository-Konsolidierung

Überprüfe sämtliche relevanten Branches und Pull Requests.

Insbesondere:

- PR #12 – Technische Endabnahme.
- PR #13 – Fragenpool.
- PR #14 – Game Engine.
- PR #15 – Punktesystem.
- PR #16 – Matchoberfläche.
- PR #17 – Training und Bots.

Berücksichtige, dass Teile von PR #12 bereits in die Task-15-Kette übernommen wurden.

Vergleiche tatsächliche Commit-Inhalte und Abhängigkeiten.

Behebe Merge-Konflikte nachvollziehbar.

Erhalte sämtliche funktionierenden Implementierungen.

Verhindere doppelte Module und widersprüchliche Datenmodelle.

Erstelle eine gemeinsame konsolidierte Entwicklungsgrundlage.

Bereite die vollständige Integration der Tasks 01–19 in main vor.

Führe erforderliche Merges nur bei erfolgreicher Prüfung und vorhandener Berechtigung durch.

Keine Force Pushes.

Keine unkontrollierte Löschung von Entwicklungsbranches.

## 6. Build-System vollständig stabilisieren

Untersuche sämtliche bekannten Build-Probleme.

Insbesondere:

- Veraltete Server-Dist-Artefakte.
- Inkrementelle TypeScript-Builds.
- Fehlende Shared-Artefakte.
- Unvollständige Build-Abhängigkeiten.
- Fehlerhafte Workspace-Auflösung.
- Prisma-Generierungsreihenfolge.
- Probleme nach git pull.
- Probleme bei frischen Checkouts.

Stelle sicher, dass die erforderlichen Shared-, Backend- und Frontend-Artefakte zuverlässig in der korrekten Reihenfolge erstellt werden.

Ein frischer Checkout muss mit den dokumentierten Projektbefehlen reproduzierbar gebaut werden können.

Vermeide Abhängigkeiten von zufällig vorhandenen lokalen Dateien.

Erstelle geeignete Regressionstests für die behobenen Build-Probleme.

## 7. Vercel-Deployment korrigieren

Behebe den dokumentierten Vercel-Buildfehler:

TS2307 – Cannot find module @mindclash/shared

Überprüfe:

- Monorepo-Konfiguration.
- Workspace-Verfügbarkeit.
- Root-Verzeichnis.
- Build-Befehle.
- Installationsbefehle.
- Shared-Package-Exports.
- TypeScript-Auflösung.
- Vite-Konfiguration.
- Produktions-Bundle.
- SPA-Direktlinks.
- Umgebungsvariablen.
- API-Basis-URL.

Implementiere eine zuverlässige repositoryseitige Build-Konfiguration.

Prüfe den Web-Build aus einer sauberen Umgebung.

Stelle sicher, dass keine privaten Fragenpakete und keine zukünftigen Fragenlösungen im öffentlichen Frontend-Bundle enthalten sind.

Bereite die korrekte Vercel-Projektkonfiguration vor.

Unterscheide ausdrücklich zwischen einem erfolgreichen lokalen Build und einem tatsächlich erfolgreichen Vercel-Deployment.

Führe keine unautorisierte öffentliche Freigabe durch.

## 8. Lokale Infrastruktur verbessern

Untersuche die dokumentierten Infrastrukturprobleme:

- Redis-Shellskripte mit CRLF.
- Windows-Dateisperren.
- Prisma-Engine-Dateisperren.
- Portkonflikte.
- Startreihenfolge.
- Bereits laufende Prozesse.
- Unvollständige Dienstinitialisierung.

Implementiere plattformunabhängige Repository-Korrekturen.

Prüfe insbesondere eine geeignete .gitattributes-Konfiguration für Shellskripte.

Erhalte vorhandene fremde lokale Änderungen.

Keine Änderungen an Betriebssystemeinstellungen.

Keine unkontrollierte Beendigung fremder Prozesse.

Keine unnötigen Systeminstallationen.

Dokumentiere einen zuverlässigen Startablauf für das Projekt.

## 9. Datenbankmigrationen vervollständigen

Überprüfe den tatsächlichen Migrationsstand.

Laut Review fehlen in der lokalen Entwicklungsdatenbank:

- 202612090001_question_content
- 202612090002_game_engine
- 202612090003_dynamic_scoring
- 202612090004_training_and_bots

Überprüfe vor jeder Migration die tatsächliche Zielumgebung.

Wende fehlende Migrationen ausschliesslich auf eindeutig identifizierte Entwicklungs- oder Testdatenbanken an.

Erhalte bestehende Benutzer, Profile, Fragen und Matchdaten.

Kein prisma migrate reset.

Überprüfe:

- Frische Datenbankinstallation.
- Upgrade einer bestehenden Datenbank.
- Fremdschlüssel.
- Eindeutige Constraints.
- Datenintegrität.
- Wiederholbare Seeds.
- Kompatibilität der Game-Engine-Modelle.
- Scoring-Persistenz.
- Trainings- und Bot-Modelle.

Verbessere bei Bedarf die Diagnose fehlender Migrationen.

## 10. Privaten Fragenbestand sichern

Der aktuelle private Content-Bestand enthält laut Review 238 Fragenentwürfe inklusive Lösungen.

Bekannter lokaler Content-Commit:

cdbadf0

Das Hauptrepository crazyquizbro ist öffentlich.

Die vollständigen produktiven Fragenpakete inklusive Lösungen dürfen nicht in dieses öffentliche Repository gepusht werden.

Überprüfe:

- Lokales Content-Repository.
- Vorhandene Fragenpakete.
- Git-Verlauf.
- Ignore-Regeln.
- Remote-Konfiguration.
- Sichtbarkeit eines eventuell vorhandenen Zielrepositorys.

Sichere den Content ausschliesslich in einem ausdrücklich autorisierten privaten Repository.

Falls dieses noch nicht vorhanden ist, sichere den vorhandenen Content zusätzlich lokal in einem geeigneten vertraulichen Git-Bundle.

Dokumentiere die fehlende Voraussetzung für den privaten GitHub-Push.

Setze die übrige Entwicklung trotzdem fort.

## 11. Task 15 vervollständigen

Der initiale Fragenpool soll weiterhin mindestens 2'400 eigenständige neue Fragen umfassen.

Aktueller dokumentierter Bestand:

238 Fragen.

Fehlend:

2'162 Fragen.

Vervollständige den Fragenbestand entsprechend der ursprünglichen Task-15-Spezifikation.

Ziel:

- 24 Wissenswelten.
- Rund 100 Fragen pro Wissenswelt.
- Sämtliche vorhandenen Unterkategorien.
- Vier Schwierigkeitsstufen.
- Ausgewogene Inhaltsverteilung.
- Eindeutige Antwortdefinitionen.
- Verständliche Antworterklärungen.
- Stabile Fragenkennungen.
- Nachvollziehbare Quellen.

Priorisiere Single-Choice-Fragen, da diese von der aktuellen Game Engine vollständig unterstützt werden.

Weitere Fragetypen dürfen weiterhin als redaktionelle Entwürfe vorhanden sein.

Erstelle den Fragenbestand tatsächlich.

Keine künstlich vervielfältigten Fragen.

Keine oberflächlich umformulierten Duplikate.

Keine erfundenen Quellen.

Keine erfundenen Faktenprüfungen.

Keine Veröffentlichung ungeprüfter Inhalte.

Sichere Content-Zwischenstände regelmässig im getrennten privaten Content-Verlauf.

## 12. Inhaltliche Qualitätssicherung

Überprüfe sämtliche vorhandenen und neu erstellten Fragen.

Berücksichtige:

- Sachliche Richtigkeit.
- Eindeutige Lösungen.
- Plausible falsche Antwortoptionen.
- Rechtschreibung.
- Grammatik.
- Kategoriezuordnung.
- Schwierigkeit.
- Antworterklärungen.
- Quellenqualität.
- Zeitliche Gültigkeit.
- Duplikate.
- Inhaltliche Wiederholungen.

Verwende die bestehende Content-Validierung.

Erweitere diese nur dort, wo tatsächliche Qualitätslücken bestehen.

Unterscheide strukturell validierte, sachlich geprüfte und autorisiert freigegebene Fragen.

Dokumentiere die tatsächliche Quellenprüfung pro Frage beziehungsweise entsprechend dem vorhandenen Content-Vertrag.

## 13. Reguläre Spielbarkeit herstellen

Der bisherige Trainingsmodus funktioniert laut Review nur mit isolierten Testfragen.

Bereite einen ausreichend grossen, tatsächlich geprüften und freigabefähigen Anfangsbestand vor.

Erstes Zwischenziel:

Mindestens 100 geeignete Single-Choice-Fragen aus mehreren Wissenswelten.

Langfristiges Ziel innerhalb dieser Aufgabe:

Vollständiger initialer Fragenbestand entsprechend Task 15.

Verwende den vorhandenen redaktionellen Freigabeworkflow.

Veröffentliche Fragen nur, wenn die sachlichen und redaktionellen Voraussetzungen erfüllt sind und eine tatsächliche Freigabeberechtigung vorliegt.

Falls eine Freigabe durch den Projektinhaber notwendig ist, bereite die geprüften Inhalte dafür vor und dokumentiere die erforderliche Aktion.

Keine Umgehung redaktioneller Sicherheitsmechanismen.

Aktiviere Training in einer ausdrücklich vorgesehenen Entwicklungsumgebung, sobald alle Voraussetzungen erfüllt sind.

Prüfe einen vollständigen regulären Trainingsmatch.

Keine produktiven Testfixture-Fallbacks.

## 14. Game Engine überprüfen und verbessern

Überprüfe die vollständige Implementierung aus Task 16.

Insbesondere:

- Match-Zustandsmaschine.
- Runden-Zustandsmaschine.
- Teilnehmerzustände.
- Match-Erstellung.
- Fragenauswahl.
- Fragenrevisionen.
- Antwortvalidierung.
- Deadline-Regeln.
- Timeout-Verhalten.
- Rundenfortschritt.
- Matchabschluss.
- Matchabbruch.
- Idempotenz.
- Persistenz.
- Scheduler.
- Recovery.
- Parallele Zustandstransitionen.

Behebe tatsächlich festgestellte Fehler.

Verbessere unvollständige Fehlerbehandlung.

Verhindere verwaiste Matches und widersprüchliche Zustände.

Überprüfe mehrere parallele Backend-Prozesse, soweit die vorhandene Infrastruktur dies erlaubt.

Entwickle keine zweite Game Engine.

## 15. Punktesystem überprüfen

Überprüfe die vollständige Scoring Engine aus Task 17.

Insbesondere:

- Basispunkte.
- Schwierigkeitsbewertung.
- Speed-Bonus.
- Combo-System.
- Combo-Reset.
- Perfect-Match-Bonus.
- PURE_ACCURACY.
- Ganzzahlberechnungen.
- Rangfolge.
- Gleichstände.
- Score Breakdowns.
- Persistenz.
- Idempotenz.
- Recovery.

Führe reproduzierbare Balancing-Simulationen durch.

Behebe nachgewiesene Berechnungsfehler.

Verhindere doppelte Punktevergabe.

Verhindere vorzeitige Lösungshinweise über Punkteereignisse.

Passe Balancing-Werte nur bei nachvollziehbar belegten Problemen an.

Historische Bewertungen müssen ihre ursprünglichen Regelversionen behalten.

## 16. Trainingsmodus perfektionieren

Überprüfe sämtliche bisherigen Trainingsfunktionen.

Insbesondere:

- Schnelltraining.
- Individuelles Training.
- Themenbezogenes Training.
- Schwierigkeitsauswahl.
- Entspanntes Training.
- Bot-Duell.
- Bot-Arena.
- Trainings-Presets.
- Themen-Loadouts.
- Wiederholungstraining.
- Trainingsstatistiken.
- Erneut spielen.
- Dashboard-Integration.
- Wissensuniversum-Integration.

Behebe fehlerhafte oder unvollständige Benutzerabläufe.

Vervollständige bereits in Task 19 vorgesehene Funktionen, sofern diese ohne unverhältnismässige Vorwegnahme späterer Aufgaben implementiert werden können.

Implementiere beispielsweise die noch fehlenden individuell benennbaren Trainings-Presets, sofern dies mit der vorhandenen Architektur vereinbar ist.

Keine erfundenen Statistiken.

Keine künstlichen Spielergebnisse.

## 17. Bot Engine verbessern

Überprüfe die zwölf vorhandenen Bot-Persönlichkeiten und fünf Schwierigkeitsstufen.

Berücksichtige:

- Wissensprofile.
- Stärken und Schwächen.
- Antwortwahrscheinlichkeiten.
- Antwortzeiten.
- Timeout-Wahrscheinlichkeiten.
- Gültige Antwortoptionen.
- Versionierung.
- Bot-Scheduler.
- Recovery.
- Mehrere Computergegner.
- Punktevergabe.
- Combo-Verhalten.

Führe reproduzierbare Simulationen durch.

Behebe unfaire oder unrealistische Verhaltensmuster, sofern diese nachgewiesen werden.

Bots dürfen niemals Spielregeln umgehen.

Bots dürfen niemals als echte menschliche Spieler ausgegeben werden.

Verwende weiterhin keine kostenpflichtigen externen KI-Dienste.

## 18. Vollständiges UI/UX-Review

Überprüfe sämtliche bisher implementierten Benutzeroberflächen.

Insbesondere:

- Startseite.
- Navigation.
- Dashboard.
- Wissensuniversum.
- Registrierung.
- Anmeldung.
- Passwort-Wiederherstellung.
- Spielerprofile.
- Einstellungen.
- Administration.
- Frageneditor.
- Trainingszentrum.
- Bot-Auswahl.
- Matchvorbereitung.
- Matchoberfläche.
- Grundlegender Matchabschluss.

Verbessere:

- Visuelle Hierarchie.
- Abstände.
- Typografie.
- Lesbarkeit.
- Konsistenz.
- Gaming-Ästhetik.
- Interaktionsfeedback.
- Ladezustände.
- Fehlerzustände.
- Leere Zustände.
- Mobile Bedienbarkeit.
- Navigation zwischen Funktionen.

Das Projekt soll sich hochwertig und zusammenhängend anfühlen.

Vermeide den Eindruck einer gewöhnlichen Schulquiz-Webseite.

Verwende das vorhandene MINDCLASH-Designsystem.

Keine vollständige Neugestaltung ohne nachvollziehbaren Grund.

## 19. Visuelle Fehler beheben

Prüfe sämtliche relevanten Oberflächen mit tatsächlichen Browser-Screenshots.

Suche insbesondere nach:

- Abgeschnittenen Texten.
- Überlappenden Elementen.
- Unnötigen Leerflächen.
- Horizontalem Overflow.
- Nicht erreichbaren Schaltflächen.
- Inkonsistenten Kartengrössen.
- Unlesbaren Kontrasten.
- Fehlerhaften Dialogen.
- Unpassenden Animationen.
- Inkonsistenten Icons.
- Fehlerhaften mobilen Layouts.
- Unklaren Statusanzeigen.

Behebe sämtliche tatsächlich festgestellten Probleme im bisherigen Funktionsumfang.

Teste Desktop, Tablet und Smartphone.

Erstelle Vorher-Nachher-Nachweise für wesentliche visuelle Korrekturen.

Verwende tatsächliche Browseraufnahmen und keine generierten Mockups als Nachweis.

## 20. Matchoberfläche perfektionieren

Überprüfe besonders sorgfältig:

- Countdown.
- Frageanzeige.
- Antwortkarten.
- Tastatursteuerung.
- Touch-Steuerung.
- Serverseitigen Timer.
- Antwortbestätigung.
- Wartephasen.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Punkteanimationen.
- Combo-Effekte.
- Bot-Status.
- Teilnehmerübersicht.
- Rundenübergänge.
- Matchabbruch.
- Wiederherstellung nach Reload.
- Verbindungsunterbrechungen.
- Audioeinstellungen.
- Grafikqualität.
- Reduced Motion.

Behebe fehlerhafte Zustandswechsel und visuelle Inkonsistenzen.

Die Oberfläche muss stets den tatsächlichen Serverzustand widerspiegeln.

Keine clientseitige Berechnung autoritativer Punkte.

Keine vorzeitige Offenlegung von Fragenlösungen.

## 21. Audio und Animationen verbessern

Überprüfe die vorhandene Audio- und Animationsarchitektur.

Behebe:

- Doppelte Soundeffekte.
- Unkontrollierte Audio-Wiedergabe.
- Nicht respektierte Lautstärkeeinstellungen.
- Unnötig ressourcenintensive Animationen.
- Animationen, welche Eingaben blockieren.
- Fehlende Bereinigung von Timern.
- Unpassende Hintergrundeffekte.

Ergänze fehlende einfache Soundeffekte, sofern dies innerhalb der vorhandenen Architektur sinnvoll ist.

Verwende ausschliesslich eigene oder eindeutig lizenzierte Audioinhalte.

Respektiere Browser-Autoplay-Regeln und Reduced Motion.

## 22. Authentifizierung und Kontosicherheit

Überprüfe sämtliche vorhandenen Authentifizierungsfunktionen.

Insbesondere:

- Registrierung.
- Anmeldung.
- Sitzungsverwaltung.
- Logout.
- Passwortänderung.
- Passwort-Wiederherstellung.
- E-Mail-Verifizierung.
- Token-Gültigkeit.
- CSRF-Schutz.
- Cookie-Sicherheit.
- CORS.
- Rate Limiting.
- Kontosperrung.
- Sitzungswiderruf.

Behebe tatsächlich festgestellte Sicherheits- und Funktionsprobleme.

Überprüfe die dokumentierten prozessbasierten HTTP-Rate-Limits.

Entwickle bei Bedarf eine konsistente Redis-gestützte Lösung für mehrere Backend-Instanzen.

Vertraue nicht ungeprüft auf vom Client gelieferte Proxy-Header.

Erhalte bestehende Schutzmechanismen.

Externe SMTP- und Produktions-HTTPS-Prüfungen müssen als extern blockiert gekennzeichnet werden, wenn keine geeignete Umgebung verfügbar ist.

## 23. Administrationssicherheit

Überprüfe:

- Rollen.
- Berechtigungen.
- Administrative Endpunkte.
- Letzten Administrator.
- Audit-Log.
- Benutzerverwaltung.
- Moderation.
- Wartungsmodus.
- Feature-Steuerung.
- Fragenfreigabe.

Behebe mögliche Berechtigungsfehler.

Implementiere die bisher offene verpflichtende Zwei-Faktor-Authentifizierung für privilegierte Konten, sofern dies mit der vorhandenen Authentifizierungsarchitektur zuverlässig möglich ist.

Verwende etablierte Sicherheitsverfahren.

Berücksichtige Einrichtung, Wiederherstellung, sichere Geheimnisspeicherung und Schutz vor administrativer Aussperrung.

Keine hartcodierten Wiederherstellungscodes.

Keine Umgehung der 2FA-Prüfung für produktive privilegierte Konten.

Falls eine sichere vollständige Umsetzung nicht möglich ist, dokumentiere die konkrete Produktionssperre.

## 24. Spielerprofile und Datenschutz

Überprüfe die bisherigen Profilfunktionen.

Insbesondere:

- Profilbearbeitung.
- Öffentliche und private Profile.
- Avatar- und Banner-Auswahl.
- Wissenspass.
- Favoriten.
- Loadouts.
- Kontoeinstellungen.
- Datenexport.
- Kontolöschung.
- Anonymisierung.

Vervollständige fehlende Funktionen aus dem bisherigen Aufgabenbereich, sofern diese sicher und ohne erforderliche externe Speicherinfrastruktur umsetzbar sind.

Prüfe insbesondere sichere Änderungen von Benutzernamen und E-Mail-Adressen.

Individuelle Profilmedien dürfen nur mit geeigneter Upload-Validierung, Zugriffskontrolle, sicherer Speicherung und Löschstrategie freigegeben werden.

Implementiere keine unsicheren provisorischen Upload-Funktionen.

Überprüfe, dass neue Trainings- und Matchdaten im Datenschutzkonzept berücksichtigt werden.

## 25. Weitere Sicherheitsprüfungen

Überprüfe das bisherige Gesamtprojekt auf:

- Unberechtigten Datenzugriff.
- IDOR-Schwachstellen.
- Manipulierte Benutzerkennungen.
- Unzulässige Rollenwechsel.
- XSS.
- Unsichere Eingabevalidierung.
- Unzulässige Matchzugriffe.
- Offenlegung vertraulicher Daten.
- Vorzeitige Fragenlösungen.
- Manipulierte Antwortzeiten.
- Doppelte Antworten.
- Doppelte Punktevergabe.
- Missbrauch von Importfunktionen.
- Unzulässige Content-Veröffentlichung.
- Unkontrollierten Ressourcenverbrauch.

Führe den vorhandenen Dependency-Audit aus.

Behebe nachgewiesene Sicherheitsprobleme.

Aktualisiere Abhängigkeiten nur gezielt und überprüfe die Kompatibilität.

Keine unnötigen grundlegenden Technologieänderungen.

## 26. Performance optimieren

Überprüfe die bisher dokumentierten Performance-Probleme.

Insbesondere:

- Mobiler Dashboard-LCP.
- Match-UI-Rendering.
- Timer-Aktualisierungen.
- React-Re-Renders.
- JavaScript-Bundle-Grösse.
- Datenbankabfragen.
- Redis-Zugriffe.
- Socket.IO-Verbindungen.
- Abfragen des Match-Journals.
- Bot-Scheduler.
- Hintergrundprozesse.

Behebe nachvollziehbar gemessene Engpässe.

Vermeide vorzeitige Optimierung ohne messbare Grundlage.

Verwende die vorhandene Performance-Testinfrastruktur.

Dokumentiere tatsächliche Vorher-Nachher-Messungen.

Unterscheide lokale Labormessungen von realen Produktionsmessungen.

## 27. Barrierefreiheit verbessern

Überprüfe sämtliche bisher implementierten Benutzeroberflächen auf:

- Farbkontraste.
- Tastaturbedienung.
- Sichtbare Fokuszustände.
- Zugängliche Dialoge.
- Semantische HTML-Struktur.
- Screenreader-Beschriftungen.
- Timer-Ansagen.
- Fehlermeldungen.
- Touch-Zielgrössen.
- Reduced Motion.
- Browser-Zoom.
- Nicht ausschliesslich farbbasierte Statusdarstellungen.

Behebe sämtliche reproduzierbaren Probleme.

Führe vorhandene automatisierte Accessibility-Tests aus.

Dokumentiere Prüfungen, die tatsächliche physische Geräte oder manuelle assistive Technologien voraussetzen.

Behaupte keine vollständige WCAG-Konformität ohne entsprechende Nachweise.

## 28. Fragenverwaltung verbessern

Überprüfe die vorhandene redaktionelle Infrastruktur:

- Frageneditor.
- Fragetypen.
- Antwortvalidierung.
- Revisionen.
- Review.
- Freigabe.
- Veröffentlichung.
- Archivierung.
- Quellenpflege.
- Import.
- Export.
- Duplikaterkennung.
- Qualitätsbewertung.
- Content Coverage Matrix.

Behebe tatsächlich festgestellte Fehler.

Stelle sicher, dass der vollständige initiale Fragenpool zuverlässig importiert werden kann.

Teste einen wiederholten Import.

Verhindere unkontrollierte Überschreibungen manueller Änderungen.

Schütze veröffentlichte Revisionen.

Unterscheide redaktionell unterstützte Fragetypen von tatsächlich spielbaren Fragetypen.

Implementiere nicht vorzeitig die vollständigen späteren Medien- und Fragetyp-Erweiterungen aus Task 36 und 37.

## 29. Platzhalter und unfertige Funktionen

Untersuche sämtliche vorhandenen Platzhalter, TODO-Kommentare, deaktivierten Aktionen und nicht vollständig implementierten Benutzerabläufe.

Klassifiziere sie als:

- Fehlende Funktion innerhalb Task 01–19.
- Bewusst geplante Funktion einer späteren Task.
- Technische Schuld.
- Nicht mehr benötigter Platzhalter.
- Extern blockierte Funktion.

Vervollständige fehlende Funktionen innerhalb der bisherigen Aufgaben.

Entferne veraltete und nicht mehr benötigte Platzhalter kontrolliert.

Kennzeichne zukünftige Funktionen weiterhin korrekt.

Implementiere nicht einfach sämtliche geplanten Funktionen bis Task 60.

## 30. Testinfrastruktur überprüfen

Überprüfe die vollständige vorhandene Testarchitektur.

Behebe:

- Instabile Tests.
- Veraltete Fixtures.
- Fehlerhafte Testannahmen.
- Unzureichende Testisolation.
- Abhängigkeit von alten Build-Artefakten.
- Fehlerhafte Portverwaltung.
- Unvollständige Prozessbereinigung.
- Falsche Migrationsannahmen.
- Nicht reproduzierbare Browserprüfungen.

Entferne keine sinnvollen Tests, um erfolgreiche Ergebnisse zu erzwingen.

Erhöhe die Testabdeckung gezielt in fehleranfälligen Bereichen.

Kennzeichne tatsächliche externe Blockaden.

## 31. Vollständige Regressionstests

Führe nach Abschluss der Korrekturen sämtliche relevanten Prüfungen aus.

Mindestens:

- Installation mit Frozen Lockfile.
- Shared-Build.
- Backend-Build.
- Frontend-Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- Integrationstests.
- PostgreSQL-Tests.
- Redis-Tests.
- WebSocket-Tests.
- Authentifizierung.
- Spielerprofile.
- Administration.
- Fragenverwaltung.
- Content-Validierung.
- Content-Import.
- Game Engine.
- Scoring Engine.
- Matchoberfläche.
- Trainingsmodus.
- Bot Engine.
- Dependency-Audit.
- Browser-End-to-End-Tests.
- Responsive Prüfungen.
- Accessibility-Tests.

Verwende aktuelle Build-Artefakte.

Verwende isolierte Testdatenbanken.

Keine erfundenen Testergebnisse.

Keine Umgehung fehlgeschlagener Sicherheitsprüfungen.

## 32. Vollständiger Spielerablauf

Teste einen zusammenhängenden tatsächlichen Benutzerablauf.

1. Registrierung eines Testkontos.
2. E-Mail-Bestätigung innerhalb der geeigneten Testumgebung.
3. Anmeldung.
4. Spielerprofil bearbeiten.
5. Wissenswelt auswählen.
6. Trainingsmodus öffnen.
7. Bot auswählen.
8. Trainingsmatch konfigurieren.
9. Match starten.
10. Mehrere Fragen beantworten.
11. Richtige und falsche Antworten erhalten.
12. Punkte und Combos erhalten.
13. Match abschliessen.
14. Gespeichertes Ergebnis abrufen.
15. Trainingsstatistik kontrollieren.
16. Neues Match starten.
17. Abmelden.

Prüfe diesen Ablauf in Chromium, Firefox und WebKit, soweit die vorhandene Infrastruktur dies erlaubt.

Teste zusätzlich Verbindungsunterbrechungen und Seitenreloads während eines Matches.

Ein isolierter Fixture-Test und ein regulärer Match mit freigegebenem Content müssen getrennt dokumentiert werden.

## 33. GitHub Actions

Überprüfe die bestehende CI-Pipeline.

Stelle sicher, dass neue und korrigierte Tests vollständig integriert sind.

Führe die erforderlichen GitHub-Prüfungen für den konsolidierten Entwicklungsstand aus, sofern dies entsprechend der aktuellen Freigabe zulässig ist.

Prüfe tatsächliche Workflow-Ergebnisse.

Behebe nachgewiesene CI-Fehler.

Falls CI-Ausführungen weiterhin ausdrücklich ausgelassen werden sollen, dokumentiere die fehlende GitHub-Abnahme und verwende keine erfundene Erfolgsmeldung.

## 34. Produktionsvorbereitung

Verbessere die repositoryseitige Vorbereitung für einen späteren öffentlichen Betrieb.

Berücksichtige:

- Frontend-Hosting.
- Backend-Hosting.
- PostgreSQL.
- Redis.
- SMTP.
- HTTPS.
- Cookie-Domains.
- CORS.
- WebSocket-Konfiguration.
- Umgebungsvariablen.
- Health Checks.
- Migrationen.
- Feature Flags.
- Admin-Bootstrap.
- Logging.
- Backups.
- Datenschutz.

Erstelle nachvollziehbare Konfigurationsvorlagen.

Keine Zugangsdaten einchecken.

Keine privaten Umgebungsdateien veröffentlichen.

Keine kostenpflichtigen Dienste ohne ausdrückliche Freigabe aktivieren.

Keine unautorisierte öffentliche Produktfreigabe.

Die vollständige Produktionsinfrastruktur bleibt Task 59 vorbehalten.

## 35. Dokumentation konsolidieren

Überprüfe und aktualisiere:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- KNOWN_ISSUES.md
- TEST_REPORT.md
- CHANGELOG.md
- SECURITY.md
- Vorhandene Task-Abnahmedokumente.
- Vorhandene Blockaden- und Integrationsdokumente.

Bereinige widersprüchliche Statusangaben.

Erhalte historische Prüfnachweise.

Kennzeichne behobene Probleme als behoben.

Kennzeichne weiterhin bestehende Probleme korrekt.

Erstelle einen zentralen Bericht:

docs/PROJECT_STABILIZATION_TASK_19_1.md

Dieser muss jeden im ursprünglichen Review gefundenen Fehler einzeln enthalten und dessen neuen Status dokumentieren.

## 36. GitHub-Sicherung

Sichere während der gesamten Bearbeitung regelmässig Zwischenstände.

Erstelle nachvollziehbare Commits für zusammengehörige Änderungen.

Pushe sämtliche zum öffentlichen Produktrepository gehörenden Änderungen tatsächlich auf GitHub.

Private Fragenlösungen bleiben ausschliesslich im autorisierten privaten Content-Repository beziehungsweise in einer vertraulichen lokalen Sicherung.

Erstelle einen geeigneten Integrations-Pull-Request.

Überprüfe den tatsächlichen Remote-Stand.

Bestätige, welche Änderungen gepusht, gemergt oder weiterhin nur lokal vorhanden sind.

Ein lokaler Commit allein reicht für die abschliessende Sicherung nicht aus.

## 37. Verbindliche Endabnahme

Erstelle eine vollständige Abnahmematrix der Tasks 01–19.

Vergleiche die neuen Ergebnisse mit dem ursprünglichen Review.

Für jeden festgestellten Fehler muss einer der folgenden Statuswerte vergeben werden:

- BEHOBEN UND GETESTET.
- BEHOBEN – PRÜFUNG OFFEN.
- TEILWEISE BEHOBEN.
- WEITERHIN OFFEN.
- EXTERN BLOCKIERT.
- BEWUSST FÜR SPÄTERE TASK VORGESEHEN.

Ein Problem darf nur als behoben gelten, wenn die tatsächliche Korrektur nachvollziehbar vorhanden ist.

Kennzeichne keine Task als vollständig abgeschlossen, wenn verbindliche Abnahmekriterien fehlen.

## 38. Abschlussbericht

Erstelle einen detaillierten Vorher-Nachher-Bericht.

Vergleiche insbesondere:

- Vollständig abgeschlossene Tasks.
- Tasks mit offener Abnahme.
- Teilweise implementierte Tasks.
- In main integrierte Tasks.
- Offene Pull Requests.
- Behobene P0-, P1-, P2- und P3-Probleme.
- Verbleibende Fehler.
- Anzahl Quellcodedateien.
- Anzahl automatisierter Tests.
- Testergebnisse.
- Anzahl Fragen.
- Anzahl sachlich geprüfter Fragen.
- Anzahl veröffentlichter Fragen.
- Anzahl tatsächlich spielbarer Fragen.
- Anzahl startbarer Spielmodi.
- Migrationsstand.
- Build-Status.
- Vercel-Kompatibilität.
- Sicherheitsstatus.
- Performance-Messungen.
- Visuelle Verbesserungen.
- GitHub-Sicherungsstatus.

Beantworte abschliessend:

1. Welche ursprünglichen Review-Probleme wurden vollständig behoben?
2. Welche Probleme bestehen weiterhin?
3. Welche Funktionen wurden vervollständigt?
4. Welche sichtbaren Verbesserungen wurden umgesetzt?
5. Ist MINDCLASH regulär spielbar?
6. Sind alle bisherigen Produktänderungen auf GitHub gesichert?
7. Ist der private Content-Bestand sicher gespeichert?
8. Ist main auf dem vollständigen konsolidierten Entwicklungsstand?
9. Welche externen Voraussetzungen fehlen noch?
10. Ist das Projekt bereit für Task 20?

## 39. Abschlussregeln

Arbeite eigenständig und gründlich.

Führe tatsächliche Änderungen durch.

Priorisiere kritische Sicherheitsprobleme, Datenintegrität, Spielbarkeit und technische Stabilität.

Verbessere anschliessend Design, Bedienbarkeit und Performance.

Erledige alle technisch möglichen Arbeiten innerhalb des bisherigen Projektumfangs.

Externe Blockaden dürfen unabhängige Verbesserungen nicht verhindern.

Erfinde keine Erfolge.

Schwäche keine Sicherheitsmechanismen ab.

Lösche keine produktiven Daten.

Veröffentliche keine privaten Fragenlösungen.

Füge keine unkontrollierten kostenpflichtigen Dienste hinzu.

Sichere regelmässig Zwischenstände.

Beginne nicht mit Task 20 oder späteren Haupttasks.

Das Ziel ist ein möglichst vollständiger, stabiler und qualitativ hochwertiger Entwicklungsstand der Tasks 01–19.

Beginne jetzt mit der tatsächlichen Umsetzung aller beschriebenen Korrekturen und Verbesserungen.
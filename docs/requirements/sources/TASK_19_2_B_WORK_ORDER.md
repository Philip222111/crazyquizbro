# MINDCLASH – TASK 19.2-B
# VOLLSTÄNDIGE SPIELERPROFILE, KONTODATENÄNDERUNGEN UND DATENSCHUTZ

## 1. Ausgangsstand

Produktrepository:
https://github.com/Philip222111/crazyquizbro

Entwicklungsbranch:
docs/requirements-01-19

Zuletzt bestätigter Commit:
80e8ce3e663370d08bf9ebf11c947ea815cec82f

Task 19.2-A wurde technisch abgeschlossen.

Administrator-2FA, Recovery, privilegierte Sitzungsprüfung und der lokale Administrator-Bootstrap wurden implementiert.

Erhalte sämtliche neuen Sicherheitsfunktionen.

Lies insbesondere:

- AGENTS.md
- docs/requirements/TASK_11.md
- docs/requirements/TASK_12.md
- docs/requirements/REQUIREMENTS_MATRIX.md
- docs/requirements/sources/TASK_19_2_WORK_ORDER.md
- docs/acceptance/TASK_19_2_A.md
- docs/acceptance/TASK_19_2_RESUME.md
- docs/PLAYER_PROFILES.md
- docs/PLAYER_SETTINGS.md
- docs/PRIVACY_SETTINGS.md
- docs/ACCOUNT_DELETION.md

Bearbeite insbesondere T19.2-17 und T12-009 sowie sämtliche unmittelbar damit verbundenen offenen Profil- und Kontofunktionen.

Beginne keinen neuen allgemeinen Gesamtprojekt-Review.

## 2. Hauptziel

Vervollständige sämtliche verpflichtenden Profil- und Kontofunktionen aus Task 12.

Die wichtigsten noch offenen Funktionen sind:

- Sicherer Benutzername-Wechsel.
- Sicherer E-Mail-Wechsel.
- Vollständige Prüfung des persönlichen Datenexports.
- Vollständige Prüfung der Kontolöschung.
- Konsistenz sämtlicher kontogebundener Einstellungen.
- Überprüfung der vorhandenen Profilindividualisierung.

Führe tatsächliche Implementierungsarbeiten durch.

## 3. Arbeitsregeln

- Bestehende Authentifizierungsarchitektur verwenden.
- Bestehende 2FA- und Recovery-Funktionen erhalten.
- Keine Sicherheitsmechanismen abschwächen.
- Keine zweite Profilarchitektur entwickeln.
- Keine destruktiven Datenbankoperationen.
- Keine produktiven Daten löschen.
- Keine fremden lokalen Änderungen übernehmen.
- Keine persönlichen Zugangsdaten des Projektinhabers verwenden.
- Keine GitHub Actions ausführen.
- Keine Content-Fragen bearbeiten.
- Keine späteren Haupttasks beginnen.

## 4. Sicherer Benutzername-Wechsel

Implementiere eine vollständige Benutzername-Änderungsfunktion innerhalb der bestehenden Kontoeinstellungen.

Anforderungen:

- Eingabefeld für neuen Benutzernamen.
- Anzeige des aktuellen Benutzernamens.
- Serverseitige Normalisierung.
- Vorhandene Namensvalidierungsregeln.
- Eindeutigkeitsprüfung.
- Schutz reservierter Namen.
- Schutz administrativer Rollennamen.
- Schutz vor unsichtbaren Steuerzeichen.
- Erneute Passwortbestätigung.
- Kontrolliertes Rate Limiting.
- Serverseitige Autorisierung.
- Transaktionale Aktualisierung.
- Nachvollziehbare Änderungshistorie.
- Geeignete Sicherheitsbenachrichtigung.
- Verständliche Erfolgsmeldung.
- Verständliche Fehlerzustände.

Verwende stabile Benutzer-IDs für sämtliche internen Referenzen.

Historische Matchresultate dürfen nicht beschädigt werden.

## 5. Historische Benutzernamen

Entwickle einen nachvollziehbaren Umgang mit früheren Benutzernamen.

Berücksichtige:

- Historische Profil-URLs.
- Bestehende Matchreferenzen.
- Bestehende administrative Referenzen.
- Audit-Einträge.
- Profilverweise.
- Schutz vor Identitätsmissbrauch.

Frühere Benutzernamen dürfen nicht unmittelbar unkontrolliert durch andere Benutzer übernommen werden.

Definiere eine dokumentierte Reservierungs- beziehungsweise Wiederverwendungsstrategie.

Historische Profilverweise dürfen nicht plötzlich auf ein fremdes Konto zeigen.

Respektiere bei alten Profil-URLs dieselben Datenschutzregeln wie bei aktuellen Profilen.

## 6. Benutzername-Wechsel und Sitzungen

Überprüfe:

- Anmeldung nach Namensänderung.
- Bestehende Sitzungen.
- Session-Snapshots.
- Dashboard.
- Navigation.
- Eigenes Profil.
- Öffentliches Profil.
- Matchoberfläche.
- Administrative Benutzeransicht.

Veraltete Anzeigenamen und Login-Namen dürfen nicht dauerhaft durch alte Session-Daten angezeigt werden.

Privilegierte Konten müssen weiterhin sämtliche erforderlichen 2FA-Regeln erfüllen.

## 7. Sicherer E-Mail-Wechsel

Implementiere einen vollständigen E-Mail-Änderungsprozess.

Anforderungen:

- Eingabe der neuen E-Mail-Adresse.
- Erneute Passwortbestätigung.
- Erforderliche 2FA bei privilegierten Konten.
- Serverseitige Normalisierung.
- Gültigkeitsprüfung.
- Eindeutigkeitsprüfung.
- Schutz vor gleichzeitig konkurrierenden Änderungen.
- Ausstehende E-Mail-Änderung.
- Verifikation der neuen Adresse.
- Begrenzte Token-Gültigkeit.
- Sichere Token-Generierung.
- Gehashte Tokens.
- Einmalige Verwendung.
- Kontrollierter erneuter Versand.
- Rate Limiting.
- Möglichkeit zum Abbrechen einer ausstehenden Änderung.

Die alte E-Mail-Adresse bleibt gültig, bis die neue Adresse erfolgreich bestätigt wurde.

## 8. Sicherheitsbenachrichtigungen

Sende über die vorhandene Mailarchitektur geeignete Benachrichtigungen:

- E-Mail-Änderung angefordert.
- Bestätigung an neue Adresse.
- Erfolgreiche Änderung.
- Benachrichtigung an bisherige Adresse.

Verwende lokal Mailpit.

Keine externen kostenpflichtigen E-Mail-Dienste erforderlich.

Keine Offenlegung vertraulicher Tokens in Logs.

## 9. Sitzungs- und Tokensicherheit

Überprüfe nach einer erfolgreichen E-Mail-Änderung:

- Sitzungsstatus.
- Bestehende Passwort-Reset-Tokens.
- Alte Verifikationstokens.
- Ausstehende E-Mail-Änderungen.
- Privilegierte 2FA-Sitzungen.
- Kontosperrung.
- Anmeldeberechtigungen.

Verhindere, dass alte Sicherheitslinks eine inzwischen geänderte Kontoidentität unkontrolliert beeinflussen können.

Verwende eine dokumentierte sichere Widerrufsstrategie.

## 10. Kontosicherheitsoberfläche

Erweitere die bestehende Einstellungsoberfläche.

Bereiche:

- Benutzername.
- E-Mail-Adresse.
- Passwort.
- Sitzungen.
- Zwei-Faktor-Authentifizierung bei vorgesehenen Konten.
- Ausstehende Kontoänderungen.
- Persönliche Sicherheitsaktionen.

Anforderungen:

- Einheitliches MINDCLASH-Design.
- Verständliche Formularbeschriftungen.
- Eingabevalidierung.
- Ladezustände.
- Erfolgsmeldungen.
- Fehlerzustände.
- Responsive Darstellung.
- Tastaturbedienung.
- Sichtbare Fokuszustände.
- Sichere Bestätigungsdialoge.

Keine funktionslosen Schaltflächen.

## 11. Bestehende Profilfunktionen

Überprüfe vollständig:

- Eigenes Profil.
- Öffentliches Profil.
- Anzeigename.
- Benutzername.
- Profilbeschreibung.
- Beitrittsdatum.
- Profilvorschau.
- Profilvollständigkeit.
- 24 Standardavatare.
- 24 Standardbanner.
- Neun kontrollierte Profilakzente.
- Wissenspass.
- Wissenssignatur.
- Persönliche Interessen.
- Favoriten.
- Themen-Loadout.

Der Wissenspass soll bis zu sechs bevorzugte Wissenswelten darstellen.

Das Themen-Loadout unterstützt bis zu fünf Wissenswelten.

Keine erfundenen XP-, Rang- oder Kompetenzwerte.

Behebe tatsächliche verbleibende Funktionsfehler.

## 12. Datenschutz und öffentliches Profil

Prüfe sämtliche öffentlichen und privaten Profilfelder.

Verbindliche Anforderungen:

- Serverseitige öffentliche Projektion.
- Keine öffentlich sichtbare E-Mail-Adresse.
- Keine Sicherheitsinformationen.
- Keine Sitzungstokens.
- Keine privaten Interessen ohne Freigabe.
- Keine privaten Trainingsdaten ohne Freigabe.
- Keine unberechtigten Profiländerungen.
- Korrekte Behandlung privater Profile.
- Korrekte Behandlung gelöschter oder gesperrter Konten.
- Öffentliche Vorschau verwendet dieselben Regeln wie das tatsächliche öffentliche Profil.

Prüfe mit mindestens zwei unterschiedlichen Benutzerkonten.

## 13. Kontogebundene Einstellungen

Überprüfe die serverseitige Speicherung von:

- Profil.
- Interessen.
- Favoriten.
- Loadouts.
- Privatsphäre.
- Sprache.
- Eigenen Trainingsvorlagen.

Die in Task 19.2 bereits implementierte Vorlagensynchronisierung muss erhalten bleiben.

Prüfe die Verwendung desselben Kontos in zwei voneinander unabhängigen Browserkontexten.

Verhindere Datenvermischung zwischen unterschiedlichen Benutzerkonten.

Überprüfe Versionskonflikte bei parallelen Änderungen.

Gerätebezogene Grafik-, Audio- und Animationseinstellungen dürfen weiterhin lokal gespeichert bleiben.

## 14. Persönlicher Datenexport

Überprüfe sämtliche vorhandenen personenbezogenen Anwendungsmodelle.

Der eigene Export soll alle dafür vorgesehenen persönlichen Daten nachvollziehbar enthalten.

Insbesondere:

- Kontodaten.
- Profildaten.
- Einstellungen.
- Interessen.
- Favoriten.
- Loadouts.
- Trainingsvorlagen.
- Eigene Matchteilnahmen.
- Eigene Matchresultate.
- Eigene Einzelantworten.
- Eigene Trainingsstatistiken.
- Geeignete persönliche Änderungshistorien.

Verwende vorhandene Exportverträge.

Der Export darf keine fremden personenbezogenen Daten enthalten.

Insbesondere niemals exportieren:

- Passwort-Hashes.
- Sitzungstokens.
- Passwort-Reset-Tokens.
- TOTP-Geheimnisse.
- Recovery-Code-Hashes.
- Vertrauliche administrative Notizen.
- Vollständige private Fragen- und Lösungskataloge.

Die bereits erfolgte Exporterweiterung aus Task 19.2 muss erhalten bleiben.

## 15. Kontolöschung und Anonymisierung

Prüfe den vollständigen vorhandenen Löschablauf.

Anforderungen:

- Erneute Passwortbestätigung.
- Ausdrückliche Bestätigung.
- Erforderlicher Sicherheitsnachweis bei privilegierten Konten.
- Serverseitige Autorisierung.
- Sitzungswiderruf.
- Ungültigmachen ausstehender Sicherheitstokens.
- Entfernung beziehungsweise Anonymisierung personenbezogener Daten.
- Entfernung persönlicher Einstellungen.
- Entfernung persönlicher Trainingsvorlagen.
- Entfernung von 2FA-Geheimnissen.
- Entfernung von Recovery-Code-Daten.
- Kontrollierter Umgang mit früheren Benutzernamen.
- Erhalt notwendiger historischer Matchintegrität.
- Schutz vor Löschung fremder Konten.
- Schutz des letzten Administrators.

Historische Matchresultate anderer Teilnehmer dürfen nicht beschädigt werden.

Prüfe insbesondere die neue SecondFactor-Tabelle und sämtliche seit Task 12 ergänzten personenbezogenen Datenmodelle.

## 16. Individuelle Profilmedien

Individuelle Avatar- und Banner-Uploads waren ursprünglich als optionale beziehungsweise speicherabhängige Erweiterung vorgesehen.

Prüfe die sichere technische Machbarkeit.

Falls eine vollständige sichere lokale Umsetzung innerhalb des vorhandenen Systems sinnvoll möglich ist, verwende:

- JPEG.
- PNG.
- WebP.
- Begrenzte Dateigrösse.
- Begrenzte Bilddimensionen.
- Tatsächliche Bilddekodierung.
- Sichere Neukodierung.
- Metadatenentfernung.
- Autorisierte Speicherung.
- Zugriffskontrolle.
- Löschstrategie.
- Konfigurierbare Speicherabstraktion.

Keine SVG-Benutzeruploads.

Keine unsichere provisorische Dateispeicherung.

Falls notwendige Voraussetzungen fehlen, kennzeichne die Funktion als OPTIONAL_DEFERRED.

Die vollständig funktionierenden Standardavatare und Banner bleiben verbindlich.

## 17. Datenbankmigrationen

Erstelle die tatsächlich erforderlichen neuen Migrationen.

Mögliche zusätzliche Modelle:

- Benutzername-Historie.
- Ausstehende E-Mail-Änderung.
- Sichere Änderungstokens.

Verwende vorhandene Modelle, sofern diese geeignet sind.

Erhalte bestehende:

- Konten.
- Profile.
- Sitzungen.
- Rollen.
- Administrator-2FA.
- Recovery-Daten.
- Fragen.
- Matches.
- Trainingsstatistiken.
- Trainingsvorlagen.

Teste eine frische Datenbank und ein Upgrade vom vorherigen Task-19.2-A-Stand.

Keine destruktiven Resets.

## 18. Unit- und Integrationstests

Teste mindestens:

### Benutzername

- Gültige Änderung.
- Ungültiger Name.
- Bereits verwendeter Name.
- Reservierter Name.
- Falsches Passwort.
- Gleichzeitige konkurrierende Änderungen.
- Historische Profil-URL.
- Anmeldung nach Änderung.
- Datenschutz nach Änderung.

### E-Mail

- Gültige Änderung.
- Ungültige Adresse.
- Bereits verwendete Adresse.
- Falsches Passwort.
- Ausstehende Änderung.
- Gültiger Bestätigungstoken.
- Abgelaufener Token.
- Verbrauchter Token.
- Abgebrochene Änderung.
- Erneuter Versand.
- Konkurrierende Änderungen.
- Sicherheitsbenachrichtigungen.
- Sitzungswiderruf entsprechend der dokumentierten Regel.

### Datenschutz

- Fremder Profilzugriff.
- Private Profilfelder.
- Fremder Datenexport.
- Eigener Datenexport.
- Keine vertraulichen Sicherheitsdaten im Export.
- Kontolöschung.
- Anonymisierung.
- Historische Matchintegrität.
- Schutz des letzten Administrators.

### Regression

- Bestehende Anmeldung.
- Bestehende Passwort-Wiederherstellung.
- Bestehende Administrator-2FA.
- Bestehendes Recovery-System.
- Bestehende Trainingsvorlagen.
- Bestehende Trainingsstatistiken.

## 19. Browser-End-to-End-Abnahme

Führe mit isolierten Testkonten mindestens folgende vollständige Abläufe aus:

A. Benutzername ändern, abmelden, mit neuem Namen anmelden, Profil prüfen.

B. E-Mail-Änderung anfordern, Mailpit-Bestätigung durchführen und neue Adresse prüfen.

C. Profilindividualisierung speichern und in zweiter unabhängiger Anmeldung überprüfen.

D. Öffentliche und private Profilinformationen mit zwei Konten überprüfen.

E. Persönlichen Datenexport erstellen und dessen tatsächlichen Inhalt prüfen.

F. Testkonto löschen und historische Matchintegrität überprüfen.

G. Privilegiertes Konto mit 2FA verwenden und sicherheitskritische Änderungen prüfen.

Prüfe Chromium vollständig sowie Firefox und WebKit entsprechend der vorhandenen Testinfrastruktur.

Verwende niemals die persönlichen Zugangsdaten des Projektinhabers für automatisierte Tests.

## 20. Technische Regression

Führe die relevanten bestehenden Prüfungen aus:

- Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- Authentifizierungsintegration.
- Profilintegration.
- Datenbankmigrationen.
- Datenschutztests.
- Administrator-2FA.
- Recovery-Tests.
- Browser-End-to-End-Tests.
- Trainingsregression.
- Dependency-Audit.

Behebe tatsächliche Fehler.

Dokumentiere erfolgreiche und fehlgeschlagene Prüfläufe getrennt.

## 21. Verbindliche Abnahme

Task 19.2-B gilt technisch als abgeschlossen, wenn:

- Benutzername sicher geändert werden kann.
- E-Mail sicher geändert werden kann.
- Historische Identitäten korrekt behandelt werden.
- Lokale Mailbestätigung funktioniert.
- Kontosicherheit erhalten bleibt.
- Administrator-2FA weiterhin funktioniert.
- Profilfunktionen zuverlässig funktionieren.
- Kontogebundene Einstellungen synchronisiert werden.
- Persönlicher Datenexport vollständig überprüft wurde.
- Kontolöschung sämtliche relevanten Daten berücksichtigt.
- Historische Matchintegrität erhalten bleibt.
- Relevante automatisierte Tests bestehen.
- Notwendige Migrationen erfolgreich getestet wurden.
- Sämtliche Änderungen auf GitHub gesichert wurden.

Optionale individuelle Medienuploads dürfen begründet verschoben werden.

Externe Produktionsprüfungen bleiben separat dokumentiert.

## 22. Dokumentation und GitHub

Aktualisiere:

- docs/requirements/TASK_12.md
- docs/requirements/REQUIREMENTS_MATRIX.md
- docs/acceptance/TASK_12.md
- docs/acceptance/TASK_19_2_RESUME.md
- docs/acceptance/TASK_19_2_EXECUTION_PLAN.md
- docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md
- Relevante Profil- und Sicherheitsdokumentation.

Erstelle:

docs/acceptance/TASK_19_2_B.md

Archiviere diesen vollständigen Entwicklungsauftrag unter:

docs/requirements/sources/TASK_19_2_B_WORK_ORDER.md

Committe sämtliche Produktänderungen auf dem aktuellen gemeinsamen Entwicklungsbranch.

Pushe die Änderungen tatsächlich auf GitHub.

Verifiziere den Remote-Commit.

Keine GitHub Actions ausführen.

## 23. Abschlussbericht

Berichte:

- Umgesetzte Funktionen.
- Benutzername-Wechsel.
- E-Mail-Wechsel.
- Historische Profilreferenzen.
- Datenexport.
- Kontolöschung.
- Profilindividualisierung.
- Kontogebundene Einstellungen.
- Neue Migrationen.
- Tatsächliche Testergebnisse.
- Sicherheitsprüfungen.
- Optionale verschobene Funktionen.
- Verbleibende externe Voraussetzungen.
- Status von T19.2-17 und T12-009.
- Tatsächlicher Task-12-Abnahmestatus.
- Neuer GitHub-Commit.
- Tatsächlicher Push-Status.

Beginne nicht mit Task 19.2-C.

Bearbeite keine Fragenpakete.

Beginne nicht mit Task 20.

Beende diesen Auftrag nach vollständiger technischer Fertigstellung und erfolgreicher Abnahme der unabhängig lösbaren Profil- und Kontofunktionen.
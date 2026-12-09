# MINDCLASH – TASK 19.2-A
# ADMINISTRATOR-2FA, RECOVERY UND SICHERER ERSTZUGANG

## Ausgangsstand

Produktrepository:
https://github.com/Philip222111/crazyquizbro

Entwicklungsbranch:
docs/requirements-01-19

Letzter bestätigter Commit:
ec5a70b

Lies:

- AGENTS.md
- docs/acceptance/TASK_19_2_RESUME.md
- docs/requirements/TASK_11.md
- docs/requirements/TASK_13.md
- docs/requirements/REQUIREMENTS_MATRIX.md

Bearbeite ausschliesslich die Anforderungen T13-009 und T19.2-19 sowie die unmittelbar damit verbundenen Sicherheits- und Erstzugangsvoraussetzungen.

Beginne keine anderen Arbeitspakete.

Erstelle keinen weiteren allgemeinen Projekt-Review.

## 1. Verpflichtende Administrator-2FA implementieren

Entwickle eine vollständige sichere Zwei-Faktor-Authentifizierung für privilegierte Konten innerhalb der bestehenden Authentifizierungsarchitektur.

Anforderungen:

- Etabliertes TOTP-Verfahren.
- Sichere Einrichtung.
- Erneute Passwortbestätigung vor der Einrichtung.
- QR-Code beziehungsweise geeignete manuelle Einrichtung.
- Bestätigung des ersten gültigen TOTP-Codes.
- Verschlüsselte Speicherung des TOTP-Geheimnisses.
- Keine Geheimnisse im Klartext in Logs oder API-Antworten ausserhalb der notwendigen Einrichtungsphase.
- Serverseitige Prüfung.
- Schutz vor wiederholter Verwendung bereits akzeptierter Codes.
- Schutz vor Brute Force.
- Privilegierte Sitzungsprüfung.
- Sichere Sitzungswiderrufe.
- Audit sicherheitsrelevanter Aktionen.

Geschützte administrative Funktionen dürfen ohne erforderliche 2FA-Bestätigung nicht zugänglich sein.

Prüfe sämtliche administrativen REST-Endpunkte und gegebenenfalls betroffene WebSocket-Berechtigungen.

## 2. Recovery-System

Implementiere:

- Sicher erzeugte Wiederherstellungscodes.
- Ausschliesslich gehashte Speicherung.
- Einmalige Verwendung.
- Sichere Neugenerierung.
- Ungültigmachen vorheriger Codes.
- Serverseitige Validierung.
- Kontrollierten Wiederherstellungsprozess.
- Schutz vor administrativer Aussperrung.

Keine hartcodierten Wiederherstellungscodes.

Keine Umgehung der 2FA in regulären Umgebungen.

## 3. Benutzeroberfläche

Implementiere die vollständige erforderliche Kontosicherheitsoberfläche:

- 2FA einrichten.
- Einrichtung bestätigen.
- TOTP-Code eingeben.
- Recovery-Codes einmalig anzeigen.
- Recovery-Code verwenden.
- Recovery-Codes erneuern.
- Verständliche Fehlerzustände.
- Ladezustände.
- Responsive Darstellung.
- Tastaturbedienung.

Verwende das bestehende MINDCLASH-Designsystem.

## 4. Datenbankmigration

Erstelle sämtliche tatsächlich erforderlichen nicht destruktiven Migrationen.

Erhalte bestehende Benutzer, Profile, Sitzungen und Matchdaten.

Teste eine neue Datenbank sowie ein Upgrade einer vorhandenen Datenbank.

## 5. Lokaler administrativer Erstzugang

Der Projektinhaber hat folgenden lokalen Benutzernamen angegeben:

mindclashadmin

Lokale Entwicklungs-E-Mail:

mindclashadmin@mindclash.test

Das Konto ist laut letztem Bericht registriert, aber noch nicht bestätigt. Die aktuelle Rolle lautet PLAYER.

Verwende den vorhandenen sicheren Bootstrap-Mechanismus.

Überprüfe dessen tatsächliche Voraussetzungen.

Der Projektinhaber übernimmt die persönliche Mailpit-Bestätigung und setzt sein eigenes Passwort.

Stelle dafür die reguläre lokale Entwicklungsumgebung bereit und gib ihm die tatsächlich erreichbaren URLs.

Falls eine Ausführungsrichtlinie eine Aktion blockiert, respektiere diese Blockade.

Keine Umgehung der Ausführungsrichtlinie.

Keine manuelle Manipulation des Verifikationsstatus.

Keine unautorisierte direkte Rollenänderung in der Datenbank.

Keine Ausgabe von Passwörtern, TOTP-Geheimnissen oder Recovery-Codes im Chat.

Bereite sämtliche unabhängig möglichen technischen Arbeiten vollständig vor.

## 6. Automatisierte Tests

Prüfe mindestens:

- 2FA-Einrichtung.
- Erfolgreiche Bestätigung.
- Falscher TOTP-Code.
- Abgelaufener TOTP-Code.
- Wiederverwendung eines Codes.
- Brute-Force-Schutz.
- Gültiger Recovery-Code.
- Verbrauchter Recovery-Code.
- Neugenerierung.
- Zugriff auf administrative Funktionen ohne 2FA.
- Zugriff mit bestätigter 2FA.
- Sitzungswiderruf.
- Rollenänderungen.
- Schutz des letzten Administrators.
- Bootstrap mit ungültiger Konto-ID.
- Bootstrap mit unbestätigtem Konto.
- Schutz fremder Konten.
- Datenbankmigrationen.

Führe einen vollständigen automatisierten Browserablauf mit geeigneten isolierten Testkonten und tatsächlicher TOTP-Validierung durch.

Keine produktiven Sicherheits-Ausnahmen für Tests.

## 7. Regression

Führe sämtliche für diese Änderung relevanten Prüfungen aus:

- Build.
- Typecheck.
- ESLint.
- Authentifizierungstests.
- Administrationstests.
- Datenbanktests.
- Sicherheitstests.
- Browser-End-to-End-Tests.
- Dependency-Audit.

Behebe tatsächliche Fehler und wiederhole die betroffenen Prüfungen.

## 8. Abschluss

Aktualisiere die betroffenen Anforderungen in der zentralen Abnahmematrix.

Erstelle:

docs/acceptance/TASK_19_2_A.md

Dokumentiere:

- Tatsächlich implementierte Funktionen.
- Geänderte Dateien.
- Neue Migrationen.
- Testergebnisse.
- Verbleibende konkrete Einschränkungen.
- Status der Anforderungen T13-009 und T19.2-19.
- Status des lokalen administrativen Erstzugangs.
- Eventuell noch notwendige Aktionen des Projektinhabers.

Committe und pushe sämtliche Produktänderungen auf GitHub.

Verifiziere den tatsächlichen Remote-Stand.

Keine GitHub Actions ausführen.

Bearbeite keine Fragenpakete.

Beginne weder Task 19.2-B noch Task 20.

Beende diesen Auftrag erst nach vollständiger Bearbeitung der unabhängig lösbaren 2FA- und Recovery-Anforderungen.

Ziel dieses Arbeitspakets ist eine vollständig implementierte und erfolgreich getestete Sicherheitsfunktion, nicht eine weitere Dokumentation darüber, dass sie noch fehlt.
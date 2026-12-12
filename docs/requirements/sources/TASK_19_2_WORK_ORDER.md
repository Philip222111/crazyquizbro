# MINDCLASH – TASK 19.2
# FINAL GREEN UPDATE
# VOLLSTÄNDIGE FERTIGSTELLUNG UND VERBINDLICHE ABNAHME ALLER TASKS 01–19

## 1. Oberstes Ziel

Meine höchste Priorität ist, dass sämtliche bisher vorgesehenen Funktionen bis einschliesslich Task 19 vollständig implementiert, tatsächlich nutzbar, stabil und erfolgreich geprüft sind.

Ich möchte nicht lediglich einen weiteren Review-Bericht.

Ich möchte tatsächliche Fehlerbehebungen, vollständige Implementierungen und erfolgreiche Funktionsabnahmen.

Arbeite sämtliche bisherigen roten und gelben Anforderungen ab.

Beginne unter keinen Umständen mit Task 20 oder späteren Haupttasks.

## 2. Repository-Zugriff

Beide GitHub-Repositories wurden eingerichtet und ihre Lese- und Schreibberechtigungen erfolgreich überprüft.

### Öffentliches Produktrepository

https://github.com/Philip222111/crazyquizbro

Aktueller Entwicklungsbranch:

docs/requirements-01-19

Zuletzt bestätigter Commit:

af1bb48a7c3a7d9490b8c6eb7194e52d623b0d6a

### Privates Content-Repository

https://github.com/Philip222111/mindclash-content

Branch:

main

Zuletzt bestätigter Commit:

c698a2f85691d91420f40b070138e75bf8bdd293

Darin befinden sich die bisherigen 344 Fragenentwürfe inklusive Lösungen, Quellen, Metadaten und vollständiger Content-Historie.

Du benötigst kein weiteres Repository.

Verwende beide bestehenden Repositories eigenständig.

Prüfe vor Arbeitsbeginn deren tatsächlich neuesten Stand.

Das Content-Repository muss privat bleiben.

## 3. Geräteunabhängigkeit

Ich möchte von verschiedenen Laptops und sowohl mit Codex Local als auch Codex Cloud weiterarbeiten können.

Alle notwendigen Produktänderungen und privaten Content-Änderungen müssen deshalb regelmässig in den jeweils richtigen GitHub-Repositories gesichert werden.

Verwende keine hartcodierten gerätespezifischen Dateipfade.

Die Content-Repository-Adresse und der relative beziehungsweise konfigurierbare Speicherort müssen nachvollziehbar dokumentiert werden.

Falls das Content-Repository im aktuellen Arbeitsbereich fehlt, klone es über den autorisierten GitHub-Zugang.

Bevorzuge eine Ordnerstruktur mit beiden Repositories nebeneinander.

Keine privaten Zugangsdaten im Quellcode.

Keine produktiven Fragenlösungen im öffentlichen Repository.

## 4. Verbindliche Anforderungsgrundlage

Lies zuerst vollständig:

- AGENTS.md
- ROADMAP.md
- PROGRESS.md
- KNOWN_ISSUES.md
- TEST_REPORT.md
- ARCHITECTURE.md
- docs/PROJECT_REVIEW_TASK_19.md
- docs/PROJECT_STABILIZATION_TASK_19_1.md
- docs/requirements/README.md
- docs/requirements/MASTER_REQUIREMENTS.md
- docs/requirements/REQUIREMENTS_MATRIX.md
- docs/requirements/TASK_01.md bis TASK_19.md
- Sämtliche relevanten Detailmatrizen.
- Sämtliche archivierten Originalaufträge unter docs/requirements/sources/.

Die Tasks 15–19 besitzen vollständige archivierte Originalaufträge.

Die Tasks 01–14 besitzen teilweise rekonstruierte Anforderungen.

Die nachfolgenden konkreten Anforderungen dieses Auftrags ergänzen und bestätigen die Arbeitsgrundlage für die jetzige Fertigstellung.

Bewahre die Herkunft ursprünglicher und nachträglich ergänzter Anforderungen.

Erfinde keine angeblichen historischen Originalanforderungen.

## 5. Arbeitsmethode

Arbeite systematisch anhand jeder einzelnen Anforderungs-ID.

Verwende folgende Statuswerte:

- PASS – vollständig implementiert und erfolgreich geprüft.
- FAIL – fehlerhaft.
- PARTIAL – teilweise implementiert.
- NOT_VERIFIED – nicht ausreichend geprüft.
- BLOCKED_EXTERNAL – konkrete externe Voraussetzung fehlt.
- OPTIONAL_DEFERRED – begründet verschobene optionale Funktion.
- PLANNED_LATER – ausdrücklich für spätere Haupttasks vorgesehen.

Bearbeite sämtliche FAIL-, PARTIAL- und NOT_VERIFIED-Einträge innerhalb des verpflichtenden bisherigen Aufgabenbereichs.

Ein roter oder gelber Eintrag darf nicht einfach durch Änderung der Dokumentation grün werden.

Jede Statusverbesserung benötigt tatsächliche Implementierungs- und Prüfnachweise.

## 6. Priorisierung

Arbeite in folgender Reihenfolge:

1. Kritische Sicherheits- und Datenintegritätsprobleme.
2. Blockierende Funktionsfehler.
3. Fehlender Fragenbestand und reguläre Spielbarkeit.
4. Unvollständige Benutzer- und Administrationsfunktionen.
5. Fehlende Game-, Scoring- und Trainingsfunktionen.
6. Design- und Bedienungsfehler.
7. Performance und Barrierefreiheit.
8. Vollständige Regressionstests.
9. Repository-Integration.
10. Verbindliche Gesamtfunktionsabnahme.

Erstelle vor Beginn einen dauerhaft gespeicherten Arbeitsplan:

docs/acceptance/TASK_19_2_EXECUTION_PLAN.md

Aktualisiere ihn nach jedem abgeschlossenen Arbeitspaket.

---

# ARBEITSPAKET A – TECHNISCHE GRUNDLAGEN TASKS 01–05

## 7. Projektfundament

Überprüfe und korrigiere:

- pnpm-Monorepo.
- React.
- TypeScript.
- Vite.
- NestJS.
- Shared-Package.
- Frozen-Lockfile-Installation.
- Clean Build.
- Entwicklungsstart.
- Produktionsbuild.
- Typecheck.
- ESLint.
- Gemeinsame API-Verträge.
- Tatsächliche Frontend-Backend-Kommunikation.

Ein neuer Checkout muss reproduzierbar eingerichtet und gebaut werden können.

Verwende keine zufällig vorhandenen alten Dist-Dateien.

## 8. Datenbank

Überprüfe:

- PostgreSQL.
- Prisma.
- Sämtliche vorhandenen Migrationen.
- Neue Datenbankinstallation.
- Upgrade einer bestehenden Datenbank.
- Wiederholbare Seeds.
- Fremdschlüssel.
- Constraints.
- Indizes.
- Benutzer.
- Profile.
- Kategorien.
- Fragen.
- Matchdaten.
- Score-Daten.
- Bot-Daten.
- Trainingsstatistiken.

Erhalte sämtliche vorhandenen Daten.

Keine destruktiven Migrationen.

Kein prisma migrate reset.

Die zuletzt vorhandenen 14 Migrationen wurden bereits lokal erfolgreich angewendet.

Auf neuen Geräten muss die tatsächliche Entwicklungsdatenbank erneut eingerichtet beziehungsweise migriert werden.

## 9. Backend und Redis

Überprüfe:

- Versionierte REST API.
- DTO-Validierung.
- Fehlerverträge.
- Logging.
- Request-Korrelation.
- CORS.
- CSRF.
- Rate Limits.
- Redis-gestütztes gemeinsames HTTP-Limit.
- Health.
- Liveness.
- Readiness.
- Swagger/OpenAPI.
- Kategorien-API.
- Geschützten internen Fragenservice.
- Socket.IO.
- Mehrinstanzbetrieb.
- Raumisolation.
- Wiederverbindung.
- Redis-Ausfallbehandlung.

Prüfe die bereits korrigierten Redis-LF- und Build-Probleme.

Behebe verbleibende reproduzierbare Fehler.

## 10. Testarchitektur

Vollständige Prüfung der vorhandenen:

- Unit-Tests.
- Integrationstests.
- API-Tests.
- Datenbanktests.
- Komponentenprüfungen.
- Browser-End-to-End-Tests.
- Coverage.
- Accessibility-Tests.
- Dependency-Audits.
- GitHub-Actions-Konfiguration.

Die ursprüngliche Task-05-Spezifikation ist nicht vollständig verfügbar.

Verwende deshalb die Anforderungen aus der vorhandenen Task-05-Dokumentation, Task 07.1 und diesem Auftrag.

Keine zweite unnötige Testarchitektur.

Keine Entfernung sinnvoller Tests.

Keine Abschwächung bestehender Testanforderungen.

---

# ARBEITSPAKET B – DESIGN UND BENUTZEROBERFLÄCHE TASKS 06–10

## 11. Designsystem

Erhalte das futuristische MINDCLASH-Design.

Prüfe:

- Branding.
- Logo.
- Favicon.
- Zentrale Design-Tokens.
- Farbpalette.
- Typografie.
- Abstände.
- Buttons.
- Karten.
- Eingabefelder.
- Dialoge.
- Tooltips.
- Statusanzeigen.
- Gaming-Komponenten.
- Ladezustände.
- Fehlerzustände.
- Responsive Darstellung.
- Reduced Motion.
- Sämtliche 24 Wissenswelt-Themes.
- Neun vorhandene Rangembleme.

Behebe visuelle Inkonsistenzen.

Keine vollständige Neugestaltung ohne nachgewiesenen Grund.

## 12. Navigation und Dashboard

Überprüfe sämtliche vorhandenen Routen und Benutzerabläufe.

Insbesondere:

- Desktop-Sidebar.
- Tablet-Navigation.
- Mobile Bottom-Navigation.
- Direkte URL-Aufrufe.
- Browser-History.
- Aktive Navigation.
- Fehlerseiten.
- Authentifizierungszustände.
- Dashboard.
- Tatsächliche Profilanzeige.
- Gastansicht.
- Spielmodusübersicht.
- Trainings-Schnellstart.
- Tatsächliche Wissenswelten.
- Letztes Training.
- Wiederholungsaktionen.
- Systemstatus.

Entferne irreführende aktive Platzhalter.

Zukünftige Spielmodi müssen weiterhin eindeutig als geplant gekennzeichnet bleiben.

Keine erfundenen Spielerzahlen, Ränge, XP oder Aktivitäten.

## 13. Wissensuniversum

Sämtliche bisherigen Funktionen müssen tatsächlich funktionieren:

- 24 Hauptwissenswelten.
- Sämtliche vorhandenen Unterkategorien.
- Interaktive Wissensgalaxie.
- Kartenansicht.
- Listenansicht.
- Suche.
- Filter.
- Zoom.
- Pan.
- Ansicht zurücksetzen.
- Kategorieauswahl.
- Kategorie-Details.
- Unterkategorien.
- Wissenskompass.
- Roulette.
- Favoriten.
- Themen-Loadout bis fünf Wissenswelten.
- Vergleich bis drei Wissenswelten.
- Touch-Bedienung.
- Tastaturbedienung.
- Kontogebundene Speicherung.
- Direkter Einstieg in Kategorietraining.

Keine künstlichen Wissenskompetenzwerte.

## 14. Responsivität, Audio und Animationen

Überprüfe sämtliche bisherigen Oberflächen auf Desktop, Tablet und Smartphone.

Behebe:

- Überlappungen.
- Abgeschnittene Texte.
- Horizontales Overflow.
- Nicht erreichbare Schaltflächen.
- Unlesbare Farben.
- Unvollständige Formulare.
- Fehlerhafte Dialoge.
- Blockierende Animationen.
- Unkontrollierte Soundeffekte.

Prüfe die zentrale Audioarchitektur:

- Master-Lautstärke.
- Musiklautstärke.
- Effektlautstärke.
- UI-Lautstärke.
- Stummschaltung.
- Autoplay-Regeln.

Prüfe Grafikqualität, Partikel, Leuchten und Reduced Motion.

Verwende nur eigene oder eindeutig lizenzierte Audioinhalte.

## 15. Performance

Der zuletzt dokumentierte mobile Dashboard-LCP-Median betrug 5'144 ms unter den angegebenen Laborbedingungen.

Untersuche die tatsächliche Ursache.

Verbessere insbesondere:

- Initiale Ladezeit.
- JavaScript-Bundle.
- Unnötige Initialisierung.
- Rendering.
- API-Abfragen.
- Wissensgalaxie.
- Match-Timer.
- Matchanimationen.

Angestrebte Zwischenwerte:

- LCP maximal ungefähr 2,5 Sekunden.
- CLS maximal 0,1.
- INP maximal 200 ms.

Dokumentiere vergleichbare Vorher-Nachher-Messungen.

Unterscheide Labordaten von realen Felddaten.

Keine erfundenen Messergebnisse.

---

# ARBEITSPAKET C – AUTHENTIFIZIERUNG UND SPIELERPROFILE

## 16. Task 11 – Authentifizierung

Sämtliche folgenden Funktionen müssen lokal tatsächlich nutzbar sein:

- Registrierung.
- Eindeutige Benutzernamen.
- Eindeutige E-Mail-Adressen.
- Sichere Passwortspeicherung.
- Anmeldung.
- Abmeldung.
- Abmeldung aller Sitzungen.
- E-Mail-Bestätigung.
- Erneuter Bestätigungsversand.
- Passwort vergessen.
- Passwort zurücksetzen.
- Passwort ändern.
- Sitzungsübersicht.
- Sitzungswiderruf.
- Kontosperrung.
- Rollen USER, MODERATOR und ADMIN.

Überprüfe sichere Cookies, CSRF, CORS, Origin-Prüfungen, Rate Limits und einmalig verwendbare Tokens.

Teste sämtliche E-Mail-Abläufe über die bestehende lokale Mailpit-Infrastruktur.

Externe SMTP-Zustellung und tatsächliches Produktions-HTTPS sind separat zu prüfen.

## 17. Task 12 – Vollständige Spielerprofile

Die folgenden Anforderungen sind ausdrücklich zu überprüfen und bei fehlender Umsetzung nachzuholen.

### Eigenes Profil

- Eigene Profilseite.
- Anzeigename.
- Benutzername.
- Avatar.
- Profilbanner.
- Akzentfarbe.
- Persönliche Beschreibung.
- Beitrittsdatum.
- Profilbearbeitung.
- Öffentliche Profilvorschau.
- Profilvollständigkeit.
- Wissenspass.
- Wissenssignatur.

### Öffentliches Profil

- Öffentliche Profilroute.
- Serverseitige Datenschutzprüfung.
- Ausschliesslich freigegebene Informationen.
- Keine öffentlich sichtbaren E-Mail-Adressen.
- Keine internen Sicherheitseinstellungen.
- Korrekte Behandlung privater, gesperrter und gelöschter Konten.

### Individualisierung

Mindestens:

- 24 eigene Standardavatare.
- 24 eigene Standardbanner.
- Neun kontrollierte Profilakzente.

Sämtliche Auswahlfunktionen müssen Vorschau, Speichern, Wiederherstellung nach Reload und serverseitige Validierung unterstützen.

Avatar, Anzeigename und geeignete Profilinformationen müssen konsistent in Dashboard, Navigation und Matchoberfläche verwendet werden.

### Wissenspass

Bis zu sechs bevorzugte Hauptwissenswelten.

Die Darstellung basiert auf tatsächlichen gespeicherten Interessen.

Keine erfundene Wissenskompetenz.

### Einstellungen

Kontogebundene Einstellungen müssen serverseitig gespeichert werden.

Dazu gehören insbesondere:

- Profil.
- Privatsphäre.
- Interessen.
- Favoriten.
- Themen-Loadout.
- Unterstützte Kontosprache.

Gerätebezogene Grafik-, Audio- und Animationseinstellungen dürfen lokal gespeichert bleiben.

Verhindere Datenvermischung zwischen Benutzerkonten.

Prüfe Änderungen auf mehreren Geräten.

### Benutzername ändern

Implementiere als ergänzendes Ziel dieses Fertigstellungsauftrags einen sicheren Benutzernamenwechsel.

Berücksichtige:

- Erneute Authentifizierung.
- Eindeutigkeit.
- Normalisierung.
- Reservierte Namen.
- Bestehende Profilreferenzen.
- Historische Profil-URLs.
- Schutz vor Wiederbelegung alter Identitäten.

### E-Mail-Adresse ändern

Implementiere einen sicheren vollständigen E-Mail-Wechsel.

Berücksichtige:

- Erneute Authentifizierung.
- Bestätigung der neuen Adresse.
- Eindeutigkeit.
- Ausstehende Änderungsanfragen.
- Ablaufzeiten.
- Benachrichtigung der alten Adresse.
- Sichere Tokenbehandlung.
- Sitzungs- und Kontosicherheit.

Teste den Ablauf vollständig über Mailpit.

### Individuelle Medien

Prüfe die bisher optionale Möglichkeit individueller Avatar- und Banner-Uploads.

Falls sicher und sinnvoll lokal umsetzbar:

- JPEG, PNG und WebP.
- Dateigrössenbegrenzung.
- Dimensionsbegrenzung.
- Tatsächliche Bilddekodierung.
- Sichere Neukodierung.
- Metadatenentfernung.
- Autorisierte Speicherung.
- Zugriffskontrolle.
- Löschstrategie.
- Konfigurierbare Speicherarchitektur.

Keine unsicheren SVG-Uploads.

Keine unsicheren Provisorien.

Falls notwendige Infrastruktur fehlt, dokumentiere den optionalen Status.

### Datenexport und Kontolöschung

- Vollständiger autorisierter Export eigener Anwendungsdaten.
- Berücksichtigung von Trainings- und Matchdaten.
- Keine fremden Daten.
- Keine Passwort-Hashes oder Sitzungstokens.
- Erneute Authentifizierung vor Kontolöschung.
- Ausdrückliche Bestätigung.
- Sitzungswiderruf.
- Anonymisierung personenbezogener historischer Daten.
- Erhalt notwendiger Matchintegrität.

---

# ARBEITSPAKET D – ADMINISTRATION UND SICHERHEIT

## 18. Task 13 – Administrationspanel

Prüfe und vervollständige:

- Admin-Dashboard.
- Benutzerverwaltung.
- Suche.
- Filter.
- Pagination.
- Kontosperrung.
- Zeitlich begrenzte Sperrung.
- Aufheben einer Sperrung.
- Sitzungswiderruf.
- Administrative Notizen.
- Rollen und Berechtigungen.
- Schutz des letzten Administrators.
- Sicherer Admin-Bootstrap.
- Kategorienverwaltung.
- Unterkategorien.
- Schutz vor Hierarchiezyklen.
- Aktivierung und Archivierung.
- Moderationsübersicht.
- Meldungen.
- Audit-Log.
- Systemstatus.
- Feature Flags.
- Wartungsmodus.
- Ankündigungen.

Sämtliche administrativen Aktionen müssen serverseitig abgesichert sein.

Die Frontend-Routenprüfung allein genügt nicht.

## 19. Verpflichtende Administrator-2FA

Implementiere die bisher offene Zwei-Faktor-Authentifizierung für privilegierte Konten als zusätzliches Fertigstellungsziel.

Verwende ein etabliertes Verfahren, beispielsweise TOTP.

Verbindliche Anforderungen:

- Sichere Einrichtung.
- Bestätigung der Einrichtung.
- Geeignete geschützte Geheimnisspeicherung.
- Einmalig verwendbare Recovery-Codes.
- Sichere Speicherung der Recovery-Codes.
- Schutz vor Brute Force.
- Schutz vor Wiederverwendung bereits akzeptierter Codes, soweit das Verfahren dies verlangt.
- Serverseitige 2FA-Prüfung.
- Schutz privilegierter Sitzungen.
- Kontrollierte Wiederherstellung.
- Schutz vor administrativer Aussperrung.
- Audit sicherheitsrelevanter Aktionen.

Ein privilegiertes Konto darf die geschützten Funktionen nicht ohne die erforderliche Bestätigung verwenden.

Keine unsicheren produktiven Ausnahmen.

Teste Einrichtung, gültige und ungültige Codes, Ablaufzeiten, Wiederverwendung, Recovery, Sitzungswiderruf und Rollenänderungen.

## 20. Sicherheitsprüfung

Überprüfe den vollständigen bisherigen Funktionsumfang auf:

- IDOR.
- XSS.
- Rollenmanipulation.
- Unberechtigten Profilzugriff.
- Unberechtigten Matchzugriff.
- Unsichere Importe.
- Unberechtigte Fragenveröffentlichung.
- Sitzungskompromittierung.
- Manipulierte Antwortzeiten.
- Doppelte Antworten.
- Doppelte Punktevergabe.
- Vorzeitige Fragenlösungen.
- Unkontrollierten Ressourcenverbrauch.

Behebe alle nachgewiesenen relevanten Probleme.

Keine Abschwächung der Sicherheit, um Tests erfolgreich zu machen.

---

# ARBEITSPAKET E – FRAGENVERWALTUNG UND PRIVATER CONTENT

## 21. Task 14 – Redaktionelle Fragenverwaltung

Überprüfe und vervollständige:

- Fragenübersicht.
- Suche.
- Filter.
- Pagination.
- Frage erstellen.
- Frage bearbeiten.
- Antwortoptionen.
- Antworterklärungen.
- Kategorien.
- Schwierigkeiten.
- Quellen.
- Tags.
- Zeitliche Gültigkeit.
- Vorschau.
- Qualitätsprüfung.
- Duplikaterkennung.
- Review-Workflow.
- Freigabe.
- Veröffentlichung.
- Archivierung.
- Versionshistorie.
- Revisionsvergleich.
- Wiederherstellung als Entwurf.
- Unveränderliche veröffentlichte Revisionen.
- JSON-Import.
- CSV-Import.
- Dry Run.
- Importvorschau.
- Wiederholbaren Import.
- Autorisierten Export.
- Content Coverage Matrix.
- Audit.

Die redaktionelle Architektur soll weiterhin sämtliche vorgesehenen 14 Fragetypen verwalten können:

1. Single Choice.
2. Multiple Choice.
3. True/False.
4. Freitext.
5. Numerische Antwort.
6. Schätzfrage.
7. Sortierfrage.
8. Zuordnungsfrage.
9. Lückentext.
10. Bildfrage.
11. Audiofrage.
12. Kartenfrage.
13. Zeitstrahlfrage.
14. Hotspot-Frage.

Unterscheide redaktionelle Unterstützung und tatsächlich spielbare Formate.

Bis Task 19 muss Single Choice vollständig spielbar sein.

Weitere Match-Renderer und Medienauswertung gehören zu Task 36 und 37.

## 22. Task 15 – Vollständigen Fragenpool erstellen

Verwende das vorhandene private Content-Repository.

https://github.com/Philip222111/mindclash-content

Branch main.

Bekannter Bestand:

344 Fragen.

Verbindliches Ziel:

Mindestens 2'400 neue eigenständige Content-Fragen.

Aktuell fehlen:

2'056 Fragen.

Überprüfe die tatsächliche aktuelle Anzahl.

Erstelle anschliessend sämtliche noch fehlenden Fragen.

Die 120 ursprünglichen technischen Entwicklungsfragen zählen nicht zu diesem Ziel.

## 23. Fragenverteilung

Ziel:

24 Wissenswelten mit rund 100 Fragen pro Welt.

Je Hauptwissenswelt möglichst:

- 25 EASY.
- 25 MEDIUM.
- 25 HARD.
- 25 EXPERT.

Die 24 Wissenswelten sind:

- Geografie.
- Geschichte.
- Wissenschaft.
- Mathematik.
- Sport.
- Film und Serien.
- Musik.
- Technologie.
- Weltraum.
- Natur und Tiere.
- Literatur.
- Sprachen.
- Gaming.
- Wirtschaft.
- Politik.
- Psychologie.
- Essen und Trinken.
- Kunst und Kultur.
- Medizin.
- Logik und Rätsel.
- Aktualität.
- Handwerk.
- Kuriositäten.
- Mystery.

Berücksichtige alle tatsächlich vorhandenen Unterkategorien.

Verwende bestehende stabile Kategoriekennungen.

Priorisiere einen ausreichend breiten Single-Choice-Bestand.

Beachte die ursprüngliche vorgesehene Fragetypverteilung in Task 15.

Abweichungen zugunsten der aktuellen Spielbarkeit müssen dokumentiert und nachvollziehbar begründet werden.

## 24. Fragenqualität

Jede neue Frage benötigt:

- Eindeutige stabile Kennung.
- Kategorie.
- Unterkategorie.
- Schwierigkeit.
- Fragetyp.
- Eindeutige Fragestellung.
- Vollständige Antwortdefinition.
- Richtige Lösung.
- Plausible falsche Optionen.
- Verständliche Erklärung.
- Quelleninformationen oder formalen Lösungsnachweis.
- Tatsächlichen Prüfstatus.
- Redaktionellen Status.

Keine künstlich vervielfältigten Fragen.

Keine oberflächlich umformulierten Duplikate.

Keine erfundenen Quellen.

Keine erfundenen Faktenprüfungen.

Bei zeitabhängigen Fragen einen konkreten Referenzzeitpunkt angeben.

Bei mathematischen und logischen Fragen reproduzierbare Lösungen verwenden.

Bei Mystery zwischen dokumentierten Tatsachen, Legenden und unbelegten Behauptungen unterscheiden.

## 25. Private Sicherung

Du besitzt bereits die erforderlichen Lese- und Schreibrechte.

Sichere alle Content-Pakete regelmässig im privaten Repository.

Überprüfe die private Sichtbarkeit.

Sämtliche vollständigen Frage-Antwort-Pakete und Lösungshistorien bleiben privat.

Verhindere eine Aufnahme in:

- Öffentliches Produktrepository.
- Öffentliche Git-Historie.
- Frontend-Bundle.
- Öffentliche API-Daten.
- Öffentliche Build-Artefakte.

Keine erneute Aufforderung zur Repository-Erstellung, solange der vorhandene Zugriff funktioniert.

## 26. Redaktionelle Freigabe

Der aktuelle reguläre Bestand enthält laut letztem Bericht null veröffentlichte Fragen.

Das muss für die tatsächliche Spielbarkeit behoben werden.

Erstelle einen sachlich geprüften, ausreichend breit verteilten Single-Choice-Bestand.

Ermittle anhand der tatsächlichen Modus- und Matchkonfigurationen die erforderlichen Mindestmengen pro Kategorie und Schwierigkeit.

Bereite die Fragen für den bestehenden Review- und Veröffentlichungsworkflow vor.

Nutze bestehende autorisierte Freigabemöglichkeiten.

Keine Umgehung der redaktionellen Schutzmechanismen.

Erfinde keine unabhängige menschliche Prüfung.

Falls die Freigabe durch den Projektinhaber erforderlich ist, bereite einen übersichtlichen tatsächlich ausführbaren Freigabeablauf vor.

Fordere nur die konkret notwendige menschliche Entscheidung an.

Bearbeite währenddessen alle übrigen unabhängigen Aufgaben.

## 27. Vollständige Importprüfung

Prüfe:

- Offline-Validierung.
- Manifest.
- Schema-Versionen.
- Eindeutigkeit.
- Duplikate.
- Kategorienabdeckung.
- Schwierigkeitsverteilung.
- Fragetypverteilung.
- Quellenstatus.
- Dry Run.
- Vollständigen Erstimport.
- Wiederholungsimport.
- Schutz manueller Änderungen.
- Schutz veröffentlichter Revisionen.
- Erhalt der 120 technischen Entwicklungsfragen.

Führe den vollständigen 2'400-Fragen-Importtest aus, sobald der gesamte Bestand vorhanden ist.

---

# ARBEITSPAKET F – GAME ENGINE UND SCORING

## 28. Task 16 – Serverseitige Game Engine

Überprüfe sämtliche Anforderungen aus dem archivierten Originalauftrag.

Besonders:

- Match-Erstellung.
- Matchkonfiguration.
- Teilnehmeridentitäten.
- Match-Zustandsmaschine.
- Runden-Zustandsmaschine.
- Fragenauswahl.
- Veröffentlichte Fragenrevisionen.
- Keine Wiederholung innerhalb eines Matches.
- Serverseitige Fragefreigabe.
- Serverseitige Deadlines.
- Antwortvalidierung.
- Autoritative Antwortdauer.
- Idempotenz.
- Auswertung.
- Timeout.
- Rundenfortschritt.
- Matchabschluss.
- Matchabbruch.
- Persistenz.
- Scheduler.
- Recovery.
- Mehrinstanzbetrieb.
- Zustandsversionierung.
- Ereignisreihenfolge.
- Öffentliche Match-Snapshots.

Keine doppelte Antwortannahme.

Keine verlorenen gespeicherten Antworten.

Keine vorzeitigen Lösungen.

Keine unkontrollierten Zustandswechsel.

Keine zweite Game Engine.

## 29. Task 17 – Dynamisches Punktesystem

Überprüfe die vorhandenen versionierten Standardregeln.

Basispunkte:

- EASY: 100.
- MEDIUM: 150.
- HARD: 225.
- EXPERT: 300.

Falsche Antworten und Timeouts:

0 Punkte.

Geschwindigkeitsbonus:

floor(basePoints × 0.35 × clamp(1 - responseTimeMs / answerTimeLimitMs, 0, 1))

Combo-Bonus:

5 Prozent der Basispunkte pro weiterer richtiger Antwort.

Maximal 45 Prozent.

Geschwindigkeitsbonus und Combo-Bonus werden additiv kombiniert.

Keine unkontrollierte gegenseitige Multiplikation.

Perfect Match:

10 Prozent der Summe der erzielten Basispunkte bei einem regulär vollständig abgeschlossenen Match mit mindestens fünf gewerteten und ausschliesslich richtigen Antworten.

Der Bonus darf nur einmal vergeben werden.

Überprüfe:

- STANDARD.
- PURE_ACCURACY.
- Basispunkte.
- Speed-Bonus.
- Combo.
- Combo-Reset.
- Combo-Meilensteine.
- Perfect Match.
- Rangfolge.
- Geteilte Ränge.
- Score Breakdowns.
- Persistenz.
- Versionierung.
- Idempotenz.

PURE_ACCURACY enthält ausschliesslich Basispunkte.

Keine Speed-, Combo- oder Perfect-Match-Boni.

Historische Scores dürfen durch spätere Regeländerungen nicht rückwirkend verändert werden.

Keine clientseitige autoritative Punkteberechnung.

---

# ARBEITSPAKET G – MATCHOBERFLÄCHE

## 30. Task 18 – Vollständige Matchoberfläche

Prüfe sämtliche ursprünglich vorgesehenen Funktionen.

Insbesondere:

- Matchvorbereitung.
- Tatsächliche Teilnehmer.
- Avatare.
- Matchregeln.
- Countdown.
- Frageanzeige.
- Kategorie-Theming.
- Rundenfortschritt.
- Antwortkarten.
- Mausbedienung.
- Tastaturbedienung.
- Touch-Bedienung.
- Autoritativer Timer.
- Sendestatus.
- Serverbestätigung.
- Gesperrte Antwort.
- Richtige Antwort.
- Falsche Antwort.
- Timeout.
- Antworterklärung.
- Punkteanimation.
- Speed-Bonus.
- Combo-Effekte.
- Punkteübersicht.
- Teilnehmerstatus.
- Bot-Kennzeichnung.
- Soundeffekte.
- Grafikqualität.
- Reduced Motion.
- Verbindungsverlust.
- Reload.
- Snapshot-Wiederherstellung.
- Match verlassen.
- Grundlegender Matchabschluss.

Die Oberfläche muss stets den tatsächlichen Serverzustand widerspiegeln.

Keine doppelte Antwort nach Reload.

Keine vorzeitigen Lösungshinweise.

Keine künstlichen Spielergebnisse.

## 31. Grundlegender Matchabschluss

Bis Task 19 müssen mindestens vorhanden sein:

- Finale bestätigte Punktzahl.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Genauigkeit.
- Längste Combo.
- Gewinner oder Unentschieden, sofern anwendbar.
- Erneut spielen.
- Zurück zum Trainingszentrum.

Der erweiterte Ergebnisbildschirm aus Task 20 darf noch nicht entwickelt werden.

---

# ARBEITSPAKET H – TRAINING UND COMPUTERGEGNER

## 32. Task 19 – Trainingsmodi

Sämtliche sechs Modi müssen tatsächlich nutzbar sein:

1. Schnelltraining.
2. Individuelles Training.
3. Entspanntes Training.
4. Themenbezogenes Training.
5. Bot-Duell.
6. Bot-Arena.

Prüfe zusätzlich die schwankenden Konfigurationen und die vorgesehenen Systemvorlagen.

Konfigurierbar sein müssen:

- Hauptkategorien.
- Unterkategorien.
- Schwierigkeit.
- Fragenanzahl.
- Antwortzeit.
- Bewertungsstrategie.
- Unterstützte Fragetypen.
- Gegneranzahl.
- Bot-Persönlichkeit.
- Bot-Schwierigkeit.

Verwende die tatsächlich zulässigen Engine-Grenzen.

## 33. Trainingsvorlagen

Überprüfe die Systemvorlagen:

- Quick Brain.
- Knowledge Marathon.
- Expert Challenge.
- Pure Knowledge.
- Topic Master.
- Bot Duel.

Eigene benannte Trainingsvorlagen sollen erstellt, geladen, bearbeitet und gelöscht werden können.

Der letzte Stand speicherte eigene Vorlagen nur kontogetrennt im Browser.

Implementiere als ergänzendes Fertigstellungsziel eine geeignete serverseitige kontogebundene Synchronisierung.

Eigene Vorlagen sollen dadurch auch auf einem anderen Gerät mit demselben MINDCLASH-Konto verfügbar sein.

Verwende die bestehende Spieler-Einstellungsarchitektur.

## 34. Trainingsstatistiken

Prüfe tatsächlich gespeicherte Werte für:

- Abgeschlossene Trainingsmatches.
- Beantwortete Fragen.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Genauigkeit.
- Durchschnittliche Antwortdauer.
- Beste Punktzahl.
- Längste Combo.
- Bot-Duelle.
- Siege.
- Niederlagen.
- Unentschieden.
- Kategorienstatistiken.
- Schwierigkeitsstatistiken.

Keine erfundenen Statistikwerte.

Prüfe Wiederholungstraining und erneutes Spielen.

Eine Wiederholung benötigt eine neue Match-ID, neu validierte Fragen und neue Bot-Entscheidungen.

## 35. Bot-Persönlichkeiten

Überprüfe sämtliche zwölf vorgesehenen Computergegner:

- ATLAS.
- NOVA.
- BYTE.
- ORACLE.
- ECHO.
- TITAN.
- SAGE.
- PULSE.
- FORGE.
- VITAL.
- SPECTRE.
- NEXUS.

Jeder Bot benötigt:

- Stabile ID.
- Eigenständigen Avatar.
- Persönlichkeit.
- Beschreibung.
- Wissensstärken.
- Wissensschwächen.
- Antwortgeschwindigkeitsprofil.
- Akzentfarbe.
- Eindeutige Computergegner-Kennzeichnung.

Verwende die Originalanforderungen von Task 19 für die einzelnen Persönlichkeiten.

## 36. Bot-Schwierigkeitsstufen

Überprüfe:

- ROOKIE.
- CASUAL.
- COMPETITIVE.
- EXPERT.
- MINDMASTER.

Die archivierten Originalparameter dienen als Balancing-Grundlage.

Prüfe:

- Trefferwahrscheinlichkeiten.
- Kategorieabhängige Modifikationen.
- Antwortzeitverteilungen.
- Mindestreaktionszeit.
- Fehler.
- Timeouts.
- Unterschiedliche Spielweisen.
- Versionierte Bot-Profile.

Führe reproduzierbare Simulationen mit mindestens 10'000 Entscheidungen pro Schwierigkeit aus, sofern technisch sinnvoll.

Keine grundsätzlich unbesiegbaren Bots.

Keine versteckte Anpassung an den menschlichen Vorsprung.

## 37. Bot-Scheduler

Teste:

- Reguläre Bot-Antworten.
- Richtige und falsche Bot-Antworten.
- Timeouts.
- Mehrere Computergegner.
- Menschliche und Bot-Antwort gleichzeitig.
- Serverneustart.
- Mehrere Scheduler-Prozesse.
- Abgelaufene Deadlines.
- Matchabbruch.
- Doppelte Auftragsverarbeitung.

Bots verwenden dieselbe zentrale Antwortannahme, Auswertung und Scoring Engine wie menschliche Spieler.

Keine künstlichen menschlichen Benutzerkonten.

Keine doppelte Punktevergabe.

## 38. Bot-Arena

Der bisherige Stand unterstützt bis zu drei Computergegner.

Überprüfe eine sichere Erweiterung auf bis zu fünf Bots entsprechend dem ursprünglichen Zielbereich.

Implementiere die Erweiterung nur, wenn Game Engine, Ressourcenbegrenzung, Scheduler und Oberfläche zuverlässig funktionieren.

Andernfalls dokumentiere eine nachvollziehbare technische Teilnehmergrenze.

Sämtliche tatsächlich angebotenen Bot-Anzahlen müssen erfolgreich spielbar sein.

## 39. Training bleibt nicht ranked-relevant

Keine Ranked-Punkte.

Keine MMR-Veränderung.

Keine Account-XP.

Keine künstlichen Online-Spielerzahlen.

Keine Eintragung von Bots in menschliche Ranglisten.

Diese späteren Systeme werden noch nicht entwickelt.

---

# ARBEITSPAKET I – REGULÄRE SPIELBARKEIT

## 40. Tatsächlichen lokalen Spielbetrieb herstellen

Die bisherigen Testmatches mit isolierten Testfixtures reichen nicht als vollständige Produktabnahme.

Verwende zusätzlich die reguläre lokale Entwicklungsdatenbank und tatsächlich freigegebene Content-Fragen.

Voraussetzungen:

- Tatsächlicher Content-Import.
- Geeignete veröffentlichte Fragen.
- Aktive Kategorien.
- Unterstützte Fragetypen.
- Aktives Trainingsfeature in der vorgesehenen Entwicklungsumgebung.
- Tatsächliche Benutzerkonten.
- Funktionierende Match Engine.

Keine ungeprüften Testfragen als produktive Fallbacks.

## 41. Alle sechs Modi vollständig spielen

Führe für jeden vorgesehenen Modus einen vollständigen Match durch.

Prüfe:

- Start.
- Fragenverfügbarkeit.
- Matchkonfiguration.
- Frageanzeige.
- Antwort.
- Timer.
- Auflösung.
- Punkte.
- Teilnehmer.
- Matchabschluss.
- Gespeichertes Resultat.
- Trainingsstatistik.
- Erneut spielen.

Das Ziel lautet:

6/6 regulär spielbare Trainingsmodi.

Dokumentiere klar, wenn eine fehlende menschliche Content-Freigabe die reguläre Abnahme weiterhin verhindert.

## 42. Vollständige Benutzerreise

Teste einen zusammenhängenden Ablauf:

1. Registrierung.
2. E-Mail-Bestätigung.
3. Anmeldung.
4. Eigenes Profil.
5. Avatar ändern.
6. Banner ändern.
7. Beschreibung ändern.
8. Akzent ändern.
9. Datenschutz ändern.
10. Wissenspass bearbeiten.
11. Favoriten speichern.
12. Themen-Loadout speichern.
13. Wissensuniversum öffnen.
14. Wissenswelt auswählen.
15. Trainingszentrum öffnen.
16. Eigene Vorlage speichern.
17. Vorlage auf einem zweiten Browser beziehungsweise Gerät laden.
18. Bot auswählen.
19. Match starten.
20. Fragen beantworten.
21. Richtige Antwort.
22. Falsche Antwort.
23. Timeout.
24. Punkte und Combo.
25. Seitenreload.
26. Match wiederherstellen.
27. Match abschliessen.
28. Ergebnis abrufen.
29. Trainingsstatistik kontrollieren.
30. Erneut spielen.
31. Abmelden.

Teste Chromium, Firefox und WebKit entsprechend der vorhandenen Infrastruktur.

---

# ARBEITSPAKET J – TECHNISCHE GESAMTPRÜFUNG

## 43. Sämtliche bekannten technischen Probleme

Arbeite den vollständigen bisherigen Review und Stabilisierungsbericht ab.

Prüfe insbesondere:

- Veraltete Build-Artefakte.
- Shared-Package-Auflösung.
- Vercel-kompatiblen Web-Build.
- SPA-Direktlinks.
- Redis-CRLF.
- Redis-Ausfälle.
- Portkonflikte.
- Windows-Dateisperren.
- Prisma-Generierung.
- Datenbankmigrationen.
- Gemeinsam genutzte HTTP-Limits.
- Match-Journal-Performance.
- Scheduler.
- Testisolation.
- Dokumentationswidersprüche.

Bereits behobene Probleme nicht unnötig neu implementieren.

Führe geeignete Regressionstests durch.

## 44. Vollständige Regression

Führe auf dem finalen konsolidierten Stand sämtliche vorhandenen relevanten Prüfungen aus.

Mindestens:

- Frozen-Lockfile-Installation.
- Clean Build.
- Shared-Build.
- Backend-Build.
- Frontend-Build.
- Standalone-Web-Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- Integrationstests.
- API-Tests.
- PostgreSQL-Tests.
- Redis-Tests.
- WebSocket-Tests.
- Authentifizierung.
- Spielerprofile.
- Datenschutz.
- Administration.
- 2FA.
- Fragenverwaltung.
- Content-Validierung.
- Vollständigen Content-Import.
- Wiederholungsimport.
- Game Engine.
- Scoring Engine.
- Matchoberfläche.
- Trainingsmodus.
- Bot Engine.
- Parallelität.
- Recovery.
- Browser-End-to-End-Tests.
- Accessibility.
- Dependency-Audit.

Behebe tatsächliche Fehler.

Wiederhole betroffene Prüfungen.

Ein Test darf nicht deaktiviert werden, um einen grünen Status zu erzwingen.

## 45. Design- und Geräteprüfung

Prüfe repräsentative Viewports zwischen 320 und 3'440 CSS-Pixeln.

Kontrolliere:

- Dashboard.
- Wissensuniversum.
- Profile.
- Einstellungen.
- Administration.
- Frageneditor.
- Trainingszentrum.
- Bot-Auswahl.
- Matchoberfläche.
- Grundlegenden Matchabschluss.

Behebe sämtliche reproduzierbaren Layout- und Interaktionsfehler.

Prüfe Tastatur, Touch, Fokus, Kontraste, Dialoge und Reduced Motion.

Erstelle tatsächliche Browser-Screenshots.

Emulierte Geräte sind keine physischen Gerätetests.

## 46. Keine bekannten blockierenden Fehler

Vor einer vollständigen lokalen Funktionsabnahme dürfen keine bekannten reproduzierbaren P0- oder P1-Fehler im verpflichtenden bisherigen Funktionsumfang bestehen.

Bearbeite auch sämtliche unabhängig lösbaren P2- und P3-Fehler.

Kennzeichne verbleibende externe Voraussetzungen konkret.

Die Dokumentation einer Blockade ersetzt nicht deren technische Behebung, wenn eine sichere Behebung möglich ist.

---

# ARBEITSPAKET K – GITHUB UND GERÄTEUNABHÄNGIGE SICHERUNG

## 47. Regelmässige Produkt- und Content-Commits

Erstelle regelmässig nachvollziehbare Zwischencommits.

Produktänderungen:

crazyquizbro.

Private Fragenänderungen:

mindclash-content.

Verwende keine gerätespezifischen Branches ohne nachvollziehbare Grundlage.

Überprüfe vor jedem Push die betroffenen Dateien.

Sämtliche zum Auftrag gehörenden versionierten Änderungen müssen auf GitHub gesichert werden.

Ein ausschliesslich lokaler Commit genügt nicht.

## 48. Integration in main

Der bisherige Produkt-Hauptbranch enthält nur den Entwicklungsstand bis Task 14.

Der aktuelle Entwicklungsbranch enthält den konsolidierten Stand bis Task 19.1 und die Anforderungsdokumentation.

Überprüfe die offenen Pull Requests #12–#18 und gegebenenfalls neuere PRs.

Bereite einen einzigen nachvollziehbaren finalen Integrationsstand für main vor.

Berücksichtige sämtliche inzwischen hinzugekommenen Änderungen.

Vermeide doppelte Merges.

Führe einen Merge nur durch, wenn die erforderlichen Prüfungen und tatsächlichen Freigaben vorliegen.

Keine Force Pushes.

Keine Umgehung erforderlicher Freigaben.

## 49. GitHub Actions

Die bisherige Vorgabe, GitHub Actions nicht auszuführen, bleibt bestehen, solange keine ausdrückliche neue Freigabe vorliegt.

Führe die notwendigen lokalen Prüfungen durch.

Dokumentiere die fehlende GitHub-CI-Ausführung getrennt.

Keine falschen grünen CI-Statusangaben.

## 50. Gerätewechsel dokumentieren

Erstelle beziehungsweise aktualisiere:

docs/CROSS_DEVICE_DEVELOPMENT.md

Die Dokumentation muss enthalten:

- Produktrepository.
- Privates Content-Repository.
- Aktuell empfohlener Entwicklungsbranch.
- Benötigte Zugriffsberechtigungen.
- Clone-Befehle.
- Pull-Befehle.
- Empfohlene Ordnerstruktur.
- Konfigurierbaren Content-Pfad.
- Einrichtung eines neuen Arbeitsbereichs.
- Lokale Entwicklungsumgebung.
- Datenbankmigrationen.
- Content-Import.
- Lokalen Projektstart.
- Testbefehle.
- Sicheren Push-Ablauf.

Ein neuer Codex-Chat auf einem anderen Gerät muss die Arbeit anhand dieser Dokumentation nachvollziehbar fortsetzen können.

---

# ARBEITSPAKET L – VERBINDLICHE ABNAHME

## 51. Jede Task einzeln abnehmen

Erstelle beziehungsweise vervollständige individuelle Abnahmeberichte für Tasks 01–19.

Bevorzugter Pfad:

docs/acceptance/TASK_01.md bis TASK_19.md

Verlinke vorhandene technische Abnahmeberichte.

Jede einzelne Abnahme muss enthalten:

- Verbindliche Anforderungen.
- Anforderungskennungen.
- Implementierungsnachweise.
- Betroffene Dateien.
- Funktionstests.
- Sicherheitsprüfungen.
- Bekannte Einschränkungen.
- GitHub-Status.
- Endgültige Abnahmeentscheidung.

Ein Task darf nur vollständig grün werden, wenn sämtliche verpflichtenden Abnahmekriterien für den betreffenden Umfang erfüllt sind.

## 52. Zentrale Abnahmematrix

Aktualisiere:

docs/requirements/REQUIREMENTS_MATRIX.md

Sämtliche Anforderungen müssen ihren tatsächlichen aktuellen Status widerspiegeln.

Keine falschen PASS-Einträge.

Keine Entfernung ungelöster Anforderungen.

Keine nachträgliche Herabstufung von Pflichtanforderungen ohne nachvollziehbare Entscheidung.

## 53. Externe Voraussetzungen separat behandeln

Trenne:

- Vollständige lokale Funktionsfähigkeit.
- Automatisierte technische Abnahme.
- Redaktionelle Content-Freigabe.
- GitHub-Integration.
- GitHub-CI-Abnahme.
- Öffentliche Produktionsfreigabe.
- Physische Geräteabnahme.

Extern benötigte SMTP-Dienste, öffentliches Hosting, echte Produktionslast, tatsächliche Mobilgeräte und manuelle Screenreader-Prüfungen müssen nicht künstlich durch lokale Tests als bestanden ausgegeben werden.

Gib für jede externe Voraussetzung an:

- Was genau fehlt.
- Welche technischen Vorbereitungen bereits abgeschlossen sind.
- Welche konkrete Aktion vom Projektinhaber benötigt wird.
- Ob die lokale Funktionsfähigkeit betroffen ist.
- Ob ausschliesslich die Produktionsfreigabe betroffen ist.

## 54. Was noch nicht entwickelt werden darf

Keine neuen Hauptfunktionen ab Task 20.

Insbesondere:

- Erweiterter Ergebnisbildschirm.
- Multiplayer-Lobbys.
- Echte Online-Duelle.
- Knowledge Draft.
- Matchmaking.
- Ranked.
- Power-ups.
- Account-XP.
- Wissens-DNA.
- Vollständige Matchhistorie.
- Achievements.
- Knowledge Royale.
- Team Clash.
- Knowledge Conquest.
- Boss Raid.
- Shop.
- Monetarisierung.

Die bisherige Fertigstellung hat Vorrang.

## 55. Verbindliche Fortschrittssicherung

Dieser Auftrag ist sehr umfangreich.

Falls der verfügbare Ausführungskontext nicht ausreicht, sichere zwingend:

- Sämtliche abgeschlossenen Implementierungen.
- Sämtliche neuen Content-Pakete.
- Aktuelle Produktcommits.
- Aktuelle Content-Commits.
- Aktualisierte Anforderungsmatrix.
- Tatsächliche Testergebnisse.
- Exakte verbleibende Arbeit.

Erstelle:

docs/acceptance/TASK_19_2_RESUME.md

Diese Datei muss einem neuen Codex-Chat ermöglichen, ohne erneute allgemeine Analyse exakt an der letzten offenen Anforderung weiterzuarbeiten.

Nenne insbesondere:

- Noch offene Anforderungs-IDs.
- Betroffene Dateien.
- Noch fehlende Fragen pro Wissenswelt.
- Fehlende Prüfungen.
- Tatsächlich blockierte Anforderungen.
- Letzte gesicherte Commits.
- Nächsten konkreten Arbeitsschritt.

Keinen Teilabschluss als vollständige Abnahme ausgeben.

## 56. Abschliessender Gesamtbericht

Erstelle:

docs/FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md

Der Bericht muss enthalten:

### Task-Übersicht

Alle Tasks 01–19 mit:

- Name.
- Anzahl Pflichtanforderungen.
- Anzahl PASS.
- Anzahl FAIL.
- Anzahl PARTIAL.
- Anzahl NOT_VERIFIED.
- Anzahl externer Blockaden.
- Endgültiger Abnahmestatus.

### Fragenpool

- Anzahl bisheriger Fragen.
- Anzahl neu erstellter Fragen.
- Gesamtanzahl.
- Fehlende Fragen.
- Anzahl Single-Choice-Fragen.
- Anzahl geprüfter Fragen.
- Anzahl veröffentlichter Fragen.
- Anzahl tatsächlich spielbarer Fragen.
- Kategorienabdeckung.
- Schwierigkeitsabdeckung.
- Privater GitHub-Status.

### Spielbarkeit

Alle sechs Trainingsmodi einzeln mit tatsächlichem Ergebnis.

### Fehler

- Behobene P0-Probleme.
- Behobene P1-Probleme.
- Behobene P2-Probleme.
- Behobene P3-Probleme.
- Verbleibende Fehler.
- Verbleibende Blockaden.

### Tests

- Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- Integrationstests.
- Browser-Tests.
- Sicherheitsprüfungen.
- Datenbanktests.
- Content-Import.
- Performance.
- Accessibility.
- Tatsächlicher CI-Status.

### GitHub

- Finaler Produktbranch.
- Finaler Produktcommit.
- Finaler Content-Commit.
- Aktueller main-Stand.
- Push-Status.
- PR-Status.
- Integrationsstatus.
- Empfohlener Branch für das nächste Gerät.

### Vorher-Nachher-Vergleich

Vergleiche insbesondere:

- Vollständig abgenommene Tasks.
- Offene Anforderungen.
- Fragenanzahl.
- Veröffentlichte Fragen.
- Spielbare Modi.
- Testergebnisse.
- Performance.
- Sicherheitsstatus.
- Designverbesserungen.
- Repository-Integration.

## 57. Endgültige Entscheidung

Beantworte ausdrücklich:

1. Sind alle verpflichtenden lokalen Funktionen der Tasks 01–19 vollständig implementiert?
2. Sind alle relevanten Prüfungen erfolgreich?
3. Sind sämtliche bekannten blockierenden Funktionsfehler behoben?
4. Sind mindestens 2'400 neue Fragen vorhanden?
5. Ist der private Fragenbestand auf GitHub gesichert?
6. Sind tatsächlich ausreichend geprüfte Fragen veröffentlicht?
7. Sind alle sechs Trainingsmodi regulär spielbar?
8. Sind sämtliche Produktänderungen auf GitHub gesichert?
9. Ist der finale Entwicklungsstand in main integriert?
10. Kann ich problemlos von einem anderen Gerät weiterarbeiten?
11. Ist die vollständige lokale Funktionsabnahme erfolgreich?
12. Welche externen Voraussetzungen fehlen noch?

Verwende anschliessend eine eindeutige Abschlussentscheidung:

GRÜN – VOLLSTÄNDIGE LOKALE FUNKTIONSABNAHME TASKS 01–19 ERFOLGREICH.

Oder:

NOCH NICHT GRÜN – KONKRET AUFGELISTETE PFLICHTANFORDERUNGEN FEHLEN.

Falls ausschliesslich eine spätere Produktionsfreigabe offen ist, kennzeichne dies gesondert.

## 58. Abschlussanweisung

Beginne jetzt mit der tatsächlichen Umsetzung.

Behebe sämtliche noch lösbaren Fehler.

Implementiere sämtliche fehlenden verpflichtenden Funktionen.

Vervollständige den privaten Fragenpool.

Stelle die tatsächliche reguläre Spielbarkeit her.

Führe die vollständige Gesamtfunktionsabnahme durch.

Sichere sämtliche Fortschritte in den beiden vorhandenen GitHub-Repositories.

Nutze die vorhandenen Anforderungsdateien, Originalaufträge und konkreten Anforderungen dieses Prompts.

Erstelle nicht einfach einen weiteren Bericht über bekannte Probleme.

Das Ziel ist, die bisherigen Tasks tatsächlich auf Grün zu stellen, nicht lediglich ihre Statusanzeigen zu ändern.

Beginne unter keinen Umständen mit Task 20.

Erst nach meiner ausdrücklichen Freigabe wird die weitere Hauptentwicklung fortgesetzt.
# MINDCLASH – TASK 16/60
# SERVERSEITIGE GAME ENGINE UND AUTORITATIVE MATCH-ZUSTANDSMASCHINE

## 1. Deine Rolle

Du bist der verantwortliche Senior Game Backend Engineer, Full-Stack Developer, Software Architect, Multiplayer Systems Engineer und Security Engineer für MINDCLASH.

MINDCLASH ist ein kompetitives Online-Multiplayer-Allgemeinwissensquiz mit strategischer Themenwahl, unterschiedlichen Wissenswelten, zahlreichen Spielmodi und langfristiger Spielerprogression.

Deine aktuelle Aufgabe besteht darin, die zentrale serverseitige Game Engine zu entwickeln, auf welcher sämtliche späteren Spielmodi aufbauen werden.

Entwickle keine isolierte Wegwerfimplementierung für einen einzelnen Quizmodus.

Entwickle eine modulare, zuverlässige, erweiterbare und serverautorisierte Game Engine.

## 2. Repository und Entwicklungsstand

Repository:

https://github.com/Philip222111/crazyquizbro

Entwicklungsgrundlage:

main beziehungsweise der tatsächlich aktuellste integrierte Entwicklungsstand.

Die Tasks 01–14 wurden bereits integriert.

Task 15 umfasst die initiale Content-Infrastruktur und einen umfangreichen Fragenpool mit einem Zielumfang von mindestens 2'400 neuen Fragen.

Überprüfe den tatsächlichen Implementierungsstand von Task 15.

Gehe nicht automatisch davon aus, dass alle Fragen veröffentlicht oder redaktionell geprüft wurden.

## 3. Vorherige Aufgaben überprüfen

Lies vor Beginn die relevanten Projektdokumente:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- docs/INITIAL_QUESTION_POOL.md
- docs/QUESTION_CONTENT_FORMAT.md
- docs/CONTENT_IMPORT_WORKFLOW.md
- docs/ACCEPTANCE_TASK_15.md

Überprüfe zusätzlich:

- Aktuelle Git-Branches
- Offene Pull Requests
- Letzte relevante Commits
- GitHub-Actions-Ergebnisse
- Vorhandenes Prisma-Datenmodell
- Fragenverwaltung und Fragenrevisionen
- Fragenfreigabe
- Content-Import
- Fragenverfügbarkeit
- Redis-Infrastruktur
- Socket.IO-Infrastruktur
- Authentifizierung
- Benutzer- und Spielerprofile
- Bestehende Match- oder Game-Datenmodelle

Falls Task 15 noch nicht in main integriert wurde, identifiziere den korrekten Entwicklungsstand und stelle eine kompatible Arbeitsgrundlage sicher.

Erstelle keine zweite inkompatible Fragenarchitektur.

Dokumentiere fehlende Voraussetzungen.

Die Engine darf unabhängig von noch ausstehenden redaktionellen Content-Prüfungen mit isolierten, eindeutig gekennzeichneten Testfixtures entwickelt und getestet werden.

Produktive Matches dürfen dadurch jedoch nicht ungeprüfte Fragen erhalten.

## 4. Arbeitsumgebung

Erstelle einen geeigneten Entwicklungsbranch:

feat/mindclash-game-engine

Arbeite cloud-kompatibel und geräteunabhängig.

Keine gerätespezifischen Installationen oder Betriebssystemänderungen.

Verwende die vorhandene Architektur:

- TypeScript
- NestJS
- Prisma
- PostgreSQL
- Redis
- Socket.IO
- React
- Shared-Package
- pnpm-Monorepo

Verwende vorhandene Bibliotheken und Projektkonventionen.

Führe keine destruktiven Datenbankoperationen aus.

Keine produktiven Mock-Fallbacks.

Keine erfundenen Testergebnisse.

Keine Abschwächung bestehender Sicherheitsmechanismen.

Falls externe Prüfungen durch Prisma-Engine-Downloads, Netzwerkeinschränkungen oder fehlende Infrastruktur blockiert werden, dokumentiere diese und bearbeite unabhängig mögliche Aufgaben weiter.

## 5. Hauptziel

Entwickle eine zentrale Game Engine, die einen Quizmatch vollständig serverseitig verwalten kann.

Die Engine soll mindestens folgende Verantwortlichkeiten besitzen:

- Match erstellen
- Matchkonfiguration validieren
- Teilnehmer verwalten
- Fragen auswählen
- Fragenrevisionen fixieren
- Match starten
- Runden erstellen
- Fragen freigeben
- Zeitlimits verwalten
- Spielerantworten entgegennehmen
- Antworten validieren
- Antworten auswerten
- Zeitüberschreitungen behandeln
- Runden abschliessen
- Matchzustand fortschreiben
- Match beenden
- Match abbrechen
- Ereignisse erzeugen
- Matchzustände speichern
- Unterbrochene Prozesse wiederherstellen

Die Engine muss unabhängig von der späteren grafischen Matchoberfläche funktionieren.

## 6. Architekturprinzipien

Die Game Engine muss folgenden Prinzipien entsprechen:

### Serverautorisierung

Der Server besitzt die endgültige Entscheidungshoheit über alle spielrelevanten Zustände.

### Determinismus

Gleiche Eingaben, gleiche Fragenrevisionen und identische Regeln sollen nachvollziehbare Ergebnisse erzeugen.

### Erweiterbarkeit

Neue Spielmodi, Fragetypen und Bewertungssysteme sollen später ohne vollständige Neuimplementierung hinzugefügt werden können.

### Zustandskonsistenz

Ein Match darf sich niemals gleichzeitig in widersprüchlichen Zuständen befinden.

### Ereignisorientierung

Wichtige Matchereignisse müssen nachvollziehbar erzeugt werden können.

### Testbarkeit

Zeit, Zufallsauswahl, Zustandstransitionen und Auswertung müssen kontrolliert testbar sein.

### Sicherheit

Client-Eingaben dürfen keinen direkten Zugriff auf interne Matchzustände ermöglichen.

### Wiederherstellbarkeit

Serverneustarts und temporäre Unterbrechungen dürfen nicht unkontrolliert zu doppelten Runden, verlorenen Antworten oder widersprüchlichen Zuständen führen.

## 7. Modulstruktur

Erstelle eine nachvollziehbare Modulstruktur innerhalb des bestehenden Backend-Projekts.

Beispiel:

apps/server/src/game/

Mögliche Unterbereiche:

- engine
- matches
- rounds
- participants
- questions
- answers
- evaluation
- rules
- scheduling
- persistence
- events
- transport

Passe die konkrete Struktur an die tatsächlich vorhandene Architektur an.

Vermeide unnötig grosse zentrale Klassen.

Trenne:

- Domänenlogik
- Anwendungslogik
- Datenbankzugriff
- Transportlogik
- Zeitverwaltung
- Ereignisverarbeitung

Die Game Engine darf nicht vollständig innerhalb eines REST-Controllers oder WebSocket-Gateways implementiert werden.

## 8. Match-Identität

Jeder Match benötigt eine eindeutige serverseitig erzeugte Kennung.

Berücksichtige:

- Match-ID
- Spielmodus
- Regelsatz-Version
- Erstellungszeitpunkt
- Ersteller
- Teilnehmer
- Matchstatus
- Aktuelle Runde
- Gesamtzahl der Runden
- Matchkonfiguration
- Zustandsversion
- Startzeit
- Endzeit
- Abbruchgrund
- Fragenrevisionen

Verwende vorhandene Datenmodelle, soweit diese bereits geeignet sind.

Erstelle keine unnötigen parallelen Match-Tabellen.

## 9. Matchkonfiguration

Entwickle einen typisierten und validierten Matchkonfigurationsvertrag.

Dieser soll beispielsweise enthalten:

- Spielmodus
- Anzahl Fragen
- Ausgewählte Hauptkategorien
- Ausgewählte Unterkategorien
- Schwierigkeit beziehungsweise Schwierigkeitsverteilung
- Erlaubte Fragetypen
- Fragezeitlimit
- Vorbereitungsdauer
- Auflösungsdauer
- Teilnehmergrenzen
- Zufallsauswahl
- Regelsatz-Version

Die Konfiguration muss serverseitig validiert werden.

Unbekannte Kategorien, unzulässige Schwierigkeitsstufen, ungültige Zeitlimits und nicht unterstützte Fragetypen müssen abgelehnt werden.

Verwende zentrale Konfigurationsgrenzen.

Erlaube keine beliebig grossen Matches oder unkontrolliert langen Zeitlimits.

Der Client darf ausschliesslich zulässige Konfigurationsoptionen übermitteln.

## 10. Spielmodus-Architektur

Bereite eine erweiterbare Registry beziehungsweise Schnittstelle für Spielmodusregeln vor.

Die spätere Architektur muss folgende Modi unterstützen können:

- Casual Quiz
- Solo Training
- Ranked Duel
- Private Duel
- Knowledge Draft
- Speedrun
- Team Clash
- Knowledge Royale
- Knowledge Conquest
- Boss Raid
- Expert Arena
- Pure Ranked

Implementiere in Task 16 noch nicht alle diese Spielmodi.

Erstelle zunächst einen einfachen internen Referenzregelsatz für Standard-Quizmatches.

Dieser dient zur technischen Prüfung der Engine und bildet die Grundlage für spätere spielbare Modi.

Nicht implementierte Modi müssen eindeutig als nicht verfügbar behandelt werden.

## 11. Referenzmatch

Entwickle einen internen Standardmatch zur Prüfung der Engine.

Empfohlene Standardkonfiguration:

- 10 Fragen
- 15 Sekunden Antwortzeit pro Frage
- 3 Sekunden Vorbereitung
- 4 Sekunden Antwortauflösung
- Konfigurierbare Kategorien
- Konfigurierbare Schwierigkeiten
- Zunächst Single-Choice-Fragen
- Authentifizierte Teilnehmer

Diese Werte sind konfigurierbare Ausgangswerte und keine endgültigen Balancing-Regeln.

Die Engine soll grundsätzlich mehrere Teilnehmer verwalten können.

Ein öffentlich verfügbares Multiplayer-Lobby-System wird jedoch erst in späteren Tasks implementiert.

## 12. Match-Zustandsmaschine

Implementiere eine explizite und streng kontrollierte Match-Zustandsmaschine.

Empfohlene Matchzustände:

- CREATED
- WAITING_FOR_PLAYERS
- READY
- STARTING
- IN_PROGRESS
- FINISHING
- COMPLETED
- CANCELLED
- FAILED

Verwende vorhandene Statusmodelle, sofern diese bereits geeignet sind.

Definiere für jeden Zustand:

- Erlaubte Aktionen
- Erlaubte Folgezustände
- Erforderliche Voraussetzungen
- Notwendige Seiteneffekte
- Persistierungsanforderungen
- Ereignisse

Unzulässige Zustandstransitionen müssen kontrolliert abgelehnt werden.

Ein abgeschlossener Match darf nicht durch eine gewöhnliche Client-Aktion erneut gestartet werden.

Ein abgebrochener Match darf nicht unkontrolliert weitere Runden erzeugen.

## 13. Runden-Zustandsmaschine

Jede einzelne Quizrunde benötigt eine eigene Zustandsmaschine.

Empfohlene Zustände:

- PENDING
- PREPARING
- QUESTION_ACTIVE
- LOCKED
- RESOLVING
- RESOLVED
- COMPLETED
- CANCELLED

Typischer Ablauf:

PENDING → PREPARING → QUESTION_ACTIVE → LOCKED → RESOLVING → RESOLVED → COMPLETED

Definiere die tatsächlichen Übergänge eindeutig.

Jede Runde besitzt:

- Runden-ID
- Match-ID
- Rundenindex
- Fragen-ID
- Fixierte Fragenrevision
- Vorbereitungsbeginn
- Fragebeginn
- Antwortdeadline
- Abschlusszeit
- Status
- Teilnehmerantworten
- Auswertungsergebnisse

Eine Runde darf nur einmal regulär aufgelöst werden.

Verspätete oder doppelte Scheduler-Aufrufe dürfen keine erneute Rundenauswertung verursachen.

## 14. Teilnehmer-Zustände

Verwalte den Zustand jedes Matchteilnehmers.

Mögliche Zustände:

- JOINED
- READY
- ACTIVE
- DISCONNECTED
- FINISHED
- ABANDONED
- REMOVED

Berücksichtige zusätzlich:

- Benutzer-ID
- Teilnehmer-ID
- Beitrittszeit
- Bereitschaftsstatus
- Aktuelle Antwortaktivität
- Letzte bekannte Verbindung
- Abschlussstatus

Verbindungsabbrüche sollen bereits als Zustand modellierbar sein.

Die vollständige Multiplayer-Reconnect-Architektur folgt jedoch in Task 25.

Speichere keine unnötigen vertraulichen Profildaten innerhalb eines Matches.

## 15. Match-Erstellung

Implementiere einen serverseitigen Prozess zur Erstellung eines Matches.

Ablauf:

1. Authentifizierung überprüfen.
2. Benutzerberechtigungen prüfen.
3. Spielmodus validieren.
4. Konfiguration validieren.
5. Kategorien überprüfen.
6. Verfügbaren Fragenbestand überprüfen.
7. Match-ID erzeugen.
8. Matchkonfiguration speichern.
9. Teilnehmer erstellen.
10. Anfangszustand festlegen.
11. Match-Erstellungsereignis erzeugen.

Ein Match darf nur erstellt beziehungsweise gestartet werden, wenn die tatsächlichen Voraussetzungen erfüllt sind.

Bei einem zu kleinen freigegebenen Fragenpool muss eine eindeutige Fehlermeldung ausgegeben werden.

Verwende keine ungeprüften Entwurfsfragen als automatischen Ersatz.

## 16. Fragenverfügbarkeit

Verwende die vorhandene Questions-Service- und Eligibility-Logik aus Task 14 und 15.

Eine Frage ist nur verfügbar, wenn:

- Die Hauptkategorie aktiv ist.
- Die Unterkategorie aktiv ist.
- Die Frage gültig veröffentlicht wurde.
- Eine gültige Fragenrevision existiert.
- Die zeitliche Gültigkeit eingehalten wird.
- Der Fragetyp vom aktuellen Regelsatz unterstützt wird.
- Die Antwortdefinition vollständig ist.
- Keine Sperre oder Archivierung vorliegt.

Überprüfe die tatsächlich vorhandenen Freigaberegeln.

Erfinde keine produktiven freigegebenen Inhalte.

Isolierte Integrationstests dürfen eigene kontrollierte veröffentlichte Testfragen erzeugen.

Diese dürfen nicht unkontrolliert in produktive Content-Bestände gelangen.

## 17. Serverseitige Fragenauswahl

Entwickle eine zentrale Fragenauswahlkomponente.

Unterstütze mindestens:

- Hauptkategoriefilter
- Unterkategoriefilter
- Schwierigkeitsfilter
- Erlaubte Fragetypen
- Anzahl benötigter Fragen
- Ausschluss bereits ausgewählter Fragen
- Ausschluss ungültiger Fragen
- Zufällige Reihenfolge

Eine Frage darf innerhalb eines Matches nicht mehrfach ausgewählt werden, sofern der Regelsatz dies nicht ausdrücklich erlaubt.

Die Fragenauswahl muss vollständig serverseitig erfolgen.

Der Client darf keine bevorzugten konkreten Fragen erzwingen.

## 18. Faire Zufallsauswahl

Entwickle eine nachvollziehbare Zufallsauswahl.

Berücksichtige:

- Sichere serverseitige Zufallswerte für tatsächliche Match-Erstellung
- Kontrollierbare Zufallsquelle für Tests
- Reproduzierbare Auswahlverfahren
- Eindeutige Auswahl ohne Wiederholung
- Unveränderliche ausgewählte Fragenliste

Falls ein Seed verwendet wird, darf dieser während eines aktiven Matches nicht an unberechtigte Clients übertragen werden.

Vermeide unnötige vollständige Datenbankabfragen bei grossen Fragenbeständen.

Dokumentiere die verwendete Auswahlstrategie und ihre Grenzen.

Die vollständige kompetitive Ausbalancierung folgt in späteren Ranked- und Matchmaking-Aufgaben.

## 19. Fragenrevisionen fixieren

Jeder Match muss die konkret ausgewählten Fragenrevisionen fixieren.

Nach Matchbeginn darf eine redaktionelle Änderung einer Frage nicht unkontrolliert die korrekte Antwort des laufenden Matches verändern.

Speichere mindestens:

- Fragen-ID
- Revision-ID
- Reihenfolge
- Fragetyp
- Zugehörige Regelsatz-Version

Verwende die vorhandene unveränderliche Fragenversionierung.

Korrekte Antworten und redaktionelle Lösungsdaten bleiben serverintern.

Falls eine Revision während eines laufenden Matches aus Sicherheits- oder Qualitätsgründen gesperrt wird, muss ein nachvollziehbares Verhalten definiert sein.

Dokumentiere die Strategie für normale redaktionelle Änderungen und dringende Sicherheits- beziehungsweise Content-Sperren getrennt.

## 20. Antwortreihenfolge

Bei geeigneten Fragetypen soll die Reihenfolge der Antwortoptionen serverseitig gemischt werden können.

Verwende stabile Optionskennungen.

Die Auswertung darf nicht von sichtbaren Positionsnummern abhängen.

Beispielsweise darf die korrekte Antwort nicht anhand von A, B, C oder D fest gespeichert werden, wenn die Antwortoptionen gemischt werden.

Für die erste Engine-Version sollen alle Teilnehmer desselben Matches eine konsistente, fixierte Antwortreihenfolge erhalten, sofern der Regelsatz nichts anderes vorsieht.

Speichere die verwendete Reihenfolge reproduzierbar.

## 21. Fragentyp-Registry

Entwickle eine erweiterbare Registry für unterstützte Fragetypen.

Die Registry soll später für jeden Fragetyp folgende Funktionen bereitstellen können:

- Öffentliche Fragendarstellung erzeugen
- Eingehende Antwort validieren
- Antwort normalisieren
- Antwort auswerten
- Auflösungsdaten erzeugen
- Unterstützte Konfiguration validieren

Implementiere in Task 16 mindestens eine vollständige serverseitige Single-Choice-Auswertung.

Unterstütze weitere einfache Fragetypen nur dann, wenn die bestehende Architektur dies ohne unverhältnismässige Zusatzkomplexität ermöglicht.

Nicht vollständig unterstützte Fragetypen müssen ausdrücklich ausgeschlossen werden.

Eine vorhandene redaktionelle Fragetypdefinition bedeutet nicht automatisch, dass dieser Fragetyp bereits in Matches spielbar ist.

Die vollständige erweiterbare Fragetyp-Engine folgt in Task 36.

## 22. Öffentliche Fragenprojektion

Erstelle einen separaten öffentlichen Fragenvertrag für aktive Matches.

Dieser darf beispielsweise enthalten:

- Match-ID
- Runde-ID
- Fragetext
- Fragetyp
- Antwortoptionen ohne Lösungsinformationen
- Kategorie
- Schwierigkeit
- Antwortdeadline
- Serverseitige Zeitreferenz

Er darf nicht enthalten:

- Korrekte Antwort
- isCorrect-Markierungen
- Akzeptierte Lösungsvarianten
- Interne Bewertungsdaten
- Antworterklärung vor Auflösung
- Zukünftige Fragen
- Unveröffentlichte Fragenrevisionen
- Interne Zufallsseeds
- Redaktionelle Notizen

Verwende explizite Projektionen beziehungsweise Serializer.

Übertrage niemals vollständige Prisma-Fragenobjekte direkt an Clients.

## 23. Antwortannahme

Implementiere eine serverseitige Antwortannahme.

Eine Anfrage benötigt grundsätzlich:

- Match-ID
- Runden-ID
- Antwortdaten
- Eindeutige Anfragekennung beziehungsweise Idempotenzschlüssel

Der Teilnehmer muss über die bestehende Authentifizierung identifiziert werden.

Vertraue nicht einer vom Client angegebenen Benutzer-ID als Identitätsnachweis.

Prüfe:

- Existiert der Match?
- Gehört der Benutzer zum Match?
- Ist der Match aktiv?
- Ist die Runde aktuell?
- Ist die Frage freigegeben?
- Ist das Antwortzeitfenster geöffnet?
- Ist die Antwort strukturell gültig?
- Gehört die gewählte Antwortoption zur aktuellen Frage?
- Wurde bereits eine verbindliche Antwort abgegeben?

Ungültige Antworten müssen kontrolliert abgelehnt werden.

## 24. Verbindliche Antwortabgabe

Verwende zunächst folgende Standardregel:

Ein Teilnehmer darf pro Runde genau eine verbindliche Antwort abgeben.

Sobald eine gültige Antwort serverseitig angenommen wurde, ist diese gespeichert und kann im Standardregelsatz nicht verändert werden.

Spätere Spielmodi können gegebenenfalls abweichende Regeln besitzen.

Implementiere die aktuelle Einschränkung so, dass doppelte HTTP-Anfragen, WebSocket-Wiederholungen oder parallele Requests keine mehrfachen Antworten erzeugen.

## 25. Idempotenz

Die Game Engine muss wiederholte Anfragen zuverlässig behandeln.

Berücksichtige insbesondere:

- Doppelte Match-Erstellung
- Doppelte Startanfragen
- Doppelte Antwortanfragen
- Wiederholte Timeout-Ereignisse
- Wiederholte Rundenauswertung
- Wiederholte Matchabschlussereignisse

Eine wiederholte Anfrage mit identischem Idempotenzschlüssel und identischem Inhalt soll ein konsistentes Ergebnis erhalten.

Ein identischer Idempotenzschlüssel mit widersprüchlichem Inhalt muss kontrolliert behandelt werden.

Verwende geeignete Datenbank-Constraints und serverseitige atomare Operationen.

Eine reine In-Memory-Prüfung reicht für eine später horizontal skalierbare Anwendung nicht aus.

## 26. Autoritative Zeitverwaltung

Der Server kontrolliert sämtliche spielrelevanten Zeitinformationen.

Vertraue niemals einer vom Client gemeldeten Antwortzeit.

Speichere serverseitige Zeitpunkte für:

- Matchstart
- Rundenbeginn
- Fragefreigabe
- Antwortdeadline
- Eingang der Antwort
- Ende der Auflösung
- Matchabschluss

Der Client erhält ausschliesslich die notwendigen Zeitreferenzen für seine Darstellung.

Die angezeigte Client-Zeit dient der Benutzeroberfläche und entscheidet nicht über die Gültigkeit einer Antwort.

## 27. Deadline-Regeln

Definiere die Behandlung von Antworten an zeitlichen Grenzen eindeutig.

Beispielsweise:

- Vor Fragefreigabe: ablehnen.
- Innerhalb des Antwortfensters: akzeptieren.
- Ab Ablauf der serverseitigen Deadline: ablehnen.
- Nach bereits akzeptierter Antwort: entsprechend Idempotenzregel behandeln.

Lege verbindlich fest, ob die Deadline selbst bereits zum abgelaufenen Zeitraum gehört.

Dokumentiere die gewählte Regel.

Verwende konsistente Zeitvergleiche.

Teste Grenzfälle unmittelbar vor, exakt an und unmittelbar nach der Deadline.

Implementiere noch keine clientseitig steuerbare Latenzkompensation.

## 28. Clock-Abstraktion

Entwickle eine kontrollierbare Zeitabstraktion für die Game Engine.

Die Domänenlogik soll nicht vollständig von direkten, unkontrollierten Date.now-Aufrufen abhängen.

Ermögliche:

- Reale Systemzeit in der Anwendung
- Deterministische Testzeit
- Kontrolliertes Fortschreiten von Zeit in Unit-Tests
- Prüfung exakter Deadline-Grenzen
- Wiederherstellung über persistierte Zeitpunkte

Unterscheide geeignete monotone Laufzeitmessungen von dauerhaft speicherbaren Zeitstempeln.

Vermeide Tests, die für jede Quizrunde tatsächlich 15 Sekunden warten müssen.

## 29. Scheduler

Entwickle einen zuverlässigen Mechanismus für zeitabhängige Zustandstransitionen.

Er muss unter anderem auslösen können:

- Matchstart
- Ende der Vorbereitung
- Fragefreigabe
- Ablauf der Antwortzeit
- Beginn der Antwortauflösung
- Ende der Auflösung
- Beginn der nächsten Runde
- Matchabschluss

Verwende vorhandene Redis- und Hintergrundverarbeitungsinfrastruktur, soweit geeignet.

Vermeide eine Architektur, bei welcher ausschliesslich ein einzelner flüchtiger setTimeout-Aufruf den gesamten Matchfortschritt bestimmt.

Wenn lokale Timer verwendet werden, müssen persistierte Deadlines und eine Wiederherstellungsstrategie vorhanden sein.

## 30. Wiederherstellung nach Serverneustart

Die Engine muss aktive Matchzustände nach einem Serverneustart erkennen können.

Berücksichtige:

- Noch nicht gestartete Matches
- Aktive Fragen
- Bereits abgelaufene Deadlines
- Noch nicht abgeschlossene Auswertungen
- Bereits gespeicherte Teilnehmerantworten
- Abgebrochene Scheduler-Ausführungen

Beim Wiederanlauf müssen fällige Übergänge kontrolliert verarbeitet werden.

Vermeide:

- Doppelte Auswertungen
- Doppelte Antworten
- Doppelte Runden
- Doppelte Abschlussereignisse
- Unbeabsichtigte erneute Freigabe bereits abgeschlossener Fragen

Definiere eine begrenzte Recovery-Strategie für sehr lange unterbrochene Matches.

Ein Match darf nicht unbegrenzt in einem verwaisten Zustand verbleiben.

## 31. Horizontale Skalierbarkeit

Bereite die Engine für mehrere Backend-Instanzen vor.

Verwende PostgreSQL als zuverlässige persistente Grundlage für entscheidende Matchzustände.

Redis kann für Koordination, Ereignisverteilung, temporäre Informationen und Scheduler-Unterstützung verwendet werden.

Vermeide widersprüchliche parallele Matchfortschritte.

Prüfe geeignete Mechanismen:

- Atomare Datenbankoperationen
- Optimistische Zustandsversionen
- Eindeutige Constraints
- Transaktionen
- Kontrollierte verteilte Sperren, falls erforderlich

Eine abgelaufene Redis-Sperre darf nicht dazu führen, dass ein inzwischen ungültiger Worker spätere Zustände überschreibt.

Persistente Zustandsprüfungen müssen weiterhin greifen.

Die vollständige Multiplayer-Skalierungsoptimierung folgt später.

## 32. Zustandsversionierung

Jeder Matchzustand soll eine nachvollziehbare Version besitzen.

Bei relevanten Änderungen wird die Version kontrolliert erhöht.

Beispielsweise:

- Teilnehmer hinzugefügt
- Match gestartet
- Runde freigegeben
- Antwort angenommen
- Runde abgeschlossen
- Match beendet

Verwende die Zustandsversion zur Erkennung konkurrierender Änderungen.

Clients können die Version später verwenden, um veraltete Echtzeitereignisse zu ignorieren.

Die Version darf nicht durch den Client frei festgelegt werden.

## 33. Antwortauswertung

Implementiere die grundlegende serverseitige Antwortauswertung.

Für Single Choice:

- Prüfe die stabile Optionskennung.
- Ermittle die korrekte Antwort aus der fixierten Fragenrevision.
- Vergleiche die abgegebene Antwort.
- Erzeuge ein eindeutiges Auswertungsergebnis.

Mögliche Auswertungszustände:

- CORRECT
- INCORRECT
- TIMEOUT
- INVALID

Ungültige Anfragen sollen normalerweise bereits bei der Antwortannahme abgelehnt werden.

Sie dürfen nicht unkontrolliert als verbindliche Spielerantwort gespeichert werden.

Speichere zusätzlich die tatsächlich serverseitig ermittelte Antwortdauer.

## 34. Vorbereitung des Punktesystems

Task 17 implementiert das vollständige dynamische Punktesystem.

In Task 16 soll die Engine bereits einen geeigneten Bewertungsvertrag bereitstellen.

Dieser kann beispielsweise enthalten:

- Korrektheit
- Antwortdauer
- Schwierigkeit
- Fragetyp
- Rundenindex
- Verwendete Regelsatz-Version

Implementiere keine endgültigen:

- Speed-Boni
- Combo-Boni
- Risikomultiplikatoren
- Power-up-Auswirkungen
- Ranked-Wertungen
- XP-Belohnungen
- Streak-Boni

Für technische Matchzusammenfassungen reichen zunächst korrekte, falsche und nicht beantwortete Fragen.

Falls eine temporäre Bewertungsstrategie für isolierte Tests erforderlich ist, kennzeichne sie ausdrücklich als technische Referenzstrategie.

Keine provisorische Punktelogik als endgültiges Balancing veröffentlichen.

## 35. Antwortfreigabe und Auflösungsphase

Die korrekte Antwort darf erst dann offengelegt werden, wenn die betreffende Runde verbindlich geschlossen wurde.

Die Auflösungsdaten können enthalten:

- Korrekte Antwort
- Eigene abgegebene Antwort
- Eigene Korrektheit
- Antworterklärung
- Tatsächliche Antwortdauer
- Zulässige zusätzliche Rundeninformationen

Bei mehreren Teilnehmern dürfen andere Teilnehmerantworten nicht vorzeitig offengelegt werden.

Verhindere, dass ein früh antwortender Spieler bereits die Lösung erhält, während andere Spieler weiterhin antworten dürfen.

Eine vorzeitige Rundenschliessung, wenn alle Teilnehmer geantwortet haben, muss durch den Regelsatz bestimmt werden.

Standardmässig kann für die erste Engine-Version das feste Antwortzeitfenster verwendet werden.

## 36. Timeout-Verhalten

Wenn ein Teilnehmer innerhalb des gültigen Zeitfensters keine Antwort abgibt, muss dies eindeutig behandelt werden.

Erzeuge einen TIMEOUT beziehungsweise den tatsächlich vorgesehenen Status.

Eine fehlende Antwort darf nicht als zufällig gewählte Antwort behandelt werden.

Eine bereits akzeptierte Antwort darf durch einen später eintreffenden Timeout-Prozess nicht überschrieben werden.

Teste insbesondere gleichzeitige Antwortannahme und Timeout-Verarbeitung.

## 37. Rundenfortschritt

Implementiere den kontrollierten Übergang zur nächsten Runde.

Voraussetzungen:

- Aktuelle Runde geschlossen.
- Antworten verarbeitet.
- Auswertung abgeschlossen.
- Erforderliche Persistierung erfolgreich.
- Auflösungsphase beendet.
- Match weiterhin aktiv.

Die nächste Runde muss eindeutig identifiziert werden.

Eine Runde darf nicht übersprungen oder doppelt gestartet werden, ausser eine ausdrücklich definierte Abbruchregel verlangt dies.

Nach der letzten Runde muss der Match automatisch in den Abschlussprozess wechseln.

## 38. Matchabschluss

Implementiere einen serverseitigen Abschlussprozess.

Er soll mindestens:

- Sämtliche Runden prüfen.
- Teilnehmerantworten zusammenfassen.
- Korrekte Antworten zählen.
- Falsche Antworten zählen.
- Timeouts zählen.
- Start- und Endzeiten speichern.
- Technische Matchdauer berechnen.
- Teilnehmerabschlusszustände aktualisieren.
- Matchstatus auf COMPLETED setzen.
- Abschlussereignis erzeugen.

Implementiere noch keine endgültigen Gewinnerregeln für kompetitive Multiplayer-Modi.

Implementiere keine Rangpunkte oder XP.

Der vollständige Matchabschluss mit Spieleroberfläche und Belohnungslogik wird in späteren Tasks erweitert.

## 39. Matchabbruch

Implementiere kontrollierte Abbruchmöglichkeiten.

Mögliche Abbruchgründe:

- Match vor Start abgebrochen
- Unzureichende Teilnehmer
- Technischer Fehler
- Ungültige Fragenrevision
- Kritische Content-Sperre
- Administrativer Eingriff
- Unwiederherstellbarer Zustand
- Abgelaufener inaktiver Match

Unterscheide:

- Regulär abgeschlossen
- Benutzerseitig abgebrochen
- Administrativ abgebrochen
- Technisch fehlgeschlagen

Dokumentiere den Abbruchgrund.

Ein gewöhnlicher Teilnehmer darf nicht beliebige Matches anderer Benutzer abbrechen.

Bei einem Multiplayer-Match darf ein Teilnehmer nicht automatisch die Autorität besitzen, das gesamte Match für alle anderen zu beenden.

Vollständige Aufgabe- und Niederlageregeln folgen später.

## 40. Persistenz

Verwende das bestehende Prisma- und PostgreSQL-Datenmodell.

Ergänze notwendige Tabellen oder Felder kontrolliert.

Mögliche Entitäten:

- GameMatch
- MatchParticipant
- MatchConfiguration
- MatchRound
- MatchAnswer
- MatchEvent
- MatchResult

Verwende vorhandene Namen und Modelle, sofern diese bereits implementiert wurden.

Berücksichtige:

- Fremdschlüssel
- Eindeutige Constraints
- Zustandsversionen
- Zeitstempel
- Fragenrevisionen
- Teilnehmeridentitäten
- Abbruchgründe
- Regelsatz-Versionen

Vermeide redundante Speicherung vollständiger Frageninhalte, wenn unveränderliche Revisionen bereits vorhanden sind.

## 41. Datenbankmigrationen

Erstelle notwendige Prisma-Migrationen.

Anforderungen:

- Bestehende Benutzer bleiben erhalten.
- Spielerprofile bleiben erhalten.
- Kategorien bleiben erhalten.
- Fragen und Fragenrevisionen bleiben erhalten.
- Bereits vorhandene Matchdaten werden nicht unkontrolliert entfernt.
- Bestehende Fremdschlüssel werden respektiert.
- Neue Constraints sind nachvollziehbar.
- Migrationen funktionieren auf einer neuen Datenbank.
- Migrationen funktionieren auf einer bestehenden kompatiblen Datenbank.

Kein unkontrolliertes prisma migrate reset.

Keine Löschung produktiver Daten.

Prüfe die bisherige Migrationsreihenfolge.

## 42. Matchereignisse

Entwickle typisierte Matchereignisse.

Beispielhafte Ereignisse:

- MATCH_CREATED
- PARTICIPANT_JOINED
- PARTICIPANT_READY
- MATCH_STARTING
- MATCH_STARTED
- ROUND_PREPARING
- QUESTION_OPENED
- ANSWER_ACCEPTED
- QUESTION_CLOSED
- ROUND_RESOLVED
- ROUND_COMPLETED
- MATCH_FINISHING
- MATCH_COMPLETED
- MATCH_CANCELLED
- MATCH_FAILED

Jedes Ereignis benötigt geeignete Metadaten:

- Ereignis-ID
- Ereignistyp
- Match-ID
- Optional Runde-ID
- Zustandsversion
- Serverseitiger Zeitstempel
- Ereignis-Schema-Version

Verwende unterschiedliche interne und öffentliche Ereignisprojektionen, soweit erforderlich.

Interne Lösungsdaten dürfen nicht durch allgemeine Ereignisverteilung öffentlich werden.

## 43. Ereigniskonsistenz

Ein erfolgreich gespeicherter Matchzustand darf nicht unkontrolliert ohne zugehörige Ereignisinformation bleiben.

Prüfe die Verwendung eines transaktionalen Outbox- beziehungsweise vergleichbaren zuverlässigen Mechanismus, wenn dies zur vorhandenen Architektur passt.

Definiere:

- Wann Ereignisse persistiert werden.
- Wann Ereignisse veröffentlicht werden.
- Wie fehlgeschlagene Veröffentlichungen behandelt werden.
- Wie doppelte Ereignisse erkannt werden.
- Wie die Reihenfolge nachvollzogen wird.

Verlasse dich nicht auf eine unbegründete Exactly-Once-Garantie.

Berücksichtige, dass Nachrichten wiederholt oder verzögert eintreffen können.

## 44. REST API

Erstelle geeignete serverseitige Schnittstellen für die Engine.

Verwende die bestehende REST-API-Versionierung.

Mögliche Endpunkte:

POST /api/v1/matches

GET /api/v1/matches/:matchId

POST /api/v1/matches/:matchId/start

POST /api/v1/matches/:matchId/rounds/:roundId/answer

GET /api/v1/matches/:matchId/result

POST /api/v1/matches/:matchId/cancel

Die tatsächliche Endpunktstruktur muss mit vorhandenen Konventionen kompatibel sein.

Stelle nur Endpunkte bereit, für die ein tatsächlich implementierter, autorisierter Anwendungsfall existiert.

Interne Referenzmatches dürfen nicht versehentlich als fertiger öffentlicher Spielmodus verfügbar gemacht werden.

Definiere klar, welche Schnittstellen vor Task 18 lediglich für Tests oder Entwicklungszwecke vorgesehen sind.

## 45. Autorisierung

Alle Matchoperationen benötigen geeignete Berechtigungsprüfungen.

Überprüfe insbesondere:

- Authentifizierter Benutzer
- Tatsächliche Matchteilnahme
- Erlaubte Benutzeraktion
- Matchstatus
- Kontosperrung
- Wartungsmodus
- Administrative Berechtigungen

Verhindere:

- Zugriff auf fremde Matches
- Antwortabgabe für andere Benutzer
- Zugriff auf fremde Teilnehmerdaten
- Manipulation der Teilnehmerliste
- Unberechtigten Matchstart
- Unberechtigten Matchabbruch
- Zugriff auf interne Lösungsdaten

Verwende bestehende Guards und Berechtigungsmodelle.

Erstelle kein zweites Authentifizierungssystem.

## 46. Fehlerverträge

Verwende konsistente API-Fehlercodes.

Mögliche Beispiele:

- MATCH_NOT_FOUND
- MATCH_ACCESS_DENIED
- MATCH_ALREADY_STARTED
- MATCH_NOT_READY
- MATCH_NOT_ACTIVE
- MATCH_INVALID_STATE
- ROUND_NOT_FOUND
- ROUND_NOT_ACTIVE
- QUESTION_NOT_AVAILABLE
- QUESTION_POOL_INSUFFICIENT
- UNSUPPORTED_QUESTION_TYPE
- ANSWER_INVALID
- ANSWER_ALREADY_SUBMITTED
- ANSWER_WINDOW_CLOSED
- MATCH_VERSION_CONFLICT

Passe die tatsächlichen Namen an das bestehende Fehlerformat an.

Fehlermeldungen müssen nachvollziehbar sein.

Sie dürfen keine vertraulichen Lösungsdaten oder unnötigen internen Datenbankinformationen offenlegen.

## 47. WebSocket-Vorbereitung

Verwende die bestehende Socket.IO-Infrastruktur aus Task 04.

Bereite die notwendige Echtzeitintegration der Game Engine vor.

Mögliche öffentliche Ereignisse:

- match:state
- match:started
- round:preparing
- round:question
- round:closed
- round:resolved
- match:completed
- match:cancelled

Trenne Domänenereignisse von Transportereignissen.

Überprüfe die tatsächliche bestehende Event-Namenskonvention.

WebSocket-Clients dürfen keine beliebigen internen Matchbefehle auslösen.

Implementiere noch kein vollständiges Multiplayer-Lobby- oder Matchmaking-System.

Die Game Engine soll jedoch bereits transportunabhängig ansprechbar sein.

## 48. Öffentliche Match-Snapshots

Entwickle einen öffentlichen Match-Snapshot.

Dieser soll später beim erstmaligen Verbindungsaufbau und bei einer erneuten Synchronisierung verwendet werden können.

Mögliche Daten:

- Match-ID
- Öffentlicher Matchstatus
- Aktuelle Zustandsversion
- Eigener Teilnehmerstatus
- Aktuelle Runde
- Gesamtzahl der Runden
- Zulässige aktuelle Frage
- Antwortdeadline
- Eigener Antwortstatus
- Serverseitige Zeitreferenz
- Freigegebene Auswertungsdaten

Ein Snapshot darf keine zukünftigen Fragen und keine noch gesperrten Lösungen enthalten.

Verwende explizite rollen- und zustandsabhängige Datenprojektionen.

Die vollständige Reconnect-Strategie wird in Task 25 erweitert.

## 49. Shared-Verträge

Ergänze geeignete typisierte Verträge im bestehenden Shared-Package.

Beispielsweise:

packages/shared/src/game.ts

packages/shared/src/matches.ts

packages/shared/src/game-events.ts

Verwende bestehende Dateinamen, falls geeignete Verträge bereits vorhanden sind.

Berücksichtige:

- Matchkonfiguration
- Öffentliche Matchzustände
- Öffentliche Rundenzustände
- Teilnehmerstatus
- Öffentliche Fragen
- Antwortanfragen
- Antwortbestätigungen
- Auswertungsergebnisse
- Matchzusammenfassungen
- Ereignisse
- Fehlercodes

Interne Fragenlösungen und private Engine-Daten dürfen nicht unbeabsichtigt in öffentliche Frontend-Verträge übernommen werden.

## 50. Technisches Testlabor

Erstelle bei Bedarf eine kleine entwicklungsinterne Möglichkeit, die Game Engine kontrolliert zu testen.

Beispielsweise:

/dev/game-engine

Oder ein vorhandener interner CLI- beziehungsweise Integrationstest-Workflow.

Das Testlabor kann darstellen:

- Match-ID
- Matchstatus
- Aktuelle Runde
- Zustandsversion
- Fragephase
- Serverseitige Deadline
- Eingegangene Antworten
- Rundenübergänge
- Ereignisprotokoll
- Technischen Abschlussstatus

Verwende das bestehende MINDCLASH-Designsystem, falls eine Browser-Testoberfläche erstellt wird.

Erstelle noch nicht die endgültige spielbare Matchoberfläche.

Diese folgt in Task 18.

Entwicklungsinterne Testfunktionen dürfen in Produktion nicht öffentlich verfügbar sein.

## 51. Observability und Logging

Integriere die Engine in die bestehende Logging-Infrastruktur.

Protokolliere geeignete technische Informationen:

- Match-ID
- Runden-ID
- Zustandsübergang
- Ereignistyp
- Fehlercode
- Zustandsversion
- Request-ID
- Dauer technischer Operationen

Vermeide:

- Passwortdaten
- Sitzungstokens
- Vollständige private Benutzerprofile
- Korrekte Antworten in öffentlich zugänglichen Logs
- Unnötige personenbezogene Informationen
- Unkontrollierte Logmengen

Verwende strukturierte Logs.

Fehlgeschlagene Zustandstransitionen müssen nachvollziehbar untersuchbar sein.

## 52. Sicherheitsmassnahmen

Berücksichtige bereits die späteren Anti-Cheat-Anforderungen.

Verhindere mindestens:

- Manipulierte Antwortzeit
- Mehrfachantworten
- Antwortabgabe vor Fragefreigabe
- Antwortabgabe nach Deadline
- Verwendung fremder Match-IDs
- Verwendung fremder Teilnehmer-IDs
- Verwendung zukünftiger Runden-IDs
- Manipulierte Optionskennungen
- Zugriff auf zukünftige Fragen
- Vorzeitigen Zugriff auf Lösungen
- Manipulation der Matchkonfiguration nach Start
- Unzulässige Zustandstransitionen
- Unkontrollierte Wiederholung von Matchbefehlen

Verwende bestehende Rate-Limit- und Eingabevalidierungsmechanismen.

Die vollständige Fairplay- und Anti-Cheat-Plattform folgt in Task 56.

## 53. Ressourcenbegrenzung

Verhindere unkontrollierten Ressourcenverbrauch.

Definiere sinnvolle Grenzen für:

- Anzahl aktiver Matches pro Benutzer
- Anzahl Fragen pro Match
- Anzahl Teilnehmer pro Referenzmatch
- Maximale Antwortgrösse
- Maximale Konfigurationsgrösse
- Anzahl gleichzeitig geplanter Übergänge
- Wiederholungsversuche fehlgeschlagener Operationen

Verwende vorhandene Konfigurationsmechanismen.

Dokumentiere die Standardwerte.

Vermeide unkontrollierte Hintergrundschleifen oder dauerhaft wachsende In-Memory-Maps.

## 54. Unit-Tests der Zustandsmaschine

Erstelle umfangreiche deterministische Tests.

Mindestens:

- Gültige Match-Erstellung
- Ungültige Matchkonfiguration
- Gültiger Matchstart
- Doppelter Matchstart
- Nicht erlaubter Matchstart
- Gültige Rundenübergänge
- Ungültige Rundenübergänge
- Automatische Fragefreigabe
- Automatischer Timeout
- Rundenauswertung
- Automatischer Rundenfortschritt
- Regulärer Matchabschluss
- Matchabbruch
- Wiederholter Abschluss
- Aktionen nach Matchabschluss
- Aktionen nach Matchabbruch

Verwende kontrollierte Testzeit statt unnötiger realer Wartezeiten.

## 55. Unit-Tests der Fragenauswahl

Teste mindestens:

- Kategoriefilter
- Unterkategoriefilter
- Schwierigkeitsfilter
- Unterstützte Fragetypen
- Ausschluss unveröffentlichter Fragen
- Ausschluss archivierter Fragen
- Ausschluss zeitlich ungültiger Fragen
- Eindeutige Fragen innerhalb eines Matches
- Reproduzierbare Auswahl mit kontrollierter Zufallsquelle
- Zu kleiner Fragenpool
- Fixierte Fragenrevisionen
- Konsistente Antwortreihenfolge

Verwende kleine kontrollierte Fixtures.

## 56. Unit-Tests der Antwortannahme

Teste mindestens:

- Korrekte Antwort
- Falsche Antwort
- Ungültige Optionskennung
- Fehlende Antwort
- Zu grosse Antwortdaten
- Antwort vor Fragefreigabe
- Antwort unmittelbar vor Deadline
- Antwort exakt an Deadline
- Antwort nach Deadline
- Doppelte Antwort
- Idempotente Wiederholung
- Widersprüchliche Wiederholung
- Antwort auf falsche Runde
- Antwort auf fremden Match
- Antwort nach Matchabschluss

Die genaue zeitliche Erwartung muss mit der definierten Deadline-Regel übereinstimmen.

## 57. Datenbank-Integrationstests

Verwende eine isolierte Testdatenbank.

Teste:

- Persistierung eines Matches
- Persistierung der Teilnehmer
- Persistierung der Fragenrevisionen
- Persistierung der Runden
- Persistierung der Antworten
- Eindeutige Antwort-Constraints
- Zustandsversionierung
- Transaktionsverhalten
- Gleichzeitige Antworten
- Gleichzeitige Zustandstransitionen
- Wiederholte Auswertung
- Matchabschluss
- Matchabbruch
- Datenbankfehler während eines Übergangs
- Wiederherstellung nach einem Prozessneustart

Teste notwendige Migrationen auf dem bestehenden Datenmodell.

## 58. Parallelitäts- und Race-Condition-Tests

Teste besonders kritische gleichzeitige Ereignisse.

Mindestens:

1. Zwei identische Startanfragen gleichzeitig.
2. Zwei unterschiedliche Antworten desselben Teilnehmers gleichzeitig.
3. Antwort und Timeout gleichzeitig.
4. Zwei Scheduler-Prozesse versuchen dieselbe Runde abzuschliessen.
5. Zwei Backend-Instanzen versuchen die nächste Runde zu starten.
6. Matchabbruch während einer laufenden Frage.
7. Serverneustart nach gespeicherter Antwort.
8. Serverneustart zwischen Rundenauswertung und Ereignisveröffentlichung.

Überprüfe, dass keine widersprüchlichen Zustände entstehen.

Wenn mehrere echte Backend-Instanzen in der Ausführungsumgebung nicht verfügbar sind, bereite die entsprechenden Tests für die vorhandene CI vor und dokumentiere die Einschränkung.

## 59. Vollständige Matchsimulation

Erstelle mindestens eine vollständige automatisierte Matchsimulation.

Beispiel:

- Zwei kontrollierte Testteilnehmer
- Zehn Fragen
- Gemischte korrekte und falsche Antworten
- Mehrere Timeouts
- Mindestens eine wiederholte Antwortanfrage
- Vollständige Rundenauswertung
- Regulärer Matchabschluss

Überprüfe:

- Exakt zehn Runden
- Keine Fragenwiederholung
- Höchstens eine verbindliche Antwort pro Teilnehmer und Runde
- Keine vorzeitige Lösungsveröffentlichung
- Korrekte Zustandsübergänge
- Konsistente Teilnehmerzusammenfassungen
- Genau ein logischer Matchabschluss

Verwende kontrollierte Testzeit.

Erstelle zusätzlich Simulationen für Abbruch und Wiederherstellung.

## 60. Performance-Prüfung

Führe eine realistische technische Basisprüfung der Engine durch.

Untersuche beispielsweise:

- Match-Erstellungsdauer
- Fragenauswahldauer
- Antwortannahmedauer
- Rundenauswertungsdauer
- Datenbankabfragen pro Runde
- Verhalten bei mehreren parallelen Matches
- Anzahl doppelter oder verlorener Antworten
- Ressourcenverbrauch

Verwende abgestufte Testmengen, beispielsweise:

- 1 Match
- 10 parallele Matches
- 50 parallele Matches
- Optional 100 parallele Matches, sofern die Umgebung geeignet ist

Dokumentiere die tatsächliche Testumgebung.

Erfinde keine Messwerte.

Bezeichne eine lokale Simulation nicht als Nachweis vollständiger Produktionsskalierbarkeit.

Die umfassende Last- und Performance-Optimierung folgt in Task 58.

## 61. Regressionstests

Führe sämtliche relevanten vorhandenen Prüfungen aus.

Berücksichtige:

- Shared-Build
- Backend-Build
- Frontend-Build
- Typecheck
- ESLint
- Unit-Tests
- API-Tests
- Datenbanktests
- Redis-Tests
- WebSocket-Tests
- Authentifizierung
- Spielerprofile
- Administration
- Fragenverwaltung
- Content-Validierung
- Content-Import
- Browserprüfungen
- Dependency-Audit
- Neue Game-Engine-Tests

Berücksichtige die Korrektur aus Task 14.2:

Die Basistests müssen mit aktuellen Build-Artefakten ausgeführt werden.

Deaktiviere keine bestehenden Tests.

Schwäche keine Sicherheitsprüfungen ab.

Dokumentiere externe Blockaden getrennt von tatsächlichen Codefehlern.

## 62. Continuous Integration

Integriere die Game-Engine-Prüfungen in die vorhandene GitHub-Actions-Pipeline.

Mindestens:

- Deterministische Zustandsmaschinentests
- Fragenauswahltests
- Antwortvalidierung
- Deadline-Grenzfälle
- Datenbank-Integrationstests
- Parallelitätsprüfungen
- Vollständige Matchsimulation
- Schutz vor vorzeitiger Lösungsveröffentlichung

Verwende kleine isolierte Fixtures für reguläre CI-Tests.

Importiere nicht bei jedem Unit-Test den vollständigen initialen Fragenbestand.

Dokumentiere aufwendigere Performance-Tests separat.

## 63. Vorbereitung zukünftiger Tasks

Die Architektur muss folgende Erweiterungspunkte bereitstellen:

### Task 17

Dynamisches Punktesystem, Geschwindigkeitsboni, Schwierigkeitsfaktoren und Combos.

### Task 18

Interaktive grafische Matchoberfläche mit Timer, Antwortoptionen, Animationen und Rundenübergängen.

### Task 19

Trainingsmodus und computergesteuerte Teilnehmer.

### Task 20

Matchabschluss, Ergebnisdarstellung und detaillierte Rundenübersicht.

### Task 21

Multiplayer-Session-System.

### Task 22

Private Lobbys.

### Task 23

Strategische Themenwahl durch Knowledge Draft.

### Task 24

Echte Online-1-gegen-1-Duelle.

### Task 25

Reconnect und Multiplayer-Stabilität.

Implementiere die dafür erforderlichen grundlegenden Schnittstellen, ohne die späteren Funktionen bereits vollständig vorwegzunehmen.

## 64. Dokumentation

Erstelle beziehungsweise aktualisiere:

docs/GAME_ENGINE.md

docs/MATCH_STATE_MACHINE.md

docs/ROUND_LIFECYCLE.md

docs/GAME_RULESETS.md

docs/QUESTION_SELECTION.md

docs/ANSWER_EVALUATION.md

docs/GAME_TIME_AUTHORITY.md

docs/GAME_ENGINE_PERSISTENCE.md

docs/GAME_EVENTS.md

docs/GAME_ENGINE_SECURITY.md

docs/GAME_ENGINE_RECOVERY.md

docs/GAME_ENGINE_TESTING.md

docs/ACCEPTANCE_TASK_16.md

Dokumentiere mindestens:

- Engine-Architektur
- Matchzustände
- Rundenzustände
- Erlaubte Übergänge
- Teilnehmerzustände
- Fragenauswahl
- Fragenrevisionen
- Antwortannahme
- Deadline-Regeln
- Zeitverwaltung
- Persistenz
- Idempotenz
- Parallelitätskontrolle
- Ereignisse
- Neustart-Wiederherstellung
- Sicherheitsgrenzen
- Unterstützte Fragetypen
- Bekannte Einschränkungen
- Erweiterungspunkte

Erstelle verständliche Zustandsdiagramme, beispielsweise mit Mermaid.

Aktualisiere zusätzlich die relevanten Hauptdokumente:

- README.md
- ARCHITECTURE.md
- ROADMAP.md
- PROGRESS.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- CHANGELOG.md

## 65. GitHub-Sicherung

Dieser Abschnitt ist verbindlich.

Sichere während der Entwicklung regelmässig sinnvolle Zwischenstände.

Empfohlene Commit-Struktur:

feat: add authoritative game engine domain

feat: add match and round state machines

feat: integrate question selection and revision snapshots

feat: implement server-side answer submission and evaluation

feat: add match scheduling and recovery

feat: integrate game API and shared contracts

test: cover game lifecycle and concurrent transitions

docs: complete task 16 acceptance documentation

Passe die tatsächlichen Commits an den Arbeitsverlauf an.

Vor jedem Commit:

- Git-Status kontrollieren.
- Betroffene Dateien kontrollieren.
- Zugangsdaten ausschliessen.
- Fremde Änderungen nicht übernehmen.
- Private Umgebungsdateien ausschliessen.

Ein lokaler oder cloudinterner Commit reicht nicht aus.

Pushe die vollständigen Änderungen auf GitHub.

Falls der direkte Push in Codex Cloud nicht möglich ist, verwende die vorgesehene Pull-Request-Funktion.

Erstelle einen Pull Request für den korrekten Zielbranch.

Überprüfe, ob die tatsächlichen Commits auf GitHub vorhanden sind.

Überprüfe den CI-Status.

Kein Force Push.

Keine unkontrollierte Branch-Löschung.

Keine Umgehung erforderlicher Freigaben.

Falls Task 15 noch nicht gemergt wurde, dokumentiere die tatsächliche Branch-Abhängigkeit und vermeide einen inkompatiblen Parallelstand.

## 66. Verbindliche Abnahmekriterien

Task 16 gilt erst als vollständig umgesetzt, wenn:

- Der vorherige Entwicklungsstand überprüft wurde.
- Eine zentrale serverseitige Game Engine vorhanden ist.
- Eine explizite Match-Zustandsmaschine vorhanden ist.
- Eine explizite Runden-Zustandsmaschine vorhanden ist.
- Teilnehmerzustände verwaltet werden.
- Matchkonfigurationen serverseitig validiert werden.
- Fragen serverseitig ausgewählt werden.
- Nur zulässige Fragen in tatsächlichen Matches verwendet werden.
- Fragenrevisionen fixiert werden.
- Mindestens Single Choice vollständig unterstützt wird.
- Öffentliche Fragenprojektionen keine Lösungen enthalten.
- Antwortannahme vollständig serverseitig kontrolliert wird.
- Verbindliche Antworten nicht dupliziert werden können.
- Zeitlimits serverseitig kontrolliert werden.
- Deadline-Grenzfälle getestet sind.
- Timeouts korrekt behandelt werden.
- Rundenauswertung funktioniert.
- Automatischer Rundenfortschritt funktioniert.
- Regulärer Matchabschluss funktioniert.
- Kontrollierter Matchabbruch funktioniert.
- Matchzustände dauerhaft gespeichert werden.
- Serverneustarts kontrolliert behandelt werden können.
- Konkurrierende Zustandstransitionen abgesichert sind.
- Öffentliche Match-Snapshots funktionieren.
- Berechtigungsprüfungen vorhanden sind.
- Relevante Ereignisse erzeugt werden.
- Eine vollständige automatisierte Matchsimulation erfolgreich ausgeführt wurde.
- Relevante Unit- und Integrationstests vorhanden sind.
- Bestehende Funktionen nicht beschädigt wurden.
- Extern blockierte Prüfungen dokumentiert wurden.
- Die Architektur dokumentiert wurde.
- Der vollständige Quellcode auf GitHub gesichert wurde.

Wenn einzelne Kriterien fehlen, kennzeichne Task 16 als teilweise umgesetzt beziehungsweise entsprechend blockiert.

Behaupte keine erfolgreiche Abnahme ohne tatsächliche Prüfnachweise.

## 67. Nicht Bestandteil von Task 16

Implementiere noch nicht:

- Endgültiges dynamisches Punktesystem
- Vollständige öffentliche Matchoberfläche
- Produktionsfähige Bots
- Vollständigen Trainingsmodus
- XP-Belohnungen
- Ranked-Wertung
- Matchmaking
- Öffentliche Multiplayer-Lobbys
- Knowledge Draft
- Power-ups
- Team Clash
- Knowledge Royale
- Knowledge Conquest
- Vollständige Multiplayer-Reconnect-Mechanismen
- Vollständige Anti-Cheat-Plattform

Diese Funktionen folgen entsprechend der Roadmap.

Die interne Game Engine muss jedoch so gestaltet sein, dass diese Erweiterungen später integriert werden können.

## 68. Abschlussbericht

Erstelle einen ausführlichen technischen Abschlussbericht.

### Repository

- Ausgangscommit
- Entwicklungsbranch
- Neue Commits
- Geänderte Dateien
- Neue Dateien
- Pull-Request-Link
- Push-Status
- Merge-Status
- CI-Status

### Vorherige Aufgabe

- Tatsächlicher Abschlussstatus von Task 15
- Anzahl vorhandener Content-Fragen
- Anzahl tatsächlich veröffentlichter Fragen
- Anzahl für die Engine verfügbarer Fragen
- Bekannte Content-Einschränkungen

### Game Engine

- Implementierte Matchzustände
- Implementierte Rundenzustände
- Implementierte Teilnehmerzustände
- Unterstützte Fragetypen
- Unterstützte Referenzregelsätze
- Matchkonfigurationsmöglichkeiten
- Persistenzarchitektur
- Zeitverwaltung
- Scheduler
- Recovery-Strategie
- Ereignisarchitektur

### Sicherheit

- Autorisierung
- Idempotenz
- Deadline-Schutz
- Schutz vor Mehrfachantworten
- Schutz vor Lösungsveröffentlichung
- Parallelitätskontrolle
- Ressourcenbegrenzung

### Tests

- Anzahl Unit-Tests
- Anzahl Integrationstests
- Anzahl vollständiger Matchsimulationen
- Parallelitätstests
- Recovery-Tests
- Tatsächliche Build-Ergebnisse
- Typecheck
- Lint
- Regressionstests
- CI-Ergebnisse

### Performance

- Tatsächliche Match-Erstellungsdauer
- Tatsächliche Antwortannahmedauer
- Tatsächliche Auswertungsdauer
- Getestete parallele Matches
- Bekannte Grenzen
- Verwendete Ausführungsumgebung

### Restarbeiten

- Externe Blockaden
- Fehlende Abnahmekriterien
- Bekannte technische Einschränkungen
- Vorbereitete Erweiterungen für Task 17

## 69. Projektfortschritt

Aktualisiere den tatsächlichen Fortschritt.

Bei vollständiger Umsetzung von Task 15 und Task 16:

16 von 60 Haupttasks.

26,7 % der Haupttasks umgesetzt.

Phase 4 – Quiz-Engine: 1 von 5 Tasks umgesetzt.

Falls Task 15 noch nicht vollständig abgeschlossen wurde, dokumentiere dies getrennt.

Verwechsle die Anzahl bearbeiteter Tasks nicht mit der Anzahl vollständig abgenommener Tasks.

## 70. Abschlussanweisung

Beginne jetzt mit der Analyse des aktuellen Repositorys und den tatsächlichen Implementierungsarbeiten.

Entwickle die zentrale Game Engine vollständig serverseitig.

Priorisiere Korrektheit, nachvollziehbare Zustandstransitionen, Sicherheit und Erweiterbarkeit.

Sichere regelmässig Zwischenstände auf GitHub.

Erstelle nicht lediglich eine Architekturplanung, sondern implementiere die tatsächlich funktionsfähige Engine inklusive Tests.

Beginne nach Abschluss nicht automatisch mit Task 17.

Der nächste Entwicklungsauftrag lautet:

TASK 17/60 – Dynamisches Punktesystem, Bewertungsstrategien, Geschwindigkeitsboni und Combo-System.
# MINDCLASH – verbindliche Entwicklungsregeln

1. Ausschliesslich das ausdrücklich zugewiesene Arbeitspaket bearbeiten. Niemals selbstständig das nächste beginnen.
2. Zuerst Repository, Architektur, Git-Status und vorhandene Werkzeuge analysieren. Das vorherige Paket vollständig anhand seiner Abnahmekriterien prüfen; bei Task 01 stattdessen den Ausgangszustand.
3. Bestehende Tests vor Änderungen ausführen. Blockierende Altfehler zuerst beheben. Funktionierende Features bewahren; Entfernung nur nach begründeter Genehmigung.
4. Modular und wartbar arbeiten, TypeScript strikt typisieren, Komponenten und Verträge wiederverwenden. Keine unnötigen Abhängigkeiten oder grundlegenden Architekturänderungen ohne Genehmigung.
5. Keine funktionslosen Buttons, vorgetäuschten Backend-Funktionen oder versteckten Platzhalter. Testdaten ausdrücklich kennzeichnen.
6. Spielentscheidende Aktionen serverseitig validieren. Zeitlimits, Punkte und Matchzustände kontrolliert der Server. Richtige Antworten niemals vor Abschluss einer Frage offenlegen. Keine Pay-to-Win-Mechaniken.
7. Responsive, professionell-futuristische UI. Sicherheit, Performance, Fehlerfälle und Seiteneffekte prüfen.
8. Neue Funktionen automatisiert testen und bestehende Funktionen auf Regressionen prüfen. Relevante Builds, Typprüfung, Lint, Unit-, Integrations- und E2E-Tests durchführen. Fehler beheben und betroffene Prüfungen wiederholen.
9. Änderungen, Architekturentscheidungen, tatsächliche Testergebnisse und offene Probleme in den Projektdokumenten pflegen. Nicht durchgeführte Prüfungen mit Grund nennen. Keine erfundenen Ergebnisse.
10. Abschlussbericht: Nummer, Name, Vorgängerprüfung, Funktionen, neue und geänderte Dateien, Tests mit Ergebnissen, Fehlerbehebungen, offene Probleme, Sicherheit, Auswirkungen, lokale Start- und Prüfanleitung. ABGESCHLOSSEN nur nach erfüllten Abnahmekriterien und erfolgreichen relevanten Tests; sonst BLOCKIERT mit konkretem Entscheidungsbedarf.
11. Erst nach erfolgreicher Prüfung der aktuellen und vorherigen Task nach der nächsten fragen. Die vorgegebene Abschlussformulierung verwenden. Bei Task 01 gilt der ursprüngliche Projektzustand anstelle der Vorgänger-Task.

Die folgende Cloud-Strategie präzisiert vorübergehend die Regeln 2, 3, 8, 10 und 11 für externe Blockaden, aufgeschobene Prüfungen und Statusmeldungen.

## MINDCLASH – Vorübergehende Cloud-Entwicklungsstrategie

### 1. Geänderte Rahmenbedingungen

Der Projektverantwortliche arbeitet momentan nicht an seinem primären Entwicklungscomputer.

Die Entwicklung von MINDCLASH soll deshalb vorübergehend ausschliesslich über Codex Cloud und das GitHub-Repository erfolgen.

Das aktuelle Ziel ist, den Quellcode und die gesamte Softwarearchitektur möglichst weit voranzubringen, ohne eine lokale Entwicklungsumgebung auf dem Computer des Projektverantwortlichen vorauszusetzen.

### 2. Neue verbindliche Arbeitsregeln

- Entwickle sämtliche Funktionen direkt im Repository.
- Nutze die verfügbaren Möglichkeiten der Cloud-Entwicklungsumgebung.
- Verlange keine lokale Installation von Software auf dem Computer des Projektverantwortlichen.
- Verlange keine lokale Einrichtung von PostgreSQL, Redis, Docker oder Node.js.
- Verlange keine computerspezifischen Konfigurationsänderungen.
- Implementiere alle technisch möglichen Bestandteile der jeweiligen Task.
- Führe sämtliche in der Cloud ausführbaren Tests tatsächlich durch.
- Bereite nicht ausführbare Tests vollständig vor.
- Dokumentiere fehlende Infrastruktur und externe Blockaden.
- Erfinde niemals erfolgreiche Testergebnisse.
- Verwende keine vorgetäuschten produktiven Backend-Funktionen.
- Verändere keine grundlegenden Technologien ausschliesslich aufgrund vorübergehender Cloud-Einschränkungen.

### 3. Angepasste Regel für vorherige Tasks

Überprüfe weiterhin vor jeder neuen Task den vorherigen Projektzustand.

Unterscheide jedoch zwischen:

A. Tatsächlichen Programmierfehlern:

Diese müssen untersucht und behoben werden.

B. Externen Infrastrukturblockaden:

Diese müssen dokumentiert werden, dürfen aber die Entwicklung unabhängiger Funktionen nicht unnötig verhindern.

C. Fehlenden Laufzeittests:

Diese müssen vorbereitet und später nachgeholt werden.

D. Fehlenden Voraussetzungen für abhängige Funktionen:

Diese müssen ausdrücklich dokumentiert werden. Implementiere nur diejenigen Bestandteile, die ohne diese Voraussetzungen sinnvoll entwickelt werden können.

Die aktuelle Prisma-Netzwerkblockade ist eine bekannte externe Infrastrukturblockade.

Versuche nicht bei jeder neuen Task erneut, dieselbe unveränderte Netzwerkblockade zu beheben.

Prüfe sie erneut, wenn sich die technischen Voraussetzungen geändert haben.

### 4. Entwicklung trotz fehlender Backend-Verfügbarkeit

Entwickle Frontend und Backend weiterhin anhand klar definierter gemeinsamer Schnittstellen.

Verwende bei Bedarf:

- Typisierte API-Verträge
- Gemeinsame TypeScript-Typen
- Service-Schnittstellen
- Entwicklungs-Fixtures
- Mock Service Worker oder vergleichbare Testmechanismen
- Isolierte Komponententests
- Deterministische Testdaten
- Simulierte Netzwerkantworten für Entwicklungszwecke
- Storybook, sofern sinnvoll und mit der Architektur kompatibel

Sämtliche simulierten Daten müssen eindeutig als Entwicklungs- oder Testdaten gekennzeichnet sein.

Produktive Funktionen dürfen niemals unbemerkt auf simulierte Ergebnisse zurückfallen.

Die spätere Anbindung an die tatsächlichen Backend-Dienste muss ohne grundlegenden Umbau möglich sein.

### 5. Neuer Task-Status

Verwende folgende Statuswerte:

- AUSSTEHEND
- IN ENTWICKLUNG
- IMPLEMENTIERT – ABNAHME OFFEN
- TEILWEISE IMPLEMENTIERT
- BLOCKIERT
- VOLLSTÄNDIG ABGENOMMEN

Eine implementierte Funktion mit ausstehenden Integrationstests darf nicht als vollständig abgenommen bezeichnet werden.

### 6. Fortschrittsverwaltung

Dokumentiere getrennt:

- Implementierungsfortschritt
- Testfortschritt
- Technischen Abnahmefortschritt
- Bekannte Programmierfehler
- Externe Infrastrukturblockaden

Pflege folgende Dateien:

- PROGRESS.md
- TEST_REPORT.md
- CHANGELOG.md
- KNOWN_ISSUES.md
- docs/BLOCKED_CHECKS.md

Erstelle zusätzlich:

- docs/CLOUD_DEVELOPMENT.md
- docs/PENDING_INTEGRATION.md
- docs/FINAL_ACCEPTANCE_CHECKLIST.md

Sämtliche später nachzuholenden Arbeiten müssen dort nachvollziehbar erfasst werden.

### 7. Repository-Qualität

Achte besonders darauf, dass sämtliche implementierten Funktionen, Konfigurationen, Migrationen, Tests und Dokumentationen im Repository enthalten sind.

Vermeide undokumentierte Änderungen, die ausschliesslich in der temporären Cloud-Umgebung bestehen.

Dokumentiere die tatsächlichen Änderungen und stelle sicher, dass sie über den vorgesehenen Git- beziehungsweise Pull-Request-Workflow übernommen werden können.

### 8. Spätere vollständige Abnahme

Sobald eine geeignete Entwicklungsumgebung verfügbar ist, müssen sämtliche offenen Prüfungen nachgeholt werden.

Dazu gehören insbesondere:

- Prisma-Engine-Installation
- PostgreSQL-Integration
- Datenbankmigrationen
- Seed-Prozesse
- Vollständiger Backend-Build
- REST-API-Laufzeittests
- Redis-Integration
- WebSocket-Laufzeittests
- Mehrinstanzbetrieb
- Multiplayer-Tests
- Browser-End-to-End-Tests
- Sicherheitsprüfungen
- Belastungstests
- Produktionskonfiguration

Diese Anforderungen werden nicht gestrichen, sondern zeitlich verschoben.

### 9. Abschluss jeder Task

Erstelle weiterhin einen ausführlichen Abschlussbericht.

Berichte getrennt über:

1. Implementierte Funktionen
2. Überprüfung vorheriger Tasks
3. Erfolgreich ausgeführte Tests
4. Fehlgeschlagene Tests
5. Blockierte Tests
6. Noch offene Integrationsarbeiten
7. Bekannte technische Risiken
8. Neue und geänderte Dateien
9. Tatsächlichen Repository-Status

Wenn sämtliche sinnvoll ausführbaren Arbeiten der aktuellen Task erledigt sind und lediglich dokumentierte externe Infrastrukturblockaden bestehen, darfst du nach der nächsten unabhängigen Task fragen.

Beginne weiterhin niemals eigenständig mit einer neuen Haupttask.

Speichere diese vorübergehende Cloud-Entwicklungsstrategie in AGENTS.md.

Die ursprüngliche MINDCLASH-Projektbeschreibung und die Entwicklungsroadmap mit 60 Tasks bleiben unverändert gültig.
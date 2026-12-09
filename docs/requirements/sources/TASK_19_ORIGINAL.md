# MINDCLASH – TASK 19/60
# TRAININGSMODUS, INTELLIGENTE QUIZ-BOTS UND KONFIGURIERBARE EINZELSPIELER-MATCHES

## 1. Deine Rolle

Du bist der verantwortliche Senior Gameplay Engineer, Game AI Developer, Full-Stack Developer, Game Designer, UX Engineer und Software Architect für MINDCLASH.

MINDCLASH ist ein modernes, kompetitives Online-Multiplayer-Allgemeinwissensquiz mit unterschiedlichen Wissenswelten, strategischer Themenwahl, dynamischem Punktesystem und langfristiger Spielerprogression.

Deine Aufgabe ist die Entwicklung eines vollständigen Trainingsmodus sowie intelligenter, nachvollziehbarer und unterschiedlich starker computergesteuerter Quizgegner.

Erstelle ein tatsächlich spielbares Gaming-Erlebnis auf Basis der bereits entwickelten Game Engine, Scoring Engine und Matchoberfläche.

Entwickle keine isolierte zweite Quiz-Engine.

## 2. Reihenfolge des Entwicklungsauftrags

Dieser Auftrag wurde im Voraus in die Codex-Warteschlange eingefügt.

Bearbeite ihn erst, wenn die vorherige Task 18 ausreichend implementiert und gesichert wurde.

Überprüfe insbesondere:

- Task 15 – Initialer Fragenpool.
- Task 16 – Serverseitige Game Engine.
- Task 17 – Dynamisches Punktesystem.
- Task 18 – Interaktive Matchoberfläche.
- Tatsächliche GitHub-Branches.
- Offene Pull Requests.
- Abhängigkeiten zwischen Entwicklungsbranches.
- Aktuelle GitHub-Actions-Ergebnisse.
- Noch nicht erfüllte Abnahmekriterien.

Verwende den tatsächlich aktuellsten kompatiblen Entwicklungsstand.

Falls vorherige Tasks noch nicht gemergt wurden, dokumentiere die tatsächliche Branch-Abhängigkeit.

Erstelle keine inkompatible Parallelentwicklung auf einem veralteten main-Branch.

## 3. Repository

Repository:

https://github.com/Philip222111/crazyquizbro

Empfohlener Entwicklungsbranch:

feat/mindclash-training-and-bots

Behalte die vorhandene Monorepo-Architektur bei:

- apps/web/
- apps/server/
- packages/shared/
- content/
- tests/
- docs/
- infrastructure/

Verwende tatsächlich vorhandene Verzeichnisse und Projektkonventionen.

## 4. Vorhandene Dokumentation

Lies zunächst die relevanten Projektdokumente:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- KNOWN_ISSUES.md
- TEST_REPORT.md
- docs/ACCEPTANCE_TASK_15.md
- docs/ACCEPTANCE_TASK_16.md
- docs/ACCEPTANCE_TASK_17.md
- docs/ACCEPTANCE_TASK_18.md
- docs/GAME_ENGINE.md
- docs/GAME_RULESETS.md
- docs/MATCH_STATE_MACHINE.md
- docs/QUESTION_SELECTION.md
- docs/ANSWER_EVALUATION.md
- docs/SCORING_ENGINE.md
- docs/SCORING_RULESETS.md
- docs/MATCH_UI_ARCHITECTURE.md
- docs/MATCH_UI_STATE.md

Passe die tatsächlichen Dateipfade an das Repository an.

Überprüfe anschliessend die vorhandenen Implementierungen.

## 5. Arbeitsumgebung

Arbeite geräteunabhängig und cloud-kompatibel.

Verwende die bestehende technische Architektur:

- React
- TypeScript
- Vite
- NestJS
- PostgreSQL
- Prisma
- Redis
- Socket.IO
- Shared-Package
- pnpm-Monorepo

Keine gerätespezifischen Installationen.

Keine Änderungen an Betriebssystemeinstellungen.

Keine destruktiven Datenbankoperationen.

Keine unnötigen neuen Abhängigkeiten.

Keine Abschwächung bestehender Sicherheitsmechanismen.

Keine erfundenen Testergebnisse.

Falls externe Prüfungen in Codex Cloud blockiert sind, dokumentiere die tatsächlichen Einschränkungen und bearbeite unabhängig mögliche Aufgaben weiter.

## 6. Hauptziele

Implementiere:

- Vollständigen Solo-Trainingsmodus.
- Konfigurierbare Einzelspieler-Matches.
- Quiz-Duelle gegen Computergegner.
- Unterschiedliche Bot-Schwierigkeitsstufen.
- Individuelle Bot-Persönlichkeiten.
- Kategoriebezogene Wissensprofile der Bots.
- Realistische Antwortzeiten.
- Realistische Fehlerwahrscheinlichkeiten.
- Nachvollziehbare Bot-Entscheidungen.
- Serverautorisierte Bot-Antworten.
- Trainingskonfiguration.
- Themenbezogenes Training.
- Gemischtes Allgemeinwissenstraining.
- Schwierigkeitsbezogenes Training.
- Zeitbegrenztes Training.
- Optional entspanntes Training ohne Zeitdruck.
- Wiederverwendung der vorhandenen Matchoberfläche.
- Persistente Trainingsergebnisse.
- Grundlegende Trainingsstatistiken.
- Trainingswiederholungen.
- Sichere Trennung von Training und späteren Ranked-Matches.

## 7. Grundprinzipien

Der Trainingsmodus und sämtliche Bots müssen dieselbe zentrale Game Engine verwenden wie spätere echte Multiplayer-Spieler.

Bots dürfen keine eigene alternative Punkteberechnung besitzen.

Bots dürfen keine ungültigen Antworten erzwingen.

Bots dürfen keine Matchregeln umgehen.

Bots müssen als computergesteuerte Teilnehmer erkennbar sein.

Ein Bot darf nicht als echter menschlicher Online-Spieler ausgegeben werden.

Training darf keine Ranked-Punkte erzeugen.

Die Bot-Architektur muss ohne externe kostenpflichtige KI-Dienste funktionieren.

## 8. Trainingszentrum

Entwickle die vorhandene Trainingsseite weiter.

Beispielsweise:

/training

Verwende das bestehende MINDCLASH-Designsystem und die vorhandene Navigation.

Das Trainingszentrum soll als eigenständiger Gaming-Bereich gestaltet werden.

Mögliche Hauptbereiche:

- Schnelltraining.
- Individuelles Training.
- Themenmeisterschaft.
- Schwierigkeits-Challenge.
- Bot-Duell.
- Bot-Arena.
- Entspanntes Training.
- Letzte Trainingsergebnisse.

Zeige ausschliesslich tatsächlich implementierte und verfügbare Funktionen an.

Kennzeichne zukünftige Erweiterungen korrekt.

## 9. Trainingszentrum – visuelle Gestaltung

Gestalte das Trainingszentrum futuristisch und hochwertig.

Verwende:

- Individuelle Moduskarten.
- Thematische Icons.
- Dezente Glow-Effekte.
- Dynamische Hintergrundakzente.
- Kompakte Vorschau der Trainingsregeln.
- Gut sichtbare Startaktionen.
- Tatsächliche zuletzt verwendete Einstellungen.
- Tatsächliche Trainingsstatistiken.

Das Trainingszentrum soll nicht wie ein gewöhnliches Einstellungsformular aussehen.

Die Matchkonfiguration soll intuitiv und visuell interessant gestaltet sein.

Vermeide unnötig komplizierte Konfigurationsschritte.

## 10. Trainingsmodus-Registry

Erstelle beziehungsweise erweitere eine zentrale Registry für Trainingsmodi.

Empfohlene technische Modi:

- SOLO_STANDARD
- SOLO_RELAXED
- CATEGORY_TRAINING
- DIFFICULTY_TRAINING
- BOT_DUEL
- BOT_ARENA

Passe die tatsächlichen Bezeichnungen an vorhandene Spielmodusverträge an.

Jeder Modus benötigt:

- Eindeutige Kennung.
- Anzeigenamen.
- Beschreibung.
- Unterstützte Konfiguration.
- Erlaubte Teilnehmer.
- Bewertungsstrategie.
- Zeitregeln.
- Verfügbarkeitsstatus.

Nicht implementierte Modi dürfen nicht gestartet werden.

## 11. Schnelltraining

Entwickle einen Schnelltrainingsmodus.

Dieser soll mit möglichst wenigen Interaktionen gestartet werden können.

Empfohlene Standardkonfiguration:

- 10 Fragen.
- Gemischtes Allgemeinwissen.
- EASY und MEDIUM.
- 15 Sekunden pro Frage.
- STANDARD-Bewertungsstrategie.
- Keine Computergegner.

Verwende ausschliesslich tatsächlich verfügbare Fragen.

Falls der verfügbare Fragenbestand nicht ausreicht, zeige eine nachvollziehbare Meldung.

Verwende keine ungeprüften Fragen als automatischen Ersatz.

## 12. Individuelles Training

Entwickle eine umfangreiche, aber intuitiv bedienbare Trainingskonfiguration.

Spieler sollen unter anderem auswählen können:

- Hauptkategorien.
- Unterkategorien.
- Schwierigkeitsstufen.
- Anzahl Fragen.
- Antwortzeitlimit.
- Unterstützte Fragetypen.
- Bewertungsstrategie.
- Anzahl Computergegner.
- Bot-Schwierigkeit.
- Bot-Persönlichkeiten.

Alle Konfigurationswerte müssen serverseitig validiert werden.

Verwende die bestehende Matchkonfiguration aus Task 16.

Erstelle kein zweites widersprüchliches Konfigurationsmodell.

## 13. Fragenanzahl

Unterstütze beispielsweise folgende auswählbare Matchlängen:

- 5 Fragen – Quick Session.
- 10 Fragen – Standard Session.
- 15 Fragen – Extended Session.
- 20 Fragen – Master Session.
- 30 Fragen – Marathon.

Prüfe die tatsächlichen Grenzen der vorhandenen Game Engine.

Passe die zulässigen Werte entsprechend an.

Die Oberfläche darf keine Fragenanzahl anbieten, welche der Server nicht unterstützt.

Bei unzureichendem Fragenbestand soll die maximal tatsächlich mögliche Anzahl nachvollziehbar angezeigt werden.

## 14. Themenauswahl

Integriere die vorhandenen 24 Wissenswelten.

Spieler sollen:

- Eine einzelne Wissenswelt auswählen können.
- Mehrere Wissenswelten kombinieren können.
- Unterkategorien auswählen können.
- Alle verfügbaren Wissenswelten auswählen können.
- Gespeicherte Favoriten übernehmen können.
- Bestehende Themen-Loadouts übernehmen können.

Verwende die bestehende Kategorien-API und Wissensuniversum-Architektur.

Zeige nur aktive und tatsächlich verfügbare Kategorien.

Inaktive Kategorien dürfen nicht für neue Trainingsmatches verwendet werden.

## 15. Themenmeisterschaft

Entwickle einen spezialisierten Trainingsmodus für eine bestimmte Wissenswelt.

Beispiele:

- Geografie-Meisterschaft.
- Weltraum-Challenge.
- Gaming-Training.
- Geschichts-Marathon.
- Wissenschaftsprüfung.

Dieser Modus konzentriert sich auf eine ausgewählte Hauptkategorie oder bestimmte Unterkategorien.

Unterstütze:

- Individuelle Fragenanzahl.
- Schwierigkeitsauswahl.
- Auswahl einzelner Unterkategorien.
- Tatsächliche Fragenverfügbarkeit.
- Passendes Kategorie-Theming.

Vergib noch keine dauerhaften Meisterschaftsränge oder erfundenen Kompetenzwerte.

Diese folgen in späteren Progressionsaufgaben.

## 16. Schwierigkeitsauswahl

Verwende die vorhandenen Schwierigkeitsstufen:

- EASY
- MEDIUM
- HARD
- EXPERT

Ermögliche beispielsweise:

- Nur EASY.
- Nur MEDIUM.
- Nur HARD.
- Nur EXPERT.
- Gemischte Schwierigkeit.
- Ansteigende Schwierigkeit.

Eine ansteigende Schwierigkeit muss eine vor Matchstart festgelegte, serverseitig kontrollierte Fragenverteilung verwenden.

Passe den Modus an den tatsächlich verfügbaren Fragenbestand an.

Verwende keine willkürliche Umstufung vorhandener Fragen.

## 17. Zeitkonfiguration

Unterstütze geeignete Antwortzeitoptionen.

Empfohlene Ausgangswerte:

- 5 Sekunden – extrem schnell.
- 10 Sekunden – schnell.
- 15 Sekunden – Standard.
- 20 Sekunden – entspannt.
- 30 Sekunden – ausführlich.
- 60 Sekunden – vertieftes Training.

Verwende die tatsächlich zulässigen Engine-Grenzen.

Zeige die Auswirkungen auf den jeweiligen Trainingsmodus verständlich an.

Implementiere kein separates clientseitiges Zeitmodell.

## 18. Entspanntes Training

Entwickle einen Trainingsmodus ohne gewöhnlichen kompetitiven Zeitdruck.

Ziel:

Spieler sollen sich auf Wissen und Verständnis konzentrieren können.

Empfohlene Regeln:

- Keine Geschwindigkeitsboni.
- PURE_ACCURACY-Bewertungsstrategie.
- Keine zeitabhängigen Combo-Boni.
- Bewusste Beantwortung.
- Ausführlichere Antwortauflösung.

Falls die vorhandene Game Engine zwingend eine Deadline voraussetzt, implementiere eine sauber definierte serverseitige Variante mit kontrolliertem Zeitlimit oder einem ausdrücklich unterstützten untimed-Regelsatz.

Verwende keine extrem grossen oder technisch unkontrollierten Timerwerte.

Verwaiste Trainingsmatches müssen weiterhin bereinigt beziehungsweise beendet werden können.

Bei einem wirklich zeitunabhängigen Modus muss die nächste Runde durch eine autorisierte serverseitige Fortsetzungsaktion beginnen können.

## 19. Trainingsbewertung

Verwende die vorhandenen Scoring-Strategien aus Task 17:

- STANDARD.
- PURE_ACCURACY.

STANDARD soll das vollständige vorgesehene Punktesystem verwenden.

PURE_ACCURACY soll ausschliesslich die tatsächliche Wissensleistung anhand der Basispunkte bewerten.

Zeige verständlich an, welche Bewertungsstrategie ausgewählt wurde.

Erfinde keine neuen Balancing-Regeln ohne technische Begründung.

## 20. Bot-System

Entwickle eine modulare serverseitige Bot Engine.

Mögliche Struktur:

apps/server/src/game/bots/

Mögliche Unterbereiche:

- bot-registry
- bot-profile
- bot-personality
- bot-knowledge-model
- bot-difficulty
- bot-answer-planner
- bot-response-timing
- bot-scheduler
- bot-randomness
- bot-events
- bot-persistence

Passe die Struktur an die bestehende Game Engine an.

Trenne Bot-Konfiguration, Entscheidungslogik, Zeitplanung und tatsächliche Antwortabgabe.

## 21. Bot-Teilnehmermodell

Erweitere die vorhandene Matchteilnehmerarchitektur kontrolliert um computergesteuerte Teilnehmer.

Beispielsweise:

- HUMAN
- BOT

Verwende die bestehende Teilnehmerstruktur.

Bots sollen keine gewöhnlichen menschlichen Benutzerkonten benötigen.

Erstelle keine künstlichen E-Mail-Adressen oder Passwörter für Bots.

Erstelle keine unnötigen Scheinregistrierungen.

Bots benötigen eine eindeutige Teilnehmeridentität innerhalb des jeweiligen Matches.

Historische Matches müssen nachvollziehbar zwischen menschlichen und computergesteuerten Teilnehmern unterscheiden können.

## 22. Bot-Schwierigkeitsstufen

Implementiere fünf unterschiedliche Bot-Schwierigkeitsstufen.

### ROOKIE

Anfängerfreundlicher Computergegner.

- Geringes Allgemeinwissen.
- Vergleichsweise langsame Antworten.
- Häufige Fehler.
- Geringe Leistung bei schwierigen Fragen.

### CASUAL

Gelegenheitsspieler.

- Solides Grundlagenwissen.
- Moderate Antwortgeschwindigkeit.
- Unterschiedliche Stärken und Schwächen.

### COMPETITIVE

Fortgeschrittener Gegner.

- Gute Allgemeinwissensleistung.
- Vergleichsweise schnelle Antworten.
- Solide Combo-Fähigkeit.

### EXPERT

Sehr starker Gegner.

- Hohe Wissensleistung.
- Gute Leistung bei schwierigen Fragen.
- Schnelle, aber nicht unmenschlich sofortige Antworten.

### MINDMASTER

Höchste reguläre Bot-Schwierigkeit.

- Sehr umfangreiches simuliertes Wissen.
- Hohe Antwortgenauigkeit.
- Gute Geschwindigkeit.
- Wenige, aber weiterhin mögliche Fehler.

Kein regulärer Bot soll grundsätzlich jede Frage korrekt und sofort beantworten.

## 23. Bot-Genauigkeit

Verwende ein nachvollziehbares probabilistisches Wissensmodell.

Empfohlene anfängliche Wahrscheinlichkeiten für korrekte Single-Choice-Antworten mit vier Optionen:

ROOKIE:

- EASY: 55 %
- MEDIUM: 40 %
- HARD: 30 %
- EXPERT: 25 %

CASUAL:

- EASY: 75 %
- MEDIUM: 60 %
- HARD: 45 %
- EXPERT: 30 %

COMPETITIVE:

- EASY: 90 %
- MEDIUM: 78 %
- HARD: 60 %
- EXPERT: 40 %

EXPERT:

- EASY: 97 %
- MEDIUM: 90 %
- HARD: 78 %
- EXPERT: 60 %

MINDMASTER:

- EASY: 99 %
- MEDIUM: 96 %
- HARD: 90 %
- EXPERT: 78 %

Diese Werte sind anfängliche Balancing-Parameter.

Sie müssen zentral konfigurierbar und versioniert sein.

Überprüfe sie durch reproduzierbare Simulationen.

Berücksichtige die tatsächliche Anzahl zulässiger Antwortmöglichkeiten und die unterstützten Fragetypen.

Verwechsle die Bot-Schwierigkeit nicht mit der Schwierigkeit einer einzelnen Quizfrage.

## 24. Kategoriebezogene Wissensprofile

Jeder Bot soll unterschiedliche Wissensstärken und Schwächen besitzen können.

Beispielsweise:

- Sehr gut in Geografie.
- Durchschnittlich in Geschichte.
- Schwach in Musik.
- Sehr gut in Wissenschaft.
- Unsicher in Gaming.

Erstelle ein kontrolliertes Modifikationssystem.

Die grundlegende Trefferwahrscheinlichkeit kann durch das individuelle Wissensprofil angepasst werden.

Begrenze die resultierenden Werte auf einen gültigen Wahrscheinlichkeitsbereich.

Verwende nachvollziehbare, zentral definierte Grenzen.

Bots sollen dadurch unterschiedliche Spielcharakteristiken besitzen.

## 25. Bot-Persönlichkeiten

Erstelle mindestens zwölf eigenständige Bot-Persönlichkeiten mit originellen Namen und individuellen Profilen.

Empfohlene Charaktere:

### ATLAS

Der Geografie-Spezialist.

Stärken:

- Geografie.
- Geschichte.
- Weltraum.

### NOVA

Die Wissenschaftsexpertin.

Stärken:

- Wissenschaft.
- Weltraum.
- Technologie.

### BYTE

Der digitale Strategiker.

Stärken:

- Technologie.
- Gaming.
- Logik.

### ORACLE

Der analytische Denker.

Stärken:

- Mathematik.
- Logik.
- Psychologie.

### ECHO

Der Kulturkenner.

Stärken:

- Musik.
- Film und Serien.
- Literatur.

### TITAN

Der sportliche Wettkämpfer.

Stärken:

- Sport.
- Natur und Tiere.
- Handwerk.

### SAGE

Der vielseitige Wissenssammler.

Stärken:

- Geschichte.
- Politik.
- Literatur.

### PULSE

Der schnelle Risiko-Spieler.

Stärken:

- Geschwindigkeit.
- Gaming.
- Aktualität.

### FORGE

Der praktische Problemlöser.

Stärken:

- Handwerk.
- Technologie.
- Mathematik.

### VITAL

Der Experte für Leben und Gesundheit.

Stärken:

- Medizin.
- Natur und Tiere.
- Psychologie.

### SPECTRE

Der Spezialist für ungewöhnliches Wissen.

Stärken:

- Mystery.
- Kuriositäten.
- Geschichte.

### NEXUS

Der ausgeglichene Allrounder.

Stärken:

- Keine extremen Spezialisierungen.
- Gleichmässige Wissensverteilung.

Passe Namen an die vorhandene MINDCLASH-Markenidentität an.

Verwende keine geschützten Spielfiguren oder kopierten Charakterdesigns.

## 26. Bot-Charakterprofile

Jeder Bot benötigt ein nachvollziehbares Profil.

Mögliche Eigenschaften:

- Bot-ID.
- Name.
- Kurze Beschreibung.
- Avatar.
- Akzentfarbe.
- Wissensstärken.
- Wissensschwächen.
- Antwortgeschwindigkeit.
- Risikoverhalten.
- Konsistenz.
- Standard-Schwierigkeitsstufe.
- Unterstützte Schwierigkeitsvarianten.

Verwende stabile technische Kennungen.

Trenne lokalisierte Anzeigetexte von den technischen Eigenschaften.

## 27. Bot-Avatare

Erstelle für die zwölf Bot-Persönlichkeiten eigene visuelle Avatare.

Verwende bevorzugt eigenständig gestaltete SVG-Avatare beziehungsweise die vorhandene Profilgrafik-Architektur.

Die Avatare sollen:

- Visuell unterscheidbar sein.
- Zur jeweiligen Persönlichkeit passen.
- Das MINDCLASH-Designsystem verwenden.
- Auf kleinen und grossen Bildschirmen funktionieren.
- Keine externen nicht lizenzierten Assets benötigen.
- Performant geladen werden können.

Keine Übernahme geschützter Charaktere.

Verwende keine unsicheren SVG-Inhalte.

## 28. Bot-Schwächen

Jeder spezialisierte Bot soll neben Stärken auch nachvollziehbare Schwächen besitzen.

Beispiele:

- ATLAS ist stark in Geografie, aber schwächer in Gaming.
- BYTE ist stark in Technologie, aber schwächer in Literatur.
- ECHO ist stark in Kultur, aber schwächer in Mathematik.

Vermeide übermässig einseitige Profile.

Die gewählte allgemeine Bot-Schwierigkeit muss weiterhin einen wesentlichen Einfluss besitzen.

Ein ROOKIE-Bot soll nicht allein durch eine Wissensspezialisierung zum MINDMASTER werden.

## 29. Bot-Antwortgeschwindigkeit

Implementiere unterschiedliche Antwortzeitprofile.

Empfohlene relative Antwortzeiten bei Standardfragen:

- ROOKIE: häufig 55–90 % des verfügbaren Zeitfensters.
- CASUAL: häufig 40–80 %.
- COMPETITIVE: häufig 25–65 %.
- EXPERT: häufig 15–50 %.
- MINDMASTER: häufig 10–40 %.

Verwende keine ausschliesslich gleichverteilte Zufallsauswahl, wenn eine plausiblere begrenzte Verteilung sinnvoll implementierbar ist.

Berücksichtige:

- Individuelle Persönlichkeit.
- Schwierigkeit der Frage.
- Kategoriekompetenz.
- Konfiguriertes Zeitlimit.
- Geplantes Antwortverhalten.

Definiere eine sinnvolle minimale Reaktionszeit.

Bots dürfen nicht systematisch innerhalb weniger Millisekunden antworten.

## 30. Realistische Antwortzeitverteilung

Die Antwortzeiten sollen nicht vollständig vorhersehbar sein.

Ein Bot soll gelegentlich:

- Schneller als gewöhnlich antworten.
- Länger überlegen.
- Bei schwierigeren Fragen mehr Zeit benötigen.
- Bei vertrauten Themen schneller reagieren.
- Unter bestimmten Regeln einen Timeout erhalten.

Verwende eine reproduzierbar testbare Zufallsquelle.

Die tatsächliche Punkteberechnung muss weiterhin auf der serverseitig akzeptierten Antwortdauer basieren.

Bots dürfen ihre Antwortzeit nicht nachträglich fälschen.

## 31. Bot-Antwortentscheidungen

Entwickle einen nachvollziehbaren Bot-Answer-Planner.

Der Planner entscheidet serverseitig:

1. Welcher Fragetyp vorliegt.
2. Welche Schwierigkeit vorliegt.
3. Welche Kategorie vorliegt.
4. Wie hoch die konfigurierte Trefferwahrscheinlichkeit ist.
5. Ob der Bot korrekt oder falsch antwortet.
6. Welche zulässige Antwortoption gewählt wird.
7. Wann die Antwort abgegeben werden soll.
8. Ob gegebenenfalls keine Antwort abgegeben wird.

Die Entscheidungslogik soll ohne externe LLM-API funktionieren.

Eine Bot-Antwort ist eine simulierte Wissensleistung und keine tatsächlich extern recherchierte Antwort.

Dokumentiere diesen Unterschied.

## 32. Umgang mit Lösungsdaten

Der Bot-Planner darf intern auf die für die Simulation erforderliche korrekte Antwort zugreifen.

Dieser Zugriff bleibt vollständig innerhalb des vertrauenswürdigen Servers.

Die Bot-Entscheidung simuliert Wissen anhand eines probabilistischen Modells.

Die korrekten Antworten dürfen dadurch nicht in öffentlichen API-Verträgen, Browser-Bundles oder WebSocket-Ereignissen erscheinen.

Speichere keine vollständigen Lösungsdaten in unnötigen öffentlichen Bot-Profilen.

Bots dürfen ihre geplanten Antworten nicht vorzeitig an menschliche Teilnehmer übertragen.

## 33. Auswahl falscher Antworten

Wenn ein Bot falsch antwortet, muss eine tatsächlich falsche und zulässige Antwortoption gewählt werden.

Bei Single Choice:

- Keine ungültigen Optionskennungen.
- Keine versehentlich korrekten Antworten innerhalb einer ausdrücklich falschen Entscheidung.
- Keine Auswahl einer Option aus einer anderen Frage.
- Keine manipulierte Antwortstruktur.

Verwende vorhandene Informationen über Antwortoptionen.

Falls keine zuverlässigen semantischen Informationen über plausible Ablenkungsantworten existieren, verwende eine nachvollziehbare zufällige Auswahl unter den gültigen falschen Optionen.

Behaupte nicht, eine semantisch intelligente Ablenkungsauswahl implementiert zu haben, wenn lediglich Zufallsauswahl verwendet wird.

## 34. Bot-Timeouts

Ermögliche kontrollierte Bot-Timeouts.

Mögliche Einflussfaktoren:

- Schwierigkeitsstufe.
- Antwortzeitlimit.
- Bot-Persönlichkeit.
- Frage-Schwierigkeit.
- Wissensschwäche.

Ein Bot-Timeout wird entsprechend derselben Game-Engine-Regel behandelt wie ein menschlicher Timeout.

Keine nachträgliche Bot-Antwort nach der Deadline.

Verwende keine zusätzlichen Punktekompensationen.

Die Wahrscheinlichkeit von Timeouts muss in der Balancing-Dokumentation berücksichtigt werden.

## 35. Bot-Risikoverhalten

Ermögliche unterschiedliche Verhaltensprofile.

Beispielsweise:

### METHODICAL

- Höhere durchschnittliche Antwortdauer.
- Weniger schnelle Zufallsentscheidungen.

### SPEED_FOCUSED

- Schnellere Entscheidungen.
- Gegebenenfalls etwas geringere Genauigkeit.

### BALANCED

- Ausgeglichene Antwortzeiten und Genauigkeit.

### SPECIALIST

- Grössere Unterschiede zwischen Wissensstärken und Wissensschwächen.

Verwende diese Eigenschaften ausschliesslich innerhalb nachvollziehbarer Simulationsregeln.

Die Bot-Persönlichkeit soll die Schwierigkeit ergänzen, nicht vollständig ersetzen.

## 36. Keine dynamische Manipulation

Verboten sind:

- Bots absichtlich gewinnen lassen, weil der Benutzer eine bestimmte Punktzahl erreicht.
- Bots nachträglich stärker machen, um einen menschlichen Vorsprung künstlich auszugleichen.
- Bot-Antworten nach menschlichen Antworten verändern.
- Bot-Punkte unkontrolliert anpassen.
- Verdeckte Schwierigkeitsänderungen während eines Matches.
- Künstliches Rubberbanding ohne ausdrücklichen Regelsatz.
- Manipulierte Gewinnerentscheidungen.

Ein Bot soll entsprechend seiner fixierten Persönlichkeit und Schwierigkeitsstufe spielen.

Spätere adaptive Trainingsmodi können zwischen Matches eine andere empfohlene Schwierigkeit anbieten.

Die vollständige personalisierte Trainingsintelligenz folgt in Task 53.

## 37. Bot-Entscheidungen fixieren

Eine Bot-Entscheidung soll für die aktuelle Runde nachvollziehbar geplant werden.

Die Planung darf nicht unkontrolliert erneut erfolgen, wenn:

- Der Scheduler denselben Auftrag wiederholt.
- Der Server neu startet.
- Ein Ereignis mehrfach empfangen wird.
- Mehrere Backend-Instanzen aktiv sind.

Verwende geeignete persistente Entscheidungen, eindeutige Kennungen oder deterministisch rekonstruierbare Pläne.

Dokumentiere die tatsächliche Strategie.

Ein bereits festgelegter Bot-Plan darf nicht durch eine Wiederholung eine günstigere Antwort erhalten.

## 38. Bot-Scheduler

Integriere Bot-Antworten in die bestehende Scheduler- und Recovery-Architektur aus Task 16.

Der Bot-Scheduler muss:

- Aktive Bot-Teilnehmer erkennen.
- Gültige Runden erkennen.
- Geplante Antworten verwalten.
- Geplante Antwortzeitpunkte respektieren.
- Antworten innerhalb zulässiger Fristen abgeben.
- Abgebrochene Matches berücksichtigen.
- Bereits beantwortete Runden berücksichtigen.
- Doppelte Antwortabgaben verhindern.

Verwende keine unkontrollierte Anzahl einzelner flüchtiger Timer ohne Recovery-Strategie.

## 39. Bot-Antwortabgabe

Bots müssen Antworten über dieselbe zentrale Anwendungslogik abgeben wie menschliche Teilnehmer.

Verwende:

- Dieselbe Antwortvalidierung.
- Dieselbe Rundenprüfung.
- Dieselben Deadline-Regeln.
- Dieselben Idempotenzmechanismen.
- Dieselbe Antwortauswertung.
- Dieselbe Scoring Engine.

Die interne Bot-Identität muss ausdrücklich serverseitig autorisiert sein.

Es darf keinen öffentlichen Endpunkt geben, über den gewöhnliche Benutzer beliebige Bot-Antworten für fremde Matches auslösen können.

## 40. Bot-Punkte

Bots erhalten Punkte ausschliesslich nach den tatsächlich ausgewählten Bewertungsregeln.

Berücksichtige:

- Basispunkte.
- Schwierigkeit.
- Geschwindigkeitsbonus.
- Combo.
- Combo-Verlust.
- Perfect-Match-Bonus.
- Matchrangfolge.

Bots erhalten keine speziellen versteckten Punktemultiplikatoren.

Ein ROOKIE und ein MINDMASTER erhalten für dieselbe gültige Antwort bei identischen Scoring-Eingaben dieselbe Punktzahl.

Der Schwierigkeitsunterschied entsteht durch das Antwortverhalten, nicht durch unterschiedliche Punktegeschenke.

## 41. Bot-Duell

Implementiere einen vollständigen 1-gegen-1-Modus gegen einen Computergegner.

Empfohlener Ablauf:

1. Spieler öffnet das Trainingszentrum.
2. Spieler wählt Bot-Duell.
3. Spieler wählt eine Persönlichkeit.
4. Spieler wählt die Schwierigkeitsstufe.
5. Spieler konfiguriert Wissenswelten.
6. Spieler wählt Matchlänge.
7. Server erstellt den Match.
8. Matchoberfläche zeigt beide Teilnehmer.
9. Countdown startet.
10. Fragen werden serverseitig freigegeben.
11. Mensch und Bot antworten unabhängig.
12. Punkte werden nach jeder Runde freigegeben.
13. Match wird regulär abgeschlossen.
14. Tatsächliches Ergebnis wird angezeigt.

Verwende die Matchoberfläche aus Task 18.

Erstelle keine zweite separate Quizoberfläche.

## 42. Bot-Arena

Implementiere einen Modus gegen mehrere Computergegner.

Empfohlene Teilnehmer:

- Ein menschlicher Spieler.
- Zwei bis fünf Computergegner.

Beachte die tatsächlichen Teilnehmergrenzen der Game Engine.

Alle Teilnehmer müssen dieselben Fragen erhalten.

Alle Teilnehmer verwenden dieselben regulären Matchregeln.

Die Oberfläche soll eine kompakte Teilnehmerliste und tatsächliche Punktestände darstellen.

Falls die vorhandene Architektur zunächst weniger Teilnehmer zuverlässig unterstützt, dokumentiere die tatsächliche Grenze.

Entwickle noch kein Knowledge-Royale-Ausscheidungssystem.

## 43. Gegnerauswahl

Entwickle einen hochwertigen Bot-Auswahlbildschirm.

Jede Bot-Karte soll enthalten können:

- Avatar.
- Name.
- Persönlichkeit.
- Kurze Beschreibung.
- Wissensstärken.
- Wissensschwächen.
- Antwortgeschwindigkeitsprofil.
- Ausgewählte Schwierigkeitsstufe.

Die Bot-Karten sollen visuell an Charakterauswahlbildschirme moderner Spiele erinnern.

Verwende das bestehende MINDCLASH-Designsystem.

Kennzeichne jeden Bot eindeutig als Computergegner.

## 44. Zufälliger Gegner

Ermögliche die Option:

Zufälliger Gegner.

Der Server soll aus den tatsächlich verfügbaren Bot-Profilen einen zulässigen Gegner auswählen.

Der Spieler kann die gewünschte allgemeine Schwierigkeitsstufe weiterhin festlegen.

Die Auswahl soll vor dem Matchstart verbindlich sein.

Zeige den tatsächlichen ausgewählten Bot anschliessend in der Matchvorbereitung.

## 45. Gegner-Vergleich

Entwickle eine optionale Vergleichsansicht für Bot-Persönlichkeiten.

Vergleichbare Eigenschaften:

- Allgemeine Schwierigkeit.
- Wissensschwerpunkte.
- Antwortgeschwindigkeit.
- Konsistenz.
- Spezialisierungsgrad.

Verwende nachvollziehbare aus der tatsächlichen Bot-Konfiguration abgeleitete Werte.

Erfinde keine angeblichen historischen Bot-Gewinnraten.

Zeige die Werte als simulierte Charaktereigenschaften und nicht als echte menschliche Spielerstatistiken.

## 46. Bot-Personality-Theming

Jede Bot-Persönlichkeit soll einen passenden visuellen Akzent besitzen können.

Beispielsweise:

- ATLAS: Gold und Grün.
- NOVA: Cyan und Blau.
- BYTE: Neonviolett.
- ORACLE: Silber und Indigo.
- ECHO: Magenta.
- TITAN: Orange.
- SAGE: Gold.
- PULSE: Electric Blue.
- FORGE: Kupfer.
- VITAL: Rot und Cyan.
- SPECTRE: Dunkelviolett.
- NEXUS: Ausgeglichene MINDCLASH-Akzente.

Verwende die bestehende Farb- und Token-Architektur.

Dekorative Persönlichkeitseffekte dürfen nicht mit spielrelevanten Korrektheitsfarben verwechselt werden.

## 47. Bot-Status während des Matches

Zeige geeignete tatsächliche Bot-Zustände.

Beispielsweise:

- Bereit.
- Überlegt.
- Antwort abgegeben.
- Antwortfenster abgelaufen.
- Runde abgeschlossen.

Veröffentliche während der aktiven Frage nicht:

- Die gewählte Bot-Antwort.
- Ob die Bot-Antwort korrekt ist.
- Den zukünftigen Antwortzeitpunkt.
- Die interne Trefferwahrscheinlichkeit für die aktuelle Frage.
- Den geplanten Score.

Verwende nur tatsächlich zulässige öffentliche Teilnehmerinformationen.

## 48. Bot-Persönlichkeit während des Matches

Ermögliche kleine visuelle Persönlichkeitsreaktionen.

Beispielsweise:

- Kurze Avataranimation.
- Dezente Statusanimation.
- Unterschiedliche Intro-Texte.
- Persönlichkeitsspezifische Sieg- oder Abschlussdarstellung.

Diese Reaktionen müssen ausschliesslich auf tatsächlich freigegebenen Matchereignissen basieren.

Bots sollen keine beleidigenden, diskriminierenden oder manipulativen Nachrichten erzeugen.

Implementiere noch kein vollständiges Chat-System.

Verwende vorzugsweise eine kleine Sammlung kontrollierter Texte.

Keine externe KI-Anbindung erforderlich.

## 49. Bot-Difficulty-Empfehlung

Entwickle eine einfache optionale Schwierigkeitsempfehlung.

Diese kann auf tatsächlich abgeschlossenen Trainingsmatches basieren.

Beispielsweise:

- Bei mehreren deutlichen Niederlagen eine niedrigere Schwierigkeit empfehlen.
- Bei mehreren deutlichen Siegen eine höhere Schwierigkeit empfehlen.
- Bei ausgeglichenen Ergebnissen die aktuelle Schwierigkeit empfehlen.

Definiere eine sinnvolle Mindestanzahl abgeschlossener Matches.

Die Empfehlung darf die tatsächlich ausgewählte Schwierigkeit nicht eigenmächtig ändern.

Zeige keine scheinpräzisen Kompetenzwerte ohne ausreichende Daten.

Task 53 erweitert später die personalisierte Trainingsintelligenz.

## 50. Verfügbare Fragen prüfen

Vor Matchstart muss die verfügbare Fragenmenge überprüft werden.

Berücksichtige:

- Gewählte Wissenswelten.
- Unterkategorien.
- Schwierigkeitsstufen.
- Unterstützte Fragetypen.
- Aktive Fragenrevisionen.
- Veröffentlichungsstatus.
- Zeitliche Gültigkeit.
- Bestehende Freigaberegeln.

Zeige dem Spieler verständlich an, wenn seine Konfiguration nicht gestartet werden kann.

Biete geeignete alternative Konfigurationen an, soweit diese tatsächlich berechnet werden können.

Keine stillschweigende Verwendung ungeprüfter Entwurfsfragen.

## 51. Umgang mit unvollständiger Content-Freigabe

Überprüfe ausdrücklich die Ergebnisse von Task 15.

Unterscheide:

- Inhaltlich erstellte Fragen.
- Strukturell validierte Fragen.
- Redaktionell geprüfte Fragen.
- Veröffentlichte Fragen.
- Für den ausgewählten Trainingsmodus tatsächlich zulässige Fragen.

Falls der produktive Fragenpool noch nicht ausreichend freigegeben wurde, darf der Trainingsmodus keine künstliche Spielfähigkeit vortäuschen.

Entwicklungsinterne Testmatches dürfen kontrollierte Testfragen verwenden.

Falls eine gesonderte Trainingsfreigabe vorgesehen wird, muss diese ausdrücklich im vorhandenen redaktionellen Berechtigungsmodell verankert sein.

Führe keine automatische Freigabe ungeprüfter Content-Pakete durch.

## 52. Trainingskonfiguration speichern

Ermögliche die Wiederverwendung persönlicher Trainingseinstellungen.

Mögliche gespeicherte Werte:

- Zuletzt gespielter Trainingsmodus.
- Bevorzugte Wissenswelten.
- Bevorzugte Schwierigkeit.
- Fragenanzahl.
- Antwortzeit.
- Bevorzugter Bot.
- Bot-Schwierigkeitsstufe.
- Bewertungsstrategie.

Verwende die bestehende Spieler-Einstellungsarchitektur aus Task 12.

Falls eine Erweiterung notwendig ist, implementiere sie nachvollziehbar.

Verhindere die versehentliche Übernahme persönlicher Einstellungen zwischen verschiedenen Benutzerkonten.

## 53. Trainings-Presets

Entwickle eine kleine Auswahl sinnvoller Trainings-Presets.

Beispielsweise:

### Quick Brain

5 Fragen, gemischtes Wissen, kurze Session.

### Knowledge Marathon

30 Fragen, gemischte Wissenswelten.

### Expert Challenge

Ausschliesslich schwierige Fragen.

### Pure Knowledge

PURE_ACCURACY ohne Geschwindigkeitsbonus.

### Topic Master

Training einer einzelnen Wissenswelt.

### Bot Duel

Standardduell gegen einen Computergegner.

Presets müssen tatsächliche zulässige Konfigurationen erzeugen.

Nicht verfügbare Presets müssen entsprechend gekennzeichnet werden.

## 54. Eigene Trainings-Presets

Ermögliche bei sinnvoller Integration das Speichern individueller Trainingskonfigurationen.

Empfohlene Funktionen:

- Preset erstellen.
- Preset benennen.
- Preset laden.
- Preset bearbeiten.
- Preset entfernen.

Definiere eine sinnvolle Obergrenze pro Benutzer.

Validiere Namen und Konfigurationswerte serverseitig.

Das Löschen eines Presets darf keine historischen Trainingsergebnisse löschen.

Falls dieser Teil unverhältnismässige zusätzliche Architektur erfordert, dokumentiere ihn als klar abgegrenzte optionale Erweiterung.

## 55. Trainingsstatistiken

Entwickle grundlegende Statistiken aus tatsächlich abgeschlossenen Trainingsmatches.

Mögliche Werte:

- Anzahl abgeschlossener Trainingsmatches.
- Anzahl beantworteter Fragen.
- Anzahl richtiger Antworten.
- Anzahl falscher Antworten.
- Anzahl Timeouts.
- Gesamtgenauigkeit.
- Durchschnittliche Antwortdauer.
- Beste bestätigte Matchpunktzahl.
- Längste Combo.
- Anzahl Bot-Duelle.
- Siege gegen Bots.
- Niederlagen gegen Bots.
- Unentschieden gegen Bots.

Berechne ausschliesslich aus echten gespeicherten Matchdaten.

Zeige bei fehlenden Daten einen verständlichen leeren Zustand.

Keine künstlichen Standardstatistiken.

## 56. Kategorienbezogene Trainingsstatistiken

Ermögliche eine einfache Darstellung tatsächlich gespielter Wissenswelten.

Beispielsweise:

- Gespielte Fragen pro Kategorie.
- Richtige Antworten pro Kategorie.
- Genauigkeit pro Kategorie.

Zeige Stichprobengrössen an.

Ein Spieler mit nur einer korrekt beantworteten Frage soll nicht automatisch als Meister einer Kategorie klassifiziert werden.

Implementiere noch keine vollständige Wissens-DNA.

Diese folgt in Task 32.

Die vollständige Matchhistorie folgt in Task 33.

## 57. Schwierigkeitsvergleich

Ermögliche eine grundlegende Auswertung nach Frageschwierigkeit.

Beispielsweise:

EASY: 18 von 20 korrekt.

MEDIUM: 12 von 20 korrekt.

HARD: 5 von 10 korrekt.

EXPERT: Noch nicht gespielt.

Verwende ausschliesslich tatsächliche Matchdaten.

Zeige keine Aussage über zukünftige Leistung, wenn die Datenmenge dafür nicht ausreicht.

## 58. Trainingsübersicht

Integriere grundlegende Trainingsinformationen auf der vorhandenen Trainingsseite.

Mögliche Elemente:

- Letztes abgeschlossenes Training.
- Zuletzt verwendeter Bot.
- Letzte Trainingspunktzahl.
- Tatsächliche Trainingsgenauigkeit.
- Beste bestätigte Combo.
- Schnellzugriff auf erneutes Training.

Vermeide die vollständige Vorwegnahme der späteren Statistik- und Matchhistorienmodule.

Die Übersicht soll vor allem einen einfachen Wiedereinstieg ermöglichen.

## 59. Erneut spielen

Implementiere die Möglichkeit:

Noch einmal spielen.

Dabei soll ein neuer Match mit derselben zulässigen Konfiguration erstellt werden können.

Anforderungen:

- Neue Match-ID.
- Neue serverseitige Fragenauswahl.
- Neue Bot-Entscheidungen.
- Neue Score-Historie.
- Keine Wiederverwendung einer bereits abgeschlossenen Match-ID.
- Keine automatische Übernahme historischer Punkte.

Wenn sich die Fragenverfügbarkeit geändert hat, muss die Konfiguration erneut validiert werden.

## 60. Fragewiederholungen begrenzen

Erweitere die vorhandene Fragenauswahl bei Bedarf um eine kontrollierte Berücksichtigung kürzlich gespielter Trainingsfragen.

Ziel:

Der Spieler soll nicht ständig dieselben Fragen erhalten.

Verwende ausschliesslich tatsächlich vorhandene Matchhistorieninformationen.

Eine mögliche Strategie:

- Kürzlich gespielte Fragen zunächst ausschliessen.
- Bei einem zu kleinen Fragenpool den Ausschluss kontrolliert reduzieren.
- Innerhalb eines Matches weiterhin keine Wiederholungen zulassen.

Dokumentiere das tatsächliche Verhalten.

Die Auswahlstrategie darf nicht unkontrolliert verhindern, dass ein grundsätzlich möglicher Match gestartet werden kann.

## 61. Gezieltes Wiederholungstraining

Bereite beziehungsweise implementiere eine einfache Möglichkeit, bereits falsch beantwortete Fragen gezielt erneut zu üben.

Verwende:

- Tatsächliche vergangene Antwortergebnisse.
- Aktuell zulässige Fragenrevisionen.
- Bestehende Berechtigungen.
- Aktuelle Content-Freigabe.

Eine inzwischen archivierte oder ungültige Frage darf nicht automatisch wiederholt werden.

Die Wiederholung muss als eigenständiges Training gekennzeichnet werden.

Wiederholte bekannte Fragen dürfen später nicht als gleichwertiger Nachweis neuer kompetitiver Wissensleistung behandelt werden.

Die umfassende personalisierte Lernarchitektur bleibt Task 53 vorbehalten.

## 62. Matchabschluss

Verwende den grundlegenden Matchabschluss aus Task 18.

Nach einem abgeschlossenen Trainingsmatch sollen mindestens angezeigt werden:

- Finale bestätigte Punktzahl.
- Richtige Antworten.
- Falsche Antworten.
- Timeouts.
- Genauigkeit.
- Längste Combo.
- Gegebenenfalls Bot-Ergebnis.
- Gegebenenfalls Gewinner oder Unentschieden.
- Erneut spielen.
- Zurück zum Trainingszentrum.

Implementiere noch nicht die vollständige detaillierte Ergebnisinszenierung.

Diese folgt in Task 20.

## 63. Training und Ranked trennen

Sämtliche Trainingsmatches und Bot-Matches müssen eindeutig als nicht gewertete beziehungsweise nicht ranked-relevante Matches klassifiziert sein.

Verboten:

- Ranked-Punkte durch Bot-Siege.
- Manipulation späterer MMR-Werte durch Training.
- Eintragung von Bots in gewöhnliche menschliche Ranglisten.
- Künstliche Online-Spielerzahlen.
- Vortäuschung menschlicher Gegner.
- Unkontrollierte Übertragung von Trainingsstatistiken in spätere Competitive-Statistiken.

Verwende geeignete Matchtyp- beziehungsweise Eligibility-Kennzeichnungen.

## 64. Vorbereitung von XP

Die langfristige Spielerprogression folgt in Task 31.

Bereite lediglich nachvollziehbare Ereignisse vor, die später für zulässige Trainingsbelohnungen verwendet werden könnten.

Beispielsweise:

- TRAINING_MATCH_COMPLETED.
- BOT_DUEL_COMPLETED.
- PERSONAL_TRAINING_BEST.

Implementiere noch keine XP-Vergabe.

Implementiere keine Accountlevel.

Implementiere keine Achievement-Freischaltung.

Implementiere keine Währungen.

## 65. Datenbankmodell

Überprüfe die bestehenden Prisma-Modelle aus Task 16 und 17.

Ergänze nur tatsächlich erforderliche Datenstrukturen.

Mögliche Informationen:

- Teilnehmerart HUMAN oder BOT.
- Bot-Profilkennung.
- Bot-Profilversion.
- Bot-Schwierigkeitsstufe.
- Fixierte Bot-Konfiguration.
- Trainingsmodus.
- Trainings-Preset.
- Bot-Antwortplan.
- Trainingsbezogene Matchklassifikation.

Verwende vorhandene Match- und Resultatmodelle.

Erstelle keine redundanten separaten Trainingsmatch-Tabellen, sofern die zentrale Matcharchitektur geeignet ist.

## 66. Migrationen

Erstelle notwendige Prisma-Migrationen kontrolliert.

Anforderungen:

- Bestehende Benutzer bleiben erhalten.
- Bestehende Profile bleiben erhalten.
- Bestehende Fragen bleiben erhalten.
- Bestehende Matchdaten bleiben erhalten.
- Bestehende Score Breakdowns bleiben erhalten.
- Fremdschlüssel bleiben konsistent.
- Teilnehmeridentitäten bleiben nachvollziehbar.

Kein unkontrolliertes prisma migrate reset.

Teste neue und bestehende Datenbanken entsprechend der vorhandenen Testinfrastruktur.

## 67. Bot-Versionierung

Bot-Konfigurationen müssen versioniert werden.

Spätere Änderungen an einem Bot-Profil dürfen bereits laufende Matches nicht unkontrolliert verändern.

Fixiere beim Matchstart mindestens:

- Bot-Profilkennung.
- Profilversion.
- Allgemeine Schwierigkeitsstufe.
- Relevante Wissensparameter.
- Relevante Antwortzeitparameter.

Historische Bot-Ergebnisse sollen auch nach späteren Balancing-Änderungen nachvollziehbar bleiben.

## 68. Recovery und Serverneustart

Die Bot Engine muss mit Serverneustarts umgehen können.

Berücksichtige:

- Bereits geplante Bot-Antwort.
- Bereits abgegebene Bot-Antwort.
- Noch aktive Runde.
- Abgelaufene Deadline.
- Bereits abgeschlossene Runde.
- Abgebrochener Match.

Nach Wiederanlauf darf:

- Keine zweite Bot-Antwort entstehen.
- Keine zusätzliche Punktevergabe entstehen.
- Keine neue günstigere Zufallsentscheidung erzeugt werden.
- Keine bereits geschlossene Runde erneut geöffnet werden.

Verwende die bestehende Recovery-Architektur der Game Engine.

## 69. Mehrere Backend-Instanzen

Bereite die Bot-Ausführung auf horizontal skalierbare Server vor.

Wenn mehrere Instanzen denselben Bot-Auftrag erkennen, darf dieser nicht mehrfach wirksam ausgeführt werden.

Verwende geeignete vorhandene Mechanismen:

- Eindeutige Constraints.
- Zustandsversionierung.
- Transaktionen.
- Idempotenz.
- Persistente Auftragsidentitäten.
- Kontrollierte Koordination.

Verlasse dich nicht ausschliesslich auf lokale In-Memory-Zustände.

## 70. API-Integration

Erstelle beziehungsweise erweitere geeignete API-Verträge.

Mögliche Endpunkte:

GET /api/v1/training/modes

GET /api/v1/training/bots

GET /api/v1/training/availability

POST /api/v1/training/matches

GET /api/v1/training/statistics

GET /api/v1/training/presets

POST /api/v1/training/presets

Verwende die tatsächliche vorhandene REST-Konvention.

Vermeide doppelte Endpunkte, wenn bestehende Match-Endpunkte erweitert werden können.

Alle benutzerbezogenen Daten benötigen geeignete Authentifizierung und Autorisierung.

## 71. Shared-Verträge

Ergänze die notwendigen Shared-Verträge.

Mögliche Dateien:

packages/shared/src/training.ts

packages/shared/src/bots.ts

Mögliche Typen:

- TrainingMode.
- TrainingConfiguration.
- TrainingPreset.
- BotProfileSummary.
- BotDifficulty.
- BotPersonality.
- BotParticipant.
- TrainingAvailability.
- TrainingStatistics.

Übertrage ausschliesslich tatsächlich benötigte öffentliche Bot-Informationen.

Interne geplante Antworten, Zufallsseeds und Lösungsdaten bleiben serverintern.

## 72. Dashboard-Integration

Verbinde das Trainingszentrum mit dem bestehenden Dashboard.

Mögliche Aktionen:

- Schnelltraining starten.
- Gegen einen Bot spielen.
- Letztes Training wiederholen.
- Wissenswelt trainieren.

Ersetze bisherige Platzhalter nur durch tatsächlich verfügbare Funktionen.

Zeige bei fehlendem freigegebenem Fragenbestand einen ehrlichen Verfügbarkeitszustand.

Keine simulierten täglichen Challenges als echte Funktionen.

Diese werden später entwickelt.

## 73. Wissensuniversum-Integration

Ermögliche aus einer ausgewählten Wissenswelt den Einstieg in ein entsprechendes Training.

Beispielsweise:

Wissenswelt Geografie → Geografie trainieren.

Übernimm die tatsächliche Kategorie-ID in die Trainingskonfiguration.

Ermögliche gegebenenfalls das Training einer einzelnen Unterkategorie.

Verwende vorhandene Navigation und Kategorie-Detailansichten.

Überprüfe die tatsächliche Fragenverfügbarkeit vor Matchstart.

## 74. Spielmodusübersicht

Aktualisiere die bestehende Spielmodusübersicht.

Schalte die tatsächlich vollständig implementierten Trainings- und Bot-Modi frei.

Beispielsweise:

- Training.
- Bot-Duell.
- Bot-Arena.

Kennzeichne noch nicht implementierte Modi weiterhin korrekt.

Insbesondere:

- Ranked Duel.
- Private Multiplayer-Lobbys.
- Knowledge Draft.
- Knowledge Royale.
- Team Clash.
- Knowledge Conquest.
- Boss Raid.

Keine Freischaltung allein aufgrund vorhandener geplanter Routen.

## 75. Responsive Gestaltung

Optimiere sämtliche neuen Oberflächen für:

- Desktop.
- Laptop.
- Tablet.
- Smartphone.

Berücksichtige:

- Bot-Karten.
- Themenwahl.
- Schwierigkeitsauswahl.
- Matchkonfiguration.
- Trainingsstatistiken.
- Dialoge.
- Startaktionen.
- Lange Beschreibungen.
- Touch-Bedienung.

Verwende die bestehende responsive Architektur.

Vermeide horizontales Overflow und unzugängliche Bedienelemente.

## 76. Barrierefreiheit

Berücksichtige:

- Vollständige Tastaturbedienung.
- Sichtbaren Fokus.
- Verständliche Formularbeschriftungen.
- Semantische Auswahlkomponenten.
- Ausreichende Kontraste.
- Nicht ausschliesslich farbbasierte Bot-Schwierigkeitsanzeige.
- Zugängliche Dialoge.
- Reduced Motion.
- Geeignete Touch-Zielgrössen.

Orientiere dich an WCAG 2.2 AA.

Behaupte keine vollständige Konformität ohne tatsächliche umfassende Prüfung.

## 77. Sicherheitsanforderungen

Verhindere insbesondere:

- Erstellen unzulässig grosser Bot-Matches.
- Unkontrollierte Bot-Anzahl.
- Manipulation von Bot-Profilen durch gewöhnliche Benutzer.
- Manipulation der Bot-Antwortzeit.
- Manipulation der Bot-Trefferwahrscheinlichkeit.
- Manipulation von Score-Werten.
- Erstellen von Bots als scheinbar menschliche Benutzer.
- Unberechtigten Zugriff auf fremde Trainingsmatches.
- Offenlegung geplanter Bot-Antworten.
- Offenlegung korrekter Fragenlösungen.
- Mehrfaches Auslösen derselben Bot-Antwort.
- Verwendung ungeprüfter Fragen ausserhalb zulässiger Regeln.

Verwende bestehende Rate-Limits und Autorisierungsmechanismen.

## 78. Ressourcenbegrenzung

Definiere sinnvolle Grenzen für:

- Aktive Trainingsmatches pro Benutzer.
- Anzahl Bots pro Match.
- Anzahl Fragen.
- Maximale Matchdauer.
- Inaktive Trainingsmatches.
- Geplante Bot-Aufträge.
- Scheduler-Wiederholungen.
- Gespeicherte Trainings-Presets.

Verhindere unkontrollierte Ressourcenbelastung durch massenhaft gestartete Bot-Matches.

Dokumentiere die tatsächlichen Standardwerte.

## 79. Datenschutz

Trainingsstatistiken sind benutzerbezogene Daten.

Integriere sie bei Bedarf in die bestehende Datenschutzarchitektur:

- Datenexport.
- Kontolöschung.
- Anonymisierung historischer Matchreferenzen.
- Zugriffsbeschränkungen.
- Aufbewahrungsstrategie.

Veröffentliche persönliche Trainingsergebnisse nicht automatisch öffentlich.

Respektiere vorhandene Profileinstellungen.

## 80. Bot-Balancing-Simulationen

Erstelle umfangreiche reproduzierbare Simulationen.

Untersuche:

- Trefferquote pro Bot-Schwierigkeit.
- Trefferquote pro Frageschwierigkeit.
- Trefferquote pro Wissenswelt.
- Antwortzeitverteilung.
- Timeout-Quote.
- Durchschnittliche Punktzahl.
- Combo-Häufigkeit.
- Perfect-Match-Häufigkeit.
- Unterschied zwischen Persönlichkeiten.
- Unterschied zwischen STANDARD und PURE_ACCURACY.

Verwende kontrollierte Zufallsseeds.

Führe mindestens 10'000 simulierte Antwortentscheidungen pro allgemeiner Bot-Schwierigkeitsstufe aus, sofern dies mit der reinen Entscheidungslogik effizient möglich ist.

Diese Simulationen sollen nicht für jede einzelne Antwort einen echten Datenbankmatch erstellen.

## 81. Balancing-Abnahme

Überprüfe insbesondere:

- ROOKIE ist durchschnittlich schwächer als CASUAL.
- CASUAL ist durchschnittlich schwächer als COMPETITIVE.
- COMPETITIVE ist durchschnittlich schwächer als EXPERT.
- EXPERT ist durchschnittlich schwächer als MINDMASTER.
- Spezialisten zeigen nachvollziehbare Kategorieunterschiede.
- MINDMASTER ist stark, aber nicht systematisch unbesiegbar.
- Bots verwenden gültige Antwortoptionen.
- Bots überschreiten nicht absichtlich reguläre Spielregeln.
- Bots erhalten keine versteckten Punkteboni.

Dokumentiere tatsächliche Simulationsergebnisse.

Falls Parameter angepasst werden, begründe die Anpassung nachvollziehbar.

## 82. Unit-Tests der Bot Engine

Teste mindestens:

- Gültiges Bot-Profil.
- Ungültiges Bot-Profil.
- Unbekannte Bot-ID.
- Unbekannte Schwierigkeitsstufe.
- Berechnung der Trefferwahrscheinlichkeit.
- Kategoriebezogene Wissensmodifikation.
- Begrenzung gültiger Wahrscheinlichkeiten.
- Korrekte Antwortentscheidung.
- Falsche Antwortentscheidung.
- Auswahl gültiger falscher Optionen.
- Antwortzeitberechnung.
- Minimale Antwortzeit.
- Maximale zulässige Antwortzeit.
- Timeout-Entscheidung.
- Reproduzierbare Zufallsentscheidung.
- Unterschiede zwischen Persönlichkeiten.
- Versionierte Bot-Konfiguration.

Verwende deterministische Testdaten.

## 83. Unit-Tests der Trainingskonfiguration

Teste:

- Gültiges Schnelltraining.
- Gültiges individuelles Training.
- Gültige Kategorien.
- Ungültige Kategorien.
- Ungültige Unterkategorien.
- Ungültige Schwierigkeit.
- Ungültige Fragenanzahl.
- Ungültige Bot-Anzahl.
- Ungültiges Zeitlimit.
- Nicht unterstützter Fragetyp.
- Nicht unterstützte Bewertungsstrategie.
- Zu kleiner Fragenpool.
- Nicht veröffentlichte Fragen.
- Nicht verfügbare Modi.
- Gültige Trainings-Presets.

## 84. Integrationstests

Verwende isolierte Testdatenbanken und kontrollierte Testfragen.

Teste:

- Erstellen eines Solo-Trainingsmatches.
- Erstellen eines Bot-Duells.
- Erstellen einer Bot-Arena.
- Menschliche Teilnehmeridentität.
- Bot-Teilnehmeridentität.
- Serverautorisierte Bot-Antwort.
- Punktevergabe.
- Combo-Verhalten.
- Timeout.
- Matchabschluss.
- Trainingsstatistiken.
- Matchwiederholung.
- Trainings-Preset.
- Unberechtigten Zugriff.
- Schutz korrekter Antworten.
- Schutz geplanter Bot-Antworten.

## 85. Parallelitäts- und Recovery-Tests

Teste insbesondere:

1. Zwei Scheduler-Prozesse versuchen dieselbe Bot-Antwort abzugeben.
2. Ein Serverneustart erfolgt vor der geplanten Bot-Antwort.
3. Ein Serverneustart erfolgt nach gespeicherter Bot-Antwort.
4. Ein Match wird vor der Bot-Antwort abgebrochen.
5. Eine Bot-Antwort trifft nach Deadline ein.
6. Mehrere Bots antworten in derselben Runde.
7. Menschliche Antwort und Bot-Antwort treffen gleichzeitig ein.
8. Eine Runde wird parallel durch mehrere Prozesse abgeschlossen.
9. Ein Bot-Profil wird geändert, während ein Match läuft.

Überprüfe konsistente Zustände und eindeutige Punktevergabe.

## 86. Vollständige Matchsimulationen

Erstelle mindestens folgende automatisierte Matchsimulationen:

### Simulation A

Solo-Training ohne Bots.

### Simulation B

Bot-Duell gegen ROOKIE.

### Simulation C

Bot-Duell gegen COMPETITIVE.

### Simulation D

Bot-Duell gegen MINDMASTER.

### Simulation E

Bot-Arena mit mehreren Computergegnern.

### Simulation F

PURE_ACCURACY-Training.

### Simulation G

Training mit Timeouts.

### Simulation H

Training mit Serverneustart und Recovery.

### Simulation I

Abgebrochener Trainingsmatch.

### Simulation J

Wiederholung eines abgeschlossenen Trainingsmatches.

Verwende kontrollierte Testzeit.

Prüfe die tatsächlichen gespeicherten Ergebnisse.

## 87. Browser-End-to-End-Tests

Erstelle beziehungsweise erweitere die vorhandenen Playwright-Tests.

Mindestens folgende Szenarien:

- Trainingszentrum öffnen.
- Schnelltraining starten.
- Individuelle Konfiguration erstellen.
- Wissenswelten auswählen.
- Schwierigkeitsstufen auswählen.
- Bot-Persönlichkeit auswählen.
- Bot-Schwierigkeit auswählen.
- Vollständiges Bot-Duell spielen.
- Bot-Status während des Matches darstellen.
- Punkte korrekt anzeigen.
- Training abschliessen.
- Training erneut spielen.
- Trainingsstatistiken aktualisieren.
- Ungültige Konfiguration ablehnen.
- Zu kleinen Fragenpool verständlich darstellen.
- Unberechtigten Zugriff verhindern.

Mindestens ein vollständiges Bot-Duell muss gegen die tatsächliche Game Engine geprüft werden.

Eine rein clientseitige Bot-Simulation erfüllt die Aufgabe nicht.

## 88. Responsive Browserprüfungen

Teste repräsentative Desktop-, Tablet- und Smartphone-Viewports.

Berücksichtige:

- Trainingszentrum.
- Moduskarten.
- Bot-Karten.
- Themenwahl.
- Konfigurationsdialoge.
- Bot-Matchoberfläche.
- Teilnehmerlisten.
- Trainingsabschluss.
- Statistiken.

Verwende die bestehende Browser-Testinfrastruktur.

Prüfe Chromium vollständig und weitere Browser entsprechend der vorhandenen Infrastruktur.

## 89. Visuelle Screenshots

Erstelle aussagekräftige Screenshots der tatsächlichen Implementierung.

Mindestens:

1. Desktop-Trainingszentrum.
2. Schnelltrainings-Konfiguration.
3. Individuelle Trainingskonfiguration.
4. Wissenswelten-Auswahl.
5. Bot-Charakterauswahl.
6. Bot-Schwierigkeitsauswahl.
7. Bot-Vergleich.
8. Bot-Duell-Intro.
9. Aktives Bot-Duell.
10. Bot-Arena.
11. Punktevergleich.
12. Trainingsabschluss.
13. Trainingsstatistiken.
14. Smartphone-Trainingszentrum.
15. Smartphone-Bot-Auswahl.
16. Smartphone-Bot-Match.

Verwende tatsächliche Browseraufnahmen.

Keine separat generierten Mockups als Implementierungsnachweis.

## 90. Performance

Untersuche:

- Dauer einer Bot-Entscheidung.
- Aufwand der Bot-Zeitplanung.
- Anzahl Datenbankoperationen.
- Verhalten mehrerer paralleler Bot-Matches.
- Speicherverbrauch.
- Scheduler-Ressourcenverbrauch.
- UI-Performance bei mehreren Teilnehmern.

Führe abgestufte technische Prüfungen durch, soweit die Umgebung geeignet ist.

Beispielsweise:

- Ein Bot-Match.
- Zehn parallele Bot-Matches.
- 50 parallele Bot-Matches.

Dokumentiere tatsächliche Messwerte und Ausführungsbedingungen.

Erfinde keine Benchmark-Ergebnisse.

Die vollständige Skalierungsoptimierung folgt in Task 58.

## 91. Regressionstests

Führe sämtliche relevanten bestehenden Projektprüfungen aus.

Berücksichtige:

- Shared-Build.
- Backend-Build.
- Frontend-Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- API-Tests.
- Datenbankintegration.
- Authentifizierung.
- Spielerprofile.
- Administration.
- Fragenverwaltung.
- Content-Validierung.
- Game Engine.
- Scoring Engine.
- Matchoberfläche.
- Redis.
- WebSockets.
- Browserprüfungen.
- Dependency-Audit.

Verwende aktuelle Build-Artefakte entsprechend Task 14.2.

Deaktiviere keine vorhandenen Prüfungen.

Unterscheide tatsächliche Codefehler von extern blockierten Tests.

## 92. Continuous Integration

Integriere die Trainings- und Bot-Prüfungen in die vorhandene GitHub-Actions-Pipeline.

Mindestens:

- Bot-Entscheidungslogik.
- Bot-Schwierigkeitsstufen.
- Deterministische Simulationen.
- Trainingskonfiguration.
- Bot-Antwortvalidierung.
- Idempotenz.
- Recovery.
- Vollständige Matchsimulation.
- Schutz korrekter Antworten.
- Browser-End-to-End-Tests.

Verwende kleine kontrollierte Fixtures für Integrationstests.

Vermeide unnötige reale Wartezeiten.

## 93. Dokumentation

Erstelle beziehungsweise aktualisiere:

docs/TRAINING_MODE.md

docs/TRAINING_CONFIGURATION.md

docs/TRAINING_PRESETS.md

docs/BOT_ENGINE.md

docs/BOT_PERSONALITIES.md

docs/BOT_DIFFICULTY.md

docs/BOT_KNOWLEDGE_MODEL.md

docs/BOT_RESPONSE_TIMING.md

docs/BOT_SCHEDULER.md

docs/BOT_RECOVERY.md

docs/BOT_BALANCING_REPORT.md

docs/TRAINING_STATISTICS.md

docs/TRAINING_SECURITY.md

docs/TRAINING_TESTING.md

docs/ACCEPTANCE_TASK_19.md

Fasse zusammengehörige Dokumentation sinnvoll zusammen, falls dadurch Redundanz vermieden wird.

Aktualisiere ausserdem die tatsächlich betroffenen Hauptdokumente:

- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- CHANGELOG.md

## 94. Vorbereitung späterer Aufgaben

Die neue Architektur soll geeignete Erweiterungspunkte bieten.

### Task 20

Vollständiger Ergebnisbildschirm und detaillierte Rundenanalyse.

### Task 21

Multiplayer-Session-System.

### Task 24

Echte Online-Duelle.

### Task 26

Matchmaking.

### Task 31

Accountlevel und XP.

### Task 32

Wissens-DNA.

### Task 33

Matchhistorie und Duel Rewind.

### Task 34

Achievements.

### Task 38

Speedrun und Expert Arena.

### Task 40

Knowledge Royale.

### Task 44

Boss Raid mit spezialisierten Computergegnern.

### Task 53

Personalisiertes intelligentes Trainingszentrum.

Entwickle diese späteren Funktionen noch nicht vollständig.

## 95. GitHub-Sicherung

Dieser Abschnitt ist verbindlich.

Sichere während der Entwicklung regelmässig nachvollziehbare Zwischenstände.

Empfohlene Commit-Struktur:

feat: add training modes and configuration contracts

feat: implement server-side bot engine

feat: add bot personalities and difficulty profiles

feat: integrate bot scheduling and recovery

feat: add training hub and bot selection UI

feat: integrate configurable training and bot matches

feat: add training statistics and replay configuration

test: validate bot balancing and training lifecycle

docs: complete task 19 acceptance documentation

Passe die Commits an den tatsächlichen Arbeitsverlauf an.

Vor jedem Commit:

- Git-Status überprüfen.
- Betroffene Dateien kontrollieren.
- Fremde Änderungen nicht übernehmen.
- Zugangsdaten ausschliessen.
- Private Umgebungsdateien ausschliessen.
- Unnötige Build-Artefakte ausschliessen.

Ein lokaler oder cloudinterner Commit allein reicht nicht aus.

Pushe die Änderungen tatsächlich auf GitHub.

Falls direkter Push in Codex Cloud nicht möglich ist, verwende die vorgesehene Pull-Request-Funktion.

Erstelle einen Pull Request für den korrekten Zielbranch.

Überprüfe, dass die tatsächlichen Dateien und Commits auf GitHub vorhanden sind.

Überprüfe die CI-Ergebnisse.

Kein Force Push.

Keine unkontrollierte Branch-Löschung.

Keine Umgehung erforderlicher Freigaben.

## 96. Verbindliche Abnahmekriterien

Task 19 gilt erst als vollständig umgesetzt, wenn:

- Die tatsächlichen vorherigen Entwicklungsstände geprüft wurden.
- Das Trainingszentrum funktioniert.
- Schnelltraining tatsächlich gestartet werden kann.
- Individuelle Trainingskonfigurationen funktionieren.
- Themenbezogenes Training funktioniert.
- Schwierigkeitsauswahl funktioniert.
- Die bestehende Game Engine verwendet wird.
- Die bestehende Scoring Engine verwendet wird.
- Die bestehende Matchoberfläche verwendet wird.
- Solo-Matches vollständig funktionieren.
- Bot-Duelle vollständig funktionieren.
- Bot-Arena innerhalb der definierten Teilnehmergrenzen funktioniert.
- Mindestens fünf Bot-Schwierigkeitsstufen vorhanden sind.
- Mindestens zwölf eigenständige Bot-Persönlichkeiten vorhanden sind.
- Bot-Wissensprofile nachvollziehbar sind.
- Bot-Antwortzeiten nachvollziehbar sind.
- Bot-Antworten serverseitig verarbeitet werden.
- Bots eindeutig als Computergegner gekennzeichnet sind.
- Bots keine Spielregeln umgehen.
- Bot-Antwortentscheidungen versioniert beziehungsweise reproduzierbar sind.
- Bot-Scheduler funktioniert.
- Doppelte Bot-Antworten verhindert werden.
- Recovery funktioniert.
- Training und Ranked klar getrennt sind.
- Trainingsstatistiken tatsächliche Daten verwenden.
- Erneutes Spielen funktioniert.
- Dashboard-Integration funktioniert.
- Wissensuniversum-Integration funktioniert.
- Responsive Oberflächen vorhanden sind.
- Balancing-Simulationen durchgeführt wurden.
- Relevante Unit-Tests erfolgreich sind.
- Relevante Integrationstests erfolgreich sind.
- Mindestens ein vollständiges Bot-Duell im Browser erfolgreich getestet wurde.
- Aussagekräftige Screenshots vorhanden sind.
- Sicherheitsanforderungen erfüllt sind.
- Die Dokumentation aktualisiert wurde.
- Extern blockierte Prüfungen dokumentiert wurden.
- Sämtliche tatsächlichen Änderungen auf GitHub gesichert wurden.

Wenn produktive Matches aufgrund fehlender Content-Freigaben noch nicht gestartet werden können, unterscheide ausdrücklich zwischen technisch funktionsfähigem Trainingsmodus und tatsächlich freigeschaltetem Trainingsangebot.

Markiere fehlende Abnahmekriterien als offen.

## 97. Nicht Bestandteil von Task 19

Implementiere noch nicht:

- Vollständigen ausführlichen Ergebnisbildschirm.
- Vollständige Matchhistorie.
- Duel Rewind.
- Account-XP.
- Accountlevel.
- Ranked-Punkte.
- ELO.
- Matchmaking.
- Echte Multiplayer-Lobbys.
- Knowledge Draft.
- Power-ups.
- Vollständige Wissens-DNA.
- Vollständige Achievements.
- Knowledge Royale.
- Knowledge Conquest.
- Boss Raid.
- Externe kostenpflichtige KI-Dienste.
- Dynamische LLM-basierte Bot-Gespräche.
- Vollständige personalisierte Lern-KI.

Diese Funktionen folgen entsprechend der Roadmap.

## 98. Abschlussbericht

Erstelle einen vollständigen technischen Abschlussbericht.

### Repository

- Ausgangscommit.
- Verwendete Branch-Grundlage.
- Entwicklungsbranch.
- Neue Commits.
- Geänderte Dateien.
- Neue Dateien.
- Pull-Request-Link.
- Tatsächlicher Push-Status.
- Merge-Status.
- CI-Status.

### Vorherige Aufgaben

- Status Task 15.
- Status Task 16.
- Status Task 17.
- Status Task 18.
- Verbleibende Abhängigkeiten.

### Trainingsmodus

- Tatsächlich implementierte Modi.
- Verfügbare Konfigurationen.
- Unterstützte Bewertungsstrategien.
- Verfügbare Fragenanzahlen.
- Unterstützte Kategorien.
- Tatsächlich spielbarer Fragenbestand.
- Trainingsstatistiken.
- Trainings-Presets.

### Bot Engine

- Anzahl Bot-Persönlichkeiten.
- Anzahl Bot-Schwierigkeitsstufen.
- Wissensmodell.
- Antwortzeitmodell.
- Bot-Versionierung.
- Scheduler.
- Recovery.
- Parallelitätskontrolle.

### Bot-Balancing

- Tatsächliche Anzahl simulierter Antworten.
- Trefferquoten pro Schwierigkeit.
- Antwortzeitverteilungen.
- Timeout-Quoten.
- Durchschnittliche Punktzahlen.
- Unterschiede zwischen Persönlichkeiten.
- Identifizierte Balancing-Grenzen.

### Benutzeroberfläche

- Trainingszentrum.
- Modusauswahl.
- Themenwahl.
- Bot-Auswahl.
- Bot-Arena.
- Matchintegration.
- Responsive Darstellung.
- Anzahl tatsächlicher Screenshots.

### Tests

- Unit-Tests.
- Integrationstests.
- Matchsimulationen.
- Recovery-Tests.
- Parallelitätstests.
- Browser-End-to-End-Tests.
- Build.
- Typecheck.
- Lint.
- Regressionstests.
- CI.

### Performance

- Tatsächliche Messwerte.
- Verwendete Testumgebung.
- Getestete parallele Matches.
- Bekannte Grenzen.

### Restarbeiten

- Fehlende Abnahmekriterien.
- Externe Blockaden.
- Content-Freigaben.
- Technische Einschränkungen.
- Erweiterungspunkte für Task 20.

## 99. Projektfortschritt

Bei vollständiger Umsetzung der bisherigen Haupttasks einschliesslich Task 19:

19 von 60 Haupttasks.

31,7 Prozent der Haupttasks umgesetzt.

Phase 4 – Quiz-Engine:

4 von 5 Haupttasks umgesetzt.

Falls vorherige Aufgaben noch nicht vollständig abgenommen wurden, dokumentiere dies separat.

Verwechsle bearbeitete Aufgaben nicht mit vollständig abgenommenen Aufgaben.

## 100. Abschlussanweisung

Beginne mit der tatsächlichen Überprüfung der vorherigen Entwicklungsstände.

Implementiere anschliessend das vollständige Trainingszentrum sowie die serverseitige Bot Engine.

Priorisiere ein hochwertiges Spielerlebnis, zuverlässige Game-Engine-Integration, nachvollziehbare Bot-Entscheidungen, faire Bewertung und langfristige Erweiterbarkeit.

Erstelle tatsächlichen funktionsfähigen Quellcode.

Erstelle automatisierte Tests und reproduzierbare Balancing-Simulationen.

Sichere regelmässig Zwischenstände auf GitHub.

Entwickle keine rein clientseitige Bot-Simulation als Ersatz für die tatsächliche Serverintegration.

Beginne nach Abschluss nicht automatisch mit Task 20.

Der nächste Entwicklungsauftrag lautet:

TASK 20/60 – Vollständiger Matchabschluss, dynamischer Ergebnisbildschirm, detaillierte Rundenanalyse und Abschlussinszenierung des ersten spielbaren MINDCLASH-Prototyps.
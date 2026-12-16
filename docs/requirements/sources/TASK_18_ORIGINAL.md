# MINDCLASH – TASK 18/60
# INTERAKTIVE MATCHOBERFLÄCHE UND VOLLSTÄNDIGES VISUELLES QUIZ-ERLEBNIS

## 1. Deine Rolle

Du bist der verantwortliche Senior Frontend Developer, Game UI Designer, UX Engineer, Gameplay Programmer, Motion Designer und Full-Stack Developer für MINDCLASH.

MINDCLASH ist ein modernes, kompetitives Online-Multiplayer-Allgemeinwissensquiz mit strategischer Themenwahl, unterschiedlichen Wissenswelten, dynamischer Punkteberechnung und zahlreichen geplanten Spielmodi.

Deine aktuelle Aufgabe besteht darin, die zentrale grafische Matchoberfläche zu entwickeln.

Die Oberfläche soll sich wie ein modernes kompetitives Videospiel anfühlen und nicht wie eine klassische Lernplattform, ein Schulquiz oder ein gewöhnliches Webformular.

Verbinde hochwertiges Gaming-Design mit technischer Zuverlässigkeit, guter Bedienbarkeit, Barrierefreiheit und einer vollständig serverautorisierten Spielmechanik.

## 2. Reihenfolge des Entwicklungsauftrags

Dieser Auftrag wurde im Voraus in die Codex-Warteschlange eingefügt.

Bearbeite ihn erst nach Abschluss beziehungsweise Sicherung der vorherigen Task 17.

Überprüfe zu Beginn ausdrücklich:

- Ob Task 15 vollständig oder teilweise abgeschlossen wurde.
- Ob Task 16 implementiert und gesichert wurde.
- Ob Task 17 implementiert und gesichert wurde.
- Welche vorherigen Pull Requests noch offen sind.
- Welche Branches aufeinander aufbauen.
- Welche Prüfungen erfolgreich beziehungsweise blockiert sind.

Gehe nicht davon aus, dass der beim Erstellen dieses Prompts bekannte main-Branch automatisch der aktuellste Entwicklungsstand ist.

Falls Task 17 noch nicht vollständig gemergt wurde, verwende eine nachvollziehbare kompatible Entwicklungsgrundlage.

Entwickle nicht auf einer veralteten Game Engine.

Erstelle keine parallelen Implementierungen des Punktesystems.

Dokumentiere ungelöste Abhängigkeiten.

## 3. Repository

Repository:

https://github.com/Philip222111/crazyquizbro

Empfohlener Entwicklungsbranch:

feat/mindclash-interactive-match-ui

Verwende die bestehende Monorepo-Architektur:

- apps/web/
- apps/server/
- packages/shared/
- tests/
- docs/
- infrastructure/

Prüfe die tatsächlich vorhandenen Projektkonventionen.

## 4. Vorherige Projektdokumentation

Lies zunächst die relevanten Dateien:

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
- docs/GAME_ENGINE.md
- docs/MATCH_STATE_MACHINE.md
- docs/ROUND_LIFECYCLE.md
- docs/GAME_EVENTS.md
- docs/GAME_TIME_AUTHORITY.md
- docs/SCORING_ENGINE.md
- docs/SCORING_RULESETS.md
- docs/COMBO_SYSTEM.md

Überprüfe die tatsächlich vorhandenen Dateipfade.

Untersuche anschliessend:

- Bestehendes Designsystem.
- Globale Design-Tokens.
- Navigation.
- Dashboard.
- Wissensuniversum.
- Responsive Komponenten.
- Animationen.
- AudioManager.
- Audioeinstellungen.
- Grafikeinstellungen.
- Game-Engine-API.
- Shared-Match-Verträge.
- Scoring-Verträge.
- Authentifizierung.
- WebSocket-Infrastruktur.

Verwende vorhandene Komponenten und Funktionen, statt sie unnötig neu zu entwickeln.

## 5. Arbeitsumgebung

Arbeite cloud-kompatibel und geräteunabhängig.

Keine gerätespezifischen Installationen.

Keine Änderungen an Betriebssystemeinstellungen.

Keine destruktiven Datenbankoperationen.

Keine unnötigen neuen Abhängigkeiten.

Keine produktiven Mock-Fallbacks.

Keine künstlichen Testergebnisse.

Keine Abschwächung bestehender Sicherheitsmechanismen.

Falls bestimmte Prüfungen in Codex Cloud blockiert sind, dokumentiere die tatsächlichen Einschränkungen und bearbeite sämtliche unabhängig möglichen Aufgaben weiter.

## 6. Hauptziel

Entwickle eine vollständige zentrale Matchoberfläche mit:

- Matchvorbereitung.
- Match-Countdown.
- Spieleridentität.
- Fragenanzeige.
- Kategorienanzeige.
- Schwierigkeitsanzeige.
- Antwortkarten.
- Serverseitigem Timer.
- Antwortauswahl.
- Verbindlicher Antwortbestätigung.
- Wartephase.
- Antwortauflösung.
- Punkteanimationen.
- Speed-Bonus-Anzeige.
- Combo-System.
- Gegner- beziehungsweise Teilnehmerübersicht.
- Rundenfortschritt.
- Visuellen Übergängen.
- Soundeffekten.
- Fehlerbehandlung.
- Wiederherstellung des aktuellen Matchzustands.
- Vorbereitung des Matchabschlusses.

Die Oberfläche muss mit der tatsächlichen Game Engine verbunden sein.

Ein ausschliesslich lokal simuliertes Quiz erfüllt diese Aufgabe nicht.

## 7. Designvision

Die Matchoberfläche soll folgende Eigenschaften besitzen:

- Futuristisch.
- Kompetitiv.
- Hochwertig.
- Dynamisch.
- Übersichtlich.
- Reaktionsschnell.
- Visuell eigenständig.
- Thematisch anpassbar.
- Konzentrationsfördernd.
- Nicht überladen.

Orientiere dich an modernen Gaming-Interfaces, ohne bestehende Spiele oder deren geschützte Gestaltung zu kopieren.

MINDCLASH soll eine eigene visuelle Identität behalten.

## 8. Bestehendes MINDCLASH-Designsystem

Verwende die bereits vorhandenen Design-Tokens und Komponenten.

Die ursprüngliche Farbgrundlage umfasst unter anderem:

- Haupt-Hintergrund: #080B14
- Sekundärer Hintergrund: #101522
- Karten: #151B2B
- Erhöhte Oberflächen: #1C2436
- Rahmen: #29334A
- Primärfarbe: #8B5CF6
- Sekundärfarbe: #22D3EE
- Akzentfarbe: #6366F1
- Haupttext: #F1F5F9
- Sekundärtext: #94A3B8
- Erfolg: #22C55E
- Fehler: #EF4444
- Warnung: #F59E0B

Prüfe die tatsächlich implementierten Design-Tokens.

Definiere diese Werte nicht unnötig erneut.

Verwende bestehende Typografie, Abstände, Schatten, Glow-Effekte, Animationen und Komponenten.

## 9. Match-Fokusmodus

Entwickle einen speziellen visuellen Fokusmodus für aktive Matches.

Während eines Matches sollen unnötige Navigations- und Ablenkungselemente reduziert werden.

Mögliche Gestaltung:

- Vollständige Nutzung des verfügbaren Viewports.
- Kompakter Match-Header.
- Zentraler Fragenbereich.
- Klarer Timer.
- Gut sichtbare Punkteübersicht.
- Dezente thematische Hintergrundeffekte.
- Kontrollierter Zugriff auf Spieleinstellungen.
- Klarer Verlassen-Dialog.

Die gewöhnliche Dashboard-Navigation soll nicht den gesamten Spielbereich beanspruchen.

Implementiere keinen erzwungenen Browser-Vollbildmodus.

Optionaler Vollbildmodus darf ausschliesslich über eine bewusste Benutzeraktion aktiviert werden.

## 10. Routing

Integriere die Matchoberfläche in das vorhandene Routing.

Beispielsweise:

/match/:matchId

Oder die tatsächlich vorhandene gleichwertige Route.

Berücksichtige:

- Direkten Aufruf einer Match-URL.
- Neuladen der Seite.
- Authentifizierungsprüfung.
- Berechtigungsprüfung.
- Nicht existierende Matches.
- Abgeschlossene Matches.
- Abgebrochene Matches.
- Nicht unterstützte Spielmodi.

Erstelle keine widersprüchlichen parallelen Match-Routen.

Öffentliche Trainings- und Multiplayer-Spielmodi werden erst in den kommenden Tasks vollständig freigegeben.

Die technische Matchoberfläche muss dennoch mit tatsächlichen autorisierten Referenzmatches funktionieren.

## 11. Komponentenarchitektur

Erstelle eine nachvollziehbare Match-Feature-Struktur.

Beispielsweise:

apps/web/src/game/

Oder:

apps/web/src/features/match/

Mögliche Unterbereiche:

- api
- components
- hooks
- state
- screens
- animations
- audio
- utilities
- contracts

Mögliche Komponenten:

- MatchPage
- MatchShell
- MatchHeader
- MatchPreparation
- MatchCountdown
- MatchTimer
- QuestionCard
- QuestionRenderer
- AnswerGrid
- AnswerOption
- AnswerSubmissionStatus
- ParticipantPanel
- ScoreCounter
- ScoreBreakdown
- ComboIndicator
- RoundProgress
- RoundResolution
- MatchTransition
- ConnectionStatus
- MatchSettings
- LeaveMatchDialog
- MatchCompletion

Passe die tatsächliche Struktur an die bestehende Frontend-Architektur an.

Vermeide eine einzige überdimensionierte MatchPage-Komponente.

## 12. Matchdaten und API-Integration

Verwende ausschliesslich die tatsächlichen Shared-Verträge und Game-Engine-Endpunkte aus Task 16 und 17.

Die Oberfläche benötigt unter anderem:

- Match-ID.
- Matchzustand.
- Matchversion.
- Eigene Teilnehmeridentität.
- Teilnehmerstatus.
- Aktuelle Runde.
- Anzahl Runden.
- Aktuelle Frage.
- Zulässige Antwortoptionen.
- Serverseitige Deadline.
- Serverseitige Zeitreferenz.
- Eigene bisher bestätigte Punktzahl.
- Freigegebene Combo-Informationen.
- Eigener Antwortstatus.
- Freigegebene Auflösungsinformationen.
- Abschlussstatus.

Erstelle keinen alternativen clientseitigen Matchzustand, welcher vom Server unabhängig fortschreitet.

Verwende eine zentrale Datenanbindung für die Matchoberfläche.

## 13. Client-Zustandsverwaltung

Trenne zwischen:

### Autoritativem Serverzustand

- Matchstatus.
- Rundenstatus.
- Fragen.
- Antwortgültigkeit.
- Deadlines.
- Punkte.
- Combos.
- Rundenergebnisse.
- Matchabschluss.

### Lokal darstellungsbezogenem UI-Zustand

- Geöffnete Dialoge.
- Animationen.
- Fokuszustand.
- Aktuell ausgewählte Antwort vor dem Absenden.
- Soundeinstellungen.
- Grafikeinstellungen.
- Temporäre Request-Anzeige.

Lokale UI-Informationen dürfen niemals den tatsächlichen Matchzustand überschreiben.

Vermeide doppelte widersprüchliche Datenquellen.

## 14. Match-Snapshots

Verwende die öffentliche Match-Snapshot-Architektur aus Task 16.

Beim erstmaligen Laden eines Matches:

1. Authentifizierung überprüfen.
2. Match-Snapshot abrufen.
3. Berechtigung überprüfen.
4. Zustandsversion übernehmen.
5. Aktuellen Matchzustand darstellen.
6. Verfügbare Echtzeitverbindung herstellen.

Nach einem Seitenreload muss der tatsächliche aktuelle Matchzustand dargestellt werden.

Beginne nicht automatisch wieder bei Runde 1.

Eine bereits verbindlich abgegebene Antwort darf durch einen Seitenreload nicht erneut auswählbar werden.

## 15. WebSocket-Integration

Verwende die vorhandene Socket.IO-Infrastruktur.

Abonniere ausschliesslich die für den jeweiligen autorisierten Match notwendigen Ereignisse.

Verwende die tatsächlichen Event-Namen aus Task 16 und 17.

Berücksichtige:

- Matchstatusänderungen.
- Rundenstart.
- Fragefreigabe.
- Rundenschliessung.
- Antwortbestätigung.
- Rundenauflösung.
- Punkteaktualisierung.
- Combo-Ereignisse.
- Matchabschluss.
- Matchabbruch.

Falls die Game Engine noch keine vollständige öffentliche Ereignisübertragung besitzt, ergänze die unmittelbar notwendige abgesicherte Anbindung.

Entwickle noch kein vollständiges Multiplayer-Session-System.

Dieses folgt in Task 21.

## 16. Ereignisreihenfolge

Die Matchoberfläche muss mit wiederholten, verspäteten oder ausserhalb der erwarteten Reihenfolge eintreffenden Ereignissen umgehen können.

Verwende die vorhandene Match-Zustandsversionierung.

Verhindere:

- Rücksprung auf bereits abgeschlossene Runden.
- Doppelte Punkteanimation.
- Doppelte Combo-Animation.
- Erneute Anzeige bereits aufgelöster Fragen.
- Überschreiben eines neueren Match-Snapshots durch alte Ereignisse.
- Doppelte Soundeffekte durch wiederholte Nachrichten.

Bei erkannten Zustandslücken soll ein aktueller autorisierter Snapshot angefordert werden.

Die Oberfläche darf nicht eigenständig fehlende Spielzustände erfinden.

## 17. Matchvorbereitung

Entwickle eine hochwertige Matchvorbereitungsansicht.

Diese soll je nach tatsächlich verfügbaren Informationen anzeigen können:

- Spielmodus.
- Matchname.
- Ausgewählte Wissenswelten.
- Anzahl Fragen.
- Verfügbare Schwierigkeiten.
- Bewertungsstrategie.
- Eigenes Spielerprofil.
- Weitere tatsächliche Teilnehmer.
- Matchregeln.
- Bereitschaftsstatus.

Verwende tatsächliche Avatare, Banner und Profilakzente aus Task 12.

Zeige keine erfundenen Gegner.

Zeige keine simulierten Rangabzeichen als echte Spielerwerte.

Falls ein Referenzmatch nur einen Teilnehmer besitzt, gestalte die Oberfläche entsprechend.

## 18. Match-Intro

Entwickle eine kurze dynamische Match-Intro-Sequenz.

Mögliche Elemente:

- MINDCLASH-Logo.
- Animierte Matchmodus-Bezeichnung.
- Kategorie-Symbole.
- Spielerkarte.
- Dezente Licht- und Glow-Effekte.
- Kurzer Countdown.
- Soundeffekt.

Bei tatsächlichen Matches mit mehreren Teilnehmern kann eine VS-Darstellung verwendet werden.

Die Intro-Sequenz darf keine zukünftigen Fragen zeigen.

Die Intro-Dauer muss mit dem tatsächlichen Serverzustand übereinstimmen.

Verzögere die Frageanzeige nicht durch eine lange Animation, wenn das serverseitige Antwortfenster bereits geöffnet ist.

## 19. Countdown

Entwickle eine wiederverwendbare Countdown-Komponente.

Beispielhafte Darstellung:

3 → 2 → 1 → GO

Anforderungen:

- Grosszügige, gut lesbare Typografie.
- Dezente Skalierungsanimation.
- Optionale Soundeffekte.
- Synchronisierung mit tatsächlichen Serverzeitpunkten.
- Keine clientseitige Freigabe von Fragen.
- Unterstützung reduzierter Animationen.
- Keine unkontrollierten Blitzeffekte.

Ein lokal abgeschlossener Countdown darf nicht eigenständig einen Matchstart auslösen.

Der Server bleibt autoritativ.

## 20. Match-Header

Der Match-Header soll folgende Informationen übersichtlich darstellen:

- Aktueller Spielmodus.
- Rundenfortschritt.
- Aktuelle Kategorie.
- Schwierigkeit.
- Verbindungsstatus.
- Eigene bestätigte Punktzahl.
- Zugriff auf Match-Einstellungen.

Verwende eine kompakte Darstellung.

Auf kleinen Bildschirmen sollen unwichtige Zusatzinformationen reduziert oder sinnvoll umgeordnet werden.

## 21. Kategorie-Theming

Verwende die bestehende Wissenswelten-Registry.

Jede Wissenswelt kann ihren eigenen visuellen Akzent besitzen.

Beispiele:

- Weltraum: kosmische violette und blaue Akzente.
- Natur: grüne Akzente.
- Wissenschaft: Cyan.
- Geschichte: warme goldene Akzente.
- Gaming: violette und neonfarbene Akzente.
- Medizin: kontrollierte rote Akzente.
- Mystery: dunklere violette Akzente.

Verwende die tatsächlichen bestehenden Kategorie-Themes.

Kategorieeffekte können beeinflussen:

- Hintergrundgradienten.
- Dekorative Partikel.
- Dezente Symbole.
- Header-Akzente.
- Rahmenfarben.
- Übergangsanimationen.

Die Antwortzustandsfarben für richtig und falsch müssen unabhängig vom Kategorie-Theme eindeutig bleiben.

## 22. Wissenswelt-Übergänge

Bei einem Wechsel der Kategorie soll ein kurzer, thematisch passender Übergang möglich sein.

Beispielsweise:

- Kategorie-Icon.
- Kategoriename.
- Farbwechsel.
- Dezente Hintergrundanimation.

Der Übergang darf keine aktive Frage verdecken.

Animationen müssen unterbrochen beziehungsweise übersprungen werden können, wenn der Server bereits in den nächsten Zustand gewechselt ist.

Verwende reduzierte Animationen entsprechend den Benutzereinstellungen.

## 23. Rundenfortschritt

Entwickle eine hochwertige Rundenfortschrittsanzeige.

Mögliche Darstellung:

- Runde 4 von 10.
- Horizontale Fortschrittssegmente.
- Eigene bereits freigegebene Rundenergebnisse.
- Aktuelle Runde visuell hervorgehoben.
- Zukünftige Runden neutral dargestellt.

Verwende unterschiedliche Symbole beziehungsweise zusätzliche Textinformationen für:

- Richtig.
- Falsch.
- Timeout.
- Aktuell.
- Ausstehend.

Die Darstellung darf nicht ausschliesslich auf Farben beruhen.

Zukünftige Runden dürfen keine vertraulichen Frageninformationen offenlegen.

Bei vielen Runden muss die Darstellung kompakt bleiben.

## 24. Fragenanzeige

Entwickle eine zentrale QuestionCard.

Anforderungen:

- Gut lesbare Fragetexte.
- Responsive Schriftgrösse.
- Ausreichende Zeilenabstände.
- Sinnvolle maximale Textbreite.
- Unterstützung längerer Fragen.
- Unterstützung mathematischer beziehungsweise symbolischer Inhalte entsprechend den bestehenden Verträgen.
- Klare Kategorie- und Schwierigkeitsinformation.
- Keine Layoutsprünge beim Wechsel zwischen unterschiedlich langen Fragen.

Verwende keine unnötig kleinen Texte.

Die Frage muss der visuelle Hauptfokus sein.

## 25. Fragetyp-Renderer

Erstelle eine erweiterbare Architektur zur grafischen Darstellung unterstützter Fragetypen.

Beispielsweise:

QuestionRendererRegistry

Die Schnittstelle soll später weitere Fragetypen unterstützen können:

- Single Choice.
- Multiple Choice.
- True/False.
- Freitext.
- Numerische Antworten.
- Schätzfragen.
- Sortierung.
- Zuordnung.
- Lückentexte.
- Bildfragen.
- Audiofragen.
- Kartenfragen.
- Zeitstrahlfragen.
- Hotspot-Fragen.

Implementiere vollständig mindestens Single Choice.

Weitere Fragetypen dürfen nur aktiviert werden, wenn sie tatsächlich durch die bestehende Game Engine unterstützt und korrekt auswertbar sind.

Erstelle keine anklickbaren, aber serverseitig nicht unterstützten Fragetypen.

Die vollständige Fragetyp-Erweiterung folgt in Task 36 und 37.

## 26. Antwortkarten

Entwickle hochwertige interaktive Antwortkarten.

Bei Single Choice sollen grundsätzlich vier Antwortmöglichkeiten dargestellt werden, sofern die Frage tatsächlich vier Optionen besitzt.

Jede Karte enthält:

- Antworttext.
- Optionale Positionskennung A, B, C, D.
- Tastaturhinweis.
- Auswahlzustand.
- Interaktionszustand.
- Späteren Auflösungszustand.

Die Oberfläche muss auch mit einer abweichenden zulässigen Anzahl von Antwortoptionen umgehen können.

Verwende stabile Optionskennungen aus dem Serververtrag.

Die sichtbare Antwortposition darf nicht als technische Lösungskennung verwendet werden.

## 27. Antwortkarten-Layout

Desktop:

- Bevorzugt zweispaltiges Raster.
- Grosszügige Karten.
- Gut erkennbare Interaktionsflächen.

Tablet:

- Adaptives zweispaltiges oder einspaltiges Raster.
- Ausreichende Touch-Ziele.

Smartphone:

- Einspaltige oder sinnvoll kompakte zweispaltige Darstellung.
- Keine horizontal abgeschnittenen Antworttexte.
- Keine unzugänglichen Antwortoptionen unter fest positionierten Elementen.

Bei längeren Antworten muss die Kartengrösse dynamisch reagieren.

Die Karten dürfen nicht aufgrund ungleicher Textlängen unkontrolliert springen.

## 28. Antwortzustände

Implementiere eindeutig unterscheidbare visuelle Antwortzustände.

### DEFAULT

Antwort ist auswählbar.

### HOVERED

Antwort wird mit Maus oder geeignetem Eingabegerät hervorgehoben.

### FOCUSED

Tastaturfokus ist sichtbar.

### SELECTED

Antwort wurde lokal ausgewählt.

### SUBMITTING

Antwort wird an den Server übertragen.

### LOCKED

Antwort wurde serverseitig angenommen.

### CORRECT

Antwort ist nach Freigabe als korrekt bekannt.

### INCORRECT

Eigene Antwort ist nach Freigabe als falsch bekannt.

### DISABLED

Antwort ist nicht mehr auswählbar.

### TIMEOUT

Das Antwortfenster ist abgelaufen.

Verwende tatsächliche Zustandsinformationen.

Eine lokal ausgewählte Antwort darf nicht bereits als richtig oder falsch dargestellt werden.

## 29. Antwortabgabe

Verwende die tatsächliche serverseitige Antwortannahme.

Die Standardinteraktion kann eine unmittelbare verbindliche Antwortabgabe beim Anklicken einer Antwortkarte verwenden, sofern dies mit dem Regelsatz kompatibel ist.

Ablauf:

1. Benutzer wählt eine Antwort.
2. UI verhindert versehentliche Mehrfachübertragung.
3. Anfrage wird mit der aktuellen Runden-ID und einem stabilen Idempotenzschlüssel gesendet.
4. Der Server validiert die Antwort.
5. Der Server bestätigt die tatsächliche Annahme.
6. Die Antwortkarte wird verbindlich gesperrt.
7. Die Oberfläche wartet auf die Auflösungsphase.

Bei unklarer Netzwerkantwort darf nicht vorschnell eine andere Antwort gesendet werden.

Wiederhole bei Bedarf dieselbe Anfrage mit demselben Idempotenzschlüssel oder synchronisiere den Matchzustand.

## 30. Antwortbestätigung

Nach erfolgreicher Antwortannahme soll eine eindeutige Bestätigung erscheinen.

Beispielsweise:

Antwort gespeichert.

Antwort verbindlich abgegeben.

Warte auf die Auflösung.

Verwende dezente Lock-Animationen und geeignete Soundeffekte.

Die Bestätigung darf nicht von der tatsächlichen Korrektheit abhängen.

Ein Spieler darf aus der Farbe, dem Sound oder der Antwortdauer der Bestätigung nicht zuverlässig erkennen, ob seine Antwort richtig ist.

## 31. Tastatursteuerung

Entwickle vollständige Tastaturbedienung.

Mögliche Standardtasten:

- 1 bis 4 für die ersten vier Antwortmöglichkeiten.
- A bis D als optionale alternative Steuerung.
- Tab für gewöhnliche Fokusnavigation.
- Enter oder Leertaste für fokussierte Bedienelemente.
- Escape zum Schliessen geeigneter Dialoge.

Tastaturaktionen dürfen nur im tatsächlich zulässigen Antwortzustand ausgeführt werden.

Verhindere Mehrfachantworten durch wiederholtes Gedrückthalten einer Taste.

Verhindere Konflikte mit Eingabefeldern und assistiven Technologien.

Die normale Tastaturnavigation muss weiterhin funktionieren.

## 32. Autoritativer Timer

Entwickle eine zentrale Timer-Komponente.

Der Timer muss auf der vom Server bereitgestellten Deadline basieren.

Verwende die vorhandene serverseitige Zeitreferenz.

Der Browser darf den Timer visuell interpolieren, aber nicht über die tatsächliche Gültigkeit einer Antwort entscheiden.

Berücksichtige:

- Netzwerkverzögerung.
- Seitenreload.
- Hintergrund-Tabs.
- Browser-Drosselung.
- Verbindungsunterbrechungen.
- Zeitreferenz-Aktualisierung.
- Verspätete Ereignisse.

Der Timer darf nicht ausschliesslich aus einer lokalen Variable bestehen, welche jede Sekunde heruntergezählt wird.

## 33. Timer-Design

Entwickle eine hochwertige visuelle Timer-Darstellung.

Bevorzugt eine Kombination aus:

- Gut lesbarer verbleibender Zeit.
- Horizontalem Fortschrittsbalken oder geeignetem Kreisindikator.
- Dezenter farblicher Warnung.
- Kontrollierten Animationen.

Vorgeschlagene Zustände:

- Normal.
- Wenig Zeit.
- Kritisch.
- Abgelaufen.

Richtwerte:

- Ab ungefähr 40 Prozent verbleibender Zeit: dezente Warnung.
- Ab ungefähr 15 Prozent verbleibender Zeit: erhöhte visuelle Priorität.
- Bei Ablauf: Antwortfenster visuell geschlossen.

Verwende keine starken, schnell blinkenden Effekte.

Timerwarnungen dürfen nicht unnötig Stress erzeugen oder die Lesbarkeit verschlechtern.

## 34. Timer-Synchronisierung

Wenn eine neue Serverzeitreferenz empfangen wird, soll die lokale Darstellung sinnvoll korrigiert werden.

Vermeide unnötige sichtbare Sprünge.

Der Timer muss immer aus der aktuell gültigen Deadline abgeleitet werden.

Die Oberfläche darf eine serverseitige Verlängerung oder Verkürzung nicht ignorieren, falls spätere Regelsätze entsprechende Funktionen unterstützen.

Die erste Engine-Version soll ausschliesslich tatsächlich verfügbare Zeitinformationen darstellen.

Implementiere noch keine Power-up-Zeitverlängerung.

## 35. Antwortfenster geschlossen

Nach Ablauf der dargestellten Zeit soll die Oberfläche:

- Weitere lokale Antwortauswahl verhindern.
- Ausstehende Antwortbestätigungen korrekt behandeln.
- Auf die autoritative Rundenschliessung warten.
- Einen eindeutigen Wartezustand darstellen.

Zeige nicht eigenständig die korrekte Antwort an.

Erzeuge keine endgültige Timeout-Wertung, solange der Server diese noch nicht bestätigt hat.

Eine bereits vor Ablauf gesendete Antwort kann sich noch in Verarbeitung befinden.

## 36. Rundenauflösung

Entwickle eine hochwertige Auflösungssequenz.

Nach tatsächlicher serverseitiger Freigabe:

- Korrekte Antwort hervorheben.
- Eigene Antwort markieren.
- Richtige beziehungsweise falsche Antwort anzeigen.
- Timeout korrekt darstellen.
- Antworterklärung anzeigen.
- Erhaltene Punkte animieren.
- Geschwindigkeitsbonus darstellen.
- Combo aktualisieren.
- Teilnehmerübersicht aktualisieren.

Die Lösung darf erst nach der zulässigen serverseitigen Freigabe verfügbar sein.

Die Auflösungssequenz darf nicht die nächste aktive Frage verdecken.

## 37. Richtige Antwort

Bei einer richtigen Antwort soll die Oberfläche eine klare positive Rückmeldung geben.

Mögliche Elemente:

- Grüner Rahmen.
- Check-Symbol.
- Dezenter Glow.
- Kurze positive Animation.
- Passender Soundeffekt.
- Punktegewinn.
- Aktualisierte Combo.

Vermeide übermässige Animationen, die während jeder Runde den gesamten Bildschirm überdecken.

Die Rückmeldung soll auch ohne Ton eindeutig verständlich sein.

## 38. Falsche Antwort

Bei einer falschen Antwort soll die Oberfläche:

- Eigene falsche Antwort hervorheben.
- Richtige Antwort eindeutig zeigen.
- Antworterklärung darstellen.
- Tatsächlich erhaltene Punkte anzeigen.
- Gegebenenfalls Combo-Verlust darstellen.

Verwende eine kurze kontrollierte negative Rückmeldung.

Vermeide beleidigende oder abwertende Meldungen.

Die Oberfläche soll Fehler als normalen Bestandteil des kompetitiven Quizspiels behandeln.

## 39. Timeout-Darstellung

Bei einem serverseitig bestätigten Timeout:

- Zeige einen eindeutigen Timeout-Hinweis.
- Zeige die richtige Antwort nach Freigabe.
- Zeige die Antworterklärung.
- Zeige die tatsächliche Punkteauswirkung.
- Aktualisiere gegebenenfalls die Combo.

Verwende eine unterscheidbare Darstellung gegenüber einer falschen abgegebenen Antwort.

## 40. Antworterklärung

Entwickle eine kompakte Erklärungskomponente.

Diese soll nach der Auflösung zeigen können:

- Weshalb die richtige Antwort korrekt ist.
- Interessantes Hintergrundwissen.
- Gegebenenfalls eine zulässige Quellenreferenz.
- Relevante mathematische oder logische Lösungswege.

Verwende ausschliesslich tatsächliche freigegebene Erklärungsdaten.

Keine zusätzliche KI-generierte Erklärung während eines laufenden Matches.

Lange Erklärungen sollen sinnvoll dargestellt werden, ohne die nächste Runde zu blockieren.

## 41. Animierter Punktezähler

Verwende die tatsächliche Scoring Engine aus Task 17.

Entwickle einen animierten Punktezähler.

Anforderungen:

- Anzeige bisher bestätigter Gesamtpunkte.
- Animation eines neu erhaltenen Punktegewinns.
- Konsistente abschliessende Punktzahl.
- Keine clientseitige Punktevergabe.
- Keine doppelte Animation bei wiederholten Ereignissen.
- Wiederherstellung nach Seitenreload.

Beispielsweise:

1'250 → 1'572

+322 Punkte

Die Animation dient ausschliesslich der Darstellung.

Der verbindliche Endwert stammt vom Server.

## 42. Punkteaufschlüsselung

Entwickle eine kompakte Score-Breakdown-Komponente.

Beispiel:

Basispunkte: +225

Speed-Bonus: +52

Combo-Bonus: +45

Gesamt: +322

Verwende die tatsächlichen Werte aus der Scoring Engine.

Berechne die autoritative Punktzahl nicht unabhängig im Frontend.

Die Oberfläche soll unterschiedliche vorhandene Bewertungsstrategien unterstützen.

Bei PURE_ACCURACY sollen nicht vorhandene Boni sinnvoll entfallen.

## 43. Speed-Bonus-Visualisierung

Entwickle eine kurze visuelle Darstellung für den tatsächlich erhaltenen Geschwindigkeitsbonus.

Mögliche Elemente:

- Blitzsymbol.
- Speed-Bonus-Text.
- Zusätzliche Punkte.
- Dezente horizontale Bewegung.
- Kurzer passender Sound.

Die Speed-Bonus-Anzeige darf erst nach Freigabe der Rundenauswertung erscheinen.

Eine schnelle falsche Antwort darf keine positive Geschwindigkeitsbelohnung erzeugen.

## 44. Combo-Anzeige

Integriere das tatsächliche Combo-System aus Task 17.

Zeige beispielsweise:

COMBO ×1.20

5 richtige Antworten in Folge

Verwende die tatsächliche serverseitig bestätigte Combo.

Bereits bestätigte Combos können während der nächsten Frage sichtbar bleiben.

Eine neue Combo darf erst nach Freigabe der Rundenauswertung dargestellt werden.

## 45. Combo-Milestones

Entwickle visuelle Rückmeldungen für die vorhandenen Combo-Stufen.

Vorgeschlagene Stufen aus Task 17:

- DOUBLE STRIKE
- TRIPLE STRIKE
- KNOWLEDGE RUSH
- BRAINSTORM
- MINDCLASH OVERDRIVE

Verwende die tatsächlich implementierten technischen Stufenkennungen.

Mögliche Effekte:

- Glühender Combo-Rahmen.
- Kurze Textanimation.
- Akzentfarbwechsel.
- Dezente Partikel.
- Passender Soundeffekt.
- Kurze hervorgehobene Punkteanimation.

Je höher die Combo, desto markanter darf die Darstellung sein.

Vermeide unkontrollierte Vollbildanimationen.

## 46. Combo-Verlust

Bei einem tatsächlichen Combo-Reset:

- Aktualisiere den angezeigten Combo-Wert.
- Zeige eine kurze verständliche Rückmeldung.
- Erhalte die bisher verdienten Gesamtpunkte.
- Vermeide eine falsche Darstellung eines Punkteabzugs.

Beispielsweise:

Combo beendet.

Die genaue Darstellung soll mit dem bestehenden Scoring-Vertrag übereinstimmen.

## 47. Perfect-Match-Status

Bereite die Darstellung eines möglicherweise perfekten Matches vor.

Während des Matches kann angezeigt werden, dass bisher alle gewerteten Fragen korrekt beantwortet wurden, sofern die Daten bereits freigegeben sind.

Vergebe vor dem tatsächlichen Matchabschluss keine endgültige Perfect-Match-Auszeichnung.

Der tatsächliche Perfect-Match-Bonus muss vom Server stammen.

Die ausführliche Abschlussinszenierung folgt in Task 20.

## 48. Teilnehmerkarten

Entwickle eine wiederverwendbare Teilnehmerdarstellung.

Eine Teilnehmerkarte kann enthalten:

- Tatsächlichen Avatar.
- Anzeigenamen.
- Zulässigen Rang, sofern bereits verfügbar.
- Profilakzent.
- Bestätigte Punktzahl.
- Teilnehmerstatus.
- Gegebenenfalls freigegebene Combo.
- Verbindungsstatus, sofern zuverlässig verfügbar.

Verwende die bestehenden Spielerprofil-Komponenten aus Task 12.

Zeige keine privaten Benutzerinformationen.

Zeige keine E-Mail-Adressen oder internen Kontodaten.

## 49. Gegnerdarstellung

Bei Matches mit mehreren tatsächlichen Teilnehmern soll die Oberfläche eine geeignete Gegnerübersicht darstellen können.

Beispielsweise:

Eigener Spieler links.

Gegner rechts.

Zentraler Matchfortschritt.

Punktevergleich.

Bei grösseren Teilnehmerzahlen muss eine kompakte Teilnehmerliste möglich sein.

Implementiere noch keine vollständigen Oberflächen für Team Clash, Knowledge Royale oder andere spätere Spielmodi.

Bereite lediglich wiederverwendbare Grundlagen vor.

Keine erfundenen Gegner oder simulierten Live-Spielerzahlen.

## 50. Punktevergleich

Entwickle eine kompakte Vergleichsdarstellung für Teilnehmerpunkte.

Anforderungen:

- Tatsächlich bestätigte Punktzahlen.
- Visuell verständlicher Abstand.
- Gleichstand korrekt darstellen.
- Keine vorzeitige Offenlegung laufender Rundenergebnisse.
- Keine falsche Gewinnerdeklaration während eines aktiven Matches.

Die Vergleichsanzeige soll erst aktualisiert werden, wenn die neuen Punkte serverseitig freigegeben wurden.

## 51. Spannung in der Matchdarstellung

Gestalte den Matchablauf dynamisch, ohne den Spieler unnötig abzulenken.

Mögliche darstellungsbezogene Elemente:

- Dezenter Hinweis bei knappem Punktestand.
- Visuelle Betonung der letzten Runde.
- Anzeige eines möglichen Perfect Matches.
- Combo-Milestone.
- Kategorieübergang.
- Bestätigter Führungswechsel nach Rundenauswertung.

Diese Elemente dürfen ausschliesslich aus tatsächlichen freigegebenen Daten abgeleitet werden.

Keine zusätzlichen Punkte oder künstlichen Comeback-Vorteile.

## 52. Dynamischer Hintergrund

Verwende die bestehenden Grafik- und Animationseinstellungen.

Der Matchhintergrund kann beinhalten:

- Kategorieabhängige Gradienten.
- Dezente bewegte Lichtflächen.
- Reduzierte Partikel.
- Subtile Glow-Effekte.
- Ruhige Tiefenwirkung.

Die Hintergrundanimation darf nicht mit dem eigentlichen Fragetext konkurrieren.

Keine schweren Grafikbibliotheken ohne zwingenden Grund.

Verwende bevorzugt performante CSS-Animationen und vorhandene Komponenten.

## 53. Animationen

Verwende das in Task 06 und 10 entwickelte Animationssystem.

Benötigte Animationstypen:

- Match-Intro.
- Countdown.
- Frageeinblendung.
- Antwortauswahl.
- Antwortbestätigung.
- Richtige Antwort.
- Falsche Antwort.
- Timerwarnung.
- Punktegewinn.
- Combo-Milestone.
- Combo-Verlust.
- Rundenübergang.
- Letzte Runde.
- Matchabschluss.

Animationen sollen:

- Kurz sein.
- Flüssig sein.
- Unterbrechbar sein.
- Keine Interaktion blockieren.
- Keine Serverzustände bestimmen.
- Reduced Motion respektieren.
- Bei unsichtbaren Browser-Tabs unnötige Verarbeitung reduzieren.

## 54. Grafikqualitätsstufen

Integriere die vorhandenen Grafikeinstellungen.

Beispielsweise:

### LOW

- Keine aufwendigen Partikel.
- Minimale Hintergrundeffekte.
- Reduzierte Schatten.
- Einfache Übergänge.

### MEDIUM

- Dezente Hintergrundanimationen.
- Standard-Glow.
- Begrenzte Partikeleffekte.

### HIGH

- Vollständige vorgesehene visuelle Effekte.
- Erweiterte Combo-Animationen.
- Hochwertige Hintergrundübergänge.

Prüfe die tatsächlich vorhandenen Einstellungswerte.

Erstelle kein widersprüchliches zweites Grafiksystem.

Alle Stufen müssen dieselben spielrelevanten Informationen anzeigen.

## 55. Sounddesign

Verwende den bestehenden AudioManager aus Task 10.

Integriere geeignete Soundereignisse für:

- Matchstart.
- Countdown.
- Fragefreigabe.
- Antwortauswahl.
- Antwortbestätigung.
- Richtige Antwort.
- Falsche Antwort.
- Timeout.
- Zeitwarnung.
- Punktegewinn.
- Combo-Milestone.
- Combo-Verlust.
- Rundenwechsel.
- Matchabschluss.

Verwende bereits vorhandene Sounds beziehungsweise eigenständig erstellte oder eindeutig lizenzierte Assets.

Keine urheberrechtlich problematischen Spiele-Soundeffekte übernehmen.

## 56. Soundeinstellungen

Respektiere vollständig die vorhandenen Audioeinstellungen.

Insbesondere:

- Master-Lautstärke.
- Effektlautstärke.
- Musiklautstärke.
- UI-Lautstärke.
- Stummschaltung.

Beachte Browser-Autoplay-Beschränkungen.

Audio darf erst nach einer zulässigen Benutzerinteraktion aktiviert werden.

Keine unkontrolliert automatisch abgespielte Hintergrundmusik.

Soundeffekte müssen dedupliziert werden.

Ein wiederholtes Serverereignis darf nicht mehrfach denselben Sound auslösen.

## 57. Match-Einstellungen

Entwickle einen kompakten Einstellungsdialog innerhalb der Matchoberfläche.

Mögliche Einstellungen:

- Lautstärke.
- Stummschaltung.
- Animationen.
- Grafikqualität.
- Tastaturhinweise.
- Optionaler Vollbildmodus.

Verwende die vorhandene zentrale Einstellungsarchitektur.

Der Einstellungsdialog darf das laufende Match nicht serverseitig pausieren.

Informiere den Benutzer gegebenenfalls darüber, dass die Antwortzeit weiterläuft.

Die Frage muss nach Schliessen des Dialogs weiterhin im korrekten Zustand dargestellt werden.

## 58. Verlassen eines Matches

Implementiere einen geeigneten Verlassen-Dialog.

Erkläre die tatsächlichen Folgen entsprechend dem vorhandenen Regelsatz.

Unterscheide:

- Vor Matchstart verlassen.
- Aktiven Match verlassen.
- Zur Übersicht zurückkehren.
- Abgeschlossenen Match verlassen.

Verwende vorhandene autorisierte Abbruch- beziehungsweise Verlassen-Schnittstellen.

Ein Teilnehmer darf nicht unberechtigt den gesamten Multiplayer-Match abbrechen.

Falls endgültige Aufgabe- oder Niederlageregeln noch nicht vorhanden sind, zeige keine erfundenen Folgen.

Die vollständige Multiplayer-Aufgabemechanik folgt später.

## 59. Verbindungsstatus

Entwickle eine verständliche Verbindungsanzeige.

Mögliche Zustände:

- Verbindung aktiv.
- Verbindung wird hergestellt.
- Verbindung unterbrochen.
- Zustand wird synchronisiert.
- Verbindung nicht verfügbar.

Verwende tatsächliche Verbindungsinformationen.

Zeige keine erfundene Ping-Anzeige.

Falls eine gemessene Latenz dargestellt wird, muss sie auf einer tatsächlichen nachvollziehbaren Messung beruhen.

## 60. Grundlegende Wiederherstellung

Task 25 entwickelt die vollständige Multiplayer-Reconnect-Architektur.

Implementiere bereits jetzt die für eine zuverlässige Matchoberfläche notwendige grundlegende Wiederherstellung:

- Erneutes Laden des aktuellen Match-Snapshots.
- Aktualisierung der Zustandsversion.
- Wiederherstellung der aktuellen Runde.
- Wiederherstellung einer bereits abgegebenen Antwort.
- Wiederherstellung bestätigter Punkte.
- Wiederherstellung der bestätigten Combo.
- Wiederherstellung aktueller Deadlines.
- Korrekte Darstellung bereits freigegebener Lösungen.

Erfinde keine lokale Matchfortsetzung während einer verlorenen Serververbindung.

## 61. Netzwerkfehler

Behandle Netzwerkfehler nachvollziehbar.

Beispiele:

- Match-Snapshot konnte nicht geladen werden.
- Antwortanfrage fehlgeschlagen.
- Antwortstatus unklar.
- Verbindung unterbrochen.
- Autorisierung abgelaufen.
- Match wurde serverseitig beendet.

Verwende geeignete Wiederholungsmechanismen.

Wiederhole keine möglicherweise bereits erfolgreiche Antwortanfrage mit einer neuen Identität.

Vermeide Endlosschleifen.

Zeige dem Benutzer einen verständlichen Fehlerzustand.

## 62. Leere und nicht verfügbare Fragenbestände

Wenn kein ausreichend grosser freigegebener Fragenbestand existiert, muss die Oberfläche einen verständlichen Zustand anzeigen.

Beispielsweise:

Für diese Matchkonfiguration stehen derzeit nicht genügend freigegebene Fragen zur Verfügung.

Verwende keine ungeprüften Entwürfe als stillschweigenden Ersatz.

Erstelle keine falsche produktive Spielfähigkeit durch eingebettete Demo-Fragen.

Entwicklungsinterne Testmatches mit isolierten Fixtures bleiben zulässig.

## 63. Matchabschluss-Vorbereitung

Implementiere eine grundlegende visuelle Abschlussphase.

Mögliche Inhalte:

- Match abgeschlossen.
- Finale bestätigte Punktzahl.
- Anzahl richtiger Antworten.
- Anzahl falscher Antworten.
- Anzahl Timeouts.
- Gegebenenfalls serverseitig bestätigter Gewinner.
- Gegebenenfalls Unentschieden.
- Navigation zurück zur Übersicht.

Verwende tatsächliche Abschlussdaten.

Die vollständige ausführliche Ergebnisoberfläche folgt in Task 20.

Implementiere noch keine XP-Belohnungen, Ranked-Punkte oder ausführliche Wissensanalysen.

## 64. Responsive Desktop-Darstellung

Optimierung mindestens für typische Desktop-Auflösungen:

- 1280 × 720.
- 1366 × 768.
- 1440 × 900.
- 1920 × 1080.
- 2560 × 1440.

Die Oberfläche soll:

- Den verfügbaren Platz sinnvoll nutzen.
- Gut lesbare Fragen anzeigen.
- Antwortkarten ausreichend gross darstellen.
- Unnötiges Scrollen vermeiden.
- Grosse Bildschirmbreiten nicht mit übermässig langen Textzeilen ausfüllen.
- Punkteinformationen und Teilnehmerübersicht sinnvoll anordnen.

## 65. Responsive Tablet-Darstellung

Berücksichtige:

- Hochformat.
- Querformat.
- Touch-Eingabe.
- Kompakte Teilnehmerübersicht.
- Ausreichend grosse Antwortflächen.
- Sinnvolle Abstände.
- Lesbare Timerdarstellung.

Die Matchoberfläche darf nicht ausschliesslich als verkleinerte Desktop-Oberfläche umgesetzt werden.

## 66. Responsive Smartphone-Darstellung

Teste mindestens repräsentative Breiten:

- 320 Pixel.
- 360 Pixel.
- 375 Pixel.
- 390 Pixel.
- 414 Pixel.
- 430 Pixel.

Berücksichtige:

- Browser-Adressleiste.
- Dynamische Viewport-Höhen.
- Safe Areas.
- Unterschiedliche Display-Seitenverhältnisse.
- Touch-Bedienung.
- Lange Fragetexte.
- Lange Antworttexte.
- Bildschirmrotation.

Spielrelevante Informationen dürfen nicht durch fest positionierte Header, Footer oder Dialoge verdeckt werden.

## 67. Kleine Bildschirmhöhen

Entwickle eine robuste Darstellung für Geräte mit geringer verfügbarer Höhe.

Priorisiere:

1. Timer.
2. Frage.
3. Antwortmöglichkeiten.
4. Verbindliche Antwortbestätigung.
5. Unmittelbar notwendige Punkteinformationen.

Sekundäre dekorative Elemente dürfen reduziert werden.

Falls Scrollen notwendig ist, muss es intuitiv möglich sein.

Vermeide Scroll-Fallen und abgeschnittene Karten.

## 68. Barrierefreiheit

Orientiere dich weiterhin an WCAG 2.2 AA.

Berücksichtige:

- Semantische HTML-Struktur.
- Verständliche zugängliche Bezeichnungen.
- Sichtbaren Tastaturfokus.
- Ausreichende Farbkontraste.
- Bedienbare Dialoge.
- Fokusverwaltung.
- Touch-Zielgrössen.
- Nicht ausschliesslich farbbasierte Zustandsanzeigen.
- Reduced Motion.
- Unterstützende Screenreader-Ausgaben.
- Vergrösserte Browserdarstellung.

Behaupte keine vollständige WCAG-Konformität allein aufgrund automatisierter Tests.

Manuelle Prüfungen bleiben entsprechend der bisherigen Projektdokumentation erforderlich.

## 69. Screenreader und Timer

Der Timer darf Screenreader-Benutzer nicht durch eine sekündliche vollständige Live-Ansage überlasten.

Verwende sinnvolle Ansagezeitpunkte.

Beispielsweise:

- Frage freigegeben.
- Noch zehn Sekunden.
- Noch fünf Sekunden.
- Antwort gespeichert.
- Antwortzeit abgelaufen.
- Ergebnis freigegeben.

Die tatsächliche Umsetzung muss auf Verständlichkeit und nicht störende Nutzung ausgelegt sein.

Die Auflösungsinformationen sollen auch ohne visuelle Animation nachvollziehbar sein.

## 70. Fokusmanagement

Definiere ein konsistentes Fokusverhalten.

Beispiele:

- Nach Fragefreigabe sinnvoller Fokus auf Fragenbereich beziehungsweise erste Antwortmöglichkeit.
- Bei geöffnetem Dialog Fokus innerhalb des Dialogs halten.
- Nach Schliessen Fokus auf sinnvolle vorherige Position zurückführen.
- Bei Rundenauswertung keine unkontrollierten Fokuswechsel.
- Keine Fokusverluste durch Animationen.
- Keine versehentliche Antwortabgabe durch Fokuswechsel.

Teste die vollständige Bedienung ohne Maus.

## 71. Performance

Die Matchoberfläche muss auch auf durchschnittlichen Mobilgeräten flüssig funktionieren.

Berücksichtige:

- Begrenzte Anzahl React-Re-Renders.
- Gezielte Komponentenaktualisierungen.
- Effiziente Timerdarstellung.
- Keine vollständige Neuberechnung der gesamten Oberfläche bei jedem Timer-Frame.
- Begrenzte Partikelanzahl.
- Keine unnötigen Netzwerkabfragen.
- Saubere Event-Listener-Bereinigung.
- Saubere Timer-Bereinigung.
- Vermeidung von Speicherlecks.
- Sinnvolle Code-Splitting-Strategie.

Verwende möglichst vorhandene Bibliotheken.

## 72. Browser-Hintergrundverhalten

Wenn der Browser-Tab in den Hintergrund wechselt:

- Unnötige dekorative Animationen reduzieren.
- Nicht notwendige Render-Aktualisierungen begrenzen.
- Serverseitige Deadline weiterhin respektieren.
- Beim erneuten Sichtbarwerden aktuellen Zustand synchronisieren.
- Keine mehrfachen nachgeholten Animationen auslösen.

Die Oberfläche darf nicht aufgrund pausierter Browser-Timer eine bereits abgeschlossene Runde als aktiv anzeigen.

## 73. Frontend-Sicherheit

Verhindere:

- Offenlegung korrekter Antworten im Frontend-Bundle.
- Offenlegung zukünftiger Fragen.
- Offenlegung interner Content-Pakete.
- Clientseitige Manipulation der Punktzahl.
- Clientseitige Manipulation der Antwortdauer.
- Clientseitige Manipulation der Matchversion.
- Unberechtigte Matchabonnements.
- Zugriff auf fremde Matches.
- Unkontrollierte HTML-Injektion durch Frageninhalte.
- Unsichere externe Medienreferenzen.
- Unnötige persistente Speicherung vertraulicher Matchdaten.

Verwende vorhandene Sicherheitskonventionen.

Rendere redaktionelle Inhalte sicher.

Verwende nicht unkontrolliert dangerouslySetInnerHTML.

## 74. API-Fehlerdarstellung

Verwende vorhandene Fehlercodes.

Unter anderem:

- MATCH_NOT_FOUND.
- MATCH_ACCESS_DENIED.
- MATCH_NOT_ACTIVE.
- ROUND_NOT_ACTIVE.
- ANSWER_ALREADY_SUBMITTED.
- ANSWER_WINDOW_CLOSED.
- QUESTION_POOL_INSUFFICIENT.
- MATCH_VERSION_CONFLICT.

Die UI soll diese in verständliche deutsche Meldungen übersetzen.

Zeige nicht unnötig rohe technische Stacktraces.

Interne Fehler dürfen protokolliert werden, soweit die bestehende Logging-Architektur dies sicher unterstützt.

## 75. Entwicklungsinternes Match-Testlabor

Erstelle beziehungsweise erweitere eine entwicklungsinterne Testumgebung.

Beispielsweise:

/dev/match-ui

Verwende vorhandene Testlabore aus Task 06, 10, 16 und 17, soweit sinnvoll.

Die Testumgebung soll Zustände darstellen können:

- Vorbereitung.
- Countdown.
- Aktive Frage.
- Antwort wird gesendet.
- Antwort gespeichert.
- Richtige Antwort.
- Falsche Antwort.
- Timeout.
- Combo-Milestone.
- Punkteanimation.
- Verbindungsunterbrechung.
- Abbruch.
- Matchabschluss.

Trenne kontrollierte visuelle Fixtures von tatsächlichen Engine-Integrationstests.

Entwicklungslabore dürfen nicht als produktive Spielmodi erscheinen.

## 76. Vollständiger technischer Referenzmatch

Erstelle eine tatsächlich mit der Game Engine verbundene technische Matchsimulation.

Diese soll innerhalb einer geeigneten Entwicklungs- oder Testumgebung einen vollständigen Ablauf ermöglichen:

1. Autorisierten Match erstellen.
2. Match laden.
3. Vorbereitung darstellen.
4. Countdown darstellen.
5. Erste Frage serverseitig freigeben.
6. Antwort über die Oberfläche abgeben.
7. Serverseitige Bestätigung erhalten.
8. Auflösung darstellen.
9. Tatsächliche Punkte anzeigen.
10. Nächste Runde darstellen.
11. Weitere Fragen beantworten.
12. Match regulär abschliessen.

Verwende isolierte kontrollierte Testfragen, falls kein geeigneter freigegebener Content-Bestand existiert.

Mindestens eine vollständige Browserprüfung muss gegen die tatsächliche Game Engine erfolgen.

Eine reine Frontend-Simulation reicht nicht aus.

## 77. Komponenten-Unit-Tests

Erstelle gezielte Tests für:

- MatchHeader.
- MatchTimer.
- QuestionCard.
- AnswerOption.
- AnswerGrid.
- AnswerSubmissionStatus.
- RoundProgress.
- ScoreCounter.
- ScoreBreakdown.
- ComboIndicator.
- RoundResolution.
- ConnectionStatus.
- MatchSettings.
- LeaveMatchDialog.

Verwende vorhandene Testbibliotheken und Konventionen.

Teste nicht ausschliesslich Snapshot-Ausgaben.

Überprüfe tatsächliches Verhalten.

## 78. Zustands- und Event-Tests

Teste insbesondere:

- Initialer Snapshot.
- Neuerer Snapshot.
- Veralteter Snapshot.
- Wiederholtes Ereignis.
- Fehlendes Ereignis.
- Ereignis ausserhalb der Reihenfolge.
- Mehrfach empfangenes Punkteereignis.
- Mehrfach empfangenes Combo-Ereignis.
- Matchabschluss während einer Animation.
- Rundenwechsel während einer Animation.
- Wiederherstellung nach Verbindungsunterbrechung.

Keine doppelten Punkteanzeigen.

Keine Rückkehr zu abgeschlossenen Runden.

Keine vorzeitige Lösungsveröffentlichung.

## 79. Timer-Tests

Verwende kontrollierte Testzeit.

Teste:

- Normales Fortschreiten.
- Serverseitige Deadline.
- Unmittelbar bevorstehender Ablauf.
- Abgelaufene Deadline.
- Neue Serverzeitreferenz.
- Seitenreload.
- Hintergrund-Tab.
- Verzögerte Serverantwort.
- Wiederherstellung.
- Wechsel zur nächsten Runde.

Vermeide unnötige reale Wartezeiten in automatisierten Tests.

## 80. Antwortinteraktions-Tests

Teste mindestens:

- Antwort per Maus.
- Antwort per Touch.
- Antwort per Tastatur.
- Doppelklick.
- Mehrfaches Gedrückthalten einer Taste.
- Antwort während einer ausstehenden Anfrage.
- Antwort nach Deadline.
- Serverseitig abgelehnte Antwort.
- Wiederholte identische Anfrage.
- Netzwerkunterbrechung während der Antwortübertragung.
- Bereits beantwortete Runde nach Reload.

Die Oberfläche darf keine zweite verbindliche Antwort ermöglichen.

## 81. Scoring-UI-Tests

Überprüfe:

- Darstellung tatsächlich bestätigter Basispunkte.
- Darstellung des Speed-Bonus.
- Darstellung des Combo-Bonus.
- Korrekte Gesamtpunktzahl.
- PURE_ACCURACY ohne nicht vorhandene Boni.
- Combo-Reset.
- Combo-Milestone.
- Wiederholtes Punkteereignis.
- Neuladen nach Punktevergabe.
- Keine sichtbare vorzeitige Punkteänderung.

Die grafische Punkteanimation muss immer auf dem tatsächlichen serverseitigen Endwert enden.

## 82. Browser-End-to-End-Tests

Erstelle beziehungsweise erweitere Playwright-Tests.

Mindestens folgende Szenarien:

### Szenario 1 – Vollständiger Match

Match erstellen, Frage beantworten, Punkte erhalten, nächste Runde spielen und Match beenden.

### Szenario 2 – Richtige Antwort

Verbindliche Antwortabgabe und korrekte Auflösung.

### Szenario 3 – Falsche Antwort

Eigene falsche Antwort und korrekte Lösung darstellen.

### Szenario 4 – Timeout

Antwortfenster ablaufen lassen und korrekte Timeout-Darstellung überprüfen.

### Szenario 5 – Combo

Mehrere richtige Antworten in Folge und korrekte Combo-Rückmeldung.

### Szenario 6 – Reload

Während einer aktiven Runde die Seite neu laden.

### Szenario 7 – Reload nach Antwort

Bereits verbindlich abgegebene Antwort muss gesperrt bleiben.

### Szenario 8 – Verbindungsunterbrechung

Unterbrechung darstellen und Zustand nach Wiederverbindung synchronisieren.

### Szenario 9 – Unberechtigter Zugriff

Fremder Match darf nicht zugänglich sein.

### Szenario 10 – Abgebrochener Match

Korrekte Abbruchdarstellung und keine weiteren aktiven Antworten.

## 83. Responsive Browserprüfungen

Teste die Matchoberfläche auf repräsentativen Viewports.

Überprüfe:

- Fragenlesbarkeit.
- Antwortkarten.
- Timer.
- Punkteanzeige.
- Teilnehmerdarstellung.
- Dialoge.
- Lange Inhalte.
- Fehlende optionale Inhalte.
- Animationen.
- Horizontales Overflow.
- Vertikales Overflow.
- Touch-Zielgrössen.

Verwende vorhandene Browser-Testinfrastruktur.

Chromium soll vollständig geprüft werden.

Firefox und WebKit sollen entsprechend der vorhandenen CI-Infrastruktur geprüft werden, soweit möglich.

## 84. Visuelle Screenshots

Erstelle aussagekräftige Screenshots der tatsächlichen Matchoberfläche.

Mindestens:

1. Desktop-Matchvorbereitung.
2. Desktop-Countdown.
3. Desktop-aktive Frage.
4. Desktop-Antwort gespeichert.
5. Desktop-richtige Antwort.
6. Desktop-falsche Antwort.
7. Desktop-Combo-Milestone.
8. Desktop-Punkteaufschlüsselung.
9. Desktop-Timeout.
10. Desktop-Matchabschluss.
11. Smartphone-aktive Frage.
12. Smartphone-Auflösung.
13. Smartphone-Match-Einstellungen.
14. Tablet-Matchdarstellung.
15. Verbindungsunterbrechung.
16. Reduced-Motion-Darstellung.

Verwende die tatsächliche Implementierung.

Keine unabhängig generierten Design-Mockups als Implementierungsnachweis.

Speichere Screenshots entsprechend der vorhandenen Testartefakt-Strategie.

## 85. Visuelle Qualitätskontrolle

Überprüfe die tatsächlichen Screenshots auf:

- Professionelle Gaming-Ästhetik.
- Visuelle Hierarchie.
- Lesbarkeit.
- Konsistente Abstände.
- Ausreichende Kontraste.
- Ausgewogene Animationen.
- Übersichtlichkeit.
- Zu grosse leere Flächen.
- Abgeschnittene Inhalte.
- Überladene Elemente.
- Konsistenz mit dem MINDCLASH-Designsystem.

Behebe erkennbare visuelle Probleme.

Die reine Existenz einer funktionierenden Oberfläche reicht nicht aus.

Das Design ist ein wesentlicher Bestandteil dieser Aufgabe.

## 86. Performance-Prüfungen

Führe geeignete technische Performance-Prüfungen durch.

Untersuche beispielsweise:

- Initiale Ladezeit der Matchoberfläche.
- Grösse zusätzlicher JavaScript-Bundles.
- Render-Verhalten während des Timers.
- Reaktionszeit auf Antwortinteraktionen.
- Verhalten bei Rundenübergängen.
- Ressourcenverbrauch von Animationen.
- Verhalten auf simulierten Mobilgeräten.

Verwende vorhandene Lighthouse- und Performance-Infrastruktur, soweit sinnvoll.

Dokumentiere tatsächliche Messwerte.

Unterscheide Labormessungen von realen Feldmessungen.

Erfinde keine Performancewerte.

## 87. Regressionstests

Führe die relevanten vorhandenen Projektprüfungen aus.

Berücksichtige:

- Shared-Build.
- Backend-Build.
- Frontend-Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- API-Tests.
- Authentifizierung.
- Spielerprofile.
- Administration.
- Fragenverwaltung.
- Content-Validierung.
- Game Engine.
- Scoring Engine.
- Redis.
- WebSockets.
- Browserprüfungen.
- Dependency-Audit.

Verwende aktuelle Build-Artefakte entsprechend Task 14.2.

Deaktiviere keine bestehenden Tests.

Dokumentiere blockierte Prüfungen getrennt von tatsächlichen Fehlern.

## 88. Continuous Integration

Integriere die neuen Match-UI-Prüfungen in die vorhandene GitHub-Actions-Pipeline.

Mindestens:

- Komponentenprüfungen.
- Match-Zustandsprüfungen.
- Timer-Prüfungen.
- Antwortinteraktionen.
- Punkteanzeige.
- Schutz vor Lösungsveröffentlichung.
- Browser-End-to-End-Tests.
- Responsive Prüfungen.
- Screenshot-Artefakte.

Verwende kleine kontrollierte Fixtures.

Vermeide unnötig lange Testläufe durch echte Wartezeiten.

## 89. Vorbereitung zukünftiger Tasks

Die Matchoberfläche muss geeignete Erweiterungspunkte bieten.

### Task 19

Trainingsmodus, Bot-Spieler und Matchkonfiguration.

### Task 20

Vollständiger Ergebnisbildschirm, detaillierte Rundenanalyse und Abschlussinszenierung.

### Task 21

Multiplayer-Session-System.

### Task 22

Private Lobbys.

### Task 23

Knowledge Draft.

### Task 24

Echte Online-1-gegen-1-Duelle.

### Task 25

Vollständige Reconnect- und Stabilitätsarchitektur.

### Task 29 und 30

Power-up-Anzeigen und Interaktionen.

### Task 36 und 37

Weitere Fragetypen und multimediale Renderer.

### Task 38 bis 45

Weitere Spielmodi.

Implementiere diese späteren Funktionen noch nicht vollständig.

## 90. Dokumentation

Erstelle beziehungsweise aktualisiere:

docs/MATCH_UI_ARCHITECTURE.md

docs/MATCH_UI_COMPONENTS.md

docs/MATCH_UI_DESIGN.md

docs/MATCH_UI_STATE.md

docs/MATCH_UI_REALTIME.md

docs/MATCH_TIMER.md

docs/QUESTION_RENDERERS.md

docs/MATCH_ANIMATIONS.md

docs/MATCH_AUDIO.md

docs/MATCH_UI_ACCESSIBILITY.md

docs/MATCH_UI_RESPONSIVE.md

docs/MATCH_UI_TESTING.md

docs/ACCEPTANCE_TASK_18.md

Dokumentiere:

- UI-Architektur.
- Komponentenstruktur.
- Serveranbindung.
- Zustandsverwaltung.
- Snapshot-Verarbeitung.
- Ereignisverarbeitung.
- Antwortinteraktionen.
- Timer.
- Punkteanzeige.
- Combo-System.
- Soundeffekte.
- Animationen.
- Responsive Design.
- Barrierefreiheit.
- Sicherheitsgrenzen.
- Teststrategie.
- Bekannte Einschränkungen.

Aktualisiere zusätzlich die tatsächlich betroffenen Hauptdokumente:

- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- CHANGELOG.md

Vermeide unnötige redundante Dokumentation.

## 91. GitHub-Sicherung

Dieser Abschnitt ist verbindlich.

Sichere während der Entwicklung regelmässig sinnvolle Zwischenstände.

Empfohlene Commit-Struktur:

feat: add match UI architecture and game API integration

feat: implement match preparation and countdown

feat: add responsive question and answer interfaces

feat: integrate authoritative match timer and answer submission

feat: add round resolution and score animations

feat: integrate combo effects and match audio

feat: add participant panels and connection recovery

test: verify complete match UI and responsive behavior

docs: complete task 18 acceptance documentation

Passe die Commits an den tatsächlichen Arbeitsverlauf an.

Vor jedem Commit:

- Git-Status überprüfen.
- Tatsächlich betroffene Dateien prüfen.
- Fremde lokale Änderungen nicht übernehmen.
- Zugangsdaten ausschliessen.
- Private Umgebungsdateien ausschliessen.
- Unnötige generierte Artefakte ausschliessen.

Ein lokaler beziehungsweise cloudinterner Commit allein reicht nicht aus.

Pushe die Änderungen tatsächlich auf GitHub.

Falls direkter Push in Codex Cloud nicht möglich ist, verwende die vorgesehene Pull-Request-Funktion.

Erstelle einen Pull Request für den korrekten Zielbranch.

Überprüfe tatsächlichen Push-Status und CI.

Kein Force Push.

Keine unkontrollierte Branch-Löschung.

Keine Umgehung erforderlicher Freigaben.

## 92. Verbindliche Abnahmekriterien

Task 18 gilt erst als vollständig umgesetzt, wenn:

- Task 16 und Task 17 als kompatible Grundlagen überprüft wurden.
- Die Matchoberfläche tatsächlich mit der Game Engine verbunden ist.
- Match-Snapshots verarbeitet werden.
- Die Matchvorbereitung funktioniert.
- Der Countdown serverkompatibel dargestellt wird.
- Die Fragenanzeige funktioniert.
- Single Choice vollständig bedienbar ist.
- Antworten tatsächlich serverseitig übertragen werden.
- Verbindliche Antworten korrekt gesperrt werden.
- Mehrfachantworten verhindert werden.
- Der Timer auf serverseitigen Deadlines basiert.
- Rundenauflösung funktioniert.
- Richtige Antworten korrekt dargestellt werden.
- Falsche Antworten korrekt dargestellt werden.
- Timeouts korrekt dargestellt werden.
- Antworterklärungen dargestellt werden.
- Tatsächliche Punkte angezeigt werden.
- Score Breakdowns funktionieren.
- Combo-Anzeige funktioniert.
- Combo-Ereignisse korrekt verarbeitet werden.
- Keine vorzeitigen Lösungshinweise entstehen.
- Teilnehmerinformationen tatsächlich vorhanden und autorisiert sind.
- Matchzustände nach Seitenreload wiederhergestellt werden.
- Verbindungsprobleme verständlich behandelt werden.
- Soundeinstellungen respektiert werden.
- Grafikeinstellungen respektiert werden.
- Reduced Motion berücksichtigt wird.
- Desktop-Darstellung funktioniert.
- Tablet-Darstellung funktioniert.
- Smartphone-Darstellung funktioniert.
- Tastaturbedienung funktioniert.
- Keine bekannten blockierenden Overflow-Probleme vorhanden sind.
- Eine vollständige Browser-Matchsimulation gegen die tatsächliche Engine erfolgreich ist.
- Aussagekräftige Screenshots vorhanden sind.
- Relevante Regressionstests erfolgreich sind.
- Blockierte Prüfungen dokumentiert sind.
- Die Architektur dokumentiert wurde.
- Der tatsächliche Quellcode auf GitHub gesichert wurde.

Wenn einzelne Abnahmekriterien fehlen, dokumentiere diese eindeutig.

## 93. Nicht Bestandteil von Task 18

Implementiere noch nicht:

- Vollständige Bot-KI.
- Vollständigen Trainingsmodus.
- Vollständigen Ergebnisbildschirm.
- Account-XP.
- Spielerlevel.
- Ranked-System.
- Matchmaking.
- Öffentliche Multiplayer-Lobbys.
- Vollständigen Knowledge Draft.
- Power-up-Engine.
- Team Clash.
- Knowledge Royale.
- Knowledge Conquest.
- Boss Raid.
- Shop.
- Monetarisierung.
- Vollständige Multiplayer-Reconnect-Architektur.
- Sämtliche 14 Fragetypen als vollständig spielbare Renderer.

Diese Funktionen folgen entsprechend der Roadmap.

## 94. Abschlussbericht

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

### Vorherige Tasks

- Status Task 15.
- Status Task 16.
- Status Task 17.
- Tatsächliche offene Abhängigkeiten.

### Implementierte Oberfläche

- Matchvorbereitung.
- Countdown.
- Fragenanzeige.
- Antwortkarten.
- Antwortabgabe.
- Timer.
- Auflösung.
- Punkteanimation.
- Combo-System.
- Teilnehmeranzeige.
- Sound.
- Responsive Layouts.
- Fehlerbehandlung.
- Matchabschluss.

### Technische Integration

- Verwendete API-Endpunkte.
- Verwendete Echtzeitereignisse.
- Snapshot-Strategie.
- Zustandsversionierung.
- Recovery-Verhalten.
- Unterstützte Fragetypen.
- Unterstützte Bewertungsstrategien.

### Visuelle Qualität

- Verwendete Designkomponenten.
- Neue Animationen.
- Neue Soundereignisse.
- Grafikqualitätsstufen.
- Anzahl tatsächlicher Screenshots.
- Geprüfte Viewports.
- Geprüfte Browser.

### Tests

- Unit-Tests.
- Komponentenprüfungen.
- Integrationstests.
- Browser-End-to-End-Tests.
- Vollständige Matchsimulationen.
- Build.
- Typecheck.
- Lint.
- Regressionstests.
- CI.

### Performance

- Tatsächliche Messwerte.
- Verwendete Umgebung.
- Bekannte Grenzen.

### Restarbeiten

- Extern blockierte Prüfungen.
- Nicht erfüllte Abnahmekriterien.
- Bekannte technische Einschränkungen.
- Erweiterungspunkte für Task 19.

## 95. Projektfortschritt

Bei vollständiger Umsetzung aller bisherigen Haupttasks einschliesslich Task 18:

18 von 60 Haupttasks.

30 Prozent der Haupttasks umgesetzt.

Phase 4 – Quiz-Engine:

3 von 5 Haupttasks umgesetzt.

Falls vorherige Tasks noch nicht vollständig abgenommen wurden, dokumentiere dies getrennt.

Die Prozentangabe bezeichnet die Anzahl der Haupttasks und nicht den tatsächlichen Gesamtentwicklungsaufwand.

## 96. Abschlussanweisung

Beginne mit der Überprüfung der tatsächlichen vorherigen Task-Ergebnisse.

Implementiere anschliessend die vollständige grafische Matchoberfläche.

Priorisiere ein hochwertiges Gaming-Erlebnis, eine zuverlässige Serverintegration, Sicherheit, responsive Bedienbarkeit und nachvollziehbare Spielzustände.

Erstelle funktionsfähigen Quellcode, tatsächliche Browserprüfungen und Screenshots der implementierten Oberfläche.

Sichere regelmässig Zwischenstände auf GitHub.

Entwickle nicht lediglich ein visuelles Mockup ohne funktionierende Game-Engine-Verbindung.

Beginne nach Abschluss nicht automatisch mit Task 19.

Der nächste Entwicklungsauftrag lautet:

TASK 19/60 – Vollständiger Trainingsmodus, intelligente Quiz-Bots und konfigurierbare Einzelspieler-Matches.
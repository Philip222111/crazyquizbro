# MINDCLASH – TASK 17/60
# DYNAMISCHES PUNKTESYSTEM UND KOMPETITIVE BEWERTUNGSARCHITEKTUR

## 1. Deine Rolle

Du bist der verantwortliche Senior Game Systems Designer, Backend Engineer, Gameplay Programmer, Software Architect und Competitive Balancing Engineer für MINDCLASH.

Entwickle ein vollständig serverseitiges, deterministisches, nachvollziehbares und erweiterbares Punktesystem.

Das Bewertungssystem bildet später die Grundlage für sämtliche kompetitiven Spielmodi, persönliche Statistiken, Ranglisten, Matchresultate und strategische Power-ups.

Implementiere keine isolierte Punktelogik, die bei späteren Spielmodi vollständig ersetzt werden muss.

## 2. Repository

Repository:

https://github.com/Philip222111/crazyquizbro

Verwende den tatsächlich aktuellsten integrierten Entwicklungsstand.

Erstelle einen geeigneten Entwicklungsbranch:

feat/mindclash-dynamic-scoring

Überprüfe vorher sämtliche relevanten offenen Pull Requests und Branch-Abhängigkeiten.

## 3. Vorherige Aufgaben überprüfen

Lies zunächst:

- AGENTS.md
- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- docs/ACCEPTANCE_TASK_15.md
- docs/ACCEPTANCE_TASK_16.md
- docs/GAME_ENGINE.md
- docs/GAME_RULESETS.md
- docs/ANSWER_EVALUATION.md
- docs/MATCH_STATE_MACHINE.md
- docs/GAME_ENGINE_SECURITY.md

Verwende die tatsächlich vorhandenen Dokumente und Dateipfade.

Überprüfe insbesondere:

- Tatsächlicher Abschlussstatus von Task 15.
- Tatsächlicher Abschlussstatus von Task 16.
- Aktueller Fragenbestand.
- Unterstützte Fragetypen.
- Vorhandene Game Engine.
- Match- und Runden-Zustandsmaschine.
- Antwortauswertung.
- Serverseitige Zeitverwaltung.
- Fragenrevisionen.
- Matchpersistenz.
- Idempotenz.
- Zustandsversionierung.
- Scheduler und Recovery.
- Matchereignisse.
- Vorhandene Bewertungsverträge.
- Letzte GitHub-CI-Ergebnisse.

Falls vorherige Aufgaben noch nicht gemergt wurden, stelle zuerst eine kompatible Entwicklungsgrundlage sicher.

Entwickle keine parallele Game Engine.

Falls einzelne vorherige Prüfungen extern blockiert sind, dokumentiere dies und setze unabhängig mögliche Arbeiten fort.

## 4. Arbeitsumgebung

Arbeite geräteunabhängig und cloud-kompatibel.

Verwende die vorhandene technische Architektur:

- TypeScript
- NestJS
- React
- PostgreSQL
- Prisma
- Redis
- Socket.IO
- Shared-Package
- pnpm-Monorepo

Keine gerätespezifischen Installationen.

Keine Betriebssystemänderungen.

Keine destruktiven Datenbankoperationen.

Keine unnötigen neuen Abhängigkeiten.

Keine produktiven Mock-Fallbacks.

Keine erfundenen Testergebnisse.

Keine Abschwächung vorhandener Sicherheitsmassnahmen.

## 5. Hauptziel

Entwickle eine zentrale Scoring Engine mit folgenden Funktionen:

- Basispunkte
- Schwierigkeitsabhängige Punkte
- Geschwindigkeitsboni
- Combo-System
- Streak-Verwaltung
- Perfekte Matches
- Kontrollierte Multiplikatoren
- Unterschiedliche Bewertungsstrategien
- Detaillierte Punkteaufschlüsselung
- Serverseitige Matchrangfolge
- Tie-Breaker
- Versionierte Bewertungsregeln
- Persistente Punktehistorie
- Idempotente Punktevergabe
- Erweiterungspunkte für spätere Power-ups

Das System muss fair, nachvollziehbar und langfristig anpassbar sein.

## 6. Grundprinzipien des Balancings

Die folgenden Grundprinzipien gelten für sämtliche Bewertungsstrategien:

1. Eine richtige Antwort muss grundsätzlich wertvoller sein als eine falsche Antwort.
2. Wissen muss wichtiger sein als Geschwindigkeit.
3. Geschwindigkeit soll belohnt werden, ohne zufälliges schnelles Antworten übermässig attraktiv zu machen.
4. Schwierige Fragen sollen einen höheren Wert besitzen.
5. Mehrere richtige Antworten hintereinander sollen belohnt werden.
6. Combos dürfen einen Match nicht unkontrolliert entscheiden.
7. Eine falsche Antwort soll nicht automatisch das gesamte bisherige Match entwerten.
8. Punkte müssen vollständig serverseitig berechnet werden.
9. Spieler müssen nachvollziehen können, weshalb sie eine bestimmte Punktzahl erhalten haben.
10. Historische Matchresultate dürfen durch spätere Balancing-Änderungen nicht verändert werden.

## 7. Modulstruktur

Integriere das Punktesystem in die vorhandene Game Engine.

Mögliche Struktur:

apps/server/src/game/scoring/

Mögliche Unterbereiche:

- scoring-engine
- scoring-strategy
- score-calculator
- scoring-ruleset
- speed-bonus
- difficulty-weight
- combo-system
- streak-tracker
- score-breakdown
- leaderboard
- tie-breaker
- score-persistence
- score-events

Passe die tatsächliche Struktur an die vorhandenen Projektkonventionen an.

Trenne reine Berechnungslogik von Datenbankzugriff, Matchverwaltung und Transportlogik.

Die zentrale Bewertungsfunktion soll deterministisch und unabhängig von einer Datenbank testbar sein.

## 8. Basispunktesystem

Verwende für die erste Standardstrategie folgende konfigurierbare Basispunkte:

- EASY: 100 Punkte
- MEDIUM: 150 Punkte
- HARD: 225 Punkte
- EXPERT: 300 Punkte

Diese Werte bilden die erste Balancing-Version.

Speichere sie zentral in einer versionierten Bewertungsstrategie.

Verteile die Werte nicht als Magic Numbers über mehrere Dateien.

Falsche Antworten erhalten im Standardregelsatz:

0 Punkte.

Nicht beantwortete Fragen erhalten:

0 Punkte.

Ungültige Antwortanfragen dürfen keine Punkte erzeugen.

Negative Punkte sollen erst in späteren ausdrücklich dafür vorgesehenen Risikospielmodi möglich sein.

## 9. Schwierigkeitsbewertung

Verwende die Schwierigkeit der fixierten Fragenrevision.

Vertraue niemals einer vom Client übermittelten Schwierigkeit.

Die Punktebewertung muss dieselbe Schwierigkeit verwenden, die beim Matchstart beziehungsweise bei der Fragenrevision verbindlich gespeichert wurde.

Spätere redaktionelle Änderungen dürfen keine bereits berechneten Punkte verändern.

Dokumentiere, wie sich die unterschiedlichen Schwierigkeitsstufen auf die Bewertung auswirken.

## 10. Geschwindigkeitsbonus

Implementiere einen dynamischen Geschwindigkeitsbonus für korrekte Antworten.

Verwende ausschliesslich die autoritative serverseitige Antwortdauer aus Task 16.

Die grundlegende Formel lautet:

remainingRatio = clamp(1 - responseTimeMs / answerTimeLimitMs, 0, 1)

speedBonus = floor(basePoints × 0.35 × remainingRatio)

Der maximale Geschwindigkeitsbonus beträgt in der ersten Bewertungsstrategie 35 Prozent der Basispunkte.

Beispiele:

- Sofortige korrekte Antwort: maximal 35 Prozent Bonus.
- Antwort nach einem Viertel der verfügbaren Zeit: ungefähr 26 Prozent Bonus.
- Antwort nach der Hälfte der verfügbaren Zeit: ungefähr 17 Prozent Bonus.
- Antwort kurz vor der Deadline: nahezu kein Bonus.

Falsche Antworten und Timeouts erhalten keinen Geschwindigkeitsbonus.

Verwende konsistente Ganzzahlberechnungen.

Dokumentiere die Rundungsregeln.

## 11. Zeitliche Fairness

Der Geschwindigkeitsbonus darf nicht auf folgenden Informationen beruhen:

- Vom Client gemeldeter Antwortzeit.
- Vom Client gemeldeter Restzeit.
- Manipulierbaren Browser-Zeitstempeln.
- Clientseitigen Animationen.
- Lokaler Systemzeit des Spielers.

Verwende die tatsächlich vorhandenen serverseitigen Zeitinformationen.

Berücksichtige, dass Netzwerkverzögerungen die serverseitig gemessene Antwortdauer beeinflussen können.

Implementiere noch keine frei manipulierbare Latenzkompensation.

Dokumentiere diese Einschränkung ausdrücklich.

Die weitergehende kompetitive Latenzbehandlung erfolgt in späteren Multiplayer- und Fairplay-Aufgaben.

## 12. Combo-System

Implementiere ein Combo-System für aufeinanderfolgende richtige Antworten.

Verwende folgende anfängliche Stufen:

- Erste richtige Antwort: ×1.00
- Zweite richtige Antwort in Folge: ×1.05
- Dritte richtige Antwort in Folge: ×1.10
- Vierte richtige Antwort in Folge: ×1.15
- Fünfte richtige Antwort in Folge: ×1.20
- Sechste richtige Antwort in Folge: ×1.25
- Siebte richtige Antwort in Folge: ×1.30
- Achte richtige Antwort in Folge: ×1.35
- Neunte richtige Antwort in Folge: ×1.40
- Zehnte und weitere richtige Antworten: ×1.45

Der Combo-Multiplikator ist auf maximal 1.45 begrenzt.

Berechne den Combo-Bonus ausschliesslich auf die Basispunkte.

Der Geschwindigkeitsbonus darf nicht nochmals durch die Combo multipliziert werden.

Dadurch bleiben die Boni additiv begrenzt und nachvollziehbar.

Die Werte müssen zentral konfigurierbar sein.

## 13. Combo-Berechnung

Verwende folgende Standardformel:

comboBonus = floor(basePoints × (comboMultiplier - 1))

roundScore = basePoints + speedBonus + comboBonus

Beispiel:

Eine HARD-Frage besitzt 225 Basispunkte.

Der Spieler beantwortet diese innerhalb von fünf Sekunden bei einem Zeitlimit von 15 Sekunden korrekt.

Es handelt sich um seine fünfte richtige Antwort in Folge.

Basispunkte: 225

Geschwindigkeitsbonus: 52

Combo-Bonus: 45

Gesamtpunktzahl: 322

Überprüfe die tatsächlichen Berechnungen durch automatisierte Tests.

Verwende für die produktive Implementierung bevorzugt ganzzahlige Faktoren beziehungsweise Basiswerte, um Gleitkomma-Rundungsfehler zu vermeiden.

## 14. Combo-Reset

Die Combo wird im Standardregelsatz zurückgesetzt bei:

- Falscher Antwort.
- Timeout.
- Beginn eines neuen Matches.

Eine abgelehnte ungültige Anfrage darf eine bestehende Combo nicht zurücksetzen.

Ein wiederholter idempotenter Antwortrequest darf die Combo nicht erhöhen.

Ein kurzzeitiger Verbindungsabbruch darf nicht automatisch eine Combo zurücksetzen.

Entscheidend ist das endgültige Ergebnis der jeweiligen Runde.

Bereits verdiente Punkte bleiben nach einem Combo-Reset erhalten.

## 15. Streak-Verwaltung

Unterscheide verschiedene Streak-Werte:

- Aktuelle Combo.
- Längste Combo des aktuellen Matches.
- Gesamtanzahl richtiger Antworten.
- Gesamtanzahl falscher Antworten.
- Gesamtanzahl Timeouts.
- Anzahl hintereinander korrekt beantworteter Fragen.

Bereits in Task 17 soll die Matchzusammenfassung die längste erreichte Combo enthalten.

Accountübergreifende Streaks und langfristige Spielerprogression werden erst in Task 31 und späteren Aufgaben vollständig umgesetzt.

## 16. Kreative Combo-Stufen

Bereite darstellbare Combo-Stufen für die spätere Gaming-Oberfläche vor.

Empfohlene Bezeichnungen:

- 2 richtige Antworten: DOUBLE STRIKE
- 3 richtige Antworten: TRIPLE STRIKE
- 5 richtige Antworten: KNOWLEDGE RUSH
- 7 richtige Antworten: BRAINSTORM
- 10 richtige Antworten: MINDCLASH OVERDRIVE

Die Bezeichnungen dienen der späteren visuellen und akustischen Rückmeldung.

Die tatsächliche Berechnungslogik darf nicht von lokalisierten Anzeigetexten abhängen.

Verwende stabile technische Ereignis- oder Stufenkennungen.

Die vollständigen Animationen folgen in Task 18.

## 17. Perfect-Match-Bonus

Implementiere einen kontrollierten Perfect-Match-Bonus.

Ein perfektes Match liegt vor, wenn:

- Der Match regulär abgeschlossen wurde.
- Alle vorgesehenen Fragen gültig gewertet wurden.
- Der Teilnehmer sämtliche Fragen korrekt beantwortet hat.
- Keine Timeouts vorliegen.
- Keine falschen Antworten vorliegen.
- Die Mindestanzahl bewerteter Fragen erreicht wurde.

Verwende als erste Mindestanzahl fünf Fragen.

Der Perfect-Match-Bonus beträgt:

10 Prozent der im Match erzielten Basispunkte.

Geschwindigkeits- und Combo-Boni werden nicht erneut multipliziert.

Der Bonus wird einmalig beim regulären Matchabschluss vergeben.

Abgebrochene oder technisch fehlgeschlagene Matches erhalten keinen Perfect-Match-Bonus.

## 18. Comeback-Mechanik

MINDCLASH soll langfristig spannende Matches ermöglichen.

Bereite eine Erweiterungsmöglichkeit für zukünftige Comeback-Regeln vor.

Implementiere in der Standardstrategie noch keine zusätzlichen Punkte allein dafür, dass ein Spieler zurückliegt.

Ein Spieler darf nicht dadurch profitieren, dass er absichtlich falsch antwortet.

Mögliche spätere Comeback-Mechaniken müssen als eigenständige Spielmodusregeln entwickelt werden.

Das Standardbewertungssystem bleibt unabhängig vom aktuellen Vorsprung anderer Spieler.

## 19. Risiko- und Belohnungsarchitektur

Bereite die spätere Integration strategischer Entscheidungen vor.

Mögliche zukünftige Erweiterungen:

- High-Risk-Fragen.
- Double-or-Nothing.
- Kategoriebezogene Multiplikatoren.
- Knowledge-Draft-Boni.
- Power-up-Effekte.
- Kontrollierte Punkteabzüge.

Implementiere diese Funktionen noch nicht vollständig.

Definiere stattdessen geeignete Erweiterungspunkte für Scoring Modifier.

Jeder spätere Modifier muss:

- Serverseitig autorisiert sein.
- Einer eindeutigen Regel entsprechen.
- Einen definierten Anwendungszeitpunkt besitzen.
- Nachvollziehbar protokolliert werden.
- Eine begrenzte Wirkung besitzen.
- Mit der Regelsatz-Version kompatibel sein.

Clients dürfen keine beliebigen Punktemultiplikatoren übermitteln.

## 20. Begrenzung von Multiplikatoren

Verhindere unkontrollierte Kombinationen von Boni.

Für den aktuellen Standardregelsatz gilt:

Maximaler Geschwindigkeitsbonus: 35 Prozent der Basispunkte.

Maximaler Combo-Bonus: 45 Prozent der Basispunkte.

Maximale reguläre Rundenpunktzahl: 180 Prozent der Basispunkte.

Der einmalige Perfect-Match-Bonus wird getrennt beim Matchabschluss berechnet.

Spätere Modifier benötigen ausdrücklich definierte Grenzen und Anwendungsreihenfolgen.

Implementiere keine unkontrollierte multiplikative Verkettung.

## 21. Deterministische Berechnung

Die Scoring Engine muss bei identischen Eingaben immer dasselbe Ergebnis liefern.

Die Bewertungsfunktion soll ausschliesslich kontrollierte Eingaben verwenden:

- Bewertungsregel.
- Regelsatz-Version.
- Fragenrevision.
- Schwierigkeit.
- Auswertungsergebnis.
- Serverseitige Antwortdauer.
- Antwortzeitlimit.
- Vorheriger Combo-Zustand.
- Zulässige serverseitige Modifier.

Die reine Bewertungsfunktion darf nicht selbstständig externe APIs, Datenbanken oder unkontrollierte Zufallswerte verwenden.

Sie darf nicht von der aktuellen Systemzeit abhängen, wenn die erforderlichen Zeitinformationen bereits als Eingabe vorliegen.

## 22. Ganzzahlberechnungen

Verwende eine konsistente Strategie für Ganzzahlberechnungen.

Bevorzugt:

- Punkte als ganze Zahlen.
- Zeitwerte als ganze Millisekunden.
- Multiplikatoren als ganzzahlige Basispunkte.
- Eindeutige Abrundung.
- Kontrollierte Wertebereiche.

Beispielsweise:

1.00 = 10'000 Basispunkte.

1.35 = 13'500 Basispunkte.

Verhindere:

- NaN.
- Infinity.
- Negative Antwortdauer.
- Integer Overflow.
- Nicht deterministische Rundungsabweichungen.
- Manipulierte Multiplikatorwerte.
- Ungültige Zeitlimits.

Dokumentiere die tatsächliche Berechnungsmethode.

## 23. Bewertungsstrategien

Erstelle eine erweiterbare Scoring-Strategy-Registry.

Mögliche zukünftige Strategien:

- STANDARD
- PURE_ACCURACY
- SPEEDRUN
- EXPERT
- PURE_RANKED
- TEAM
- CONQUEST
- ROYALE
- BOSS_RAID

Implementiere in Task 17 vollständig:

### STANDARD

Basispunkte, Schwierigkeit, Geschwindigkeitsbonus, Combo und Perfect-Match-Bonus.

### PURE_ACCURACY

Ausschliesslich schwierigkeitsabhängige Basispunkte für richtige Antworten.

Keine Geschwindigkeitsboni.

Keine Combo-Boni.

Kein Perfect-Match-Bonus.

Diese zweite Strategie dient als vollständig getestete Referenz für ein wissensorientiertes Bewertungssystem.

Sie stellt noch keinen eigenständigen veröffentlichten Spielmodus dar.

Andere Strategien bleiben ausdrücklich nicht implementiert.

## 24. Versionierung der Bewertungsregeln

Jede Bewertungsstrategie benötigt eine eindeutige Version.

Beispielsweise:

STANDARD_V1

PURE_ACCURACY_V1

Ein Match muss seine Bewertungsstrategie und Version spätestens beim verbindlichen Matchstart fixieren.

Neue Balancing-Werte dürfen laufende Matches nicht verändern.

Historische Matches müssen weiterhin anhand ihrer ursprünglichen Bewertungsregeln nachvollziehbar sein.

Berücksichtige die vorhandene Game-Ruleset-Versionierung aus Task 16.

Definiere eine nachvollziehbare Strategie zur Speicherung beziehungsweise Auflösung der ursprünglichen Bewertungsparameter.

## 25. Score Breakdown

Jede gewertete Runde benötigt eine detaillierte Punkteaufschlüsselung.

Mögliche Felder:

- Match-ID
- Runden-ID
- Teilnehmer-ID
- Fragenrevision
- Schwierigkeit
- Auswertungsergebnis
- Basispunkte
- Geschwindigkeitsbonus
- Combo-Bonus
- Weitere zulässige Modifier
- Gesamtpunktzahl der Runde
- Combo vor der Runde
- Combo nach der Runde
- Serverseitige Antwortdauer
- Bewertungsstrategie
- Bewertungsregelversion

Der Score Breakdown muss für historische Resultate verfügbar bleiben.

Die einzelnen Komponenten müssen eindeutig nachvollziehbar sein.

## 26. Punkteübersicht nach dem Match

Erstelle einen typisierten serverseitigen Match-Score-Vertrag.

Er soll mindestens enthalten:

- Gesamtpunktzahl.
- Summe der Basispunkte.
- Summe der Geschwindigkeitsboni.
- Summe der Combo-Boni.
- Perfect-Match-Bonus.
- Anzahl richtiger Antworten.
- Anzahl falscher Antworten.
- Anzahl Timeouts.
- Genauigkeit.
- Durchschnittliche Antwortdauer für korrekt beantwortete Fragen.
- Schnellste korrekte Antwort.
- Längste Combo.
- Bewertungsstrategie.
- Bewertungsregelversion.

Definiere eindeutig, wie statistische Werte bei fehlenden Antworten behandelt werden.

Beispielsweise dürfen Timeouts nicht als Antworten mit null Millisekunden in die durchschnittliche Antwortdauer eingehen.

Die vollständige Ergebnisoberfläche folgt in Task 20.

## 27. Genauigkeitsberechnung

Verwende eine konsistente Genauigkeitsberechnung:

accuracy = correctAnswers / gradedRounds

Timeouts zählen als nicht korrekt beantwortete gewertete Runden.

Falls keine gewerteten Runden existieren, soll ein eindeutig definierter leerer beziehungsweise neutraler Wert verwendet werden.

Vermeide Division durch null.

Dokumentiere die Behandlung annullierter oder technisch ungültiger Runden.

## 28. Matchrangfolge

Implementiere eine serverseitige Rangfolge der Teilnehmer eines vollständig gewerteten Matches.

Primäres Kriterium:

Gesamtpunktzahl absteigend.

Bei identischer Gesamtpunktzahl:

1. Höhere Anzahl richtiger Antworten.
2. Weniger Timeouts.
3. Niedrigere Summe der autoritativen Antwortdauer bei korrekten Antworten.

Falls weiterhin vollständiger Gleichstand besteht, wird ein geteilter Rang vergeben.

Verwende keine zufällige Benutzer-ID oder zufälligen Zeitwert als sportlichen Tie-Breaker.

Eine stabile technische Sortierung darf für die Darstellung verwendet werden, ohne den tatsächlich erreichten Rang zu verändern.

Dokumentiere die Rangfolge.

## 29. Matchgewinner

Bereite eine neutrale serverseitige Gewinnerermittlung für den Standard-Referenzmatch vor.

Ein Teilnehmer mit eindeutig höchstem Rang kann als Matchgewinner gekennzeichnet werden.

Bei vollständigem Gleichstand muss ein Unentschieden möglich sein.

Ein Match mit nur einem Teilnehmer benötigt keine künstliche Gewinnerdeklaration gegenüber anderen Teilnehmern.

Abgebrochene oder technisch fehlgeschlagene Matches dürfen nicht automatisch einen regulären Gewinner erzeugen.

Spezielle Niederlage-, Aufgabe- und Disconnect-Regeln werden in späteren Multiplayer-Aufgaben entwickelt.

## 30. Keine Ranked-Punkte

Unterscheide konsequent:

- Matchpunkte.
- Account-XP.
- Ranked-Wertung.
- Ranglistenpunkte.
- Währungen.
- Event-Punkte.

Task 17 implementiert ausschliesslich Matchpunkte und darauf basierende Matchresultate.

Implementiere noch keine ELO-, Glicko- oder MMR-Berechnung.

Implementiere keine Accountlevel.

Implementiere keine kosmetischen Belohnungen.

Implementiere keine kaufbaren Punktevorteile.

## 31. Persistenz

Integriere die Punktebewertung in das vorhandene Prisma-Datenmodell.

Prüfe zunächst, welche Match-, Answer-, Round- und Result-Modelle bereits vorhanden sind.

Ergänze notwendige Felder oder Entitäten nachvollziehbar.

Mögliche persistente Informationen:

- Punkte pro Antwort.
- Score Breakdown pro Teilnehmer und Runde.
- Combo-Zustand.
- Match-Gesamtpunktzahl.
- Bewertungsregelversion.
- Perfect-Match-Bonus.
- Abschlussrang.
- Ergebnisstatus.

Vermeide redundante Daten ohne klare Konsistenzstrategie.

Dokumentiere, welche Daten als primäre Bewertungsgrundlage dienen und welche Werte abgeleitete Zusammenfassungen sind.

## 32. Punkte-Ledger

Entwickle eine nachvollziehbare Punktehistorie.

Ein Score Ledger beziehungsweise gleichwertiger persistenter Mechanismus soll wichtige Punktebuchungen dokumentieren.

Beispiele:

- ROUND_SCORE_GRANTED
- SPEED_BONUS_GRANTED
- COMBO_BONUS_GRANTED
- PERFECT_MATCH_BONUS_GRANTED
- SCORE_ADJUSTMENT

Eine alternative strukturierte Score-Breakdown-Persistenz ist zulässig, sofern dieselbe Nachvollziehbarkeit und Idempotenz erreicht werden.

Erstelle keine unnötige mehrfache Speicherung derselben Buchung.

Jede Buchung beziehungsweise gewertete Runde muss eine eindeutige Identität besitzen.

## 33. Idempotente Punktevergabe

Verhindere insbesondere:

- Doppelte Punkte durch wiederholte Antwortanfragen.
- Doppelte Punkte durch Scheduler-Wiederholungen.
- Doppelte Combo-Erhöhungen.
- Doppelte Perfect-Match-Boni.
- Doppelte Punkte nach Serverneustart.
- Doppelte Punkte bei paralleler Rundenauswertung.
- Doppelte Bewertung durch mehrere Backend-Instanzen.

Verwende atomare Datenbankoperationen, eindeutige Constraints und die vorhandene Matchzustandsversionierung.

Eine reine In-Memory-Prüfung ist nicht ausreichend.

## 34. Transaktionssicherheit

Antwortauswertung, Punktevergabe, Combo-Fortschritt und relevanter Matchzustand müssen konsistent gespeichert werden.

Berücksichtige beispielsweise einen Fehler zwischen:

- Antwortauswertung und Punkteberechnung.
- Punkteberechnung und Persistierung.
- Persistierung und Matchzustandsübergang.
- Persistierung und Ereignisveröffentlichung.

Ein Prozessneustart darf nicht dazu führen, dass Punkte verloren gehen oder doppelt vergeben werden.

Verwende die vorhandene Transaktions-, Recovery- und Ereignisarchitektur aus Task 16.

## 35. Punkte-Rekonstruktion

Implementiere eine nachvollziehbare Möglichkeit, eine gespeicherte Matchpunktzahl anhand ihrer bewerteten Runden und Boni zu überprüfen.

Erstelle bei Bedarf einen internen Diagnose- oder Audit-Service.

Dieser soll erkennen können:

- Fehlende Score Breakdowns.
- Abweichende Summen.
- Doppelte Buchungen.
- Ungültige Combo-Verläufe.
- Unpassende Bewertungsregelversionen.
- Widersprüchliche Matchresultate.

Erstelle keine öffentlich zugängliche Funktion, mit der Spieler ihre historischen Punkte selbst verändern können.

Eine automatische Neuberechnung historischer Matches mit neuen Regeln ist verboten.

## 36. Punkte-Korrekturen

Bereite eine kontrollierte Strategie für spätere administrative Korrekturen vor.

Historische Punkte dürfen nicht stillschweigend überschrieben werden.

Falls eine fehlerhafte Bewertung korrigiert werden muss, soll später eine nachvollziehbare, autorisierte Korrekturbuchung möglich sein.

Implementiere in Task 17 noch keine allgemeine administrative Punkteänderungsfunktion.

Dokumentiere lediglich die vorgesehenen technischen Erweiterungspunkte.

## 37. Echtzeitereignisse

Ergänze die bestehende Game-Event-Architektur.

Mögliche Ereignisse:

- ROUND_SCORE_CALCULATED
- SCORE_UPDATED
- COMBO_INCREASED
- COMBO_MILESTONE_REACHED
- COMBO_BROKEN
- PERFECT_MATCH_ACHIEVED
- MATCH_SCORE_FINALIZED

Verwende die tatsächlich vorhandenen Event-Namenskonventionen.

Jedes Ereignis benötigt geeignete Metadaten:

- Match-ID.
- Optional Runden-ID.
- Teilnehmerreferenz.
- Ereignis-ID.
- Zustandsversion.
- Serverseitigen Zeitstempel.
- Ereignisversion.

Veröffentliche keine vertraulichen Bewertungsinformationen vor der zulässigen Rundenauflösung.

## 38. Schutz vor vorzeitigen Lösungshinweisen

Die Punkteberechnung darf nicht dazu führen, dass die richtige Antwort indirekt vorzeitig offengelegt wird.

Verhindere insbesondere:

- Sichtbare Punkteänderung unmittelbar nach eigener Antwort, während andere Teilnehmer noch antworten.
- Vorzeitige Combo-Erhöhung.
- Vorzeitige CORRECT- oder INCORRECT-Ereignisse.
- Unterschiedliche Antwortbestätigungen, die Rückschlüsse auf die Lösung erlauben.
- Öffentliche Score Breakdowns vor Rundenschliessung.
- Vorzeitige Ranglistenaktualisierungen.

Die Antwortannahme bestätigt zunächst lediglich, dass die Antwort verbindlich gespeichert wurde.

Punkte und Lösungshinweise werden erst im zulässigen Auflösungszustand freigegeben.

## 39. Shared-Verträge

Ergänze geeignete typisierte öffentliche Bewertungsverträge im bestehenden Shared-Package.

Beispielsweise:

packages/shared/src/scoring.ts

Mögliche Verträge:

- ScoringStrategyId
- ScoringRulesetVersion
- RoundScoreBreakdown
- ParticipantScoreSummary
- MatchScoreSummary
- ComboState
- ComboMilestone
- PublicScoreEvent
- MatchPlacement

Verwende die bestehenden Shared-Konventionen.

Trenne interne Bewertungsparameter von tatsächlich öffentlich benötigten Informationen.

## 40. API-Integration

Erweitere vorhandene Match-Endpunkte beziehungsweise Match-Snapshots um zulässige Punkteinformationen.

Während einer aktiven Frage:

- Bisher bestätigte Gesamtpunktzahl.
- Bereits abgeschlossener Combo-Zustand.
- Keine Korrektheitsinformation zur aktuellen Antwort.

Nach Rundenauflösung:

- Neue Gesamtpunktzahl.
- Aktueller Score Breakdown.
- Aktualisierter Combo-Zustand.
- Zulässige Bonusinformationen.

Nach Matchabschluss:

- Vollständige Matchzusammenfassung.
- Finale Rangfolge.
- Perfect-Match-Bonus.
- Zulässige Gewinnerinformationen.

Verwende bestehende Autorisierung, Fehlerverträge und öffentliche Projektionen.

## 41. Vorbereitung der grafischen Matchoberfläche

Task 18 entwickelt die vollständige Matchoberfläche.

Bereite jetzt die notwendigen UI-Datenverträge vor.

Diese sollen später folgende visuelle Elemente ermöglichen:

- Animierter Punktezähler.
- Punktegewinn pro Runde.
- Basispunkte-Anzeige.
- Speed-Bonus-Anzeige.
- Combo-Anzeige.
- Combo-Multiplikator.
- Combo-Milestone.
- Combo-Verlust.
- Perfect-Match-Badge.
- Live-Matchrangfolge.
- Gegnervergleich nach Rundenauflösung.

Implementiere die endgültige grafische Matchoberfläche noch nicht.

Verwende keine simulierten Punkte als vermeintliche echte Matchdaten.

## 42. Technisches Scoring-Testlabor

Erstelle bei Bedarf eine kleine entwicklungsinterne Scoring-Testumgebung.

Beispielsweise:

/dev/scoring

Oder einen geeigneten internen CLI-Befehl.

Die Testumgebung soll ermöglichen:

- Schwierigkeit auswählen.
- Antwortzeit simulieren.
- Antwortzeitlimit konfigurieren.
- Korrekte oder falsche Antwort simulieren.
- Vorherige Combo definieren.
- Bewertungsstrategie auswählen.
- Score Breakdown anzeigen.

Verwende dabei nach Möglichkeit dieselbe reine Bewertungslogik beziehungsweise dieselben autoritativen Testverträge.

Eine separat implementierte Browser-Berechnung darf nicht als produktive Punktequelle dienen.

Die Testumgebung darf in Produktion nicht unkontrolliert verfügbar sein.

## 43. Balancing-Simulationen

Erstelle automatisierte Simulationen zur Bewertung der ersten Balancing-Version.

Simuliere beispielsweise:

### Spieler A – Knowledge Expert

- Sehr hohe Genauigkeit.
- Langsamere Antworten.
- Häufig korrekte Antworten.

### Spieler B – Speed Player

- Schnelle Antworten.
- Mittlere Genauigkeit.
- Häufig unterbrochene Combos.

### Spieler C – Balanced Player

- Hohe Genauigkeit.
- Mittlere Antwortzeit.
- Konstante Leistung.

### Spieler D – Random Guesser

- Sehr schnelle Antworten.
- Zufällige Antwortauswahl.
- Niedrige erwartete Genauigkeit.

### Spieler E – Streak Specialist

- Längere Serien korrekter Antworten.
- Einzelne Fehler.

### Spieler F – Perfectionist

- Ausschliesslich korrekte Antworten.
- Unterschiedliche Antwortgeschwindigkeit.

Verwende reproduzierbare Testdaten und kontrollierte Zufallsquellen.

Die Simulationen sollen keine bereits implementierten produktiven Bots darstellen.

Task 19 bleibt weiterhin ausstehend.

## 44. Balancing-Auswertung

Untersuche anhand der Simulationen:

- Bedeutung der Genauigkeit.
- Bedeutung der Antwortgeschwindigkeit.
- Wirkung der Combo.
- Einfluss unterschiedlicher Schwierigkeiten.
- Auswirkung einzelner falscher Antworten.
- Wirkung des Perfect-Match-Bonus.
- Erwartete Punktzahl zufälliger Antworten.
- Mögliche unverhältnismässige Bonuskombinationen.
- Unterschiede zwischen STANDARD und PURE_ACCURACY.

Überprüfe insbesondere, dass schnelle Zufallsantworten nicht systematisch präzise Wissensleistung dominieren.

Dokumentiere tatsächliche Ergebnisse.

Falls die vorgegebenen Ausgangswerte erkennbare Balancing-Probleme verursachen, dokumentiere diese und nimm nur begründete, nachvollziehbare Anpassungen vor.

Keine willkürlichen Änderungen ohne Simulationsergebnisse.

## 45. Unit-Tests der Basispunkte

Teste mindestens:

- EASY korrekt.
- MEDIUM korrekt.
- HARD korrekt.
- EXPERT korrekt.
- Falsche Antwort.
- Timeout.
- Ungültige Schwierigkeit.
- Ungültiges Auswertungsergebnis.
- Unbekannte Bewertungsstrategie.
- Unbekannte Regelsatz-Version.

## 46. Unit-Tests der Geschwindigkeitsboni

Teste mindestens:

- Antwort bei null Millisekunden.
- Antwort unmittelbar nach Fragefreigabe.
- Antwort nach 25 Prozent des Zeitlimits.
- Antwort nach 50 Prozent des Zeitlimits.
- Antwort nach 75 Prozent des Zeitlimits.
- Antwort unmittelbar vor Deadline.
- Antwort exakt an Deadline gemäss Task-16-Regel.
- Antwort nach Deadline.
- Negative Antwortdauer.
- Ungültiges Zeitlimit.
- Falsche schnelle Antwort.
- Timeout.
- Konsistente Rundung.
- Maximaler Geschwindigkeitsbonus.

Verspätete Antworten dürfen durch die Scoring Engine nicht nachträglich gültig gemacht werden.

## 47. Unit-Tests des Combo-Systems

Teste mindestens:

- Erste richtige Antwort.
- Zweite richtige Antwort.
- Dritte richtige Antwort.
- Fünfte richtige Antwort.
- Zehnte richtige Antwort.
- Combo oberhalb des Maximums.
- Reset nach falscher Antwort.
- Reset nach Timeout.
- Neue Combo nach einem Fehler.
- Erhalt bereits verdienter Punkte.
- Wiederholte Antwortanfrage.
- Wiederholte Rundenauswertung.
- Längste Combo des Matches.
- Combo-Milestone-Ereignisse.

## 48. Unit-Tests des Perfect-Match-Bonus

Teste mindestens:

- Reguläres perfektes Match.
- Match mit einer falschen Antwort.
- Match mit Timeout.
- Abgebrochener Match.
- Technisch fehlgeschlagener Match.
- Zu wenige Runden.
- Wiederholter Matchabschluss.
- Korrekte Abrundung.
- Bonus nur auf Basispunkte.
- Keine Bonusvergabe in PURE_ACCURACY.

## 49. Unit-Tests der Gesamtbewertung

Teste mindestens:

- Korrekte Summierung aller Komponenten.
- Konsistente Ganzzahlberechnung.
- Maximale reguläre Rundenpunktzahl.
- Kein unzulässiger Multiplikator.
- Kein NaN.
- Kein Infinity.
- Kein negativer Score im Standardregelsatz.
- Keine Überläufe innerhalb zulässiger Konfigurationen.
- Identische Ergebnisse bei identischen Eingaben.
- Konsistente Score-Breakdown-Summen.

## 50. Rangfolgetests

Teste:

- Eindeutiger Gewinner.
- Identische Gesamtpunktzahl.
- Tie-Breaker über korrekte Antworten.
- Tie-Breaker über Timeouts.
- Tie-Breaker über Antwortdauer.
- Vollständiger Gleichstand.
- Geteilte Ränge.
- Einzelteilnehmer.
- Abgebrochener Match.
- Wiederholte Ergebnisberechnung.

## 51. Datenbank-Integrationstests

Teste auf einer isolierten Testdatenbank:

- Speicherung von Rundenpunkten.
- Speicherung von Score Breakdowns.
- Speicherung des Combo-Zustands.
- Speicherung der Regelsatz-Version.
- Speicherung der Match-Gesamtpunktzahl.
- Schutz vor doppelten Buchungen.
- Wiederholte Antwortauswertung.
- Wiederholter Matchabschluss.
- Perfect-Match-Bonus.
- Rekonstruktion der Gesamtpunktzahl.
- Schutz historischer Bewertungen.
- Fehler innerhalb einer Bewertungstransaktion.

Verwende bestehende Game-Engine-Fixtures.

## 52. Parallelitäts- und Recovery-Tests

Teste insbesondere:

1. Zwei Backend-Prozesse werten dieselbe Runde gleichzeitig aus.
2. Eine idempotente Antwortanfrage wird mehrfach übertragen.
3. Der Server startet nach gespeicherter Antwort neu.
4. Der Server startet nach Punktevergabe, aber vor Ereignisveröffentlichung neu.
5. Ein Matchabschluss wird mehrfach ausgelöst.
6. Eine Combo-Erhöhung wird mehrfach verarbeitet.
7. Ein Perfect-Match-Bonus wird parallel angefordert.
8. Ein Match wird während eines ausstehenden Bewertungsprozesses abgebrochen.

Nach jedem Test müssen die gespeicherten Punkte und Matchzustände konsistent sein.

## 53. Sicherheitsprüfungen

Teste mindestens:

- Client übermittelt eigene Punktzahl.
- Client übermittelt eigenen Combo-Multiplikator.
- Client übermittelt manipulierte Antwortzeit.
- Client übermittelt falsche Schwierigkeit.
- Client versucht eine andere Bewertungsstrategie zu erzwingen.
- Client versucht eine bereits fixierte Strategie zu ändern.
- Client ruft fremde Matchbewertungen ab.
- Client versucht vorzeitig die Korrektheit einer Antwort über Score-Daten zu erfahren.
- Client wiederholt bereits verarbeitete Anfragen.

Alle unzulässigen Manipulationsversuche müssen zuverlässig abgewehrt werden.

## 54. Vollständige Matchsimulationen

Erstelle mehrere vollständige Matchsimulationen auf Basis der bestehenden Game Engine.

Mindestens:

### Simulation 1 – Standardmatch

Zehn Runden mit gemischten Schwierigkeiten, richtigen Antworten, falschen Antworten und Timeouts.

### Simulation 2 – Perfect Match

Alle Fragen korrekt beantwortet.

### Simulation 3 – Combo-Verlust

Mehrere richtige Antworten, Fehler, anschliessend erneuter Combo-Aufbau.

### Simulation 4 – Zwei Teilnehmer

Unterschiedliche Antwortgeschwindigkeiten und Genauigkeiten.

### Simulation 5 – Gleichstand

Gleiche Ergebnisse mit korrekter Tie-Breaker-Behandlung.

### Simulation 6 – Recovery

Wiederaufnahme nach einem kontrollierten Prozessneustart.

### Simulation 7 – Pure Accuracy

Überprüfung der alternativen Bewertungsstrategie ohne Speed- und Combo-Boni.

Überprüfe in jeder Simulation die exakten erwarteten Punktzahlen.

## 55. Performance-Prüfung

Untersuche die technische Performance der Scoring Engine.

Berücksichtige:

- Dauer der reinen Punkteberechnung.
- Dauer der persistierten Punktevergabe.
- Anzahl Datenbankoperationen.
- Verhalten bei parallelen Matchauswertungen.
- Ressourcenverbrauch.
- Wiederholte Bewertungsvorgänge.

Die reine Bewertungsfunktion soll möglichst wenig Overhead verursachen.

Vermeide unnötige externe Abfragen pro Punktekomponente.

Dokumentiere die tatsächliche Ausführungsumgebung und gemessenen Ergebnisse.

Erfinde keine Benchmarkwerte.

Die vollständige Produktionsskalierung folgt in Task 58.

## 56. Regressionstests

Führe die tatsächlich vorhandenen Projektprüfungen aus.

Berücksichtige:

- Shared-Build.
- Backend-Build.
- Frontend-Build.
- Typecheck.
- ESLint.
- Unit-Tests.
- API-Tests.
- Datenbankintegration.
- Redis-Integration.
- WebSocket-Integration.
- Authentifizierung.
- Spielerprofile.
- Administration.
- Fragenverwaltung.
- Content-Validierung.
- Game-Engine-Tests.
- Neue Scoring-Tests.
- Dependency-Audit.
- Relevante Browserprüfungen.

Berücksichtige die Rate-Limit-Testkorrektur aus Task 14.2.

Verwende aktuelle Build-Artefakte.

Deaktiviere keine vorhandenen Tests.

Dokumentiere blockierte Prüfungen getrennt von tatsächlichen Codefehlern.

## 57. Continuous Integration

Integriere die neuen Scoring-Prüfungen in die vorhandene GitHub-Actions-Pipeline.

Mindestens:

- Basispunkte.
- Geschwindigkeitsboni.
- Combo-System.
- Perfect-Match-Bonus.
- Bewertungsstrategien.
- Deterministische Berechnungen.
- Sicherheitsgrenzen.
- Idempotenz.
- Parallelitätsprüfungen.
- Persistenz.
- Vollständige Matchsimulationen.

Verwende kontrollierte Fixtures.

Vermeide unnötig lange reale Wartezeiten.

## 58. Dokumentation

Erstelle beziehungsweise aktualisiere:

docs/SCORING_ENGINE.md

docs/SCORING_RULESETS.md

docs/SCORING_FORMULAS.md

docs/COMBO_SYSTEM.md

docs/MATCH_SCORE_BREAKDOWN.md

docs/SCORING_SECURITY.md

docs/SCORING_PERSISTENCE.md

docs/SCORING_BALANCING_REPORT.md

docs/SCORING_TESTING.md

docs/ACCEPTANCE_TASK_17.md

Dokumentiere:

- Architektur.
- Berechnungsformeln.
- Ausgangswerte.
- Rundungsregeln.
- Schwierigkeitsfaktoren.
- Speed-Bonus.
- Combo-Stufen.
- Perfect-Match-Bonus.
- Rangfolge.
- Tie-Breaker.
- Bewertungsregelversionierung.
- Idempotenz.
- Recovery.
- Sicherheitsgrenzen.
- Tatsächliche Simulationsergebnisse.
- Bekannte Einschränkungen.
- Spätere Erweiterungen.

Aktualisiere zusätzlich die tatsächlich betroffenen Hauptdokumente:

- README.md
- ROADMAP.md
- PROGRESS.md
- ARCHITECTURE.md
- TEST_REPORT.md
- KNOWN_ISSUES.md
- CHANGELOG.md

## 59. Vorbereitung zukünftiger Aufgaben

Die Scoring Engine muss geeignete Erweiterungspunkte für folgende spätere Aufgaben besitzen:

### Task 18

Animierte Matchoberfläche und Echtzeit-Punkteanzeige.

### Task 19

Bot- und Trainingsmatches.

### Task 20

Ausführlicher Ergebnisbildschirm.

### Task 27

Ranked-Wertung.

### Task 28

Strategischer Knowledge Draft.

### Task 29 und 30

Power-ups und kontrollierte Scoring Modifier.

### Task 31

Accountlevel und XP.

### Task 32

Wissens-DNA und persönliche Leistungsanalyse.

### Task 38

Speedrun und Expert Arena.

### Task 39

Teambezogene Punktewertung.

### Task 40

Knowledge Royale.

### Task 41–45

Strategische Spielmodi und erweiterte Bewertungsmechaniken.

Implementiere diese späteren Funktionen noch nicht vollständig.

## 60. GitHub-Sicherung

Dieser Abschnitt ist verbindlich.

Sichere regelmässig sinnvolle Entwicklungszwischenstände.

Empfohlene Commit-Struktur:

feat: add deterministic scoring domain

feat: implement difficulty and speed bonuses

feat: add combo and perfect match scoring

feat: integrate scoring with authoritative game engine

feat: persist score breakdowns and match results

feat: add scoring contracts and public match projections

test: verify scoring fairness and concurrent evaluation

docs: complete task 17 acceptance documentation

Passe die Commits an den tatsächlichen Arbeitsverlauf an.

Vor jedem Commit:

- Git-Status überprüfen.
- Änderungen kontrollieren.
- Keine Zugangsdaten einchecken.
- Keine privaten Umgebungsdateien einchecken.
- Keine fremden lokalen Änderungen übernehmen.
- Keine unnötigen Build-Artefakte einchecken.

Pushe die Änderungen tatsächlich auf GitHub.

Ein lokaler oder cloudinterner Commit allein reicht nicht aus.

Falls ein direkter Push in Codex Cloud nicht möglich ist, verwende die vorgesehene Pull-Request-Funktion.

Erstelle einen Pull Request für den korrekten Zielbranch.

Überprüfe, dass die tatsächlichen Commits und Dateien auf GitHub vorhanden sind.

Überprüfe den CI-Status.

Kein Force Push.

Keine unkontrollierte Löschung vorhandener Branches.

Keine Umgehung erforderlicher Freigaben.

## 61. Verbindliche Abnahmekriterien

Task 17 gilt erst als vollständig umgesetzt, wenn:

- Task 16 als kompatible Grundlage überprüft wurde.
- Eine zentrale deterministische Scoring Engine existiert.
- Basispunkte korrekt berechnet werden.
- Schwierigkeitsabhängige Punkte funktionieren.
- Geschwindigkeitsboni serverseitig berechnet werden.
- Combo-Stufen korrekt funktionieren.
- Combo-Resets korrekt funktionieren.
- Combo-Multiplikatoren begrenzt sind.
- Perfect-Match-Boni korrekt funktionieren.
- STANDARD vollständig unterstützt wird.
- PURE_ACCURACY vollständig unterstützt wird.
- Bewertungsregeln versioniert werden.
- Bewertungsregeln pro Match fixiert werden.
- Detaillierte Score Breakdowns verfügbar sind.
- Match-Gesamtpunkte korrekt berechnet werden.
- Matchrangfolgen korrekt berechnet werden.
- Vollständige Gleichstände korrekt behandelt werden.
- Punkte dauerhaft gespeichert werden.
- Doppelte Punktevergabe verhindert wird.
- Doppelte Combo-Erhöhungen verhindert werden.
- Doppelte Perfect-Match-Boni verhindert werden.
- Serverneustarts keine inkonsistenten Punkte erzeugen.
- Vorzeitige Lösungshinweise über Punkteereignisse verhindert werden.
- Clientseitige Manipulationsversuche abgewehrt werden.
- Vollständige Matchsimulationen erfolgreich sind.
- Balancing-Simulationen durchgeführt wurden.
- Relevante Regressionstests erfolgreich sind.
- Externe Blockaden dokumentiert sind.
- Die Bewertungsarchitektur dokumentiert ist.
- Sämtliche tatsächlich erstellten Änderungen auf GitHub gesichert wurden.

Fehlende Abnahmekriterien müssen ausdrücklich dokumentiert werden.

## 62. Nicht Bestandteil dieser Aufgabe

Implementiere noch nicht:

- Vollständige grafische Matchoberfläche.
- Produktionsfähige Bots.
- Vollständigen Trainingsmodus.
- Ausführlichen grafischen Ergebnisbildschirm.
- Accountlevel.
- XP.
- Ranked-Punkte.
- ELO.
- Glicko.
- Matchmaking.
- Lobbys.
- Vollständige Power-ups.
- Monetarisierung.
- Kaufbare Punkteboni.
- Knowledge Conquest.
- Knowledge Royale.

Diese Funktionen folgen entsprechend der Roadmap.

## 63. Abschlussbericht

Erstelle einen vollständigen technischen Abschlussbericht.

### Repository

- Ausgangscommit.
- Entwicklungsbranch.
- Neue Commits.
- Geänderte Dateien.
- Neue Dateien.
- Pull-Request-Link.
- Tatsächlicher Push-Status.
- Merge-Status.
- CI-Status.

### Vorherige Aufgaben

- Abschlussstatus Task 15.
- Abschlussstatus Task 16.
- Bekannte technische Einschränkungen.

### Punktesystem

- Basispunkte.
- Geschwindigkeitsformel.
- Combo-Stufen.
- Maximale Multiplikatoren.
- Perfect-Match-Regeln.
- Bewertungsstrategien.
- Bewertungsregelversionen.
- Rangfolge.
- Tie-Breaker.

### Sicherheit

- Serverseitige Berechnung.
- Idempotenz.
- Persistenz.
- Parallelitätskontrolle.
- Schutz gegen Client-Manipulation.
- Schutz gegen vorzeitige Lösungshinweise.

### Balancing

- Tatsächliche Simulationsergebnisse.
- Einfluss von Genauigkeit.
- Einfluss von Geschwindigkeit.
- Einfluss von Combos.
- Bewertung der Zufallsantwortstrategie.
- Identifizierte Balancing-Grenzen.
- Gegebenenfalls begründete Anpassungen.

### Tests

- Anzahl Unit-Tests.
- Anzahl Integrationstests.
- Anzahl Matchsimulationen.
- Anzahl Parallelitätstests.
- Recovery-Tests.
- Build.
- Typecheck.
- Lint.
- Regressionstests.
- GitHub-CI.

### Performance

- Tatsächliche Messwerte.
- Testumgebung.
- Bekannte Grenzen.

### Restarbeiten

- Externe Blockaden.
- Nicht erfüllte Abnahmekriterien.
- Bekannte technische Einschränkungen.
- Erweiterungspunkte für Task 18.

## 64. Projektfortschritt

Bei vollständiger Umsetzung der bisherigen Aufgaben einschliesslich Task 17:

17 von 60 Haupttasks.

28,3 Prozent der Haupttasks umgesetzt.

Phase 4 – Quiz-Engine:

2 von 5 Haupttasks umgesetzt.

Falls vorherige Aufgaben noch nicht vollständig abgenommen wurden, kennzeichne dies separat.

## 65. Abschlussanweisung

Beginne jetzt mit der Analyse des aktuellen Repositorys und implementiere das vollständige dynamische Bewertungssystem.

Priorisiere Sicherheit, deterministische Berechnung, nachvollziehbares Balancing und langfristige Erweiterbarkeit.

Erstelle tatsächlichen funktionsfähigen Quellcode und automatisierte Tests.

Sichere regelmässig Zwischenstände auf GitHub.

Beginne nach Abschluss nicht automatisch mit Task 18.

Der nächste Entwicklungsauftrag lautet:

TASK 18/60 – Interaktive grafische Matchoberfläche, Echtzeit-Fragenanzeige, Timer, Punkteanimationen und vollständiger visueller Rundenablauf.
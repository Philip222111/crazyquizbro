# Task 19/60 · Trainingsmodus und intelligente Quiz-Bots

Task 19.1 ergänzt benannte Browser-Vorlagen und die vollständige Spielerreise als Regression. Die technischen Einzelprüfungen unten dokumentieren Task 19. [Aktuelle Abnahme](PROJECT_STABILIZATION_TASK_19_1.md)

**Technische Abnahme: ABGESCHLOSSEN.** Die reguläre Freigabe hängt am veröffentlichten Fragenbestand und an der Integration der offenen Vorgänger.

## Repository und Vorgänger

Der separate Arbeitsbaum Mindclash-task19 basiert auf 6871fa7 aus Draft-PR #16. Task 18 wurde dort technisch mit der echten Match-Engine abgenommen. Task 16 und 17 liegen in den offenen Drafts #14 und #15. Task 15 liegt in Draft #13 und ist teilweise umgesetzt. Im vorgelagerten Bestand liegen 238 strukturell validierte Entwürfe und 0 Freigaben vor. Zur Zielzahl 2'400 fehlen 2'162. main stand auf b890180. Der Startzustand bestand Build und 38/38 lokale Baseline-Tests.

Der Branch feat/mindclash-training-and-bots ist gepusht. Implementierungscommit 7092f58 enthält Trainings- und Engine-Code, Migration, Testfälle und reproduzierbare Simulation. Der Draft-PR zielt auf feat/mindclash-interactive-match-ui. Die anschliessende Sicherung enthält Routen- und Prüfnachbesserungen sowie den Abnahmebericht. GitHub Actions sind auf Wunsch ausgelassen. [Draft-PR #17](https://github.com/Philip222111/crazyquizbro/pull/17) · [Commits](https://github.com/Philip222111/crazyquizbro/pull/17/commits) · [Geänderte und neue Dateien](https://github.com/Philip222111/crazyquizbro/pull/17/files)

## Implementierung

- Sechs Modi unter /training. Schnelltraining, individuelles und entspanntes Solo-Training, Themen- und Schwierigkeitsauswahl, Bot-Duell sowie Bot-Arena mit maximal drei Bots nutzen die bestehende Matchoberfläche. Der Einstieg ist auch in Dashboard, Spielmodusübersicht und Wissensuniversum integriert.
- Nutzer wählen aktive Root- oder Unterkategorien, Profileinstellungen, Fragenanzahl, Zeitlimit, STANDARD oder PURE_ACCURACY und Gegner. Der Publikationsfilter bleibt autoritativ. Bei zu kleinem Pool nennt die Oberfläche die aktuelle Maximalgrösse. Wiederholung und gezieltes Fehlertraining prüfen die Freigaben erneut.
- Zwölf eigene Persönlichkeiten und fünf Bot-Stufen verwenden fixierte Regelparameter, Mindestwartezeit und serverseitige Zeit. Bots sind im bestehenden MatchParticipant-Modell gekennzeichnet. Sie benötigen keine Accounts. Ein persistierter BotTurn pro Bot und Frage wird vom vorhandenen Scheduler und über dieselbe Antwortlogik wie beim Menschen verarbeitet. Migration 202612090004_training_and_bots ergänzt die benötigte Bot-Identität und Planung. [Bot Engine](BOT_ENGINE.md) · [Sicherheit](TRAINING_SECURITY.md)
- Die persönliche Trainingsstatistik verwendet gespeicherte ungewertete Resultate und Rundenbelege. Ein Resultat zeigt Genauigkeit, längste Combo, Bot-Ausgang und einen autorisierten Wiederholungsbutton. Der Datenexport enthält die eigenen Trainingsresultate. [Statistik](TRAINING_STATISTICS.md)

Neue Bereiche liegen unter apps/server/src/game/bots und apps/web/src/training. Der Branch erweitert den bestehenden Game-Lifecycle, gemeinsame Antwortannahme und -auswertung, Snapshot-Projektion, Routing und Profilexport. Der DTO TrainingConfig ergänzt den gemeinsamen Game-Config-Vertrag. Weitere Änderungen betreffen Projektberichte und lokale Prüfskripte.

## Prüfung und Messwerte

- Drei neue Unit-Fälle für Konfiguration, reproduzierbare Zufallsentscheidungen, Stufen, Optionen und Zeiten. Zwei Trainings-Integrationsfälle prüfen echte Matchdaten und die autorisierte API. Zehn Szenarien umfassen Solo, drei Duellstufen, Arena, Pure Accuracy, Timeout, Wiederanlauf mit konkurrierenden Workern, Abbruch und einen erneut vollständig gespielten Match. Elf Trainings- und Datenbankfälle bestanden nach Ergänzung der erwarteten Modelltabelle. Der separate Upgrade-Test bewahrte ein laufendes Task-18-Match und dessen STANDARD-Resultat.
- In der breiten Suite bestanden zunächst 67/68 Fälle. Der Tabellenzähler erwartete 27 Tabellen vor der neuen BotTurn-Tabelle. Der aktualisierte Datenbanktest bestand im gezielten Lauf. Der private Vorgängerbestand bestand den isolierten Erst- und Wiederholungsimport. Die Tests ändern keine redaktionellen Freigaben im regulären Datenbestand.
- Chromium, Firefox und WebKit spielten ein echtes Fünf-Runden-Bot-Duell von Konfiguration bis Statistik und Wiederholung. Getestet wurden autorisierter Zugang, fehlende Fragen, neue Match-ID, responsive Darstellung und tatsächliche Punkte. Die Prüfung deckte 320, 390, 768 und 1440 CSS-Pixel ab. Die 16 Chromium-Screenshots liegen lokal im Ordner artifacts/task-19/chromium. Die Browserprüfungen verwenden ein isoliertes Schema und beschriftete Prüfdaten.
- Die Browserregression bestand zunächst 14/16. Der Navigationsfall mit einem Chromium-Protokollfehler bestand separat in Playwright Chromium. Die Ansicht unter /play/bots übernimmt den Routentitel und bestand danach die vorhandene Phase-2-Matrix mit 3/3 Fällen. Der Dev-E2E-Lauf bestand auf 360, 768 und 1440 CSS-Pixeln. Build, Typecheck und Lint waren erfolgreich. Der Dependency-Audit meldete keine bekannten Schwachstellen.
- 50'000 reproduzierbare Entscheidungen über alle Bot-Stufen ergaben korrekt ansteigende Trefferquoten von 34,81 bis 89,70 Prozent. Mindmaster erreichte in 33,1 Prozent der simulierten Matches ein Perfect Match. Die isolierte Planung von 50'000 Entscheidungen benötigte 142 ms. [Balancing-Tabelle](BOT_BALANCING_REPORT.md)

Gemessen mit Node 22.14 und lokalem Docker-PostgreSQL 17 unter Windows. Die folgende Tabelle enthält Wandzeit in Millisekunden und Zahl der von Prisma protokollierten SQL-Operationen. Das kontrollierte Szenario verwendet je Match eine Runde und einen Bot. Auswertung, Antwortannahme und Resultate blieben vollständig. Die Messung enthält kein Produktionsnetzwerk. Der lazy geladene TrainingPage-JavaScript-Chunk misst 12,51 kB beziehungsweise 4,35 kB gzip.

| Gleichzeitig aktive Matches | Erstellung ms / SQL | Öffnung und Planung ms / SQL | Bot-Verarbeitung ms / SQL | Auswertung ms / SQL | Node-Heap MiB |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 45,4 / 21 | 31,9 / 16 | 27,4 / 17 | 31,8 / 18 | 34,1 |
| 10 | 77,9 / 210 | 159,2 / 133 | 159,3 / 143 | 168,1 / 153 | 29,2 |
| 50 | 211 / 1'050 | 645 / 662 | 695,4 / 670 | 903 / 759 | 45,1 |

## Freigabe und verbleibende Abhängigkeiten

Die Engine ist mit kontrolliert freigegebenen Fragen spielbar. Das reguläre Trainingsangebot hängt von der redaktionellen Publikation ab. Benannte eigene Presets bleiben eine optionale Erweiterung. Vollständige Matchhistorie und Ergebnisinszenierung folgen in den vorgesehenen Aufgaben. Task 20 kann die vorliegenden Matchresultate und bestehenden Rangfolgen weiterverwenden. Phase 4 umfasst vier von fünf technisch implementierten Haupttasks. Der Gesamtmeilenstein 19/60 beziehungsweise 31,7 Prozent setzt die vollständige Abnahme der Vorgänger voraus. [Lokal starten und prüfen](TRAINING_TESTING.md)

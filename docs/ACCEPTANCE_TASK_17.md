# Task 17/60 · Dynamisches Punktesystem und kompetitive Bewertungsarchitektur

**Technische Abnahme: ABGESCHLOSSEN.** Das Ausrollen über `main` hängt von den offenen Vorgänger-PRs ab.

Der Referenzmatch verwendet eine zentrale, versionierte und transaktional angebundene Bewertung. Die API zeigt Punkte und Combo für bereits ausgewertete Runden. Reguläre Endergebnisse enthalten eigene Rundenbelege und die finale Rangfolge.

## Ausgangslage und GitHub

`main` stand auf `b890180`. Task 15 bleibt in Draft-PR #13 teilweise umgesetzt. Der Paketbestand umfasst 238 Entwürfe, 0 Veröffentlichungen und damit 0 regulär verfügbare Fragen. Task 16 ist lokal technisch abgenommen und liegt in Draft-PR #14 auf `165d9f5`. Die Engine verwendet Single Choice, fixierte Veröffentlichungsversionen, autoritative Datenbankzeit und persistierte Termine.

`feat/mindclash-dynamic-scoring` baut im separaten Arbeitsbaum auf `165d9f5` auf. Commit `73683f0` enthält die Implementierung und die Tests. Der folgende Sicherungscommit ergänzt Abnahme, Simulation und Lastprüfungen. Beide Commits sind Teil des Draft-PRs. [Commits](https://github.com/Philip222111/crazyquizbro/pull/15/commits) Draft-PR #15 zielt auf den Task-16-Branch. Der gestapelte PR ist offen. Auf Wunsch verwenden die Sicherungscommits `[skip ci]`. Die bestehende Actions-Konfiguration blieb unverändert. Die GitHub-Prüfung umfasst die veröffentlichten Commits für beide Auslöser `push` und `pull_request`. [Task 15](https://github.com/Philip222111/crazyquizbro/pull/13) · [Task 16](https://github.com/Philip222111/crazyquizbro/pull/14) · [Task 17 und Dateidiff](https://github.com/Philip222111/crazyquizbro/pull/15/files)

## Änderungen und Regeln

- `apps/server/src/game/scoring/` enthält die reine Berechnung, die Regelversionen und die Persistenz. Bestehende Engine, Lifecycle, Store und Projektionen verwenden diese Dienste.
- `202612090003_dynamic_scoring` erweitert bestehende Prisma-Modelle um Bewertungsregel, Combo, Rundenbelege, Schlussabrechnung und private Ereignisreferenzen. Frühere Matchzustände und Ergebnisse bleiben erhalten.
- `packages/shared/src/scoring.ts` enthält Score-, Combo- und Rangfolgeverträge. Das Shared-Game-Paket erweitert Snapshot, Resultat, Ereignisse und den Erstellungs-DTO.
- `tests/scoring.test.mjs`, `tests/scoring.integration.mjs` und `tests/scoring-upgrade.integration.mjs` prüfen Berechnung, Integration und kompatible Migration. `scripts/scoring-simulation.mjs` führt die Balancing- und Berechnungsmessung aus. Der bestehende Engine-Lasttest zählt zusätzlich Rundenbelege und Matchresultate.
- Aktualisiert wurden `prisma/schema.prisma`, `engine.ts`, `lifecycle.ts`, `reads.ts` und `store.ts` im Server, `packages/shared/src/game.ts`, die beiden Paketmanifeste und `tests/game-engine-load.integration.mjs`. Die sieben Hauptdokumente und die beiden bestehenden Engine-Regeldokumente sind aktualisiert. Die neun Scoring-Dokumente und dieser Bericht sind neu. [Vollständige Dateiliste mit Diffs](https://github.com/Philip222111/crazyquizbro/pull/15/files)

STANDARD berechnet 100, 150, 225 oder 300 Basispunkte je Schwierigkeit, maximal 35 % Speed und 45 % Combo. Boni werden addiert und getrennt abgerundet. Der einmalige Perfect-Match-Bonus beträgt 10 % der Basis ab fünf vollständig korrekten Fragen. PURE_ACCURACY vergibt ausschliesslich Basispunkte. Tie-Breaker verwenden Gesamtpunkte, richtige Antworten, Timeouts und die Summe der korrekten Antwortzeiten. Vollständiger Gleichstand ergibt geteilte Ränge. [Formeln](SCORING_FORMULAS.md) · [Kompatible Regelversionen](SCORING_RULESETS.md)

Der vorhandene Scheduler wertet unter derselben Matchzeilensperre aus. Auswertung, Punkte, Combo, Ergebnis und jeweilige Ereignisse werden an ihrer Zustandsgrenze transaktional geschrieben. Der Datenbank-Constraint schützt jede Buchung gegen Wiederholungen. Ein Diagnosepfad rekonstruiert Ergebnisse anhand fixierter Revisionen und Regelversionen. Antwortbestätigungen enthalten keine Scoring-Hinweise. Scores werden erst nach Rundenschluss sichtbar. Die autoritative Empfangszeit enthält Netzwerklatenz. Eine kompetitive Latenzkompensation bleibt späteren Aufgaben vorbehalten. [Schutz](SCORING_SECURITY.md) · [Persistenz](SCORING_PERSISTENCE.md)

## Prüfungen

- Die Baseline auf `165d9f5` bestand Build und 21/21 Basistests.
- Der Scoring-Satz umfasst sieben Unit-Fälle, drei PostgreSQL-/API-Fälle und einen Migrationstest. Sechs Matchläufe in einem Integrationsfall und ein Recovery-Lauf decken sieben vollständige Matchsimulationen ab. Zwei Scoring-Integrationsfälle prüfen parallele Worker beziehungsweise getrennte Backend-Prozesse. Der Migrationstest bestätigt die Wiederaufnahme eines laufenden Task-16-Matches mit seinem ursprünglichen Antwort- und Resultatvertrag.
- Die breite Suite aus Unit-, API- und Integrationsfällen ergab zunächst 59/60. Der bestehende Realtime-Test zu Lab-Routen erreichte den Backend-Start-Timeout. In der isolierten Wiederholung bestanden alle vier Realtime-Fälle einschliesslich des betroffenen Falls. Damit wurde jeder der 60 Fälle erfolgreich ausgeführt.
- Die zusätzlichen Regressionen zum älteren Datenbank-Upgrade und zu 50 gleichzeitigen WebSocket-Clients bestanden. Die 15 Browserfälle bestanden. Der Prebuilt-Dev-E2E-Lauf prüfte 360, 768 und 1440 CSS-Pixel, reale API-Daten, Swagger, Anfragetimeout, erneuten Versuch und Wiederherstellung.
- Build für Shared, Server und Web, Typecheck, ESLint und Dependency-Audit waren erfolgreich. Audit meldete keine bekannten Schwachstellen.
- Der separat verwahrte Vorgängerbestand besteht die Offline-Validierung mit 238 Entwürfen und 0 Strukturfehlern. Der isolierte Import samt Wiederholung ist erfolgreich. [Lokale Start- und Prüfbefehle](SCORING_TESTING.md)

## Balancing und Leistung

Die 500 Zehn-Runden-Simulationen ergaben für den langsameren Knowledge Expert im STANDARD durchschnittlich 2'354,60 Punkte. Der Speed Player erzielte 1'577,18 und der Random Guesser 668,17. Der Rater gewann 0 der 500 simulierten Matches. Bei PURE_ACCURACY entfallen alle Boni. Die Werte wurden aufgrund dieser Simulation nicht geändert. [Vollständige Messwerte](SCORING_BALANCING_REPORT.md)

Die reine Berechnung benötigte lokal 45,34 ms für 200'000 Wiederholungen eines vorbereiteten Falls nach Aufwärmen. Die Messungen liefen auf Windows mit Node 22.14.0, einem Intel Core i9-13900HX und lokalem Docker-PostgreSQL 17. Im Lasttest waren jeweils 1, 10 und 50 Ein-Runden-Matches gleichzeitig aktiv. Die Zeiten sind verstrichene Wandzeiten pro Phase und Stufe. Erstellung und Antwortannahme enthalten ihre Transaktionen. Die Auswertungszeit umfasst die Scheduler-Ausführung bis zur Rundenauflösung.

| Aktive Matches | Erstellung ms / SQL-Operationen | Annahme ms / SQL-Operationen | Rundenauswertung ms / SQL-Operationen | Node-Heap MiB |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 86,3 / 20 | 49,2 / 19 | 46,8 / 16 | 24,4 |
| 10 | 100,3 / 200 | 102,7 / 190 | 355,8 / 133 | 27,4 |
| 50 | 387,0 / 1'000 | 414,1 / 950 | 1'537,3 / 662 | 26,5 |

Jede Stufe speicherte pro Match genau eine Antwort, einen Rundenbeleg, eine Schlussabrechnung und ein Abschlussereignis. Der Test lief neben lokalen Regressionstests. Die Kommandos wurden in Gruppen zu zehn ausgeführt. Heap-Werte sind Stichproben des Node-Prozesses. Die Messung umfasst weder browserseitige Latenz noch Produktionslast oder Datenbankverbrauch.

## Restarbeiten und Fortschritt

Task 15 und 16 bleiben Merge-Abhängigkeiten. Produktionsfähige Multiplayer-Auslieferung, grafische Punkteanzeige, Accountprogression und Ranked-Wertung folgen in späteren Aufgaben. Task 17 stellt die typisierten Snapshots, Rundenbelege und Ereignisse für Task 18 bereit. Phase 4 enthält 2 von 5 technisch implementierten Arbeitspaketen. Der Projektmeilenstein 17/60 (28,3 %) setzt die vollständige Abnahme der Vorgänger voraus. Diese Gesamtzählung bleibt bis zur Schliessung der Vorgängerlücken offen.

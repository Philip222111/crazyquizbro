# Task 17 · Dynamisches Punktesystem und kompetitive Bewertungsarchitektur

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Deterministische Berechnung, Boni und Rangfolge sind durch sieben Unit-Fälle abgedeckt. Die drei Integrationsfälle bestätigen persistierte Ergebnisse, Wiederholung, Neustart und genau einmalige Punktevergabe mit PostgreSQL. Die GitHub-Sicherung des finalen Stands wird gesondert geführt. [Prüfbezug](../../tests/scoring.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T17-061.001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-001) | Task 16 als kompatible Grundlage überprüft wurde. | PASS | Drei PostgreSQL-/HTTP-Integrationsfälle prüften beide Strategien, echte Matchsimulation, Score-Details, konkurrierende Eingaben, Geheimhaltung vor Auflösung sowie Rollback und Neustart. Das Vorgänger-Upgrade bewahrte laufende unbewertete Matches. |
| [T17-061.002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-002) | Eine zentrale deterministische Scoring Engine existiert. | PASS | Unit- und Integrationsprüfungen verglichen die Ergebnisse der zentralen versionierten Berechnung mit den erwarteten Einzel- und Gesamtwerten. |
| [T17-061.003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-003) | Basispunkte korrekt berechnet werden. | PASS | Die Wertetabelle in scoring.test.mjs prüft die Basispunkte jedes Schwierigkeitsgrads bei richtiger, falscher und ausgebliebener Antwort. |
| [T17-061.004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-004) | Schwierigkeitsabhängige Punkte funktionieren. | PASS | Die Unit-Suite prüft die Werte der vier Schwierigkeitsgrade. Die simulierten Matches verwendeten dieselbe Bewertungsfunktion. |
| [T17-061.005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-005) | Geschwindigkeitsboni serverseitig berechnet werden. | PASS | Der Unit-Test prüft das Abrunden an Viertelintervallen. In der Integration wurde die vom Server gespeicherte Reaktionszeit zur Bewertung verwendet. |
| [T17-061.006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-006) | Combo-Stufen korrekt funktionieren. | PASS | Die Unit-Suite prüft Serienmeilensteine. Das simulierte Mischresultat erreichte als längste Serie drei. |
| [T17-061.007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-007) | Combo-Resets korrekt funktionieren. | PASS | Falsche und ausgebliebene Antworten unterbrechen die Serie. Die Integration prüfte den kombinierten Ablauf. |
| [T17-061.008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-008) | Combo-Multiplikatoren begrenzt sind. | PASS | Eine lange Serie prüfte den gedeckelten additiven Bonus, einschliesslich des Werts in Runde 30. |
| [T17-061.009](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-009) | Perfect-Match-Boni korrekt funktionieren. | PASS | Bei vollständigem perfektem Standardmatch entsteht der Bonus ausschliesslich auf Basispunkten. Abbruch und Pure Accuracy ergeben keinen Bonus. |
| [T17-061.010](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-010) | STANDARD vollständig unterstützt wird. | PASS | Vollständige Standard-Partien deckten normale, perfekte, Mehrspieler- und Gleichstandsergebnisse ab. |
| [T17-061.011](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-011) | PURE_ACCURACY vollständig unterstützt wird. | PASS | Die vollständige Pure-Accuracy-Partie ergab Gesamtpunkte gleich Basispunkten. Die Match-UI prüfte ihre eigene Aufschlüsselung. |
| [T17-061.012](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-012) | Bewertungsregeln versioniert werden. | PASS | Die Unit-Suite prüfte STANDARD_V1 und PURE_ACCURACY_V1 sowie die Ablehnung unbekannter Versionen. |
| [T17-061.013](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-013) | Bewertungsregeln pro Match fixiert werden. | PASS | Die Integration belegte die gespeicherte Strategie und schützte bereits verwendete Bewertungsdaten vor nachträglicher Änderung. |
| [T17-061.014](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-014) | Detaillierte Score Breakdowns verfügbar sind. | PASS | Für Teilnehmer und Runde verglich die Integration Ergebnisaufschlüsselung und Gesamtpunkte mit der unabhängigen Erwartung. |
| [T17-061.015](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-015) | Match-Gesamtpunkte korrekt berechnet werden. | PASS | Die Ergebnis-API stimmte je Teilnehmer mit der Summe aller Runden zuzüglich des anwendbaren Abschlussbonus überein. |
| [T17-061.016](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-016) | Matchrangfolgen korrekt berechnet werden. | PASS | Die Rangfolge berücksichtigt Punkte, korrekte Antworten, Timeouts und die serverseitige Antwortzeit. Die Mehrspielersimulation prüfte den Gewinner. |
| [T17-061.017](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-017) | Vollständige Gleichstände korrekt behandelt werden. | PASS | Bei vollständigem Gleichstand meldeten beide Platzierungen ein Unentschieden. Eine einzelne Gewinner-ID fehlte wie vorgesehen. |
| [T17-061.018](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-018) | Punkte dauerhaft gespeichert werden. | PASS | Die Integration verglich die persistierten Bewertungszeilen und Teilnehmerergebnisse mit dem vollständigen Zahlenlauf. |
| [T17-061.019](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-019) | Doppelte Punktevergabe verhindert wird. | PASS | Rollback und erneute Verarbeitung liessen die Punkte genau einmal wirksam werden. |
| [T17-061.020](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-020) | Doppelte Combo-Erhöhungen verhindert werden. | PASS | Die Integration prüfte den gespeicherten Comboverlauf nach jeder abgeschlossenen Runde und unveränderte Punkte bei Wiederholung. |
| [T17-061.021](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-021) | Doppelte Perfect-Match-Boni verhindert werden. | PASS | Der Wiederanlauftest provozierte einen Rollback im Abschluss. Ein neuer Worker finalisierte den Bonus genau einmal. |
| [T17-061.022](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-022) | Serverneustarts keine inkonsistenten Punkte erzeugen. | PASS | Nach simuliertem Fehlschlag las ein neu erzeugter Worker den gespeicherten FINISHING-Zustand und schloss ihn ohne abweichende Gesamtpunkte ab. |
| [T17-061.023](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-023) | Vorzeitige Lösungshinweise über Punkteereignisse verhindert werden. | PASS | Während aktiver Fragen blieben Rundenpunkte und Auflösung im Snapshot leer. Der Punktestand änderte sich erst zur Freigabe. |
| [T17-061.024](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-024) | Clientseitige Manipulationsversuche abgewehrt werden. | PASS | API- und Integrationstests prüften, dass unzulässige Eingaben und nachträgliche Änderungen an bereits verwendeten Bewertungsdaten abgewiesen werden. |
| [T17-061.025](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-025) | Vollständige Matchsimulationen erfolgreich sind. | PASS | Die Integration simulierte Standard, perfekt, Serienverlust, Mehrspieler, Gleichstand und Pure Accuracy. |
| [T17-061.026](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-026) | Balancing-Simulationen durchgeführt wurden. | PASS | Die aktuelle Balancing-Simulation führte 200 000 Berechnungen für beide Scoring-Strategien aus. |
| [T17-061.027](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-027) | Relevante Regressionstests erfolgreich sind. | PASS | Sieben Scoring-Unit-Fälle, drei Scoring-Integrationen und vier Engine-Integrationen bestanden. |
| [T17-061.028](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-028) | Externe Blockaden dokumentiert sind. | PASS | Die Grenzen für reale Last und Kalibrierung sowie die ausstehende öffentliche Freigabe sind im Gesamtbericht und im Scoring-Bericht dokumentiert. |
| [T17-061.029](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-029) | Die Bewertungsarchitektur dokumentiert ist. | PASS | SCORING_ENGINE.md dokumentiert das versionierte Bewertungsmodell. |
| [T17-061.030](../requirements/REQUIREMENTS_MATRIX.md#matrix-t17-061-030) | Sämtliche tatsächlich erstellten Änderungen auf GitHub gesichert wurden. | NOT_VERIFIED | Die technische Scoring-Abnahme ist abgeschlossen. Der Gesamtauftrag verlangt zusätzlich den GitHub-Abgleich des abschliessenden Produktcommits. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Scoring-Integration und Upgrade eines laufenden unbewerteten Matches erfolgreich. Trainingsversuche mit richtigen Antworten, Fehlern und Timeouts sowie Wiederholung geprüft. Gesamtzuordnung aller Score-IDs und regulärer Matchbetrieb offen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_17.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 17](../requirements/REQUIREMENTS_MATRIX.md#task-17). Der [Vorgängerbericht](../ACCEPTANCE_TASK_17.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

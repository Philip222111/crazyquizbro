# Task 16 · Serverseitige Game Engine und autoritative Match-Zustandsmaschine

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Alle lokalen Engine-Kriterien sind durch Domain- und Integrationsfälle, Upgrades und Testlast belegt. Die GitHub-Sicherung des abschliessenden Produktstands ist eine gesonderte Entscheidung. [Prüfbezug](../../tests/game-engine.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T16-066.001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-001) | Der vorherige Entwicklungsstand überprüft wurde. | PASS | Die vier Engine-Integrationsfälle, sechs Domain-Tests, Vorgänger-Upgrades und der Lasttest mit 1/10/50 Matches bestanden. Echte PostgreSQL-Transaktionen prüften Zeitfenster, Versionsbindung, Rollback, Neustart, Befugnisse und Rollenprojektion. |
| [T16-066.002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-002) | Eine zentrale serverseitige Game Engine vorhanden ist. | PASS | Die Referenz- und Trainingspartien liefen über dieselbe gestartete serverseitige Engine. |
| [T16-066.003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-003) | Eine explizite Match-Zustandsmaschine vorhanden ist. | PASS | Der Unit-Test prüft ausdrücklich erlaubte Matchübergänge und unveränderliche Endzustände. |
| [T16-066.004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-004) | Eine explizite Runden-Zustandsmaschine vorhanden ist. | PASS | Die Rundentabelle weist ungültige Übergänge ab. Die Integration prüfte Beginn, Auflösung und Fortschritt in zehn Runden. |
| [T16-066.005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-005) | Teilnehmerzustände verwaltet werden. | PASS | Zwei getrennte Teilnehmende wurden eingeladen und bereitgestellt. Die Integration prüfte Teilnehmerstatus und individuelle Ergebnisse. |
| [T16-066.006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-006) | Matchkonfigurationen serverseitig validiert werden. | PASS | Strikte serverseitige Schema- und Bereichsprüfung mit zehn Standardrunden. Die REST-Integration prüft ungültige Anfragen. |
| [T16-066.007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-007) | Fragen serverseitig ausgewählt werden. | PASS | Die Engine wählte Fragen serverseitig aus. Zehn festgehaltene Runden verwendeten unterschiedliche Revisionen. |
| [T16-066.008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-008) | Nur zulässige Fragen in tatsächlichen Matches verwendet werden. | PASS | Die Eignungsprüfung wies Entwürfe, archivierte und abgelaufene Freigaben, unzulässige Kategorien und ununterstützte Typen zurück. |
| [T16-066.009](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-009) | Fragenrevisionen fixiert werden. | PASS | Der Zehnrundenlauf prüfte fixierte Revisionen. Zurückgezogener Inhalt führte zum festgelegten Abbruchzustand. |
| [T16-066.010](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-010) | Mindestens Single Choice vollständig unterstützt wird. | PASS | Single Choice erhielt stabile Options-IDs. Auswertung, öffentliche Projektion und die tatsächlich gespeicherte Antwort wurden geprüft. |
| [T16-066.011](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-011) | Öffentliche Fragenprojektionen keine Lösungen enthalten. | PASS | Vor dem Auflösen enthielt der öffentliche Snapshot weder Lösung noch Rundenpunkte. Die Matchreise prüfte auch den Zustand nach Reload. |
| [T16-066.012](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-012) | Antwortannahme vollständig serverseitig kontrolliert wird. | PASS | Berechtigung, eindeutige Options-ID, Runde und serverseitiges Zeitfenster wurden bei der Annahme geprüft. |
| [T16-066.013](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-013) | Verbindliche Antworten nicht dupliziert werden können. | PASS | Wiederholte und parallele Abgaben ergaben dieselbe Antwort. Für die betreffende Runde wurde exakt eine Antwortzeile gespeichert. |
| [T16-066.014](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-014) | Zeitlimits serverseitig kontrolliert werden. | PASS | Der Server nahm Antworten im links geschlossenen und rechts offenen Zeitfenster an. |
| [T16-066.015](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-015) | Deadline-Grenzfälle getestet sind. | PASS | Der Unit-Test prüfte Millisekundengrenzen. Im Integrationstest wurde die Abgabe an der Schliessgrenze mit GAME_WINDOW_CLOSED abgewiesen. |
| [T16-066.016](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-016) | Timeouts korrekt behandelt werden. | PASS | Fehlende Antworten ergaben TIMEOUT mit leerer Antwortzeit. Der Zehnrundenlauf prüfte die jeweilige Zahl je Teilnehmer. |
| [T16-066.017](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-017) | Rundenauswertung funktioniert. | PASS | Nach der Lösung stimmten korrekte Options-ID, individuelle Ergebnisse und bei einer gültigen Antwort die Reaktionszeit mit dem Serverzustand überein. |
| [T16-066.018](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-018) | Automatischer Rundenfortschritt funktioniert. | PASS | Worker verarbeiteten fällige Übergänge. Konkurrierende Abfrage und Nachlauf erzeugten je Runde nur einen Übergang. |
| [T16-066.019](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-019) | Regulärer Matchabschluss funktioniert. | PASS | Der Match erreichte COMPLETED. Bei zehn Runden und zwei Personen waren 20 Antworten gespeichert. |
| [T16-066.020](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-020) | Kontrollierter Matchabbruch funktioniert. | PASS | Der Abbruchtest prüfte den terminalen Zustand und das Ausbleiben weiterer aktiver Fragen. |
| [T16-066.021](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-021) | Matchzustände dauerhaft gespeichert werden. | PASS | Ein frischer Worker las persistierte Antworten, Ereignisse und Matchzustände aus PostgreSQL. |
| [T16-066.022](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-022) | Serverneustarts kontrolliert behandelt werden können. | PASS | Der Test stoppte die Verarbeitung vor dem Commit, prüfte den Rollback und setzte den fälligen Schritt mit einem neu erzeugten Worker fort. |
| [T16-066.023](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-023) | Konkurrierende Zustandstransitionen abgesichert sind. | PASS | Der Paralleltest prüfte den konkurrierenden Übergang an der Frist. Er wurde insgesamt einmal wirksam. |
| [T16-066.024](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-024) | Öffentliche Match-Snapshots funktionieren. | PASS | Die REST-Integration prüfte Snapshot, No-store-Antwort und die zur laufenden Runde gehörenden freigegebenen Felder. |
| [T16-066.025](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-025) | Berechtigungsprüfungen vorhanden sind. | PASS | REST-Prüfungen decken aktives Konto, Mitgliedschaft und Aktivierungsschalter ab. Fremde und nicht angemeldete Konten hatten keinen Zugriff. |
| [T16-066.026](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-026) | Relevante Ereignisse erzeugt werden. | PASS | Der Zehnrundenlauf prüfte das Matchjournal und die Anzahl der resultierenden Ereignisse. Die REST-Schnittstelle lieferte Ereignisse an Berechtigte. |
| [T16-066.027](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-027) | Eine vollständige automatisierte Matchsimulation erfolgreich ausgeführt wurde. | PASS | Zwei Teilnehmer durchliefen zehn reale Runden mit korrekten, falschen und ausgebliebenen Antworten. Der neu gestartete Worker bestätigte beide Endergebnisse. |
| [T16-066.028](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-028) | Relevante Unit- und Integrationstests vorhanden sind. | PASS | Sechs Engine-Unit-Fälle und vier Engine-Integrationen bestanden. Das isolierte Schema verwendete die regulären 20 Migrationen. |
| [T16-066.029](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-029) | Bestehende Funktionen nicht beschädigt wurden. | PASS | Die drei Upgrades von älteren Ständen, die vollständige Matchreise und die 59 Unit-/HTTP-Fälle bestanden. |
| [T16-066.030](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-030) | Extern blockierte Prüfungen dokumentiert wurden. | PASS | Die vier Engine-Integrationsfälle, sechs Domain-Tests, Vorgänger-Upgrades und der Lasttest mit 1/10/50 Matches bestanden. Echte PostgreSQL-Transaktionen prüften Zeitfenster, Versionsbindung, Rollback, Neustart, Befugnisse und Rollenprojektion. |
| [T16-066.031](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-031) | Die Architektur dokumentiert wurde. | PASS | Architektur, Übergänge und Persistenzschnittstellen sind in GAME_ENGINE.md dokumentiert. |
| [T16-066.032](../requirements/REQUIREMENTS_MATRIX.md#matrix-t16-066-032) | Der vollständige Quellcode auf GitHub gesichert wurde. | NOT_VERIFIED | Einzelprüfung auf dem gemeinsamen Stand offen. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Echte Postgres-Matches, Zeitfenster, doppelte Eingaben, Journaling, paralleler Scheduler und Wiederaufnahme in isolierten Prüfungen. Lastfixture mit 1, 10 und 50 Matches. Regulärer Lauf mit freigegebenen Revisionen steht aus.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_16.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 16](../requirements/REQUIREMENTS_MATRIX.md#task-16). Der [Vorgängerbericht](../ACCEPTANCE_TASK_16.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

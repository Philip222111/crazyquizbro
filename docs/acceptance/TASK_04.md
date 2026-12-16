# Task 04 · Redis und WebSocket-Grundlage

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Ausfall, Wiederanlauf und isolierte Nachrichtenverteilung über zwei reale Prozesse sind geprüft. [Prüfbezug](../../tests/realtime.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T04-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-001) | Passwortgeschützten Redis-Dienst in Entwicklung und isolierten Tests betreiben. | PASS | Entwicklungs- und Testcontainer gesund. Redis bestätigt die authentifizierte Verbindung mit PONG. |
| [T04-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-002) | Redis in gemeinsame Dienstbereitschaft einbeziehen. | PASS | 4/4 Realtime-Integrationsfälle und der Lastfall mit zwei Prozessen und 50 Clients bestanden. Der Redis-Ausfalltest prüfte Liveness und Wiederherstellung der prozessübergreifenden Nachrichten. |
| [T04-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-003) | Socket.IO mit Redis über zwei Prozesse betreiben. | PASS | Zwei reale Prozesse lieferten Nachrichten nur an berechtigte Räume und stellten WebSocket-Sitzungen wieder her. |
| [T04-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-004) | Technische Sitzung bei Transportverlust wieder aufnehmen. | PASS | Zwei reale Prozesse lieferten Nachrichten nur an berechtigte Räume und stellten WebSocket-Sitzungen wieder her. |
| [T04-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-005) | Realtime-Protokoll, Origin, Payload und technische Limits durchsetzen. | PASS | 4/4 Realtime-Integrationsfälle und der Lastfall mit zwei Prozessen und 50 Clients bestanden. Der Redis-Ausfalltest prüfte Liveness und Wiederherstellung der prozessübergreifenden Nachrichten. |
| [T04-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-006) | Kontrollierten Redis-Ausfall und Rückkehr behandeln. | PASS | 4/4 Realtime-Integrationsfälle und der Lastfall mit zwei Prozessen und 50 Clients bestanden. Der Redis-Ausfalltest prüfte Liveness und Wiederherstellung der prozessübergreifenden Nachrichten. |
| [T04-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t04-007) | Mehrinstanz- und Browser-Abnahme durchführen. | PASS | 4/4 Realtime-Integrationsfälle und der Lastfall mit zwei Prozessen und 50 Clients bestanden. Der Redis-Ausfalltest prüfte Liveness und Wiederherstellung der prozessübergreifenden Nachrichten. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Zwei reale Prozesse, autorisierte Räume, Redis-Ausfall und Wiederanlauf bestanden im Stack-Lauf. Der Lasttest nutzte 50 Clients in fünf Räumen. Die vollständige ID-Zuordnung ist offen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_04.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 04](../requirements/REQUIREMENTS_MATRIX.md#task-04). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

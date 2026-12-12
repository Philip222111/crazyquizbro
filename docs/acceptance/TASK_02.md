# Task 02 · Datenbank und Datenmodelle

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Der Datenbanklauf bestand mit 9/9 Fällen. Prisma spielte alle 20 Migrationen auf dem isolierten Testschema ein. Zwei Seed-Läufe, Fremdschlüssel und Constraints, die Datenbankbereitschaft sowie die Upgrades von Task 15, 16 und 18 wurden mit echtem PostgreSQL geprüft. [Prüfbezug](../../tests/database.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T02-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-001) | PostgreSQL mit Prisma und versionierten SQL-Migrationen betreiben. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |
| [T02-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-002) | Kategorien, Fragen und Antworten relational speichern. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |
| [T02-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-003) | Wiederholbaren Entwicklungsseed für den Wissenskatalog bereitstellen. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |
| [T02-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-004) | Entwicklungsdaten von produktiven Daten und Freigaben trennen. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |
| [T02-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-005) | Datenbankbereitschaft über den Systempfad anzeigen. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |
| [T02-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t02-006) | Migration, Seed und Diagnose dokumentieren. | PASS | 9/9 Datenbankfälle mit realem PostgreSQL, 20 Migrationen, wiederholtem Seed und Readiness. Die drei Vorgänger-Upgrades erhielten die Bestandsdaten. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** 15 Migrationen auf mindclash_dev. Drei Vorgängermigrationstests und der isolierte Datenbanklauf bestätigten Upgrade, Fremdschlüssel, bestehende Daten und wiederholbare Seeds. Die 120 technischen Entwürfe blieben im Importversuch erhalten.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_02.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 02](../requirements/REQUIREMENTS_MATRIX.md#task-02). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

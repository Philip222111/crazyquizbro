# Task 03 · Backend-Grundarchitektur und REST-API

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Echte HTTP-, API-, Datenbank-, Fehler- und Frontendpfade einschliesslich Swagger sind lokal geprüft. [Prüfbezug](../../tests/api.test.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T03-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-001) | Backend in klaren NestJS-Modulen aufbauen. | PASS | NestJS-App und registrierte Fachmodule im Produktbaum geprüft. |
| [T03-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-002) | Version, Liveness und Readiness getrennt bereitstellen. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |
| [T03-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-003) | Kategorien über versionierte REST-API lesen. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |
| [T03-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-004) | Fragen intern lesen, redaktionelle Antworten vor öffentlichen Clients schützen. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |
| [T03-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-005) | Unzulässige Eingaben, Origin und übergrosse oder unvollständige Requests kontrolliert behandeln. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |
| [T03-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-006) | Einheitliche Fehlerhülle, Request-IDs und protokollierbare Serverzustände vorsehen. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |
| [T03-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-007) | Typisierten Web-API-Client mit Fehlerdarstellung einsetzen. | PASS | Der laufende Web-Client zeigte die realen API-Daten, den kontrollierten Verbindungsabbruch, die Wiederholung mit erfolgreicher Erholung und die eigene Zeitüberschreitungsanzeige. |
| [T03-008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t03-008) | Lokale OpenAPI-Dokumentation und Tests bereitstellen. | PASS | Lokale API-, HTTP- und Datenbanktests prüften Systempfade, Kategorien, interne Fragenprojektion, Eingabegrenzen, Fehlerhülle und Swagger. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Die API-Integration prüfte Health, Kategorienbaum, Filter und interne Revisionsauswahl auf PostgreSQL. Fehlerverträge, CORS und OpenAPI für alle später hinzugekommenen Endpunkte sind noch einzeln zuzuordnen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_03.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 03](../requirements/REQUIREMENTS_MATRIX.md#task-03). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

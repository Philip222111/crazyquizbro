# Task 13 · Administrationspanel und Plattformverwaltung

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Faktor-Suite (3/3) und Faktor-Upgrade (2/2) bestätigten isolierten Bootstrap, privilegierte Sitzungen, Recovery und Wiederverwendungsschutz. Beide Admin-Integrationsfälle sowie die Chromium-Administrationsreise bestanden. Rollenmatrix, letzter Administrator, transaktionales Audit, Kategorien, Moderation und Plattformsteuerung sind damit lokal geprüft. T13-009 betrifft den produktiven Erstzugang und Betrieb. Eine zusammenhängende Administrationsreise prüfte alle 16 Punkte aus Abschnitt 53 in derselben Sitzung. Der Administrator verwaltete das Testkonto und die Kategorie, veröffentlichte die geprüfte Solo-Revision und erteilte die unabhängige Freigabe für den Entwurf eines separaten Editors. Content Health meldete beide Veröffentlichungen. [Administrationsreise](../../tests/solo-editorial.integration.mjs) [Prüfbezug](../../tests/factor.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T13-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-001) | Separaten administrativen Arbeitsbereich mit Navigation zu erlaubten Funktionen anbieten. | PASS | Die Chromium-Administrationsreise prüfte Navigation, Kategorieneditor, Ankündigung und Wartung mit isolierten Konten. |
| [T13-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-002) | Einzelberechtigungen pro administrativer Aktion durchsetzen. | PASS | Beide Admin-Integrationsfälle bestanden. Geprüft wurden Aktionsrechte, Kontozustände, Moderation, konkurrierende Rollenänderungen und transaktionales Audit. |
| [T13-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-003) | Konten suchen, Rollen und Status erlaubter Konten verwalten und Sitzungen widerrufen. | PASS | Beide Admin-Integrationsfälle bestanden. Geprüft wurden Aktionsrechte, Kontozustände, Moderation, konkurrierende Rollenänderungen und transaktionales Audit. |
| [T13-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-004) | Den letzten Administrator und gleichzeitige Rollentransitionen schützen. | PASS | Beide Admin-Integrationsfälle bestanden. Geprüft wurden Aktionsrechte, Kontozustände, Moderation, konkurrierende Rollenänderungen und transaktionales Audit. |
| [T13-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-005) | Kategorien administrativ pflegen. | PASS | Die Chromium-Administrationsreise prüfte Navigation, Kategorieneditor, Ankündigung und Wartung mit isolierten Konten. |
| [T13-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-006) | Administrative Mutationen transaktional und datensparsam auditieren. | PASS | Beide Admin-Integrationsfälle bestanden. Geprüft wurden Aktionsrechte, Kontozustände, Moderation, konkurrierende Rollenänderungen und transaktionales Audit. |
| [T13-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-007) | Meldungen und Moderationsfälle verwalten. | PASS | Beide Admin-Integrationsfälle bestanden. Geprüft wurden Aktionsrechte, Kontozustände, Moderation, konkurrierende Rollenänderungen und transaktionales Audit. |
| [T13-008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-008) | Wartungsmodus, Features, Plattformstatus und Ankündigungen steuern. | PASS | Die Chromium-Administrationsreise prüfte Navigation, Kategorieneditor, Ankündigung und Wartung mit isolierten Konten. |
| [T13-009](../requirements/REQUIREMENTS_MATRIX.md#matrix-t13-009) | Produktive privilegierte Konten und Datenschutzbetrieb freigeben. | BLOCKED_EXTERNAL | Der produktive Erstzugang und die betriebliche Datenschutzfreigabe erfordern die autorisierte Betreiberumgebung. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Rollenmatrix, letzten Administrator, Audit-Rollback und Kontosperren in der bestehenden Integration geprüft. Seit [19.2-A](TASK_19_2_A.md) sind Pflicht-2FA, Recovery und erneute Bestätigung für privilegierte Sitzungen lokal umgesetzt. Produktionsfreigabe und Datenschutzbetrieb bleiben offen. Ein lokaler Erstzugang darf nur einem bestätigten Konto zugeteilt werden.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_13.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 13](../requirements/REQUIREMENTS_MATRIX.md#task-13). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

# Task 14 · Redaktionelle Fragenverwaltung

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** 14 Formatverträge und Redaktionsvalidatoren sind geprüft. Die unabhängige Redaktionsreise bestand in Chromium. Die beiden Solo-Integrationsfälle bestätigten versionsgebundene Entscheidungen und getrennte Veröffentlichung. Die vollständige sprachübergreifende Abnahme des gesamten Katalogs gehört zu Task 15. Die Matchauswertung zusätzlicher Formate bleibt den Tasks 36/37 zugeordnet. Eine zusammenhängende Administrationsreise prüfte alle 16 Punkte aus Abschnitt 53 in derselben Sitzung. Der Administrator verwaltete das Testkonto und die Kategorie, veröffentlichte die geprüfte Solo-Revision und erteilte die unabhängige Freigabe für den Entwurf eines separaten Editors. Content Health meldete beide Veröffentlichungen. [Administrationsreise](../../tests/solo-editorial.integration.mjs) [Prüfbezug](../../tests/questions.integration.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T14-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-001) | Fragen suchen, filtern und in einem typisierten Editor erstellen und bearbeiten. | PASS | Die Chromium-Redaktionsreise prüfte Änderungen, getrennte Freigabe und Veröffentlichung, Revisionen, Import und Coverage auf dem isolierten Stack. [Abbildung der Prüfung](../design/evidence/functional/redaktionelle-pruefung-1440.png) |
| [T14-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-002) | Redaktionelle Formate mit passenden Lösungsverträgen abbilden. | PASS | Der Vertragstest validiert alle 14 redaktionellen Formate einschließlich der vier publikationsgesperrten Medienformate. |
| [T14-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-003) | Prüfung und Veröffentlichung unabhängig und versionsbezogen behandeln. | PASS | Fragen-Integration mit Rollenprüfung, getrennter Veröffentlichung, Referenz auf die freigegebene Revision, Import und Audit bestand. |
| [T14-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-004) | Entwürfe, Revisionen, veröffentlichte Fassung und Archivierung getrennt verwalten. | PASS | Fragen-Integration mit Rollenprüfung, getrennter Veröffentlichung, Referenz auf die freigegebene Revision, Import und Audit bestand. |
| [T14-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-005) | Quellen, Aktualität und geprüfte Metadaten pflegen. | PASS | Die redaktionelle Integration prüfte Qualitätsmetadaten, Filter und Audit. Content-API, Wiederholungsimport und beide isolierten Solo-Redaktionsfälle bestanden. |
| [T14-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-006) | Sicheren begrenzten Fragenimport und Export anbieten. | PASS | Die redaktionelle Integration prüfte Qualitätsmetadaten, Filter und Audit. Content-API, Wiederholungsimport und beide isolierten Solo-Redaktionsfälle bestanden. |
| [T14-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-007) | Qualitätsbewertung, Abdeckung und Inhaltsstatus anzeigen. | PASS | Die redaktionelle Integration prüfte Qualitätsmetadaten, Filter und Audit. Content-API, Wiederholungsimport und beide isolierten Solo-Redaktionsfälle bestanden. |
| [T14-008](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-008) | Lösungen, redaktionelle Rohdaten und Schreiboperationen schützen. | PASS | Fragen-Integration mit Rollenprüfung, getrennter Veröffentlichung, Referenz auf die freigegebene Revision, Import und Audit bestand. |
| [T14-009](../requirements/REQUIREMENTS_MATRIX.md#matrix-t14-009) | Physische Geräte, Screenreader und vollständige Medienintegration gesondert prüfen. | BLOCKED_EXTERNAL | Physische Geräte und ein manueller Screenreader-Lauf stehen aus. Die zusätzliche Medienauswertung gehört in die spätere Umsetzung. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Isolierter Vollimport, Vorschau, Wiederholung und Erhalt manueller Einträge geprüft. Der CLI stoppt bei unvollständigen Vorschauzeilen. Die reguläre Datenbank und unabhängige redaktionelle Freigaben stehen aus.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_14.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 14](../requirements/REQUIREMENTS_MATRIX.md#task-14). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

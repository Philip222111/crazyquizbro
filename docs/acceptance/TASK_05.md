# Task 05 · Testinfrastruktur und Continuous Integration

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Der dokumentierte Testaufbau lief mit 59 Unit-/HTTP-Fällen, PostgreSQL, Server-/Shared-Coverage und der vollständigen Chromium-Spielerreise. T05-006 bleibt als historische Quellenlücke offen. Im aktuellen Auftrag ist der rekonstruierte Umfang die Arbeitsgrundlage. Die Vorgabe des Inhabers schliesst die Ausführung von GitHub Actions aus. [Prüfbezug](../../docs/LOCAL_DEVELOPMENT.md)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T05-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-001) | Gemeinsame ausführbare Prüfskripte für Build, Typen und Tests vorsehen. | PASS | Paketbefehle für Build, Typprüfung, Lint und Test vorhanden. Web-Build und Lint liefen lokal. |
| [T05-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-002) | Isolierte Unit-, Integrations- und Browserprüfungen ausführen. | PASS | Lokale Unit-, Integrations- und Chromium-Fälle wurden mit isoliertem Stack ausgeführt. Der versionierte Acceptance-Workflow definiert Prüfaufträge und Artefakte. Die Ausführung auf GitHub bleibt Auftraggeberentscheidung. |
| [T05-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-003) | Server-/Shared-Coverage sowie automatisierte React- und axe-Prüfungen belegen. | PASS | Der reguläre Befehl pnpm test:coverage führte mit PostgreSQL, Redis und Mailpit 79/79 Fälle ohne übersprungene Tests aus. c8 ermittelte für Server und Shared 72,43 % Zeilen und Anweisungen, 78,67 % Zweige und 73,48 % Funktionen. React- und axe-Prüfungen liefen separat in Chromium. |
| [T05-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-004) | Automatisierten Acceptance-Workflow mit Artefakten pflegen. | PASS | Lokale Unit-, Integrations- und Chromium-Fälle wurden mit isoliertem Stack ausgeführt. Der versionierte Acceptance-Workflow definiert Prüfaufträge und Artefakte. Die Ausführung auf GitHub bleibt Auftraggeberentscheidung. |
| [T05-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-005) | Dependency-Audit und isolierte Testgeheimnisse verwenden. | PASS | pnpm-Audit ergab null Advisories. Die isolierten Testdienste und die ignorierte Testkonfiguration sind eingerichtet. |
| [T05-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t05-006) | Originalen Task-05-Umfang verbindlich abgleichen. | BLOCKED_EXTERNAL | Der vollständige historische Einzelauftrag mit den damaligen Coverage-Schwellen fehlt im Quellenarchiv. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Frozen-Installation, Build, Unit-, Datenbank-, Redis-, Browser- und Load-Tests liefen lokal. Der Dependency-Audit meldete keine bekannten Schwachstellen. Coverage und die gesamte finale E2E-Matrix sind offen. GitHub-CI ist vom Auftraggeber ausgesetzt.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_05.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 05](../requirements/REQUIREMENTS_MATRIX.md#task-05). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

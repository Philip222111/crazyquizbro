# Task 01 · Projektinitialisierung

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Der gemeinsame lokale Stack, Frozen-Lockfile-Installation und eigenständiger Web-Build sind geprüft. [Prüfbezug](../../tests/dev-browser.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T01-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-001) | Gemeinsame Installation mit versioniertem Lockfile. | PASS | Frozen-Lockfile-Installation in der Cloud und eigenständiger Vercel-Web-Build. |
| [T01-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-002) | Frontend, Backend und Shared-Verträge im Workspace trennen. | PASS | Vier Workspaces installiert. Die drei Paketmanifeste und die Paketgrenzen sind im Build erkennbar. |
| [T01-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-003) | Anwendung und Backend zentral für die Entwicklung starten. | PASS | Die laufende Web-App nutzte die echte lokale API und zeigte den verbundenen Zustand und 24 Hauptkategorien. Mit 360 px wurden Netzfehler, Wiederholung, Erholung und Request-Timeout an der Systemroute gezielt ausgelöst und in Chromium bestätigt. |
| [T01-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-004) | Technische Startansicht übermittelt echte API-Systeminformationen. | PASS | Die laufende Web-App nutzte die echte lokale API und zeigte den verbundenen Zustand und 24 Hauptkategorien. Mit 360 px wurden Netzfehler, Wiederholung, Erholung und Request-Timeout an der Systemroute gezielt ausgelöst und in Chromium bestätigt. |
| [T01-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-005) | API-Ausfall, Timeout und Wiederholung im Browser behandeln. | PASS | Die laufende Web-App nutzte die echte lokale API und zeigte den verbundenen Zustand und 24 Hauptkategorien. Mit 360 px wurden Netzfehler, Wiederholung, Erholung und Request-Timeout an der Systemroute gezielt ausgelöst und in Chromium bestätigt. |
| [T01-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-006) | Initiale Oberfläche auch auf schmalen Bildschirmen bedienbar halten. | PASS | Responsive Startseite auf 320–3440 px geprüft, Paketbefehle und Anleitung im aktuellen Checkout gelesen. Standalone-Build, ESLint und die 59 Unit-/API-Fälle bestanden. |
| [T01-007](../requirements/REQUIREMENTS_MATRIX.md#matrix-t01-007) | Standardprüfungen und reproduzierbare Startanleitung bereitstellen. | PASS | Responsive Startseite auf 320–3440 px geprüft, Paketbefehle und Anleitung im aktuellen Checkout gelesen. Standalone-Build, ESLint und die 59 Unit-/API-Fälle bestanden. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Frozen-Installation, Build und Typprüfung auf dem Entwicklungsbranch bestanden. Die Vercel-Buildkonfiguration erzeugte das Standalone-Bundle. Für die erneute Gesamtabnahme alle Einstiegspfade und Ausfallzustände dem finalen Commit zuordnen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_01.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 01](../requirements/REQUIREMENTS_MATRIX.md#task-01). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

# Task 06 · Globales Designsystem und visuelle Identität

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Sechs lokale Designkriterien sind belegt. Die qualitative Gesamtbewertung beträgt 85,3/100. Zu Showcase und Kategorie-Themes kommen 462 dunkle Sprach-/Viewport-Fälle und Vergleichsbilder von fünf angemeldeten Oberflächen. Physische Touchgeräte, menschliche Screenreader-Bedienung und der vollständige visuelle Abgleich einzelner geschützter Sprachzustände stehen im separaten [Redesignbericht](GLOBAL_REDESIGN_ACCEPTANCE.md). [Prüfbezug](../../tests/design-system.browser.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T06-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-001) | Eigenständige visuelle Marke, Logo und UI-Identität bereitstellen. | PASS | DESIGN.md, Branding-Assets und zentrale Tokens wurden geprüft. Die drei Designsystemfälle prüfen wiederverwendete React-Bausteine, Kategorie-Icons und neun unterscheidbare Rangembleme. |
| [T06-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-002) | Tokens für Farben, Typografie, Abstände, Radien, Bewegung und Fokus zentral halten. | PASS | DESIGN.md, Branding-Assets und zentrale Tokens wurden geprüft. Die drei Designsystemfälle prüfen wiederverwendete React-Bausteine, Kategorie-Icons und neun unterscheidbare Rangembleme. |
| [T06-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-003) | Wiederverwendbare UI-, Gaming- und Layoutbausteine bereitstellen. | PASS | DESIGN.md, Branding-Assets und zentrale Tokens wurden geprüft. Die drei Designsystemfälle prüfen wiederverwendete React-Bausteine, Kategorie-Icons und neun unterscheidbare Rangembleme. |
| [T06-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-004) | Wissenswelten und Rangembleme visuell unterscheiden. | PASS | DESIGN.md, Branding-Assets und zentrale Tokens wurden geprüft. Die drei Designsystemfälle prüfen wiederverwendete React-Bausteine, Kategorie-Icons und neun unterscheidbare Rangembleme. |
| [T06-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-005) | Entwicklungsdaten und Showcase in Produktion ausblenden. | PASS | Chromium prüfte Showcase, Interaktionen und Ausschluss der Route im Produktionsbuild. |
| [T06-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t06-006) | Fokus, Tastatur, Kontrast, Layout und Bewegungsreduktion prüfen. | PASS | Designsystem- und Phase-2-Suite prüften Fokus, Tastatur, Kontrast und Bewegungsreduktion. Manuelle Geräte- und Screenreaderschritte bleiben als übergreifende externe Abnahme ausgewiesen. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Chromium prüfte den Vorlagenbereich mit axe und die mobile Trainingsansicht auf horizontales Overflow. Eine Abnahme sämtlicher Design-Tokens, Rangembleme, Themes und Gerätebreiten steht aus.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_06.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 06](../requirements/REQUIREMENTS_MATRIX.md#task-06). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «IMPLEMENTIERT – ABNAHME OFFEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

# Task 07 · Hauptnavigation und Seitenstruktur

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Gastnavigation, direkte URLs, History und mobile Bedienung laufen in Chromium. Profil- und Administrationsnavigation bestanden in Chromium mit isolierten Konten. Der Sprachtaster wechselte die sechs Sprachen im bestehenden Dokument. [Prüfbezug](../../tests/navigation.browser.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T07-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-001) | Gemeinsame Anwendungsshell mit Desktop-Navigation, mobiler Navigation und Gaststatus bereitstellen. | PASS | Gastnavigation und Drawer über die dokumentierten Ansichtsgrössen in Chromium. |
| [T07-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-002) | Benannte Routen, direkten Aufruf und Browserhistorie unterstützen. | PASS | Navigationstest mit direktem Einstieg und Vor-/Zurück-Navigation. |
| [T07-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-003) | Bereits verfügbare und geplante Fachseiten verständlich kennzeichnen. | PASS | Navigationstest prüft geplante und tatsächlich zugängliche Modi. |
| [T07-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-004) | Einstellungen der Shell und technische Statusansichten bereitstellen. | PASS | Browserlauf prüfte Einstellungspersistenz, Systemroute, 404 und Ausfallrouten. Drei reale aktive Navigationspfade stimmten mit aria-current=page überein. |
| [T07-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-005) | Mobile Navigation und Tastaturfokus im Drawer absichern. | PASS | Mobiler Drawer mit Escape, Linkauswahl und Schliessen geprüft. |
| [T07-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t07-006) | Nicht gefundene und technische Fehlerzustände darstellen. | PASS | Browserlauf prüfte Einstellungspersistenz, Systemroute, 404 und Ausfallrouten. Drei reale aktive Navigationspfade stimmten mit aria-current=page überein. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Browserablauf mit direktem Einstieg, Anmeldung, Profil, Kategorien, Match, Reload und Rückkehr zum Training auf isolierten Daten geprüft. Navigation, History und Fehlerseiten auf allen geforderten Viewports noch offen.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_07.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 07](../requirements/REQUIREMENTS_MATRIX.md#task-07). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

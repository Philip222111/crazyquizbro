# Task 08 · Persönliches Dashboard und Gaming-Startseite

## Einzelentscheidung vom 10. Dezember 2026

**Lokale Funktionsabnahme PASS.** Die Dashboard-Browserfälle bestanden. Die 27-Schritte-Reise öffnete das gespeicherte Ergebnis vom Dashboard und startete die Wiederholung. Der LCP-Median auf der Startseite lag im gedrosselten mobilen Kaltstart bei 2 456 ms. [Prüfbezug](../../tests/dashboard.browser.mjs)

Die Tabelle gilt für die dokumentierten Einzelabnahmekriterien. Jede Kennung führt direkt zu Implementierung, Prüfsuite und historischem Beleg. Die übergreifenden Anforderungen aus 19.2-F sind im [Gesamtbericht](../FINAL_FUNCTIONAL_ACCEPTANCE_TASKS_01_19.md) zugeordnet.

| Kennung | Kriterium | Status 19.2-F | Nachweis oder offener Schritt |
| --- | --- | --- | --- |
| [T08-001](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-001) | Gaming-Startseite mit klarer Hierarchie und Hauptaktionen aufbauen. | PASS | Beide Dashboard-Browserfälle bestanden mit realem Kategorienbaum, Gastzuständen, Fixtures und produktivem Ausschluss. Kontostatistiken sind zusätzlich Gegenstand der Trainingsreise. |
| [T08-002](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-002) | Spielmodusübersicht mit zutreffendem Status anzeigen. | PASS | Beide Dashboard-Browserfälle bestanden mit realem Kategorienbaum, Gastzuständen, Fixtures und produktivem Ausschluss. Kontostatistiken sind zusätzlich Gegenstand der Trainingsreise. |
| [T08-003](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-003) | Wissenswelten aus der echten API sichtbar machen. | PASS | Wissensuniversum- und Phase-2-Browserläufe prüfen den Live-Kategorienbaum einschließlich Dashboard. |
| [T08-004](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-004) | Gastprofil und verfügbare persönliche Zustände darstellen. | PASS | Beide Dashboard-Browserfälle bestanden mit realem Kategorienbaum, Gastzuständen, Fixtures und produktivem Ausschluss. Kontostatistiken sind zusätzlich Gegenstand der Trainingsreise. |
| [T08-005](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-005) | Persönliche Beispieldaten auf den Entwicklungsmodus begrenzen. | PASS | Die Produktionsvorschau enthält keine persönlichen Dashboard-Fixtures. |
| [T08-006](../requirements/REQUIREMENTS_MATRIX.md#matrix-t08-006) | Widget-Zustände, kleine Layouts und Ladegrenzen prüfen. | PASS | Beide Dashboard-Browserfälle einschliesslich Leer-, Lade-, Fehler- und Offlinezuständen bestanden. Die Startseite blieb bei 320–3440 px bedienbar. Der mobile Vergleichslauf erreichte bei drei Kaltstarts 2 456 ms LCP im Median und 0,064 CLS. |

## Historischer Abnahmestand vor 19.2-F

**Abnahme 19.2: offen.** Die Begrüssung im Dashboard verwendet jetzt den gespeicherten Anzeigenamen. Für LCP, CLS und INP fehlen neue vergleichbare Messungen. Der frühere mobile LCP-Median von 5 144 ms bleibt die Vergleichsbasis.

Verbindliche IDs, Einzelkriterien und Herkunft: [Task-Spezifikation](../requirements/TASK_08.md). Implementierungsdateien und zugeordnete Funktions- und Sicherheitsprüfungen: [Matrix ab Task 08](../requirements/REQUIREMENTS_MATRIX.md#task-08). Der [Vorgängerbericht](../PROJECT_REVIEW_TASK_19.md) führte den Task als «VOLLSTÄNDIG ABGESCHLOSSEN». Diese frühere Entscheidung bezieht sich auf den damaligen Umfang.

Für die abschliessende Freigabe gelten zusätzlich die [Anforderungen aus 19.2](../requirements/sources/TASK_19_2_WORK_ORDER.md) sowie die [lokalen Prüf- und GitHub-Nachweise](TASK_19_2_RESUME.md).

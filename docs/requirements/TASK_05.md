# Task 05 · Testinfrastruktur und Continuous Integration

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Automatisierte Prüfungen reproduzierbar im Workspace und im Acceptance-Workflow ausführen.

## Herkunft und offene Angaben

[ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md), [FINAL_ACCEPTANCE_CHECKLIST.md](../FINAL_ACCEPTANCE_CHECKLIST.md), [ROADMAP.md](../../ROADMAP.md), [TEST_REPORT.md](../../TEST_REPORT.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Die ursprüngliche Task-05-Spezifikation fehlt vollständig. Erforderlich sind u. a. ursprüngliche Teststufen, Coverage-Schwellen und -Bereiche, Runner-/Workflow-Regeln, Artefakte und Abnahmekriterien.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t05-004"></a>T05-004 | Automatisierten Acceptance-Workflow mit Artefakten pflegen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t05-001"></a>T05-001 | Gemeinsame ausführbare Prüfskripte für Build, Typen und Tests vorsehen. |
| <a id="t05-002"></a>T05-002 | Isolierte Unit-, Integrations- und Browserprüfungen ausführen. |

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t05-005"></a>T05-005 | Dependency-Audit und isolierte Testgeheimnisse verwenden. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-05).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T05-001](#t05-001) | Neue Checkouts verwenden dieselben dokumentierten Befehle. |
| [T05-002](#t05-002) | Testdaten und lokale Produktdaten verwenden getrennte Ziele. |
| <a id="t05-003"></a>T05-003 | Historischer Bericht nennt Messbereich und tatsächliche Ergebnisse. |
| [T05-004](#t05-004) | Workflow und historische erfolgreiche Läufe belegt. Der 19.1-Stand wurde lokal geprüft. |
| [T05-005](#t05-005) | Auditbefunde werden protokolliert, Testdaten und Geheimnisse verbleiben im Teststack. |
| <a id="t05-006"></a>T05-006 | Projektinhaber liefert oder bestätigt die fehlende Spezifikation und ihre Schwellen. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Tasks 01–04 und der ausdrücklich nachweisbare Ergänzungsumfang aus Task 07.1.

## Abgrenzung zu späteren Aufgaben

Die Testarchitektur ist nach 07.1 belegt. Eine Gesamtfreigabe von Task 05 gegen dessen eigenen Auftrag bleibt offen.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

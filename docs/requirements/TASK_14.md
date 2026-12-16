# Task 14 · Redaktionelle Fragenverwaltung

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Einen typisierten und abgesicherten Workflow von Fragenentwurf und Quellenpflege bis Veröffentlichung und gezieltem Austausch bereitstellen.

## Herkunft und offene Angaben

[QUESTION_MANAGEMENT.md](../QUESTION_MANAGEMENT.md), [QUESTION_TYPES.md](../QUESTION_TYPES.md), [QUESTION_REVIEW_WORKFLOW.md](../QUESTION_REVIEW_WORKFLOW.md), [QUESTION_VERSIONING.md](../QUESTION_VERSIONING.md), [QUESTION_TESTING.md](../QUESTION_TESTING.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Vollständiger ursprünglicher Redaktionsauftrag, Soll-Taxonomie und Pflicht je Fragetyp, Limits von Import/Export, Medienfreigabeumfang und ursprünglich verlangte manuelle Prüfschritte.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t14-001"></a>T14-001 | Fragen suchen, filtern und in einem typisierten Editor erstellen und bearbeiten. |
| <a id="t14-004"></a>T14-004 | Entwürfe, Revisionen, veröffentlichte Fassung und Archivierung getrennt verwalten. |
| <a id="t14-005"></a>T14-005 | Quellen, Aktualität und geprüfte Metadaten pflegen. |
| <a id="t14-006"></a>T14-006 | Sicheren begrenzten Fragenimport und Export anbieten. |
| <a id="t14-007"></a>T14-007 | Qualitätsbewertung, Abdeckung und Inhaltsstatus anzeigen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t14-002"></a>T14-002 | Redaktionelle Formate mit passenden Lösungsverträgen abbilden. |

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t14-003"></a>T14-003 | Prüfung und Veröffentlichung unabhängig und versionsbezogen behandeln. |
| <a id="t14-008"></a>T14-008 | Lösungen, redaktionelle Rohdaten und Schreiboperationen schützen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-14).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T14-001](#t14-001) | Übersicht, Filter und aktuelle Revision bleiben nach Speichern und Wechsel sichtbar. |
| [T14-002](#t14-002) | Validierte Strukturen für 14 Typen. Medienformate bleiben von Veröffentlichung ausgeschlossen. |
| [T14-003](#t14-003) | Autor oder letzter Bearbeiter kann nicht selbst prüfen. Veröffentlichung setzt die Freigabe der genauen Fassung und Quelle voraus. |
| [T14-004](#t14-004) | Ein neuer Entwurf verändert die bestehende Veröffentlichung nicht. Archivierung folgt dem vorgesehenen Übergang. |
| [T14-005](#t14-005) | Validierung, Wiedervorlage und Quellenstatus sind entlang des Freigabepfads nutzbar. |
| [T14-006](#t14-006) | Vorschau, Konflikte, Formatprüfung und Export der aktuellen veröffentlichten Referenz sind geprüft. |
| [T14-007](#t14-007) | Abdeckungsmatrix verwendet tatsächliche Daten und publizierte Kategorien aus der richtigen Fassung. |
| [T14-008](#t14-008) | Öffentliche Projektionen enthalten weder Lösungen noch Editor- und Auditdetails. |
| <a id="t14-009"></a>T14-009 | Automatisierter Editor-Ablauf ist belegt. Medienauswertung und Veröffentlichung der vier Medienformate liegen nachgelagert. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Task 13 und bestehende versionierte Frage-, Kategorie- und Rollenmodelle.

## Abgrenzung zu späteren Aufgaben

Task 15 erstellt den Startpool. Die Match-Engine und Medienauswertung folgen später. 14 redaktionelle Verträge bedeuten keine 14 spielbaren Formate.

## Fortschreibung

**T19.2-C.1-E2E (9. Dezember 2026).** Der Inhaber beauftragt die automatisierte technische Spielabnahme mit den privaten Originalpaketen, echtem Test-Admin und Playwright in einer isolierten Datenbank. Die persönliche Inhaltsfreigabe in der Entwicklungsdatenbank ist eine eigene Entscheidung. [Autorisierter Nachtrag](sources/TASK_19_2_C_1_TECHNICAL_ACCEPTANCE.md)

**T19.2-C.1 (9. Dezember 2026).** Der Inhaber autorisiert für seine lokale Entwicklung einen explizit konfigurierten, 2FA-geschützten Solo-Redaktionsweg. Er verlangt Beleg-, Versions- und Kategorieprüfung, eine bewusste Sammelentscheidung, separate Veröffentlichung und transaktionales Audit. Die unabhängige Regel T14-003 gilt weiter für die reguläre Redaktion. [Verbindlicher Auftrag, Abschnitte 3–11](sources/TASK_19_2_C_1_WORK_ORDER.md)

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

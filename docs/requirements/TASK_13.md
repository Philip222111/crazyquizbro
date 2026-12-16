# Task 13 · Administrationspanel und Plattformverwaltung

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Administrativen Betrieb mit granularen serverseitigen Rechten, protokollierten Aktionen und einer eigenen Arbeitsoberfläche ermöglichen.

## Herkunft und offene Angaben

[ADMIN_PANEL.md](../ADMIN_PANEL.md), [ADMIN_PERMISSIONS.md](../ADMIN_PERMISSIONS.md), [ADMIN_SECURITY.md](../ADMIN_SECURITY.md), [ADMIN_API.md](../ADMIN_API.md), [ADMIN_TESTING.md](../ADMIN_TESTING.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Ursprüngliche Rollenmatrix und Pflichtaktionen, Pflichtumfang von Moderation/Ankündigungen, Aufbewahrungs- und Erstzugangsregeln, ursprüngliche 2FA- und Geräteabnahme.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t13-001"></a>T13-001 | Separaten administrativen Arbeitsbereich mit Navigation zu erlaubten Funktionen anbieten. |
| <a id="t13-003"></a>T13-003 | Konten suchen, Rollen und Status erlaubter Konten verwalten und Sitzungen widerrufen. |
| <a id="t13-005"></a>T13-005 | Kategorien administrativ pflegen. |
| <a id="t13-007"></a>T13-007 | Meldungen und Moderationsfälle verwalten. |
| <a id="t13-008"></a>T13-008 | Wartungsmodus, Features, Plattformstatus und Ankündigungen steuern. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t13-002"></a>T13-002 | Einzelberechtigungen pro administrativer Aktion durchsetzen. |
| <a id="t13-004"></a>T13-004 | Den letzten Administrator und gleichzeitige Rollentransitionen schützen. |
| <a id="t13-006"></a>T13-006 | Administrative Mutationen transaktional und datensparsam auditieren. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-13).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T13-001](#t13-001) | Sichtbare Ziele entsprechen der Sitzung. Öffentlicher Gast erhält keinen administrativen Zugriff. |
| [T13-002](#t13-002) | Spieler, Redaktion, Moderation und Administration erhalten nur die erlaubten Handlungen. |
| [T13-003](#t13-003) | Legitime Aktionen sind wirksam und unzulässige Selbst- oder Rollenänderungen blockiert. |
| [T13-004](#t13-004) | Konkurrierende Änderungen erhalten einen gültigen administrativen Zugang. |
| [T13-005](#t13-005) | Detail- und Schreibpfade prüfen Hierarchie und behalten referenzierte Daten sicher. |
| [T13-006](#t13-006) | Ausgeführte Aktion und Audit stimmen überein, Rollbacks hinterlassen keine Erfolgsaktion. |
| [T13-007](#t13-007) | Daten sind rollenabhängig sichtbar und der dokumentierte Fallstatus ist änderbar. |
| [T13-008](#t13-008) | Server setzt die vorgesehenen Regeln durch und zeigt die erlaubte öffentliche Projektion. |
| <a id="t13-009"></a>T13-009 | Autorisierter Erstzugang, Pflicht-2FA, Recovery, Speicherfristen und manuelle Abnahme sind ausstehend. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Authentifizierung, Sitzungswiderruf und Profile aus Tasks 11–12 sowie vorhandene Kategorie- und Fragenmodelle.

## Abgrenzung zu späteren Aufgaben

Task 14 übernimmt vollständige Fragenredaktion. Verpflichtende 2FA und andere Produktionsfreigaben sind als aktueller Betriebsblocker belegt. Ihre Einstufung im Originalauftrag ist unbekannt.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

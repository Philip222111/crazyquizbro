# Task 03 · Backend-Grundarchitektur und REST-API

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Eine typisierte, versionierte und abgesicherte REST-Grundlage für Systemstatus, Kategorien und internen Fragenzugriff schaffen.

## Herkunft und offene Angaben

[PROGRESS.md](../../PROGRESS.md), [API.md](../API.md), [BACKEND.md](../BACKEND.md), [ERROR_CODES.md](../ERROR_CODES.md), [ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Originale API-Liste, genaue Versions- und Paginierungsparameter, Sicherheits- und Lastgrenzen sowie vertragliche Pflichtfelder.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t03-002"></a>T03-002 | Version, Liveness und Readiness getrennt bereitstellen. |
| <a id="t03-003"></a>T03-003 | Kategorien über versionierte REST-API lesen. |
| <a id="t03-007"></a>T03-007 | Typisierten Web-API-Client mit Fehlerdarstellung einsetzen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t03-001"></a>T03-001 | Backend in klaren NestJS-Modulen aufbauen. |
| <a id="t03-006"></a>T03-006 | Einheitliche Fehlerhülle, Request-IDs und protokollierbare Serverzustände vorsehen. |

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t03-004"></a>T03-004 | Fragen intern lesen, redaktionelle Antworten vor öffentlichen Clients schützen. |
| <a id="t03-005"></a>T03-005 | Unzulässige Eingaben, Origin und übergrosse oder unvollständige Requests kontrolliert behandeln. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-03).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T03-001](#t03-001) | System-, Kategorien- und Datenbanklogik haben getrennte Module und Shared-Verträge. |
| [T03-002](#t03-002) | Routen differenzieren laufenden Prozess und Dienstbereitschaft. |
| [T03-003](#t03-003) | Baum, Filter, Pagination und kontrollierte Sortierung werden serverseitig geprüft. |
| [T03-004](#t03-004) | Öffentliches API-Inventar und Antwortmodelle legen keine internen Fragendaten offen. |
| [T03-005](#t03-005) | Validierung, CORS, Grenzen und Fehlerantworten greifen. Weiterleitungsheader vergeben keine Sonderrechte. |
| [T03-006](#t03-006) | Erfolgs- und Fehlerantworten tragen vereinbarte Hüllen und sichere Details. |
| [T03-007](#t03-007) | Browser ruft reale API ab und behandelt Verbindungsfehler. |
| <a id="t03-008"></a>T03-008 | Swagger zeigt vorgesehenen Vertrag ohne interne Fragenmodelle. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Tasks 01–02, Shared-Workspace und Datenbank.

## Abgrenzung zu späteren Aufgaben

Konten und Administration liegen in Tasks 11–14. Live-Spielsteuerung folgt ab Task 16.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

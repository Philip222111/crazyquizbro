# Task 02 · Datenbank und Datenmodelle

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Eine reproduzierbare PostgreSQL-Datenbasis mit versionierten Modellen und getrennten Entwicklungsdaten schaffen.

## Herkunft und offene Angaben

[PROGRESS.md](../../PROGRESS.md), [ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md), [DATABASE.md](../DATABASE.md), [DATA_MODEL.md](../DATA_MODEL.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Vollständiges ursprüngliches Sollmodell, alle Pflichtfelder und Kardinalitäten, gewünschte Plattformen, Daten- und Migrationsgrenzen.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t02-003"></a>T02-003 | Wiederholbaren Entwicklungsseed für den Wissenskatalog bereitstellen. |
| <a id="t02-005"></a>T02-005 | Datenbankbereitschaft über den Systempfad anzeigen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t02-001"></a>T02-001 | PostgreSQL mit Prisma und versionierten SQL-Migrationen betreiben. |
| <a id="t02-002"></a>T02-002 | Kategorien, Fragen und Antworten relational speichern. |

## Designanforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t02-004"></a>T02-004 | Entwicklungsdaten von produktiven Daten und Freigaben trennen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-02).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T02-001](#t02-001) | Leere isolierte Datenbank und Upgrade eines älteren Stands laufen durch. |
| [T02-002](#t02-002) | Fremdschlüssel, Eindeutigkeit und Schutz abhängiger Datensätze sind nachweisbar. |
| [T02-003](#t02-003) | Referenz-Seed liefert 24 Hauptkategorien, 72 Unterkategorien und 120 unterschiedliche markierte Entwürfe. Zweiter Seed erhält den Bestand. |
| [T02-004](#t02-004) | Dev-Befehle akzeptieren die vorgesehene Loopback-Datenbank und Seeds publizieren keine Antworten. |
| [T02-005](#t02-005) | Die echte Verbindung bestimmt den Readiness-Status. |
| <a id="t02-006"></a>T02-006 | Ein reproduzierbarer Ablauf führt zu geprüftem Migrationsstand und erwarteten Daten. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Workspace und Server aus Task 01.

## Abgrenzung zu späteren Aufgaben

Redaktionelle Freigabe und Laufzeitspiel folgen in Tasks 14–19. Tabellenzahlen sind historische Befunde und kein ursprünglicher Sollwert.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

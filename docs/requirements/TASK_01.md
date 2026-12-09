# Task 01 · Projektinitialisierung

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Ein reproduzierbares Projektfundament mit einer sichtbaren Webanwendung und einem erreichbaren Backend bereitstellen.

## Herkunft und offene Angaben

[PROGRESS.md](../../PROGRESS.md), [ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md), [README.md](../../README.md), [ARCHITECTURE.md](../../ARCHITECTURE.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Vollständiger Startauftrag, verbindliche Toolauswahl und Versionsvorgaben, UI-Detailvorgaben, Sollzahlen der ursprünglichen Abnahme und optionale Ziele.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t01-003"></a>T01-003 | Anwendung und Backend zentral für die Entwicklung starten. |
| <a id="t01-004"></a>T01-004 | Technische Startansicht übermittelt echte API-Systeminformationen. |
| <a id="t01-005"></a>T01-005 | API-Ausfall, Timeout und Wiederholung im Browser behandeln. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t01-001"></a>T01-001 | Gemeinsame Installation mit versioniertem Lockfile. |
| <a id="t01-002"></a>T01-002 | Frontend, Backend und Shared-Verträge im Workspace trennen. |

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t01-006"></a>T01-006 | Initiale Oberfläche auch auf schmalen Bildschirmen bedienbar halten. |

## Sicherheitsanforderungen und Datenschutz

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-01).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T01-001](#t01-001) | Frozen Install aus frischem Checkout erfolgreich. |
| [T01-002](#t01-002) | Alle drei Pakete bauen in der vorgesehenen Abfolge. |
| [T01-003](#t01-003) | Der lokale Start liefert erreichbare Web- und API-Instanzen. |
| [T01-004](#t01-004) | Browser zeigt Version und Verbindungsstatus aus dem Backend. |
| [T01-005](#t01-005) | Ausfall ist sichtbar und eine Wiederholung kann wieder erfolgreich sein. |
| [T01-006](#t01-006) | Systemansicht bei 360, 768 und 1'440 CSS-Pixeln ohne horizontalen Überlauf. |
| <a id="t01-007"></a>T01-007 | Build, Typprüfung, ESLint und Basistests sind ausführbar und protokolliert. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Leerer Ausgangscommit `03233e6` gemäss damaliger Abnahme.

## Abgrenzung zu späteren Aufgaben

Produktive Spielfunktionen, Datenbank und Echtzeit folgen in späteren Aufgaben. Der initiale Systemablauf dient der Verifikation.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

# Task 07 · Hauptnavigation und Seitenstruktur

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Desktop und Mobilgeräte erhalten verlässliche Navigation, direkte Routen und verständliche Zustände für geplante Seiten.

## Herkunft und offene Angaben

[NAVIGATION.md](../NAVIGATION.md), [ROUTING.md](../ROUTING.md), [APP_SHELL.md](../APP_SHELL.md), [PAGE_STRUCTURE.md](../PAGE_STRUCTURE.md), [ACCEPTANCE_07_1.md](../ACCEPTANCE_07_1.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Vollständige ursprüngliche Routenliste, Prioritäten der Navigation, Breakpoints, Verhalten geschützter oder geplanter Ziele und optionale Vorgaben.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t07-001"></a>T07-001 | Gemeinsame Anwendungsshell mit Desktop-Navigation, mobiler Navigation und Gaststatus bereitstellen. |
| <a id="t07-002"></a>T07-002 | Benannte Routen, direkten Aufruf und Browserhistorie unterstützen. |
| <a id="t07-003"></a>T07-003 | Bereits verfügbare und geplante Fachseiten verständlich kennzeichnen. |
| <a id="t07-004"></a>T07-004 | Einstellungen der Shell und technische Statusansichten bereitstellen. |
| <a id="t07-006"></a>T07-006 | Nicht gefundene und technische Fehlerzustände darstellen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t07-005"></a>T07-005 | Mobile Navigation und Tastaturfokus im Drawer absichern. |

## Sicherheitsanforderungen und Datenschutz

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-07).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T07-001](#t07-001) | Relevante Menüpunkte sind in den geprüften Ansichten erreichbar. |
| [T07-002](#t07-002) | Tiefe Links, Reload, Zurück und Vorwärts verhalten sich konsistent. |
| [T07-003](#t07-003) | Menü führt zu realen Funktionen oder klar gekennzeichneten Statusansichten. |
| [T07-004](#t07-004) | Die dokumentierten lokalen Anzeigepräferenzen bleiben bei Navigation und Reload erhalten. |
| [T07-005](#t07-005) | Öffnen, Escape, Fokuswiederherstellung und aktive Route werden geprüft. |
| [T07-006](#t07-006) | Unbekannter Pfad zeigt passende 404-Ansicht und einen nutzbaren Rückweg. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Designsystem aus Task 06 und Systemansicht aus Task 01.

## Abgrenzung zu späteren Aufgaben

Fachseiten können als vorbereitet erkennbar sein. Die vorgesehenen Spielfunktionen gehören in ihre späteren Aufgaben. Die damalige Zahl von 34 benannten Routen ist historischer Nachweis.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

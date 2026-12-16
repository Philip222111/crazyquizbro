# Task 09 · Interaktives Wissensuniversum

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Einen echten Wissenskatalog als navigierbare Galaxie mit zugänglichen Alternativen und persönlichen Themenpräferenzen erschliessen.

## Herkunft und offene Angaben

[KNOWLEDGE_UNIVERSE.md](../KNOWLEDGE_UNIVERSE.md), [GALAXY_LAYOUT.md](../GALAXY_LAYOUT.md), [KNOWLEDGE_SELECTION.md](../KNOWLEDGE_SELECTION.md), [KNOWLEDGE_PREFERENCES.md](../KNOWLEDGE_PREFERENCES.md), [PHASE_02_ACCEPTANCE.md](../PHASE_02_ACCEPTANCE.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Originale Zustands- und Bedienungsanforderungen, feste Weltstruktur und Layoutdetails, Grenzen für Favoriten/Loadouts und optionale Entdeckungsfunktionen.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t09-001"></a>T09-001 | Live-Katalog mit Wissensthemen und Kategoriepfaden laden. |
| <a id="t09-003"></a>T09-003 | Karten- und Listenansicht sowie Kategorie-Detailrouten anbieten. |
| <a id="t09-004"></a>T09-004 | Suche, Filter, Wissens-Kompass und Roulette anbieten. |
| <a id="t09-005"></a>T09-005 | Favoriten, Auswahl und Vergleich verwalten. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t09-002"></a>T09-002 | Interaktive Galaxie mit Zoom, Verschieben und sichtbarer Orientierung bereitstellen. |

## Sicherheitsanforderungen und Datenschutz

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-09).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T09-001](#t09-001) | Referenzdaten liefern 24 Welten und 72 Unterkategorien, Fehler und leere Auswahl werden dargestellt. |
| [T09-002](#t09-002) | Zeiger, Tastatur und Touch-Emulation können den Atlas bedienen. |
| [T09-003](#t09-003) | Darstellungswechsel und direkte Kategoriepfade bleiben navigierbar. |
| [T09-004](#t09-004) | Entdeckung verwendet vorhandene aktive Kategorien und reagiert auf die Auswahl. |
| [T09-005](#t09-005) | Lokale Gastpräferenzen bleiben erhalten, Kontopräferenzen werden über Task 12 angebunden. |
| <a id="t09-006"></a>T09-006 | Emulation, Tastatur und Browsernachweis sind vorhanden. Physische Geräte und assistive Handprüfung bleiben offen. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Kategorien aus Tasks 02–03, Designsystem und Routing aus Tasks 06–07, Dashboard aus Task 08.

## Abgrenzung zu späteren Aufgaben

Erspeicherte Fortschrittswerte, öffentliche Fragenaggregate, spätere strategische Wissensmechanik und serverseitige Kontosynchronisierung gehören zu separaten Anforderungen.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

# Task 08 · Persönliches Dashboard und Gaming-Startseite

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Die Startseite ermöglicht einen verständlichen Einstieg in Spielangebote, Wissenswelten und persönlichen Entwicklungsstand.

## Herkunft und offene Angaben

[DASHBOARD.md](../DASHBOARD.md), [DASHBOARD_COMPONENTS.md](../DASHBOARD_COMPONENTS.md), [DASHBOARD_DATA_CONTRACTS.md](../DASHBOARD_DATA_CONTRACTS.md), [PHASE_02_ACCEPTANCE.md](../PHASE_02_ACCEPTANCE.md), [PROGRESS.md](../../PROGRESS.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Originale Widget-Inventarliste, Pflicht- und Optionalumfang persönlicher Module, Layoutvarianten und verbindliche Performanceziele.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t08-002"></a>T08-002 | Spielmodusübersicht mit zutreffendem Status anzeigen. |
| <a id="t08-003"></a>T08-003 | Wissenswelten aus der echten API sichtbar machen. |
| <a id="t08-004"></a>T08-004 | Gastprofil und verfügbare persönliche Zustände darstellen. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t08-001"></a>T08-001 | Gaming-Startseite mit klarer Hierarchie und Hauptaktionen aufbauen. |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t08-005"></a>T08-005 | Persönliche Beispieldaten auf den Entwicklungsmodus begrenzen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-08).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T08-001](#t08-001) | Hero und zentrale Einstiege funktionieren auf Telefon, Tablet und Desktop. |
| [T08-002](#t08-002) | Karten verlinken vorhandene Funktionen und kennzeichnen geplante Möglichkeiten. |
| [T08-003](#t08-003) | Aktive Kategorien erscheinen mit Link ins Wissensuniversum. Leere und Fehlerzustände bleiben verständlich. |
| [T08-004](#t08-004) | Gast- und Kontozustand bleiben klar erkennbar. Die Kontodaten stammen aus der späteren Sitzungsintegration. |
| [T08-005](#t08-005) | Produktives Frontend enthält keine ausgedachten persönlichen Ergebnisse. |
| <a id="t08-006"></a>T08-006 | Browserabnahme ist belegt. Mobiler LCP im aktuellen Labor überschreitet den vorläufigen Zielwert. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Task 07, Designsystem und Live-Kategorie-API. Echte Kontoverknüpfung folgt aus Task 11.

## Abgrenzung zu späteren Aufgaben

Individuelle Community-Feeds, Ranked, XP und produktive Spielmodi sind späteren Tasks zugeordnet. Das Dashboard verwendet nur verfügbare Daten.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

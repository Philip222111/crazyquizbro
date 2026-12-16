# Task 10 · Responsivität, Animationen, Sounddesign und visuelle Qualitätsoptimierung

**Quellenstatus: teilweise dokumentiert.** Der vollständige ursprüngliche Hauptauftrag ist in den verfügbaren Quellen nicht enthalten. Die mit Kennung versehenen Punkte sind Rekonstruktionen aus Projektunterlagen. Ziel, Umfang und rekonstruierte Abnahmekriterien bleiben durch den Projektinhaber zu bestätigen. Der technische Nachweis in der Matrix gilt ausschliesslich für den bezeichneten Stand.

## Ursprüngliches Ziel · rekonstruiert

Bedienung und Medienwirkung der bestehenden Gaming-Oberflächen über verschiedene Geräte konsistent machen.

## Herkunft und offene Angaben

[PHASE_02_ACCEPTANCE.md](../PHASE_02_ACCEPTANCE.md), [RESPONSIVE_DESIGN.md](../RESPONSIVE_DESIGN.md), [MOTION_SYSTEM.md](../MOTION_SYSTEM.md), [AUDIO_SYSTEM.md](../AUDIO_SYSTEM.md), [PERFORMANCE_REPORT.md](../PERFORMANCE_REPORT.md). Die Roadmap benennt den Task, die Fachseiten und Berichte belegen Teilumfang und Verwendung. Informationen aus Code und Tests dienen dem Ist-Nachweis.

**Durch den Projektinhaber zu ergänzen:** Ursprüngliche Bewegungsvorgaben, konkrete Breakpoints, Soundkatalog, Mindestplattformen, verbindliche Accessibility- und Performancegrenzen.

## Funktionsanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t10-003"></a>T10-003 | Grafik- und Audioeinstellungen lokal speichern. |

## Optionale Anforderungen und Richtwerte

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Technische Anforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t10-004"></a>T10-004 | Wiederverwendbaren Audiodienst für lizenzierte oder eigene Signale bereitstellen. |

## Designanforderungen

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t10-001"></a>T10-001 | Shell, Dashboard und Wissensansichten über mehrere Viewports konsistent gestalten. |
| <a id="t10-002"></a>T10-002 | Bewegungssystem mit systemweiter und lokaler Bewegungsreduktion umsetzen. |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Rekonstruierte Anforderung |
| --- | --- |
| <a id="t10-005"></a>T10-005 | Testlabor und Audio-Demo auf Entwicklung begrenzen. |

## Abnahmekriterien und Prüfpflichten

Die folgenden beobachtbaren Kriterien sind Vorschläge zur Bestätigung. Ausführung und aktueller Status stehen in der [Anforderungsmatrix](REQUIREMENTS_MATRIX.md#task-10).

| Kennung | Rekonstruiertes Abnahmekriterium |
| --- | --- |
| [T10-001](#t10-001) | Browser-Matrix enthält Smartphone, Tablet und Desktop ohne blockierenden Überlauf. |
| [T10-002](#t10-002) | Reduced Motion reduziert Animationen und Tastaturfokus bleibt nutzbar. |
| [T10-003](#t10-003) | Werte bleiben nach Reload erhalten und können in der gemeinsamen Shell angepasst werden. |
| [T10-004](#t10-004) | Auslösung folgt Nutzerinteraktion und Einstellungen, verfügbare Browserfunktionen werden geprüft. |
| [T10-005](#t10-005) | Der Produktionsbuild bietet die Entwicklungsroute nicht an. |
| <a id="t10-006"></a>T10-006 | Labor und automatisierte Prüfungen sind dokumentiert. Physische Geräte, Screenreader, LCP-Ziel und INP-Felddaten bleiben offen. |

## Abgrenzung und Übergaben

Die verfügbaren Unterlagen belegen hierfür keinen eigenständigen ursprünglichen Anforderungsumfang. Die projektweiten Regeln gelten gemäss [Master-Anforderungen](MASTER_REQUIREMENTS.md).

## Abhängigkeiten

Tasks 06–09, gemeinsame Design- und Shell-Komponenten.

## Abgrenzung zu späteren Aufgaben

Autoritative Spielsounds werden durch Task 18 angebunden. Freigegebene Hintergrundmusik, Ambience und Feldmessungen folgen gesondert.

## Fortschreibung

Die Kennungen bleiben bei Bestätigung oder Korrektur erhalten. Fehlende Originale und Änderungen werden nach den [Dokumentationsregeln](README.md) nachgetragen.

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

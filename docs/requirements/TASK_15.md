# Task 15 · Initialer umfangreicher Fragenpool und Content-Infrastruktur

**Quellenstatus: vollständiger Originalauftrag archiviert.** Die folgenden Kurzfassungen ordnen den Originalauftrag nach Art. Der Originalwortlaut mit Bedingungen, Grenzen, Beispielen und Auftragsreihenfolge bleibt vollständig erhalten. [Originalauftrag](sources/TASK_15_ORIGINAL.md) · [Einzelpunkte und Nachweise](matrix/TASK_15_DETAIL.md)

## Ursprüngliches Ziel

Mindestens 2'400 eigenständige Quizfragen als fachlich nachvollziehbare, versionierte und sicher importierbare Inhalte über den vorhandenen Wissenskatalog erstellen.

## Abhängigkeiten

Tasks 12–14 und technische Zwischenabnahme 14.2. Bestehendes Kategorienmodell, Redaktion, Shared-Fragetypen und Import wiederverwenden.

## Tatsächliche Herkunft

Primärquelle ist der ursprüngliche Projektauftrag aus der Chat-Anlage. Die Herkunft jeder Zeile ist mit nummeriertem Originalabschnitt und Zeile angegeben. Sekundärquellen zeigen die tatsächliche Umsetzung und Abnahme. [Technische Abnahme](../ACCEPTANCE_TASK_15.md) · [Stabilisierung](../PROJECT_STABILIZATION_TASK_19_1.md)

## Ziel und Kontext

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-001"></a>T15-001 | Deine Rolle | MINDCLASH soll ein modernes, kompetitives Online-Multiplayer-Allgemeinwissensquiz mit strategischer Themenwahl, unterschiedlichen Spielmodi, individuellen Wissensprofilen und langfristiger Spielerprogression werden. | [Original §1, Z. 4](sources/TASK_15_ORIGINAL.md?plain=1#L4) |
| <a id="t15-002"></a>T15-002 | Repository und Ausgangslage | Entwicklungsgrundlage: | [Original §2, Z. 14](sources/TASK_15_ORIGINAL.md?plain=1#L14) |

## Funktionsanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-005"></a>T15-005 | Hauptziel | Erstelle einen umfangreichen initialen Fragenpool für MINDCLASH. | [Original §5, Z. 98](sources/TASK_15_ORIGINAL.md?plain=1#L98) |
| <a id="t15-006"></a>T15-006 | Zielumfang | Mindestens 2'400 neue eigenständige Fragen, 24 Welten, alle vorhandenen Unterkategorien und vier Stufen. Rund 100 je Welt und 25 je Stufe pro Welt sind Richtwerte. Referenzfall mit drei Unterkategorien rund 33–34 je Unterkategorie. | [Original §6, Z. 119](sources/TASK_15_ORIGINAL.md?plain=1#L119) |
| <a id="t15-008"></a>T15-008 | Wissenswelten | Verwende die tatsächlich vorhandenen Kategorie-IDs und stabilen Kategorie-Slugs. | [Original §8, Z. 171](sources/TASK_15_ORIGINAL.md?plain=1#L171) |
| <a id="t15-009"></a>T15-009 | Kategoriebezogene Inhaltsstrategie | Keine individuellen medizinischen Empfehlungen. | [Original §9, Z. 210](sources/TASK_15_ORIGINAL.md?plain=1#L210) |
| <a id="t15-010"></a>T15-010 | Schwierigkeitsstufen | Verwende die bestehenden Schwierigkeitsstufen: | [Original §10, Z. 316](sources/TASK_15_ORIGINAL.md?plain=1#L316) |
| <a id="t15-011"></a>T15-011 | Fragetypen | 14 redaktionelle Typen prüfen, Text- und Datenformate priorisieren und die Spielbarkeit getrennt ausweisen. Die Prozentverteilung ist eine Orientierung. Medien brauchen echte Dateien und Rechte. | [Original §11, Z. 361](sources/TASK_15_ORIGINAL.md?plain=1#L361) |
| <a id="t15-012"></a>T15-012 | Single-Choice-Qualitätsstandard | Bei passendem Vertrag grundsätzlich vier Optionen mit genau einer richtigen und plausiblen, eindeutig verschiedenen Ablenkern. Keine vorhersehbare Position der Lösung. | [Original §12, Z. 409](sources/TASK_15_ORIGINAL.md?plain=1#L409) |
| <a id="t15-013"></a>T15-013 | Multiple-Choice-Qualitätsstandard | Multiple-Choice-Fragen müssen eine eindeutig definierte Menge korrekter Antworten besitzen. | [Original §13, Z. 433](sources/TASK_15_ORIGINAL.md?plain=1#L433) |
| <a id="t15-014"></a>T15-014 | Freitextfragen | Implementiere die endgültige Auswertungslogik noch nicht. Diese gehört zur Quiz-Engine. | [Original §14, Z. 450](sources/TASK_15_ORIGINAL.md?plain=1#L450) |
| <a id="t15-015"></a>T15-015 | Numerische Fragen und Schätzfragen | Schätzfragen müssen einen fachlich begründeten Referenzwert besitzen. | [Original §15, Z. 471](sources/TASK_15_ORIGINAL.md?plain=1#L471) |
| <a id="t15-016"></a>T15-016 | Sortier- und Zuordnungsfragen | Sortierfragen müssen eine eindeutige Reihenfolge besitzen. | [Original §16, Z. 490](sources/TASK_15_ORIGINAL.md?plain=1#L490) |
| <a id="t15-017"></a>T15-017 | Frageformulierungen | Sämtliche initialen Fragen sollen in verständlichem Deutsch geschrieben werden. | [Original §17, Z. 514](sources/TASK_15_ORIGINAL.md?plain=1#L514) |
| <a id="t15-018"></a>T15-018 | Antworterklärungen | Die Erklärung soll: | [Original §18, Z. 539](sources/TASK_15_ORIGINAL.md?plain=1#L539) |
| <a id="t15-029"></a>T15-029 | Qualitätsbewertung | Verwende die bestehende Qualitätsbewertung aus Task 14. | [Original §29, Z. 827](sources/TASK_15_ORIGINAL.md?plain=1#L827) |
| <a id="t15-030"></a>T15-030 | Content Coverage Matrix | Abdeckungsmatrix zählt tatsächliche Daten entlang Kategorien, Stufen, Typen und redaktionellem Zustand. | [Original §30, Z. 851](sources/TASK_15_ORIGINAL.md?plain=1#L851) |
| <a id="t15-035"></a>T15-035 | Spielbereitschaft des Fragenpools | Entwürfe, geprüfte, publizierte und in Standardmatches geeignete Inhalte getrennt ausweisen. Der tatsächlich freigegebene Bestand ist derzeit leer. | [Original §35, Z. 961](sources/TASK_15_ORIGINAL.md?plain=1#L961) |

## Optionale Anforderungen und Richtwerte

| Kennung | Option, Bedingung oder Richtwert | Herkunft | Zugehörige Anforderung |
| --- | --- | --- | --- |
| <a id="t15-011-e1"></a>T15-011-e1 | Die prozentuale Fragetypverteilung ist eine redaktionelle Orientierung. | [Original §11, Z. 361](sources/TASK_15_ORIGINAL.md?plain=1#L361) | [T15-011](#t15-011) |
| <a id="t15-024-e1"></a>T15-024-e1 | Prüfsummen können für reproduzierbare Manifestvalidierung erfasst werden. | [Original §24, Z. 698](sources/TASK_15_ORIGINAL.md?plain=1#L698) | [T15-024](#t15-024) |

## Technische Anforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-003"></a>T15-003 | Vorherige Aufgaben überprüfen | Überprüfe insbesondere: | [Original §3, Z. 40](sources/TASK_15_ORIGINAL.md?plain=1#L40) |
| <a id="t15-004"></a>T15-004 | Arbeitsumgebung und Sicherheitsregeln | Verwende die aktuell vorhandene Projektarchitektur. | [Original §4, Z. 70](sources/TASK_15_ORIGINAL.md?plain=1#L70) |
| <a id="t15-023"></a>T15-023 | Content-Paket-Architektur | Einheitliche versionierte Pakete, bevorzugt nach Welt, kompatibel zum vorhandenen Import und mit stabilen Dateinamen. | [Original §23, Z. 668](sources/TASK_15_ORIGINAL.md?plain=1#L668) |
| <a id="t15-024"></a>T15-024 | Content-Manifeste | Manifest mit Versionen, Sprache, Paket, Kategorien, tatsächlichen Mengen, Formaten, Herkunft, Prüfstatus und Dateireferenzen. Prüfsummen sind optional. | [Original §24, Z. 698](sources/TASK_15_ORIGINAL.md?plain=1#L698) |
| <a id="t15-025"></a>T15-025 | Stabile Fragenkennungen | Diese Kennung soll: | [Original §25, Z. 721](sources/TASK_15_ORIGINAL.md?plain=1#L721) |
| <a id="t15-026"></a>T15-026 | Content-Validierung | Automatischer Validator für Schema, Pflichtwerte, Kategoriebeziehungen, IDs, Format, Lösungen, Erklärungen, Zeit, Quellen und Aktualität. | [Original §26, Z. 740](sources/TASK_15_ORIGINAL.md?plain=1#L740) |
| <a id="t15-027"></a>T15-027 | Validierungsberichte | Der Content-Validator soll einen verständlichen Bericht erzeugen. | [Original §27, Z. 773](sources/TASK_15_ORIGINAL.md?plain=1#L773) |
| <a id="t15-028"></a>T15-028 | Duplikaterkennung | Identische Kennungen, exakte und ähnliche Fragen sowie gleiche bzw. umgeordnete Antwortoptionen erkennen und transparent melden. | [Original §28, Z. 804](sources/TASK_15_ORIGINAL.md?plain=1#L804) |
| <a id="t15-031"></a>T15-031 | Content-Import | Verwende den bestehenden Fragenimport aus Task 14. | [Original §31, Z. 881](sources/TASK_15_ORIGINAL.md?plain=1#L881) |
| <a id="t15-032"></a>T15-032 | Import-Idempotenz | Wiederholungsimport legt keine Duplikate an. Inkompatible Revisionen und manuelle Bearbeitungen bleiben geschützt. | [Original §32, Z. 902](sources/TASK_15_ORIGINAL.md?plain=1#L902) |
| <a id="t15-034"></a>T15-034 | Herkunft der Fragen | Kennzeichne die tatsächliche Herkunft der Content-Pakete. | [Original §34, Z. 944](sources/TASK_15_ORIGINAL.md?plain=1#L944) |
| <a id="t15-036"></a>T15-036 | Vorbereitung für kompetitive Matches | Dokumentiere die späteren Anforderungen an die Fragenauswahl: | [Original §36, Z. 987](sources/TASK_15_ORIGINAL.md?plain=1#L987) |
| <a id="t15-042"></a>T15-042 | CLI-Befehle | Erstelle oder erweitere geeignete Repository-Befehle für den Content-Workflow. | [Original §42, Z. 1112](sources/TASK_15_ORIGINAL.md?plain=1#L1112) |

## Designanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-040"></a>T15-040 | Administrationsoberfläche | Verwende das bestehende Administrationspanel und die vorhandene Fragenverwaltung. | [Original §40, Z. 1071](sources/TASK_15_ORIGINAL.md?plain=1#L1071) |
| <a id="t15-041"></a>T15-041 | Wissensuniversum | Prüfe, ob der neue Fragenbestand sinnvoll mit dem vorhandenen Wissensuniversum verbunden werden kann. | [Original §41, Z. 1094](sources/TASK_15_ORIGINAL.md?plain=1#L1094) |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-007"></a>T15-007 | Vorhandenen Fragenbestand schützen | Überprüfe den tatsächlichen aktuellen Bestand. | [Original §7, Z. 149](sources/TASK_15_ORIGINAL.md?plain=1#L149) |
| <a id="t15-019"></a>T15-019 | Quellen und Faktenprüfung | Konkrete Quellen pro Tatsachenfrage oder formaler Lösungsnachweis. Vorschlag, Erreichbarkeit, gelesener Inhalt, tatsächlich bestätigter Sachverhalt und unabhängige Redaktion getrennt führen. | [Original §19, Z. 560](sources/TASK_15_ORIGINAL.md?plain=1#L560) |
| <a id="t15-020"></a>T15-020 | Zeitabhängige Fragen | Zeitabhängige Fragen mit Bezugspunkt und bei Bedarf Gültigkeitsende und Wiedervorlage verwalten. | [Original §20, Z. 600](sources/TASK_15_ORIGINAL.md?plain=1#L600) |
| <a id="t15-021"></a>T15-021 | Inhaltliche Integrität | Vermeide: | [Original §21, Z. 635](sources/TASK_15_ORIGINAL.md?plain=1#L635) |
| <a id="t15-022"></a>T15-022 | Urheberrecht | Verwende keine nicht lizenzierten Bild- oder Audiodateien. | [Original §22, Z. 654](sources/TASK_15_ORIGINAL.md?plain=1#L654) |
| <a id="t15-033"></a>T15-033 | Redaktioneller Workflow | Verwende das bestehende Statusmodell aus Task 14. | [Original §33, Z. 918](sources/TASK_15_ORIGINAL.md?plain=1#L918) |
| <a id="t15-037"></a>T15-037 | Schutz korrekter Antworten | Lösungen über keine öffentliche Projektion, keinen Client-Bundlepfad und keine unberechtigte API ausliefern. | [Original §37, Z. 1004](sources/TASK_15_ORIGINAL.md?plain=1#L1004) |
| <a id="t15-038"></a>T15-038 | Entwicklungs- und Produktionsdaten trennen | Unterscheide klar zwischen: | [Original §38, Z. 1025](sources/TASK_15_ORIGINAL.md?plain=1#L1025) |
| <a id="t15-050"></a>T15-050 | GitHub-Sicherung | Den vollständigen tatsächlichen Arbeitsstand auf GitHub sichern, Rückmeldung und CI prüfen. Die später dokumentierte Entscheidung verlangt für Lösungspakete ein autorisiertes privates Ziel. Der lokale Bestand ist gebündelt, der private Remote fehlt. | [Original §50, Z. 1372](sources/TASK_15_ORIGINAL.md?plain=1#L1372) |

## Abnahmekriterien und Prüfpflichten

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-039"></a>T15-039 | Performance | Validierung und Batch-Import messen. 344 Einträge sind geprüft, der geforderte Zielbestand von 2'400 fehlt für eine Vollmessung. | [Original §39, Z. 1042](sources/TASK_15_ORIGINAL.md?plain=1#L1042) |
| <a id="t15-043"></a>T15-043 | Reihenfolge der Content-Erstellung | Erstelle zunächst ein vollständiges Referenzpaket für eine Wissenswelt. | [Original §43, Z. 1138](sources/TASK_15_ORIGINAL.md?plain=1#L1138) |
| <a id="t15-044"></a>T15-044 | Automatisierte Tests | Ergänze gezielte Tests für die neue Content-Infrastruktur. | [Original §44, Z. 1199](sources/TASK_15_ORIGINAL.md?plain=1#L1199) |
| <a id="t15-045"></a>T15-045 | Datenbanktests | Verwende eine isolierte Testdatenbank. | [Original §45, Z. 1232](sources/TASK_15_ORIGINAL.md?plain=1#L1232) |
| <a id="t15-046"></a>T15-046 | Browser- und Administrationstests | Überprüfe die vorhandene Fragenverwaltung anhand des neuen Content-Workflows. | [Original §46, Z. 1253](sources/TASK_15_ORIGINAL.md?plain=1#L1253) |
| <a id="t15-047"></a>T15-047 | Regressionstests | Führe die tatsächlich vorhandenen Projektprüfungen aus. | [Original §47, Z. 1273](sources/TASK_15_ORIGINAL.md?plain=1#L1273) |
| <a id="t15-048"></a>T15-048 | Continuous Integration | Die CI soll mindestens erkennen: | [Original §48, Z. 1305](sources/TASK_15_ORIGINAL.md?plain=1#L1305) |
| <a id="t15-049"></a>T15-049 | Dokumentation | Erstelle beziehungsweise aktualisiere folgende Dokumentation entsprechend der vorhandenen Projektstruktur: | [Original §49, Z. 1324](sources/TASK_15_ORIGINAL.md?plain=1#L1324) |
| <a id="t15-051"></a>T15-051 | Abnahmekriterien | Verbindliche Abnahme nach einzeln nummerierten Kriterien. Die vollständige Publikation aller 2'400 ist kein pauschales Kriterium. | [Original §51, Z. 1423](sources/TASK_15_ORIGINAL.md?plain=1#L1423) |
| <a id="t15-053"></a>T15-053 | Abschlussbericht | Erstelle nach Beendigung einen vollständigen technischen Abschlussbericht. | [Original §53, Z. 1483](sources/TASK_15_ORIGINAL.md?plain=1#L1483) |
| <a id="t15-054"></a>T15-054 | Abschlussanweisung | Erstelle den initialen Fragenpool tatsächlich und nicht lediglich eine Beschreibung, wie dieser später erstellt werden könnte. | [Original §54, Z. 1567](sources/TASK_15_ORIGINAL.md?plain=1#L1567) |

## Abgrenzung und Übergaben

§52 und §11 verlagern die vollständige Medien-/Fragetypauswertung in spätere Tasks. Technische Pack-Abnahme setzt laut §51 keine Publikation aller 2'400 voraus. Entwicklungsfixtures bleiben getrennt.

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t15-052"></a>T15-052 | Nicht Bestandteil dieser Aufgabe | Implementiere noch nicht: | [Original §52, Z. 1461](sources/TASK_15_ORIGINAL.md?plain=1#L1461) |

## Verbindliche Einzelkriterien aus Abschnitt 51

Die Formulierungen stammen aus dem Originalauftrag. Die Links führen zum funktionalen Abschnitt. Die zentrale Matrix enthält Implementierung, Tests und Status je Kriterium.

| Kennung | Originalkriterium | Herkunft | Fachanforderung |
| --- | --- | --- | --- |
| <a id="t15-051-001"></a>T15-051.001 | Vorhandener Repository-Stand überprüft wurde. | [§51 · Z. 1427](sources/TASK_15_ORIGINAL.md?plain=1#L1427) | [T15-003](#t15-003) |
| <a id="t15-051-002"></a>T15-051.002 | Bestehende Fragenarchitektur verwendet wird. | [§51 · Z. 1428](sources/TASK_15_ORIGINAL.md?plain=1#L1428) | [T15-023](#t15-023) |
| <a id="t15-051-003"></a>T15-051.003 | Alle 24 Wissenswelten berücksichtigt werden. | [§51 · Z. 1429](sources/TASK_15_ORIGINAL.md?plain=1#L1429) | [T15-008](#t15-008) |
| <a id="t15-051-004"></a>T15-051.004 | Sämtliche vorhandenen Unterkategorien abgedeckt werden. | [§51 · Z. 1430](sources/TASK_15_ORIGINAL.md?plain=1#L1430) | [T15-008](#t15-008) |
| <a id="t15-051-005"></a>T15-051.005 | Vier Schwierigkeitsstufen vertreten sind. | [§51 · Z. 1431](sources/TASK_15_ORIGINAL.md?plain=1#L1431) | [T15-010](#t15-010) |
| <a id="t15-051-006"></a>T15-051.006 | Der angestrebte Bestand von mindestens 2'400 eigenständigen neuen Fragen tatsächlich vorhanden ist. | [§51 · Z. 1432](sources/TASK_15_ORIGINAL.md?plain=1#L1432) | [T15-006](#t15-006) |
| <a id="t15-051-007"></a>T15-051.007 | Content-Pakete einheitlich strukturiert sind. | [§51 · Z. 1433](sources/TASK_15_ORIGINAL.md?plain=1#L1433) | [T15-023](#t15-023) |
| <a id="t15-051-008"></a>T15-051.008 | Jede Frage eine stabile Kennung besitzt. | [§51 · Z. 1434](sources/TASK_15_ORIGINAL.md?plain=1#L1434) | [T15-025](#t15-025) |
| <a id="t15-051-009"></a>T15-051.009 | Antwortdefinitionen vollständig sind. | [§51 · Z. 1435](sources/TASK_15_ORIGINAL.md?plain=1#L1435) | [T15-026](#t15-026) |
| <a id="t15-051-010"></a>T15-051.010 | Antworterklärungen vorhanden sind. | [§51 · Z. 1436](sources/TASK_15_ORIGINAL.md?plain=1#L1436) | [T15-018](#t15-018) |
| <a id="t15-051-011"></a>T15-051.011 | Quelleninformationen beziehungsweise nachvollziehbare Lösungsnachweise vorhanden sind. | [§51 · Z. 1437](sources/TASK_15_ORIGINAL.md?plain=1#L1437) | [T15-019](#t15-019) |
| <a id="t15-051-012"></a>T15-051.012 | Ungeprüfte Fakten korrekt gekennzeichnet sind. | [§51 · Z. 1438](sources/TASK_15_ORIGINAL.md?plain=1#L1438) | [T15-019](#t15-019) |
| <a id="t15-051-013"></a>T15-051.013 | Keine bekannten blockierenden Strukturfehler vorhanden sind. | [§51 · Z. 1439](sources/TASK_15_ORIGINAL.md?plain=1#L1439) | [T15-026](#t15-026) |
| <a id="t15-051-014"></a>T15-051.014 | Keine identischen Fragenkennungen vorhanden sind. | [§51 · Z. 1440](sources/TASK_15_ORIGINAL.md?plain=1#L1440) | [T15-028](#t15-028) |
| <a id="t15-051-015"></a>T15-051.015 | Keine bekannten exakten Inhaltsduplikate vorhanden sind. | [§51 · Z. 1441](sources/TASK_15_ORIGINAL.md?plain=1#L1441) | [T15-028](#t15-028) |
| <a id="t15-051-016"></a>T15-051.016 | Der Content-Validator funktioniert. | [§51 · Z. 1442](sources/TASK_15_ORIGINAL.md?plain=1#L1442) | [T15-026](#t15-026) |
| <a id="t15-051-017"></a>T15-051.017 | Die Importvorschau funktioniert. | [§51 · Z. 1443](sources/TASK_15_ORIGINAL.md?plain=1#L1443) | [T15-031](#t15-031) |
| <a id="t15-051-018"></a>T15-051.018 | Der Import reproduzierbar funktioniert. | [§51 · Z. 1444](sources/TASK_15_ORIGINAL.md?plain=1#L1444) | [T15-031](#t15-031) |
| <a id="t15-051-019"></a>T15-051.019 | Wiederholte Importe keine Duplikate erzeugen. | [§51 · Z. 1445](sources/TASK_15_ORIGINAL.md?plain=1#L1445) | [T15-032](#t15-032) |
| <a id="t15-051-020"></a>T15-051.020 | Bestehende Fragenrevisionen geschützt bleiben. | [§51 · Z. 1446](sources/TASK_15_ORIGINAL.md?plain=1#L1446) | [T15-032](#t15-032) |
| <a id="t15-051-021"></a>T15-051.021 | Die Abdeckungsmatrix tatsächliche Daten verwendet. | [§51 · Z. 1447](sources/TASK_15_ORIGINAL.md?plain=1#L1447) | [T15-030](#t15-030) |
| <a id="t15-051-022"></a>T15-051.022 | Redaktionelle Freigaberegeln eingehalten werden. | [§51 · Z. 1448](sources/TASK_15_ORIGINAL.md?plain=1#L1448) | [T15-033](#t15-033) |
| <a id="t15-051-023"></a>T15-051.023 | Korrekte Antworten nicht öffentlich verfügbar sind. | [§51 · Z. 1449](sources/TASK_15_ORIGINAL.md?plain=1#L1449) | [T15-037](#t15-037) |
| <a id="t15-051-024"></a>T15-051.024 | Bestehende Funktionen weiterhin funktionieren. | [§51 · Z. 1450](sources/TASK_15_ORIGINAL.md?plain=1#L1450) | [T15-047](#t15-047) |
| <a id="t15-051-025"></a>T15-051.025 | Relevante Tests erfolgreich sind. | [§51 · Z. 1451](sources/TASK_15_ORIGINAL.md?plain=1#L1451) | [T15-044](#t15-044) |
| <a id="t15-051-026"></a>T15-051.026 | Blockierte Prüfungen korrekt dokumentiert sind. | [§51 · Z. 1452](sources/TASK_15_ORIGINAL.md?plain=1#L1452) | [T15-048](#t15-048) |
| <a id="t15-051-027"></a>T15-051.027 | Der vollständige tatsächlich erstellte Bestand auf GitHub gesichert wurde. | [§51 · Z. 1453](sources/TASK_15_ORIGINAL.md?plain=1#L1453) | [T15-050](#t15-050) |

## Tatsächliche Freigabegrenzen am Prüfbasisstand

344 strukturell validierte private Entwürfe, 2'056 fehlen zum Soll. 0 redaktionell freigegebene oder publizierte Fragen. Die autorisierte private GitHub-Adresse fehlt. 344 Entwürfe sind lokal versioniert und gesichert.

[Abnahmematrix](REQUIREMENTS_MATRIX.md#task-15)

## Ergänzung aus Task 19.2-D

Die Content-Infrastruktur verwaltet mindestens 2’400 eigenständige Fragen in 24 Wissenswelten und 14’400 fachlich gleichwertige Sprachversionen. Das Ziel umfasst vier Schwierigkeitsstufen und nachvollziehbare Herkunft je Frage. Übersetzungen, technische Fixtures und Folgerevisionen erhöhen die Anzahl eigenständiger Fragen nicht. [Hauptauftrag](sources/TASK_19_2_D_WORK_ORDER.md) · [Sprachumfang](sources/TASK_19_2_D_SIX_LANGUAGES.md)

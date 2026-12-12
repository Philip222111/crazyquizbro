# Task 17 · Dynamisches Punktesystem und kompetitive Bewertungsarchitektur

**Quellenstatus: vollständiger Originalauftrag archiviert.** Die folgenden Kurzfassungen ordnen den Originalauftrag nach Art. Der Originalwortlaut mit Bedingungen, Grenzen, Beispielen und Auftragsreihenfolge bleibt vollständig erhalten. [Originalauftrag](sources/TASK_17_ORIGINAL.md) · [Einzelpunkte und Nachweise](matrix/TASK_17_DETAIL.md)

## Ursprüngliches Ziel

Serverseitiges, versioniertes und faires Scoring mit nachvollziehbaren Rundenbelegen, idempotenter Persistenz und einer stabilen Rangfolge implementieren.

## Abhängigkeiten

Autoritative Task-16-Engine, fixierte Revisionen, Datenbankuhr, gespeicherte Antworten und Transaktionen. Reguläre Spielbarkeit hängt auch am Task-15-Pool.

## Tatsächliche Herkunft

Primärquelle ist der ursprüngliche Projektauftrag aus der Chat-Anlage. Die Herkunft jeder Zeile ist mit nummeriertem Originalabschnitt und Zeile angegeben. Sekundärquellen zeigen die tatsächliche Umsetzung und Abnahme. [Technische Abnahme](../ACCEPTANCE_TASK_17.md) · [Stabilisierung](../PROJECT_STABILIZATION_TASK_19_1.md)

## Ziel und Kontext

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-001"></a>T17-001 | Deine Rolle | Entwickle ein vollständig serverseitiges, deterministisches, nachvollziehbares und erweiterbares Punktesystem. | [Original §1, Z. 4](sources/TASK_17_ORIGINAL.md?plain=1#L4) |
| <a id="t17-002"></a>T17-002 | Repository | Verwende den tatsächlich aktuellsten integrierten Entwicklungsstand. | [Original §2, Z. 14](sources/TASK_17_ORIGINAL.md?plain=1#L14) |

## Funktionsanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-008"></a>T17-008 | Basispunktesystem | Versionierte Standardbasis für EASY, MEDIUM, HARD und EXPERT mit 100, 150, 225 und 300 Punkten. Falsch, Timeout oder ungültige Eingabe ergeben null. | [Original §8, Z. 171](sources/TASK_17_ORIGINAL.md?plain=1#L171) |
| <a id="t17-009"></a>T17-009 | Schwierigkeitsbewertung | Ausschliesslich die Schwierigkeit der festgehaltenen veröffentlichten Fragenrevision verwenden. | [Original §9, Z. 198](sources/TASK_17_ORIGINAL.md?plain=1#L198) |
| <a id="t17-010"></a>T17-010 | Geschwindigkeitsbonus | Speed-Bonus bei korrekter Antwort. Basis × 0,35 × Anteil verbleibender autoritativer Zeit, abgerundet und auf 0–35 % begrenzt. | [Original §10, Z. 210](sources/TASK_17_ORIGINAL.md?plain=1#L210) |
| <a id="t17-012"></a>T17-012 | Combo-System | Combo durch aufeinanderfolgende richtige Antworten erhöhen, klare Schwellen und Obergrenze. | [Original §12, Z. 257](sources/TASK_17_ORIGINAL.md?plain=1#L257) |
| <a id="t17-013"></a>T17-013 | Combo-Berechnung | Combo-Zuschlag auf die Basispunkte, separat abgerundet. Rundenscore addiert Basis, Speed und Combo. | [Original §13, Z. 284](sources/TASK_17_ORIGINAL.md?plain=1#L284) |
| <a id="t17-014"></a>T17-014 | Combo-Reset | Falsche Antwort und Timeout setzen die aktive Combo zurück. Bereits verbuchte Punkte und höchste Combo bleiben historisch nachvollziehbar. | [Original §14, Z. 312](sources/TASK_17_ORIGINAL.md?plain=1#L312) |
| <a id="t17-015"></a>T17-015 | Streak-Verwaltung | Unterscheide verschiedene Streak-Werte: | [Original §15, Z. 330](sources/TASK_17_ORIGINAL.md?plain=1#L330) |
| <a id="t17-016"></a>T17-016 | Kreative Combo-Stufen | Benannte Combo-Meilensteine als versionierte technische Kennungen für die spätere Oberfläche bereitstellen. | [Original §16, Z. 345](sources/TASK_17_ORIGINAL.md?plain=1#L345) |
| <a id="t17-017"></a>T17-017 | Perfect-Match-Bonus | Regulärer vollständig korrekter Abschluss ab fünf Fragen. Einmalig 10 % der Basispunktesumme, keine erneute Multiplikation der Bonuspunkte. | [Original §17, Z. 365](sources/TASK_17_ORIGINAL.md?plain=1#L365) |
| <a id="t17-025"></a>T17-025 | Score Breakdown | Detaillierte, erklärte und persistierbare Rundenbelege zu Schwierigkeiten und Punkten ausgeben. | [Original §25, Z. 558](sources/TASK_17_ORIGINAL.md?plain=1#L558) |
| <a id="t17-026"></a>T17-026 | Punkteübersicht nach dem Match | Erstelle einen typisierten serverseitigen Match-Score-Vertrag. | [Original §26, Z. 585](sources/TASK_17_ORIGINAL.md?plain=1#L585) |
| <a id="t17-027"></a>T17-027 | Genauigkeitsberechnung | Verwende eine konsistente Genauigkeitsberechnung: | [Original §27, Z. 612](sources/TASK_17_ORIGINAL.md?plain=1#L612) |
| <a id="t17-028"></a>T17-028 | Matchrangfolge | Rang nach Punkten, korrekten Antworten, weniger Timeouts und kürzerer autoritativer Antwortzeit bei korrekten Antworten. Exakte Gleichstände teilen den Rang. | [Original §28, Z. 626](sources/TASK_17_ORIGINAL.md?plain=1#L626) |
| <a id="t17-029"></a>T17-029 | Matchgewinner | Bereite eine neutrale serverseitige Gewinnerermittlung für den Standard-Referenzmatch vor. | [Original §29, Z. 648](sources/TASK_17_ORIGINAL.md?plain=1#L648) |

## Optionale Anforderungen und Richtwerte

| Kennung | Option, Bedingung oder Richtwert | Herkunft | Zugehörige Anforderung |
| --- | --- | --- | --- |
| <a id="t17-043-e1"></a>T17-043-e1 | Die Modell-Spieler illustrieren das Vorgehen der reproduzierbaren Simulation. | [Original §43, Z. 933](sources/TASK_17_ORIGINAL.md?plain=1#L933) | [T17-043](#t17-043) |

## Technische Anforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-003"></a>T17-003 | Vorherige Aufgaben überprüfen | Verwende die tatsächlich vorhandenen Dokumente und Dateipfade. | [Original §3, Z. 28](sources/TASK_17_ORIGINAL.md?plain=1#L28) |
| <a id="t17-004"></a>T17-004 | Arbeitsumgebung | Verwende die vorhandene technische Architektur: | [Original §4, Z. 74](sources/TASK_17_ORIGINAL.md?plain=1#L74) |
| <a id="t17-005"></a>T17-005 | Hauptziel | Entwickle eine zentrale Scoring Engine mit folgenden Funktionen: | [Original §5, Z. 104](sources/TASK_17_ORIGINAL.md?plain=1#L104) |
| <a id="t17-006"></a>T17-006 | Grundprinzipien des Balancings | Grundprinzipien des Balancings | [Original §6, Z. 126](sources/TASK_17_ORIGINAL.md?plain=1#L126) |
| <a id="t17-007"></a>T17-007 | Modulstruktur | Passe die tatsächliche Struktur an die vorhandenen Projektkonventionen an. | [Original §7, Z. 141](sources/TASK_17_ORIGINAL.md?plain=1#L141) |
| <a id="t17-020"></a>T17-020 | Begrenzung von Multiplikatoren | Verhindere unkontrollierte Kombinationen von Boni. | [Original §20, Z. 432](sources/TASK_17_ORIGINAL.md?plain=1#L432) |
| <a id="t17-021"></a>T17-021 | Deterministische Berechnung | Die Scoring Engine muss bei identischen Eingaben immer dasselbe Ergebnis liefern. | [Original §21, Z. 450](sources/TASK_17_ORIGINAL.md?plain=1#L450) |
| <a id="t17-022"></a>T17-022 | Ganzzahlberechnungen | Verwende eine konsistente Strategie für Ganzzahlberechnungen. | [Original §22, Z. 470](sources/TASK_17_ORIGINAL.md?plain=1#L470) |
| <a id="t17-023"></a>T17-023 | Bewertungsstrategien | STANDARD mit Basis, Speed, Combo und Perfect. PURE_ACCURACY vergibt ausschliesslich schwierigkeitsabhängige Basispunkte für richtige Antworten. | [Original §23, Z. 500](sources/TASK_17_ORIGINAL.md?plain=1#L500) |
| <a id="t17-024"></a>T17-024 | Versionierung der Bewertungsregeln | Regelsatzversion pro Match fixieren. Neue Fassungen dürfen historische Bewertungen nicht ändern. | [Original §24, Z. 538](sources/TASK_17_ORIGINAL.md?plain=1#L538) |
| <a id="t17-031"></a>T17-031 | Persistenz | Prüfe zunächst, welche Match-, Answer-, Round- und Result-Modelle bereits vorhanden sind. | [Original §31, Z. 683](sources/TASK_17_ORIGINAL.md?plain=1#L683) |
| <a id="t17-032"></a>T17-032 | Punkte-Ledger | Ergebnis und Buchungen auditierbar machen. Die Implementierung verwendet persistierte Rundenbelege und Endresultate. | [Original §32, Z. 706](sources/TASK_17_ORIGINAL.md?plain=1#L706) |
| <a id="t17-033"></a>T17-033 | Idempotente Punktevergabe | Verhindere insbesondere: | [Original §33, Z. 726](sources/TASK_17_ORIGINAL.md?plain=1#L726) |
| <a id="t17-034"></a>T17-034 | Transaktionssicherheit | Antwortauswertung, Punktevergabe, Combo-Fortschritt und relevanter Matchzustand müssen konsistent gespeichert werden. | [Original §34, Z. 742](sources/TASK_17_ORIGINAL.md?plain=1#L742) |
| <a id="t17-035"></a>T17-035 | Punkte-Rekonstruktion | Implementiere eine nachvollziehbare Möglichkeit, eine gespeicherte Matchpunktzahl anhand ihrer bewerteten Runden und Boni zu überprüfen. | [Original §35, Z. 757](sources/TASK_17_ORIGINAL.md?plain=1#L757) |
| <a id="t17-037"></a>T17-037 | Echtzeitereignisse | Ergänze die bestehende Game-Event-Architektur. | [Original §37, Z. 788](sources/TASK_17_ORIGINAL.md?plain=1#L788) |
| <a id="t17-039"></a>T17-039 | Shared-Verträge | Ergänze geeignete typisierte öffentliche Bewertungsverträge im bestehenden Shared-Package. | [Original §39, Z. 833](sources/TASK_17_ORIGINAL.md?plain=1#L833) |
| <a id="t17-040"></a>T17-040 | API-Integration | Verwende bestehende Autorisierung, Fehlerverträge und öffentliche Projektionen. | [Original §40, Z. 857](sources/TASK_17_ORIGINAL.md?plain=1#L857) |

## Designanforderungen

Der Originalauftrag weist hierfür keine eigenen Abschnitte aus. Einzelbedingungen und Beispiele sind an den jeweiligen Fachabschnitten nachgewiesen.

## Sicherheitsanforderungen und Datenschutz

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-011"></a>T17-011 | Zeitliche Fairness | Der Geschwindigkeitsbonus darf nicht auf folgenden Informationen beruhen: | [Original §11, Z. 237](sources/TASK_17_ORIGINAL.md?plain=1#L237) |
| <a id="t17-036"></a>T17-036 | Punkte-Korrekturen | Spätere Korrekturpfade konzeptionell vorsehen und historisch bestätigte Punkte vor gewöhnlichen Änderungen schützen. | [Original §36, Z. 776](sources/TASK_17_ORIGINAL.md?plain=1#L776) |
| <a id="t17-038"></a>T17-038 | Schutz vor vorzeitigen Lösungshinweisen | Vor Rundenschluss weder Punkte, Combo noch andere indirekte Lösungshinweise ausliefern. | [Original §38, Z. 816](sources/TASK_17_ORIGINAL.md?plain=1#L816) |

## Abnahmekriterien und Prüfpflichten

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-042"></a>T17-042 | Technisches Scoring-Testlabor | Erstelle bei Bedarf eine kleine entwicklungsinterne Scoring-Testumgebung. | [Original §42, Z. 907](sources/TASK_17_ORIGINAL.md?plain=1#L907) |
| <a id="t17-043"></a>T17-043 | Balancing-Simulationen | Sechs dokumentierte Spielerprofile deterministisch über reproduzierbare Matchfolgen und beide Strategien vergleichen. | [Original §43, Z. 933](sources/TASK_17_ORIGINAL.md?plain=1#L933) |
| <a id="t17-044"></a>T17-044 | Balancing-Auswertung | Überprüfe insbesondere, dass schnelle Zufallsantworten nicht systematisch präzise Wissensleistung dominieren. | [Original §44, Z. 979](sources/TASK_17_ORIGINAL.md?plain=1#L979) |
| <a id="t17-045"></a>T17-045 | Unit-Tests der Basispunkte | Unit-Tests der Basispunkte | [Original §45, Z. 1001](sources/TASK_17_ORIGINAL.md?plain=1#L1001) |
| <a id="t17-046"></a>T17-046 | Unit-Tests der Geschwindigkeitsboni | Verspätete Antworten dürfen durch die Scoring Engine nicht nachträglich gültig gemacht werden. | [Original §46, Z. 1016](sources/TASK_17_ORIGINAL.md?plain=1#L1016) |
| <a id="t17-047"></a>T17-047 | Unit-Tests des Combo-Systems | Unit-Tests des Combo-Systems | [Original §47, Z. 1037](sources/TASK_17_ORIGINAL.md?plain=1#L1037) |
| <a id="t17-048"></a>T17-048 | Unit-Tests des Perfect-Match-Bonus | Unit-Tests des Perfect-Match-Bonus | [Original §48, Z. 1056](sources/TASK_17_ORIGINAL.md?plain=1#L1056) |
| <a id="t17-049"></a>T17-049 | Unit-Tests der Gesamtbewertung | Unit-Tests der Gesamtbewertung | [Original §49, Z. 1071](sources/TASK_17_ORIGINAL.md?plain=1#L1071) |
| <a id="t17-050"></a>T17-050 | Rangfolgetests | Rangfolgetests | [Original §50, Z. 1086](sources/TASK_17_ORIGINAL.md?plain=1#L1086) |
| <a id="t17-051"></a>T17-051 | Datenbank-Integrationstests | Verwende bestehende Game-Engine-Fixtures. | [Original §51, Z. 1101](sources/TASK_17_ORIGINAL.md?plain=1#L1101) |
| <a id="t17-052"></a>T17-052 | Parallelitäts- und Recovery-Tests | Nach jedem Test müssen die gespeicherten Punkte und Matchzustände konsistent sein. | [Original §52, Z. 1120](sources/TASK_17_ORIGINAL.md?plain=1#L1120) |
| <a id="t17-053"></a>T17-053 | Sicherheitsprüfungen | Alle unzulässigen Manipulationsversuche müssen zuverlässig abgewehrt werden. | [Original §53, Z. 1135](sources/TASK_17_ORIGINAL.md?plain=1#L1135) |
| <a id="t17-054"></a>T17-054 | Vollständige Matchsimulationen | Erstelle mehrere vollständige Matchsimulationen auf Basis der bestehenden Game Engine. | [Original §54, Z. 1151](sources/TASK_17_ORIGINAL.md?plain=1#L1151) |
| <a id="t17-055"></a>T17-055 | Performance-Prüfung | Berücksichtige: | [Original §55, Z. 1187](sources/TASK_17_ORIGINAL.md?plain=1#L1187) |
| <a id="t17-056"></a>T17-056 | Regressionstests | Führe die tatsächlich vorhandenen Projektprüfungen aus. | [Original §56, Z. 1210](sources/TASK_17_ORIGINAL.md?plain=1#L1210) |
| <a id="t17-057"></a>T17-057 | Continuous Integration | Vorhandene CI erweitern bzw. lokal belegen und externe Abweichung dokumentieren. Die spätere Actions-Pause bleibt im Nachweis getrennt. | [Original §57, Z. 1244](sources/TASK_17_ORIGINAL.md?plain=1#L1244) |
| <a id="t17-058"></a>T17-058 | Dokumentation | Erstelle beziehungsweise aktualisiere: | [Original §58, Z. 1266](sources/TASK_17_ORIGINAL.md?plain=1#L1266) |
| <a id="t17-060"></a>T17-060 | GitHub-Sicherung | Sichere regelmässig sinnvolle Entwicklungszwischenstände. | [Original §60, Z. 1374](sources/TASK_17_ORIGINAL.md?plain=1#L1374) |
| <a id="t17-061"></a>T17-061 | Verbindliche Abnahmekriterien | Verbindliche Abnahme anhand der einzeln verknüpften Originalkriterien. | [Original §61, Z. 1427](sources/TASK_17_ORIGINAL.md?plain=1#L1427) |
| <a id="t17-063"></a>T17-063 | Abschlussbericht | Erstelle einen vollständigen technischen Abschlussbericht. | [Original §63, Z. 1487](sources/TASK_17_ORIGINAL.md?plain=1#L1487) |
| <a id="t17-064"></a>T17-064 | Projektfortschritt | Projektfortschritt | [Original §64, Z. 1566](sources/TASK_17_ORIGINAL.md?plain=1#L1566) |
| <a id="t17-065"></a>T17-065 | Abschlussanweisung | Erstelle tatsächlichen funktionsfähigen Quellcode und automatisierte Tests. | [Original §65, Z. 1580](sources/TASK_17_ORIGINAL.md?plain=1#L1580) |

## Abgrenzung und Übergaben

§59 und §62 übergeben Match-UI, Training, ausführlichen Matchabschluss, Ranked, XP, strategische Modifikatoren und Erweiterungsmodi an spätere Tasks. STANDARD enthält keinen Aufholbonus.

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t17-018"></a>T17-018 | Comeback-Mechanik | Erweiterungsmöglichkeit für späteres Comeback vorsehen. In STANDARD zählt der Rückstand nicht als Punktevorteil. Spätere Mechaniken gehören zu eigenen Regeln. | [Original §18, Z. 390](sources/TASK_17_ORIGINAL.md?plain=1#L390) |
| <a id="t17-019"></a>T17-019 | Risiko- und Belohnungsarchitektur | Erweiterungspunkte für begrenzte, versionierte und serverautorisierte Modifier vorbereiten. Risiko- und Belohnungsmodi bleiben nachgelagert. | [Original §19, Z. 404](sources/TASK_17_ORIGINAL.md?plain=1#L404) |
| <a id="t17-030"></a>T17-030 | Keine Ranked-Punkte | Unterscheide konsequent: | [Original §30, Z. 662](sources/TASK_17_ORIGINAL.md?plain=1#L662) |
| <a id="t17-041"></a>T17-041 | Vorbereitung der grafischen Matchoberfläche | Bereite jetzt die notwendigen UI-Datenverträge vor. | [Original §41, Z. 883](sources/TASK_17_ORIGINAL.md?plain=1#L883) |
| <a id="t17-059"></a>T17-059 | Vorbereitung zukünftiger Aufgaben | Die Scoring Engine muss geeignete Erweiterungspunkte für folgende spätere Aufgaben besitzen: | [Original §59, Z. 1320](sources/TASK_17_ORIGINAL.md?plain=1#L1320) |
| <a id="t17-062"></a>T17-062 | Nicht Bestandteil dieser Aufgabe | Implementiere noch nicht: | [Original §62, Z. 1464](sources/TASK_17_ORIGINAL.md?plain=1#L1464) |

## Verbindliche Einzelkriterien aus Abschnitt 61

Die Formulierungen stammen aus dem Originalauftrag. Die Links führen zum funktionalen Abschnitt. Die zentrale Matrix enthält Implementierung, Tests und Status je Kriterium.

| Kennung | Originalkriterium | Herkunft | Fachanforderung |
| --- | --- | --- | --- |
| <a id="t17-061-001"></a>T17-061.001 | Task 16 als kompatible Grundlage überprüft wurde. | [§61 · Z. 1431](sources/TASK_17_ORIGINAL.md?plain=1#L1431) | [T17-003](#t17-003) |
| <a id="t17-061-002"></a>T17-061.002 | Eine zentrale deterministische Scoring Engine existiert. | [§61 · Z. 1432](sources/TASK_17_ORIGINAL.md?plain=1#L1432) | [T17-007](#t17-007) |
| <a id="t17-061-003"></a>T17-061.003 | Basispunkte korrekt berechnet werden. | [§61 · Z. 1433](sources/TASK_17_ORIGINAL.md?plain=1#L1433) | [T17-008](#t17-008) |
| <a id="t17-061-004"></a>T17-061.004 | Schwierigkeitsabhängige Punkte funktionieren. | [§61 · Z. 1434](sources/TASK_17_ORIGINAL.md?plain=1#L1434) | [T17-009](#t17-009) |
| <a id="t17-061-005"></a>T17-061.005 | Geschwindigkeitsboni serverseitig berechnet werden. | [§61 · Z. 1435](sources/TASK_17_ORIGINAL.md?plain=1#L1435) | [T17-010](#t17-010) |
| <a id="t17-061-006"></a>T17-061.006 | Combo-Stufen korrekt funktionieren. | [§61 · Z. 1436](sources/TASK_17_ORIGINAL.md?plain=1#L1436) | [T17-012](#t17-012) |
| <a id="t17-061-007"></a>T17-061.007 | Combo-Resets korrekt funktionieren. | [§61 · Z. 1437](sources/TASK_17_ORIGINAL.md?plain=1#L1437) | [T17-014](#t17-014) |
| <a id="t17-061-008"></a>T17-061.008 | Combo-Multiplikatoren begrenzt sind. | [§61 · Z. 1438](sources/TASK_17_ORIGINAL.md?plain=1#L1438) | [T17-020](#t17-020) |
| <a id="t17-061-009"></a>T17-061.009 | Perfect-Match-Boni korrekt funktionieren. | [§61 · Z. 1439](sources/TASK_17_ORIGINAL.md?plain=1#L1439) | [T17-017](#t17-017) |
| <a id="t17-061-010"></a>T17-061.010 | STANDARD vollständig unterstützt wird. | [§61 · Z. 1440](sources/TASK_17_ORIGINAL.md?plain=1#L1440) | [T17-023](#t17-023) |
| <a id="t17-061-011"></a>T17-061.011 | PURE_ACCURACY vollständig unterstützt wird. | [§61 · Z. 1441](sources/TASK_17_ORIGINAL.md?plain=1#L1441) | [T17-023](#t17-023) |
| <a id="t17-061-012"></a>T17-061.012 | Bewertungsregeln versioniert werden. | [§61 · Z. 1442](sources/TASK_17_ORIGINAL.md?plain=1#L1442) | [T17-024](#t17-024) |
| <a id="t17-061-013"></a>T17-061.013 | Bewertungsregeln pro Match fixiert werden. | [§61 · Z. 1443](sources/TASK_17_ORIGINAL.md?plain=1#L1443) | [T17-024](#t17-024) |
| <a id="t17-061-014"></a>T17-061.014 | Detaillierte Score Breakdowns verfügbar sind. | [§61 · Z. 1444](sources/TASK_17_ORIGINAL.md?plain=1#L1444) | [T17-025](#t17-025) |
| <a id="t17-061-015"></a>T17-061.015 | Match-Gesamtpunkte korrekt berechnet werden. | [§61 · Z. 1445](sources/TASK_17_ORIGINAL.md?plain=1#L1445) | [T17-026](#t17-026) |
| <a id="t17-061-016"></a>T17-061.016 | Matchrangfolgen korrekt berechnet werden. | [§61 · Z. 1446](sources/TASK_17_ORIGINAL.md?plain=1#L1446) | [T17-028](#t17-028) |
| <a id="t17-061-017"></a>T17-061.017 | Vollständige Gleichstände korrekt behandelt werden. | [§61 · Z. 1447](sources/TASK_17_ORIGINAL.md?plain=1#L1447) | [T17-028](#t17-028) |
| <a id="t17-061-018"></a>T17-061.018 | Punkte dauerhaft gespeichert werden. | [§61 · Z. 1448](sources/TASK_17_ORIGINAL.md?plain=1#L1448) | [T17-031](#t17-031) |
| <a id="t17-061-019"></a>T17-061.019 | Doppelte Punktevergabe verhindert wird. | [§61 · Z. 1449](sources/TASK_17_ORIGINAL.md?plain=1#L1449) | [T17-033](#t17-033) |
| <a id="t17-061-020"></a>T17-061.020 | Doppelte Combo-Erhöhungen verhindert werden. | [§61 · Z. 1450](sources/TASK_17_ORIGINAL.md?plain=1#L1450) | [T17-033](#t17-033) |
| <a id="t17-061-021"></a>T17-061.021 | Doppelte Perfect-Match-Boni verhindert werden. | [§61 · Z. 1451](sources/TASK_17_ORIGINAL.md?plain=1#L1451) | [T17-033](#t17-033) |
| <a id="t17-061-022"></a>T17-061.022 | Serverneustarts keine inkonsistenten Punkte erzeugen. | [§61 · Z. 1452](sources/TASK_17_ORIGINAL.md?plain=1#L1452) | [T17-035](#t17-035) |
| <a id="t17-061-023"></a>T17-061.023 | Vorzeitige Lösungshinweise über Punkteereignisse verhindert werden. | [§61 · Z. 1453](sources/TASK_17_ORIGINAL.md?plain=1#L1453) | [T17-038](#t17-038) |
| <a id="t17-061-024"></a>T17-061.024 | Clientseitige Manipulationsversuche abgewehrt werden. | [§61 · Z. 1454](sources/TASK_17_ORIGINAL.md?plain=1#L1454) | [T17-038](#t17-038) |
| <a id="t17-061-025"></a>T17-061.025 | Vollständige Matchsimulationen erfolgreich sind. | [§61 · Z. 1455](sources/TASK_17_ORIGINAL.md?plain=1#L1455) | [T17-054](#t17-054) |
| <a id="t17-061-026"></a>T17-061.026 | Balancing-Simulationen durchgeführt wurden. | [§61 · Z. 1456](sources/TASK_17_ORIGINAL.md?plain=1#L1456) | [T17-043](#t17-043) |
| <a id="t17-061-027"></a>T17-061.027 | Relevante Regressionstests erfolgreich sind. | [§61 · Z. 1457](sources/TASK_17_ORIGINAL.md?plain=1#L1457) | [T17-056](#t17-056) |
| <a id="t17-061-028"></a>T17-061.028 | Externe Blockaden dokumentiert sind. | [§61 · Z. 1458](sources/TASK_17_ORIGINAL.md?plain=1#L1458) | [T17-063](#t17-063) |
| <a id="t17-061-029"></a>T17-061.029 | Die Bewertungsarchitektur dokumentiert ist. | [§61 · Z. 1459](sources/TASK_17_ORIGINAL.md?plain=1#L1459) | [T17-058](#t17-058) |
| <a id="t17-061-030"></a>T17-061.030 | Sämtliche tatsächlich erstellten Änderungen auf GitHub gesichert wurden. | [§61 · Z. 1460](sources/TASK_17_ORIGINAL.md?plain=1#L1460) | [T17-060](#t17-060) |

## Tatsächliche Freigabegrenzen am Prüfbasisstand

STANDARD und PURE_ACCURACY werden mit isolierten Matches regressionsgeprüft. Eine Produktionsbewertung und Kalibrierung mit echten Spielenden stehen aus.

[Abnahmematrix](REQUIREMENTS_MATRIX.md#task-17)

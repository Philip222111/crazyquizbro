# Task 18 · Interaktive Matchoberfläche und vollständiges visuelles Quiz-Erlebnis

**Quellenstatus: vollständiger Originalauftrag archiviert.** Die folgenden Kurzfassungen ordnen den Originalauftrag nach Art. Der Originalwortlaut mit Bedingungen, Grenzen, Beispielen und Auftragsreihenfolge bleibt vollständig erhalten. [Originalauftrag](sources/TASK_18_ORIGINAL.md) · [Einzelpunkte und Nachweise](matrix/TASK_18_DETAIL.md)

## Ursprüngliches Ziel

Eine fokussierte, responsive Arena mit echten Engine- und Scoring-Daten, sicherer Antwortinteraktion sowie verständlichem visuellen und akustischen Feedback liefern.

## Abhängigkeiten

Task 16 für Match- und Fragenzustände, Task 17 für Punkte und Rangfolge, Tasks 06/10 für Design, Bewegung und Audio, Tasks 11/12 für Sitzungen und Profile.

## Tatsächliche Herkunft

Primärquelle ist der ursprüngliche Projektauftrag aus der Chat-Anlage. Die Herkunft jeder Zeile ist mit nummeriertem Originalabschnitt und Zeile angegeben. Sekundärquellen zeigen die tatsächliche Umsetzung und Abnahme. [Technische Abnahme](../ACCEPTANCE_TASK_18.md) · [Stabilisierung](../PROJECT_STABILIZATION_TASK_19_1.md)

## Ziel und Kontext

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-001"></a>T18-001 | Deine Rolle | Die Oberfläche soll sich wie ein modernes kompetitives Videospiel anfühlen und nicht wie eine klassische Lernplattform, ein Schulquiz oder ein gewöhnliches Webformular. | [Original §1, Z. 4](sources/TASK_18_ORIGINAL.md?plain=1#L4) |
| <a id="t18-002"></a>T18-002 | Reihenfolge des Entwicklungsauftrags | Überprüfe zu Beginn ausdrücklich: | [Original §2, Z. 16](sources/TASK_18_ORIGINAL.md?plain=1#L16) |
| <a id="t18-003"></a>T18-003 | Repository | Verwende die bestehende Monorepo-Architektur: | [Original §3, Z. 41](sources/TASK_18_ORIGINAL.md?plain=1#L41) |

## Funktionsanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-006"></a>T18-006 | Hauptziel | Entwickle eine vollständige zentrale Matchoberfläche mit: | [Original §6, Z. 127](sources/TASK_18_ORIGINAL.md?plain=1#L127) |
| <a id="t18-017"></a>T18-017 | Matchvorbereitung | Entwickle eine hochwertige Matchvorbereitungsansicht. | [Original §17, Z. 428](sources/TASK_18_ORIGINAL.md?plain=1#L428) |
| <a id="t18-018"></a>T18-018 | Match-Intro | Entwickle eine kurze dynamische Match-Intro-Sequenz. | [Original §18, Z. 453](sources/TASK_18_ORIGINAL.md?plain=1#L453) |
| <a id="t18-019"></a>T18-019 | Countdown | Entwickle eine wiederverwendbare Countdown-Komponente. | [Original §19, Z. 475](sources/TASK_18_ORIGINAL.md?plain=1#L475) |
| <a id="t18-036"></a>T18-036 | Rundenauflösung | Nach Serverauflösung die eigene Wahl, richtige Antwort und Erklärung transparent darstellen. | [Original §36, Z. 866](sources/TASK_18_ORIGINAL.md?plain=1#L866) |
| <a id="t18-037"></a>T18-037 | Richtige Antwort | Bei einer richtigen Antwort soll die Oberfläche eine klare positive Rückmeldung geben. | [Original §37, Z. 886](sources/TASK_18_ORIGINAL.md?plain=1#L886) |
| <a id="t18-038"></a>T18-038 | Falsche Antwort | Bei einer falschen Antwort soll die Oberfläche: | [Original §38, Z. 904](sources/TASK_18_ORIGINAL.md?plain=1#L904) |
| <a id="t18-039"></a>T18-039 | Timeout-Darstellung | Verwende eine unterscheidbare Darstellung gegenüber einer falschen abgegebenen Antwort. | [Original §39, Z. 920](sources/TASK_18_ORIGINAL.md?plain=1#L920) |
| <a id="t18-040"></a>T18-040 | Antworterklärung | Entwickle eine kompakte Erklärungskomponente. | [Original §40, Z. 932](sources/TASK_18_ORIGINAL.md?plain=1#L932) |
| <a id="t18-058"></a>T18-058 | Verlassen eines Matches | Implementiere einen geeigneten Verlassen-Dialog. | [Original §58, Z. 1304](sources/TASK_18_ORIGINAL.md?plain=1#L1304) |
| <a id="t18-059"></a>T18-059 | Verbindungsstatus | Entwickle eine verständliche Verbindungsanzeige. | [Original §59, Z. 1325](sources/TASK_18_ORIGINAL.md?plain=1#L1325) |
| <a id="t18-060"></a>T18-060 | Grundlegende Wiederherstellung | Laufenden Zustand mit einem bestätigten Snapshot nach Seitenreload wiederherstellen. | [Original §60, Z. 1343](sources/TASK_18_ORIGINAL.md?plain=1#L1343) |
| <a id="t18-061"></a>T18-061 | Netzwerkfehler | Verwende geeignete Wiederholungsmechanismen. | [Original §61, Z. 1360](sources/TASK_18_ORIGINAL.md?plain=1#L1360) |
| <a id="t18-062"></a>T18-062 | Leere und nicht verfügbare Fragenbestände | Wenn kein ausreichend grosser freigegebener Fragenbestand existiert, muss die Oberfläche einen verständlichen Zustand anzeigen. | [Original §62, Z. 1381](sources/TASK_18_ORIGINAL.md?plain=1#L1381) |
| <a id="t18-063"></a>T18-063 | Matchabschluss-Vorbereitung | Grundlegenden Abschluss mit bestätigtem Resultat und Rückweg anzeigen. Ausführliche Ergebnisoberfläche gehört zu Task 20. | [Original §63, Z. 1395](sources/TASK_18_ORIGINAL.md?plain=1#L1395) |

## Optionale Anforderungen und Richtwerte

| Kennung | Option, Bedingung oder Richtwert | Herkunft | Zugehörige Anforderung |
| --- | --- | --- | --- |
| <a id="t18-031-e1"></a>T18-031-e1 | A–D sind eine optionale Alternative zur standardmässigen Tastaturbedienung. | [Original §31, Z. 767](sources/TASK_18_ORIGINAL.md?plain=1#L767) | [T18-031](#t18-031) |
| <a id="t18-057-e1"></a>T18-057-e1 | Vollbild ist optional. Die laufende Serverzeit bleibt bindend. | [Original §57, Z. 1283](sources/TASK_18_ORIGINAL.md?plain=1#L1283) | [T18-057](#t18-057) |

## Technische Anforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-004"></a>T18-004 | Vorherige Projektdokumentation | Überprüfe die tatsächlich vorhandenen Dateipfade. | [Original §4, Z. 62](sources/TASK_18_ORIGINAL.md?plain=1#L62) |
| <a id="t18-005"></a>T18-005 | Arbeitsumgebung | Keine gerätespezifischen Installationen. | [Original §5, Z. 107](sources/TASK_18_ORIGINAL.md?plain=1#L107) |
| <a id="t18-012"></a>T18-012 | Matchdaten und API-Integration | Verwende ausschliesslich die tatsächlichen Shared-Verträge und Game-Engine-Endpunkte aus Task 16 und 17. | [Original §12, Z. 306](sources/TASK_18_ORIGINAL.md?plain=1#L306) |
| <a id="t18-013"></a>T18-013 | Client-Zustandsverwaltung | Autoritative Matchdaten vom lokalen Interaktionszustand für Dialoge, Animationen und Auswahl trennen. | [Original §13, Z. 333](sources/TASK_18_ORIGINAL.md?plain=1#L333) |
| <a id="t18-014"></a>T18-014 | Match-Snapshots | Verwende die öffentliche Match-Snapshot-Architektur aus Task 16. | [Original §14, Z. 363](sources/TASK_18_ORIGINAL.md?plain=1#L363) |
| <a id="t18-015"></a>T18-015 | WebSocket-Integration | Autorisierte WebSocket-Ereignisse für Aktualisierungen verwenden. Bei Lücken oder Ausfall den bestätigten REST-Snapshot abgleichen. | [Original §15, Z. 382](sources/TASK_18_ORIGINAL.md?plain=1#L382) |
| <a id="t18-016"></a>T18-016 | Ereignisreihenfolge | Die Matchoberfläche muss mit wiederholten, verspäteten oder ausserhalb der erwarteten Reihenfolge eintreffenden Ereignissen umgehen können. | [Original §16, Z. 409](sources/TASK_18_ORIGINAL.md?plain=1#L409) |
| <a id="t18-032"></a>T18-032 | Autoritativer Timer | Countdown und Restzeit anhand Serveruhr und Deadline anzeigen. Browserzeit entscheidet weder über Annahme noch Bewertung. | [Original §32, Z. 787](sources/TASK_18_ORIGINAL.md?plain=1#L787) |
| <a id="t18-033"></a>T18-033 | Timer-Design | Entwickle eine hochwertige visuelle Timer-Darstellung. | [Original §33, Z. 809](sources/TASK_18_ORIGINAL.md?plain=1#L809) |
| <a id="t18-034"></a>T18-034 | Timer-Synchronisierung | Wenn eine neue Serverzeitreferenz empfangen wird, soll die lokale Darstellung sinnvoll korrigiert werden. | [Original §34, Z. 837](sources/TASK_18_ORIGINAL.md?plain=1#L837) |
| <a id="t18-035"></a>T18-035 | Antwortfenster geschlossen | Nach Ablauf der dargestellten Zeit soll die Oberfläche: | [Original §35, Z. 851](sources/TASK_18_ORIGINAL.md?plain=1#L851) |
| <a id="t18-071"></a>T18-071 | Performance | Timer isoliert aktualisieren, Netzwerk und Animation begrenzen und Listener bereinigen. Labormessungen und Chunk-Aufteilung belegt, physische Mobilabnahme offen. | [Original §71, Z. 1547](sources/TASK_18_ORIGINAL.md?plain=1#L1547) |
| <a id="t18-072"></a>T18-072 | Browser-Hintergrundverhalten | Die Oberfläche darf nicht aufgrund pausierter Browser-Timer eine bereits abgeschlossene Runde als aktiv anzeigen. | [Original §72, Z. 1566](sources/TASK_18_ORIGINAL.md?plain=1#L1566) |

## Designanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-007"></a>T18-007 | Designvision | Die Matchoberfläche soll folgende Eigenschaften besitzen: | [Original §7, Z. 158](sources/TASK_18_ORIGINAL.md?plain=1#L158) |
| <a id="t18-008"></a>T18-008 | Bestehendes MINDCLASH-Designsystem | Verwende die bereits vorhandenen Design-Tokens und Komponenten. | [Original §8, Z. 177](sources/TASK_18_ORIGINAL.md?plain=1#L177) |
| <a id="t18-009"></a>T18-009 | Match-Fokusmodus | Entwickle einen speziellen visuellen Fokusmodus für aktive Matches. | [Original §9, Z. 203](sources/TASK_18_ORIGINAL.md?plain=1#L203) |
| <a id="t18-010"></a>T18-010 | Routing | Direkte Match-URL, Reload, Authentifizierung, Berechtigung und Zustände für unbekannte, abgeschlossene, abgebrochene und nicht unterstützte Matches. | [Original §10, Z. 226](sources/TASK_18_ORIGINAL.md?plain=1#L226) |
| <a id="t18-011"></a>T18-011 | Komponentenarchitektur | Erstelle eine nachvollziehbare Match-Feature-Struktur. | [Original §11, Z. 253](sources/TASK_18_ORIGINAL.md?plain=1#L253) |
| <a id="t18-020"></a>T18-020 | Match-Header | Der Match-Header soll folgende Informationen übersichtlich darstellen: | [Original §20, Z. 497](sources/TASK_18_ORIGINAL.md?plain=1#L497) |
| <a id="t18-021"></a>T18-021 | Kategorie-Theming | Verwende die bestehende Wissenswelten-Registry. | [Original §21, Z. 513](sources/TASK_18_ORIGINAL.md?plain=1#L513) |
| <a id="t18-022"></a>T18-022 | Wissenswelt-Übergänge | Bei einem Wechsel der Kategorie soll ein kurzer, thematisch passender Übergang möglich sein. | [Original §22, Z. 542](sources/TASK_18_ORIGINAL.md?plain=1#L542) |
| <a id="t18-023"></a>T18-023 | Rundenfortschritt | Entwickle eine hochwertige Rundenfortschrittsanzeige. | [Original §23, Z. 559](sources/TASK_18_ORIGINAL.md?plain=1#L559) |
| <a id="t18-024"></a>T18-024 | Fragenanzeige | Entwickle eine zentrale QuestionCard. | [Original §24, Z. 585](sources/TASK_18_ORIGINAL.md?plain=1#L585) |
| <a id="t18-025"></a>T18-025 | Fragetyp-Renderer | Erweiterbarer Renderer und vollständig bedienbares Single Choice. Weitere Typen nur mit tatsächlicher Engine-Unterstützung aktivieren. | [Original §25, Z. 604](sources/TASK_18_ORIGINAL.md?plain=1#L604) |
| <a id="t18-026"></a>T18-026 | Antwortkarten | Entwickle hochwertige interaktive Antwortkarten. | [Original §26, Z. 637](sources/TASK_18_ORIGINAL.md?plain=1#L637) |
| <a id="t18-027"></a>T18-027 | Antwortkarten-Layout | Bei längeren Antworten muss die Kartengrösse dynamisch reagieren. | [Original §27, Z. 658](sources/TASK_18_ORIGINAL.md?plain=1#L658) |
| <a id="t18-028"></a>T18-028 | Antwortzustände | Nachvollziehbare Karten- und Eingabestatus für Standard, Hover, Fokus, Auswahl, Versand, Sperre, richtig, falsch, deaktiviert und Timeout. | [Original §28, Z. 681](sources/TASK_18_ORIGINAL.md?plain=1#L681) |
| <a id="t18-031"></a>T18-031 | Tastatursteuerung | Vollständige Tastaturbedienung in zulässigen Antwortzuständen. 1–4 sind vorgeschlagene Standardtasten, A–D eine optionale Alternative. Fokus und Dialogbedienung bleiben erhalten. | [Original §31, Z. 767](sources/TASK_18_ORIGINAL.md?plain=1#L767) |
| <a id="t18-041"></a>T18-041 | Animierter Punktezähler | Punkteanimation verwendet bestätigte Serverwerte und respektiert reduzierte Bewegung. | [Original §41, Z. 949](sources/TASK_18_ORIGINAL.md?plain=1#L949) |
| <a id="t18-042"></a>T18-042 | Punkteaufschlüsselung | Punktebeleg mit Basis, Tempo, Combo und zulässigen weiteren Komponenten aus dem Server anzeigen. | [Original §42, Z. 974](sources/TASK_18_ORIGINAL.md?plain=1#L974) |
| <a id="t18-043"></a>T18-043 | Speed-Bonus-Visualisierung | Entwickle eine kurze visuelle Darstellung für den tatsächlich erhaltenen Geschwindigkeitsbonus. | [Original §43, Z. 996](sources/TASK_18_ORIGINAL.md?plain=1#L996) |
| <a id="t18-044"></a>T18-044 | Combo-Anzeige | Zeige beispielsweise: | [Original §44, Z. 1012](sources/TASK_18_ORIGINAL.md?plain=1#L1012) |
| <a id="t18-045"></a>T18-045 | Combo-Milestones | Versionierte Combo-Meilensteine verständlich visualisieren. Partikel oder vergleichbare Effekte sind Gestaltungsvorschläge. | [Original §45, Z. 1028](sources/TASK_18_ORIGINAL.md?plain=1#L1028) |
| <a id="t18-046"></a>T18-046 | Combo-Verlust | Die genaue Darstellung soll mit dem bestehenden Scoring-Vertrag übereinstimmen. | [Original §46, Z. 1055](sources/TASK_18_ORIGINAL.md?plain=1#L1055) |
| <a id="t18-047"></a>T18-047 | Perfect-Match-Status | Bereite die Darstellung eines möglicherweise perfekten Matches vor. | [Original §47, Z. 1070](sources/TASK_18_ORIGINAL.md?plain=1#L1070) |
| <a id="t18-048"></a>T18-048 | Teilnehmerkarten | Entwickle eine wiederverwendbare Teilnehmerdarstellung. | [Original §48, Z. 1082](sources/TASK_18_ORIGINAL.md?plain=1#L1082) |
| <a id="t18-049"></a>T18-049 | Gegnerdarstellung | Bei Matches mit mehreren tatsächlichen Teilnehmern soll die Oberfläche eine geeignete Gegnerübersicht darstellen können. | [Original §49, Z. 1103](sources/TASK_18_ORIGINAL.md?plain=1#L1103) |
| <a id="t18-050"></a>T18-050 | Punktevergleich | Entwickle eine kompakte Vergleichsdarstellung für Teilnehmerpunkte. | [Original §50, Z. 1125](sources/TASK_18_ORIGINAL.md?plain=1#L1125) |
| <a id="t18-051"></a>T18-051 | Spannung in der Matchdarstellung | Diese Elemente dürfen ausschliesslich aus tatsächlichen freigegebenen Daten abgeleitet werden. | [Original §51, Z. 1139](sources/TASK_18_ORIGINAL.md?plain=1#L1139) |
| <a id="t18-052"></a>T18-052 | Dynamischer Hintergrund | Verwende die bestehenden Grafik- und Animationseinstellungen. | [Original §52, Z. 1156](sources/TASK_18_ORIGINAL.md?plain=1#L1156) |
| <a id="t18-053"></a>T18-053 | Animationen | Verwende das in Task 06 und 10 entwickelte Animationssystem. | [Original §53, Z. 1174](sources/TASK_18_ORIGINAL.md?plain=1#L1174) |
| <a id="t18-054"></a>T18-054 | Grafikqualitätsstufen | Vorhandene Grafikqualitätsstufen verwenden. Jede Stufe vermittelt dieselben spielrelevanten Informationen. | [Original §54, Z. 1205](sources/TASK_18_ORIGINAL.md?plain=1#L1205) |
| <a id="t18-055"></a>T18-055 | Sounddesign | Bestehenden Audiodienst und geeignete Klangereignisse verwenden. Soundquelle muss eigenes oder eindeutig lizenziertes Material sein, Ereigniseinzelabdeckung ist nur teilweise belegt. | [Original §55, Z. 1236](sources/TASK_18_ORIGINAL.md?plain=1#L1236) |
| <a id="t18-056"></a>T18-056 | Soundeinstellungen | Respektiere vollständig die vorhandenen Audioeinstellungen. | [Original §56, Z. 1261](sources/TASK_18_ORIGINAL.md?plain=1#L1261) |
| <a id="t18-057"></a>T18-057 | Match-Einstellungen | Match-Einstellungen über die zentrale Architektur ändern, während die Serverzeit weiterläuft. Vollbild ist optional. | [Original §57, Z. 1283](sources/TASK_18_ORIGINAL.md?plain=1#L1283) |
| <a id="t18-064"></a>T18-064 | Responsive Desktop-Darstellung | Die Oberfläche soll: | [Original §64, Z. 1416](sources/TASK_18_ORIGINAL.md?plain=1#L1416) |
| <a id="t18-065"></a>T18-065 | Responsive Tablet-Darstellung | Berücksichtige: | [Original §65, Z. 1435](sources/TASK_18_ORIGINAL.md?plain=1#L1435) |
| <a id="t18-066"></a>T18-066 | Responsive Smartphone-Darstellung | Berücksichtige: | [Original §66, Z. 1449](sources/TASK_18_ORIGINAL.md?plain=1#L1449) |
| <a id="t18-067"></a>T18-067 | Kleine Bildschirmhöhen | Entwickle eine robuste Darstellung für Geräte mit geringer verfügbarer Höhe. | [Original §67, Z. 1473](sources/TASK_18_ORIGINAL.md?plain=1#L1473) |
| <a id="t18-068"></a>T18-068 | Barrierefreiheit | WCAG 2.2 AA als Ziel für Semantik, Kontrast, Bedienung, Fokus, Touch, Zoom, Status und Reduced Motion berücksichtigen. Manuelle Nachweise bleiben erforderlich. | [Original §68, Z. 1491](sources/TASK_18_ORIGINAL.md?plain=1#L1491) |
| <a id="t18-069"></a>T18-069 | Screenreader und Timer | Der Timer darf Screenreader-Benutzer nicht durch eine sekündliche vollständige Live-Ansage überlasten. | [Original §69, Z. 1513](sources/TASK_18_ORIGINAL.md?plain=1#L1513) |
| <a id="t18-070"></a>T18-070 | Fokusmanagement | Definiere ein konsistentes Fokusverhalten. | [Original §70, Z. 1532](sources/TASK_18_ORIGINAL.md?plain=1#L1532) |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-029"></a>T18-029 | Antwortabgabe | Antwort nur im erlaubten Serverfenster absenden und Wiedereinreichungen sperren. Serverentscheidung bestimmt Ergebnis. | [Original §29, Z. 729](sources/TASK_18_ORIGINAL.md?plain=1#L729) |
| <a id="t18-030"></a>T18-030 | Antwortbestätigung | Nach erfolgreicher Antwortannahme soll eine eindeutige Bestätigung erscheinen. | [Original §30, Z. 749](sources/TASK_18_ORIGINAL.md?plain=1#L749) |
| <a id="t18-073"></a>T18-073 | Frontend-Sicherheit | Frontend zeigt ausschliesslich autorisierte Projektionen, berechnet keine verbindlichen Punkte und gibt keine Antworten vorzeitig preis. | [Original §73, Z. 1578](sources/TASK_18_ORIGINAL.md?plain=1#L1578) |
| <a id="t18-074"></a>T18-074 | API-Fehlerdarstellung | Verwende vorhandene Fehlercodes. | [Original §74, Z. 1600](sources/TASK_18_ORIGINAL.md?plain=1#L1600) |

## Abnahmekriterien und Prüfpflichten

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-075"></a>T18-075 | Entwicklungsinternes Match-Testlabor | Entwicklungsinternes Labor auf vorhandenen Beispielen abbilden und in Produktionsbundles ausschliessen. | [Original §75, Z. 1621](sources/TASK_18_ORIGINAL.md?plain=1#L1621) |
| <a id="t18-076"></a>T18-076 | Vollständiger technischer Referenzmatch | Erstelle eine tatsächlich mit der Game Engine verbundene technische Matchsimulation. | [Original §76, Z. 1651](sources/TASK_18_ORIGINAL.md?plain=1#L1651) |
| <a id="t18-077"></a>T18-077 | Komponenten-Unit-Tests | Erstelle gezielte Tests für: | [Original §77, Z. 1676](sources/TASK_18_ORIGINAL.md?plain=1#L1676) |
| <a id="t18-078"></a>T18-078 | Zustands- und Event-Tests | Keine doppelten Punkteanzeigen. | [Original §78, Z. 1701](sources/TASK_18_ORIGINAL.md?plain=1#L1701) |
| <a id="t18-079"></a>T18-079 | Timer-Tests | Verwende kontrollierte Testzeit. | [Original §79, Z. 1723](sources/TASK_18_ORIGINAL.md?plain=1#L1723) |
| <a id="t18-080"></a>T18-080 | Antwortinteraktions-Tests | Die Oberfläche darf keine zweite verbindliche Antwort ermöglichen. | [Original §80, Z. 1742](sources/TASK_18_ORIGINAL.md?plain=1#L1742) |
| <a id="t18-081"></a>T18-081 | Scoring-UI-Tests | Überprüfe: | [Original §81, Z. 1760](sources/TASK_18_ORIGINAL.md?plain=1#L1760) |
| <a id="t18-082"></a>T18-082 | Browser-End-to-End-Tests | Vollständige E2E-Szenarien gegen echte Engine, darunter Erfolg, falsche Antwort, Timeout, Combo, Reload, Transportverlust, Zugriffsschutz und Abbruch. | [Original §82, Z. 1777](sources/TASK_18_ORIGINAL.md?plain=1#L1777) |
| <a id="t18-083"></a>T18-083 | Responsive Browserprüfungen | Überprüfe: | [Original §83, Z. 1823](sources/TASK_18_ORIGINAL.md?plain=1#L1823) |
| <a id="t18-084"></a>T18-084 | Visuelle Screenshots | Echte repräsentative Screenshots erstellen. Historische Abnahme dokumentiert 16 Chromium-PNGs. | [Original §84, Z. 1848](sources/TASK_18_ORIGINAL.md?plain=1#L1848) |
| <a id="t18-085"></a>T18-085 | Visuelle Qualitätskontrolle | Überprüfe die tatsächlichen Screenshots auf: | [Original §85, Z. 1877](sources/TASK_18_ORIGINAL.md?plain=1#L1877) |
| <a id="t18-086"></a>T18-086 | Performance-Prüfungen | Führe geeignete technische Performance-Prüfungen durch. | [Original §86, Z. 1899](sources/TASK_18_ORIGINAL.md?plain=1#L1899) |
| <a id="t18-087"></a>T18-087 | Regressionstests | Führe die relevanten vorhandenen Projektprüfungen aus. | [Original §87, Z. 1921](sources/TASK_18_ORIGINAL.md?plain=1#L1921) |
| <a id="t18-088"></a>T18-088 | Continuous Integration | CI-Anforderung bleibt im Original enthalten. Für den betroffenen Stand wurde Actions auf Wunsch ausgesetzt. | [Original §88, Z. 1952](sources/TASK_18_ORIGINAL.md?plain=1#L1952) |
| <a id="t18-090"></a>T18-090 | Dokumentation | Erstelle beziehungsweise aktualisiere: | [Original §90, Z. 2018](sources/TASK_18_ORIGINAL.md?plain=1#L2018) |
| <a id="t18-091"></a>T18-091 | GitHub-Sicherung | Sichere während der Entwicklung regelmässig sinnvolle Zwischenstände. | [Original §91, Z. 2080](sources/TASK_18_ORIGINAL.md?plain=1#L2080) |
| <a id="t18-092"></a>T18-092 | Verbindliche Abnahmekriterien | Verbindliche Abnahmekriterien | [Original §92, Z. 2133](sources/TASK_18_ORIGINAL.md?plain=1#L2133) |
| <a id="t18-094"></a>T18-094 | Abschlussbericht | Erstelle einen vollständigen technischen Abschlussbericht. | [Original §94, Z. 2203](sources/TASK_18_ORIGINAL.md?plain=1#L2203) |
| <a id="t18-095"></a>T18-095 | Projektfortschritt | Projektfortschritt | [Original §95, Z. 2290](sources/TASK_18_ORIGINAL.md?plain=1#L2290) |
| <a id="t18-096"></a>T18-096 | Abschlussanweisung | Implementiere anschliessend die vollständige grafische Matchoberfläche. | [Original §96, Z. 2306](sources/TASK_18_ORIGINAL.md?plain=1#L2306) |

## Abgrenzung und Übergaben

§89 und §93 verlagern Training/Bots, ausführliche Ergebnisse, öffentliche Multiplayer-Lobbys, vollständige Wiederverbindung, zusätzliche Frageformate und Progression in spätere Aufgaben.

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t18-089"></a>T18-089 | Vorbereitung zukünftiger Tasks | Die Matchoberfläche muss geeignete Erweiterungspunkte bieten. | [Original §89, Z. 1972](sources/TASK_18_ORIGINAL.md?plain=1#L1972) |
| <a id="t18-093"></a>T18-093 | Nicht Bestandteil von Task 18 | Implementiere noch nicht: | [Original §93, Z. 2178](sources/TASK_18_ORIGINAL.md?plain=1#L2178) |

## Verbindliche Einzelkriterien aus Abschnitt 92

Die Formulierungen stammen aus dem Originalauftrag. Die Links führen zum funktionalen Abschnitt. Die zentrale Matrix enthält Implementierung, Tests und Status je Kriterium.

| Kennung | Originalkriterium | Herkunft | Fachanforderung |
| --- | --- | --- | --- |
| <a id="t18-092-001"></a>T18-092.001 | Task 16 und Task 17 als kompatible Grundlagen überprüft wurden. | [§92 · Z. 2137](sources/TASK_18_ORIGINAL.md?plain=1#L2137) | [T18-004](#t18-004) |
| <a id="t18-092-002"></a>T18-092.002 | Die Matchoberfläche tatsächlich mit der Game Engine verbunden ist. | [§92 · Z. 2138](sources/TASK_18_ORIGINAL.md?plain=1#L2138) | [T18-012](#t18-012) |
| <a id="t18-092-003"></a>T18-092.003 | Match-Snapshots verarbeitet werden. | [§92 · Z. 2139](sources/TASK_18_ORIGINAL.md?plain=1#L2139) | [T18-014](#t18-014) |
| <a id="t18-092-004"></a>T18-092.004 | Die Matchvorbereitung funktioniert. | [§92 · Z. 2140](sources/TASK_18_ORIGINAL.md?plain=1#L2140) | [T18-017](#t18-017) |
| <a id="t18-092-005"></a>T18-092.005 | Der Countdown serverkompatibel dargestellt wird. | [§92 · Z. 2141](sources/TASK_18_ORIGINAL.md?plain=1#L2141) | [T18-019](#t18-019) |
| <a id="t18-092-006"></a>T18-092.006 | Die Fragenanzeige funktioniert. | [§92 · Z. 2142](sources/TASK_18_ORIGINAL.md?plain=1#L2142) | [T18-024](#t18-024) |
| <a id="t18-092-007"></a>T18-092.007 | Single Choice vollständig bedienbar ist. | [§92 · Z. 2143](sources/TASK_18_ORIGINAL.md?plain=1#L2143) | [T18-025](#t18-025) |
| <a id="t18-092-008"></a>T18-092.008 | Antworten tatsächlich serverseitig übertragen werden. | [§92 · Z. 2144](sources/TASK_18_ORIGINAL.md?plain=1#L2144) | [T18-029](#t18-029) |
| <a id="t18-092-009"></a>T18-092.009 | Verbindliche Antworten korrekt gesperrt werden. | [§92 · Z. 2145](sources/TASK_18_ORIGINAL.md?plain=1#L2145) | [T18-030](#t18-030) |
| <a id="t18-092-010"></a>T18-092.010 | Mehrfachantworten verhindert werden. | [§92 · Z. 2146](sources/TASK_18_ORIGINAL.md?plain=1#L2146) | [T18-029](#t18-029) |
| <a id="t18-092-011"></a>T18-092.011 | Der Timer auf serverseitigen Deadlines basiert. | [§92 · Z. 2147](sources/TASK_18_ORIGINAL.md?plain=1#L2147) | [T18-032](#t18-032) |
| <a id="t18-092-012"></a>T18-092.012 | Rundenauflösung funktioniert. | [§92 · Z. 2148](sources/TASK_18_ORIGINAL.md?plain=1#L2148) | [T18-036](#t18-036) |
| <a id="t18-092-013"></a>T18-092.013 | Richtige Antworten korrekt dargestellt werden. | [§92 · Z. 2149](sources/TASK_18_ORIGINAL.md?plain=1#L2149) | [T18-037](#t18-037) |
| <a id="t18-092-014"></a>T18-092.014 | Falsche Antworten korrekt dargestellt werden. | [§92 · Z. 2150](sources/TASK_18_ORIGINAL.md?plain=1#L2150) | [T18-038](#t18-038) |
| <a id="t18-092-015"></a>T18-092.015 | Timeouts korrekt dargestellt werden. | [§92 · Z. 2151](sources/TASK_18_ORIGINAL.md?plain=1#L2151) | [T18-039](#t18-039) |
| <a id="t18-092-016"></a>T18-092.016 | Antworterklärungen dargestellt werden. | [§92 · Z. 2152](sources/TASK_18_ORIGINAL.md?plain=1#L2152) | [T18-040](#t18-040) |
| <a id="t18-092-017"></a>T18-092.017 | Tatsächliche Punkte angezeigt werden. | [§92 · Z. 2153](sources/TASK_18_ORIGINAL.md?plain=1#L2153) | [T18-041](#t18-041) |
| <a id="t18-092-018"></a>T18-092.018 | Score Breakdowns funktionieren. | [§92 · Z. 2154](sources/TASK_18_ORIGINAL.md?plain=1#L2154) | [T18-042](#t18-042) |
| <a id="t18-092-019"></a>T18-092.019 | Combo-Anzeige funktioniert. | [§92 · Z. 2155](sources/TASK_18_ORIGINAL.md?plain=1#L2155) | [T18-044](#t18-044) |
| <a id="t18-092-020"></a>T18-092.020 | Combo-Ereignisse korrekt verarbeitet werden. | [§92 · Z. 2156](sources/TASK_18_ORIGINAL.md?plain=1#L2156) | [T18-045](#t18-045) |
| <a id="t18-092-021"></a>T18-092.021 | Keine vorzeitigen Lösungshinweise entstehen. | [§92 · Z. 2157](sources/TASK_18_ORIGINAL.md?plain=1#L2157) | [T18-073](#t18-073) |
| <a id="t18-092-022"></a>T18-092.022 | Teilnehmerinformationen tatsächlich vorhanden und autorisiert sind. | [§92 · Z. 2158](sources/TASK_18_ORIGINAL.md?plain=1#L2158) | [T18-048](#t18-048) |
| <a id="t18-092-023"></a>T18-092.023 | Matchzustände nach Seitenreload wiederhergestellt werden. | [§92 · Z. 2159](sources/TASK_18_ORIGINAL.md?plain=1#L2159) | [T18-060](#t18-060) |
| <a id="t18-092-024"></a>T18-092.024 | Verbindungsprobleme verständlich behandelt werden. | [§92 · Z. 2160](sources/TASK_18_ORIGINAL.md?plain=1#L2160) | [T18-059](#t18-059) |
| <a id="t18-092-025"></a>T18-092.025 | Soundeinstellungen respektiert werden. | [§92 · Z. 2161](sources/TASK_18_ORIGINAL.md?plain=1#L2161) | [T18-056](#t18-056) |
| <a id="t18-092-026"></a>T18-092.026 | Grafikeinstellungen respektiert werden. | [§92 · Z. 2162](sources/TASK_18_ORIGINAL.md?plain=1#L2162) | [T18-054](#t18-054) |
| <a id="t18-092-027"></a>T18-092.027 | Reduced Motion berücksichtigt wird. | [§92 · Z. 2163](sources/TASK_18_ORIGINAL.md?plain=1#L2163) | [T18-053](#t18-053) |
| <a id="t18-092-028"></a>T18-092.028 | Desktop-Darstellung funktioniert. | [§92 · Z. 2164](sources/TASK_18_ORIGINAL.md?plain=1#L2164) | [T18-064](#t18-064) |
| <a id="t18-092-029"></a>T18-092.029 | Tablet-Darstellung funktioniert. | [§92 · Z. 2165](sources/TASK_18_ORIGINAL.md?plain=1#L2165) | [T18-065](#t18-065) |
| <a id="t18-092-030"></a>T18-092.030 | Smartphone-Darstellung funktioniert. | [§92 · Z. 2166](sources/TASK_18_ORIGINAL.md?plain=1#L2166) | [T18-066](#t18-066) |
| <a id="t18-092-031"></a>T18-092.031 | Tastaturbedienung funktioniert. | [§92 · Z. 2167](sources/TASK_18_ORIGINAL.md?plain=1#L2167) | [T18-031](#t18-031) |
| <a id="t18-092-032"></a>T18-092.032 | Keine bekannten blockierenden Overflow-Probleme vorhanden sind. | [§92 · Z. 2168](sources/TASK_18_ORIGINAL.md?plain=1#L2168) | [T18-083](#t18-083) |
| <a id="t18-092-033"></a>T18-092.033 | Eine vollständige Browser-Matchsimulation gegen die tatsächliche Engine erfolgreich ist. | [§92 · Z. 2169](sources/TASK_18_ORIGINAL.md?plain=1#L2169) | [T18-082](#t18-082) |
| <a id="t18-092-034"></a>T18-092.034 | Aussagekräftige Screenshots vorhanden sind. | [§92 · Z. 2170](sources/TASK_18_ORIGINAL.md?plain=1#L2170) | [T18-084](#t18-084) |
| <a id="t18-092-035"></a>T18-092.035 | Relevante Regressionstests erfolgreich sind. | [§92 · Z. 2171](sources/TASK_18_ORIGINAL.md?plain=1#L2171) | [T18-087](#t18-087) |
| <a id="t18-092-036"></a>T18-092.036 | Blockierte Prüfungen dokumentiert sind. | [§92 · Z. 2172](sources/TASK_18_ORIGINAL.md?plain=1#L2172) | [T18-094](#t18-094) |
| <a id="t18-092-037"></a>T18-092.037 | Die Architektur dokumentiert wurde. | [§92 · Z. 2173](sources/TASK_18_ORIGINAL.md?plain=1#L2173) | [T18-090](#t18-090) |
| <a id="t18-092-038"></a>T18-092.038 | Der tatsächliche Quellcode auf GitHub gesichert wurde. | [§92 · Z. 2174](sources/TASK_18_ORIGINAL.md?plain=1#L2174) | [T18-091](#t18-091) |

## Tatsächliche Freigabegrenzen am Prüfbasisstand

Referenzarena wurde mit bewusst im Testschema freigegebenen Fragen in Chromium, Firefox und WebKit geprüft. Physisches Safari/assistive Nutzung und öffentliche Freigabe bleiben offen.

[Abnahmematrix](REQUIREMENTS_MATRIX.md#task-18)

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

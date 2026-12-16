# Task 19 · Trainingsmodus, intelligente Quiz-Bots und konfigurierbare Einzelspieler-Matches

**Quellenstatus: vollständiger Originalauftrag archiviert.** Die folgenden Kurzfassungen ordnen den Originalauftrag nach Art. Der Originalwortlaut mit Bedingungen, Grenzen, Beispielen und Auftragsreihenfolge bleibt vollständig erhalten. [Originalauftrag](sources/TASK_19_ORIGINAL.md) · [Einzelpunkte und Nachweise](matrix/TASK_19_DETAIL.md)

## Ursprüngliches Ziel

Echten ungewerteten Trainingsbetrieb für Einzelspieler mit auswählbaren Wissenswelten, Schwierigkeit, autoritativen Bots und persistierten Übungsergebnissen bereitstellen.

## Abhängigkeiten

Task 15 publizierte geeignete Fragen, Tasks 16–18 Engine, Scoring und Match-UI sowie Dashboard, Profile und Wissensuniversum aus früheren Tasks.

## Tatsächliche Herkunft

Primärquelle ist der ursprüngliche Projektauftrag aus der Chat-Anlage. Die Herkunft jeder Zeile ist mit nummeriertem Originalabschnitt und Zeile angegeben. Sekundärquellen zeigen die tatsächliche Umsetzung und Abnahme. [Technische Abnahme](../ACCEPTANCE_TASK_19.md) · [Stabilisierung](../PROJECT_STABILIZATION_TASK_19_1.md)

## Ziel und Kontext

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-001"></a>T19-001 | Deine Rolle | Erstelle ein tatsächlich spielbares Gaming-Erlebnis auf Basis der bereits entwickelten Game Engine, Scoring Engine und Matchoberfläche. | [Original §1, Z. 4](sources/TASK_19_ORIGINAL.md?plain=1#L4) |
| <a id="t19-002"></a>T19-002 | Reihenfolge des Entwicklungsauftrags | Überprüfe insbesondere: | [Original §2, Z. 16](sources/TASK_19_ORIGINAL.md?plain=1#L16) |
| <a id="t19-003"></a>T19-003 | Repository | Verwende tatsächlich vorhandene Verzeichnisse und Projektkonventionen. | [Original §3, Z. 40](sources/TASK_19_ORIGINAL.md?plain=1#L40) |

## Funktionsanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-006"></a>T19-006 | Hauptziele | Implementiere: | [Original §6, Z. 122](sources/TASK_19_ORIGINAL.md?plain=1#L122) |
| <a id="t19-007"></a>T19-007 | Grundprinzipien | Training ist ungewertet und spielt über dieselbe Engine und Matchoberfläche. Bots sind echte serverseitige Teilnehmende der Simulation. | [Original §7, Z. 148](sources/TASK_19_ORIGINAL.md?plain=1#L148) |
| <a id="t19-008"></a>T19-008 | Trainingszentrum | Trainingszentrum mit Schnellstart, Konfiguration, Solo, Themen und Schwierigkeitswahl, Botangebot und tatsächlicher Statistik. | [Original §8, Z. 166](sources/TASK_19_ORIGINAL.md?plain=1#L166) |
| <a id="t19-011"></a>T19-011 | Schnelltraining | Schnellstart mit wenigen Interaktionen und echten verfügbaren Fragen. Originalrichtwerte sind 10 gemischte EASY-/MEDIUM-Fragen, 15 Sekunden, STANDARD und Solo. Die Systemvorlage «Quick Brain» ist separat definiert. | [Original §11, Z. 242](sources/TASK_19_ORIGINAL.md?plain=1#L242) |
| <a id="t19-012"></a>T19-012 | Individuelles Training | Entwickle eine umfangreiche, aber intuitiv bedienbare Trainingskonfiguration. | [Original §12, Z. 263](sources/TASK_19_ORIGINAL.md?plain=1#L263) |
| <a id="t19-013"></a>T19-013 | Fragenanzahl | Zulässige Matchlängen nur innerhalb der Engine-Grenzen anbieten. 5, 10, 15, 20 und 30 Fragen sind vorgeschlagene Sessionlängen. Bei Mangel das tatsächlich mögliche Maximum anzeigen. | [Original §13, Z. 286](sources/TASK_19_ORIGINAL.md?plain=1#L286) |
| <a id="t19-014"></a>T19-014 | Themenauswahl | Spieler sollen: | [Original §14, Z. 304](sources/TASK_19_ORIGINAL.md?plain=1#L304) |
| <a id="t19-015"></a>T19-015 | Themenmeisterschaft | Entwickle einen spezialisierten Trainingsmodus für eine bestimmte Wissenswelt. | [Original §15, Z. 323](sources/TASK_19_ORIGINAL.md?plain=1#L323) |
| <a id="t19-016"></a>T19-016 | Schwierigkeitsauswahl | Verwende die vorhandenen Schwierigkeitsstufen: | [Original §16, Z. 349](sources/TASK_19_ORIGINAL.md?plain=1#L349) |
| <a id="t19-017"></a>T19-017 | Zeitkonfiguration | Serverseitige Zeitregeln mit verständlicher Auswahl. 5/10/15/20/30/60 Sekunden sind vorgeschlagene Standardwerte. | [Original §17, Z. 373](sources/TASK_19_ORIGINAL.md?plain=1#L373) |
| <a id="t19-018"></a>T19-018 | Entspanntes Training | Entspannten Modus mit verlängerter Antwort- und Auflösungszeit und passender Bewertungsstrategie anbieten. | [Original §18, Z. 392](sources/TASK_19_ORIGINAL.md?plain=1#L392) |
| <a id="t19-019"></a>T19-019 | Trainingsbewertung | Vorhandene Wertung STANDARD und PURE_ACCURACY für geeignete Trainingsarten verwenden. Training bleibt ohne Ranked-Folgen. | [Original §19, Z. 416](sources/TASK_19_ORIGINAL.md?plain=1#L416) |
| <a id="t19-041"></a>T19-041 | Bot-Duell | Einen Computergegner im Duell über den normalen Matchlebenszyklus verwenden. | [Original §41, Z. 1019](sources/TASK_19_ORIGINAL.md?plain=1#L1019) |
| <a id="t19-042"></a>T19-042 | Bot-Arena | In der Arena mehrere Computergegner innerhalb der festgelegten Grenzen unterstützen. Aktuelle Implementierung erlaubt maximal drei Bots. | [Original §42, Z. 1044](sources/TASK_19_ORIGINAL.md?plain=1#L1044) |
| <a id="t19-043"></a>T19-043 | Gegnerauswahl | Entwickle einen hochwertigen Bot-Auswahlbildschirm. | [Original §43, Z. 1065](sources/TASK_19_ORIGINAL.md?plain=1#L1065) |
| <a id="t19-044"></a>T19-044 | Zufälliger Gegner | Der Server soll aus den tatsächlich verfügbaren Bot-Profilen einen zulässigen Gegner auswählen. | [Original §44, Z. 1086](sources/TASK_19_ORIGINAL.md?plain=1#L1086) |
| <a id="t19-050"></a>T19-050 | Verfügbare Fragen prüfen | Verfügbarkeit aus publizierten, zum Modus und zur Auswahl passenden Fragen berechnen und die maximal mögliche Länge ausweisen. | [Original §50, Z. 1204](sources/TASK_19_ORIGINAL.md?plain=1#L1204) |
| <a id="t19-051"></a>T19-051 | Umgang mit unvollständiger Content-Freigabe | Bei unvollständiger Inhaltsfreigabe verständlich reagieren und nur zulässige Fragen verwenden. Im regulären Bestand ist der Start noch blockiert. | [Original §51, Z. 1225](sources/TASK_19_ORIGINAL.md?plain=1#L1225) |
| <a id="t19-052"></a>T19-052 | Trainingskonfiguration speichern | Verwende die bestehende Spieler-Einstellungsarchitektur aus Task 12. | [Original §52, Z. 1245](sources/TASK_19_ORIGINAL.md?plain=1#L1245) |
| <a id="t19-053"></a>T19-053 | Trainings-Presets | Sechs Systemvorlagen mit nachvollziehbarer Konfiguration bereitstellen. Namen und Vorgaben stehen im Original. | [Original §53, Z. 1266](sources/TASK_19_ORIGINAL.md?plain=1#L1266) |
| <a id="t19-055"></a>T19-055 | Trainingsstatistiken | Statistik nur aus gespeicherten abgeschlossenen Trainingsmatches ableiten. Bei fehlenden Daten verständlicher leerer Zustand. | [Original §55, Z. 1320](sources/TASK_19_ORIGINAL.md?plain=1#L1320) |
| <a id="t19-056"></a>T19-056 | Kategorienbezogene Trainingsstatistiken | Die verfügbaren Trainingsdaten nach Wissenswelt ausweisen und Stichprobengrösse sichtbar machen. | [Original §56, Z. 1346](sources/TASK_19_ORIGINAL.md?plain=1#L1346) |
| <a id="t19-057"></a>T19-057 | Schwierigkeitsvergleich | Verwende ausschliesslich tatsächliche Matchdaten. | [Original §57, Z. 1366](sources/TASK_19_ORIGINAL.md?plain=1#L1366) |
| <a id="t19-058"></a>T19-058 | Trainingsübersicht | Vermeide die vollständige Vorwegnahme der späteren Statistik- und Matchhistorienmodule. | [Original §58, Z. 1384](sources/TASK_19_ORIGINAL.md?plain=1#L1384) |
| <a id="t19-059"></a>T19-059 | Erneut spielen | Implementiere die Möglichkeit: | [Original §59, Z. 1401](sources/TASK_19_ORIGINAL.md?plain=1#L1401) |
| <a id="t19-061"></a>T19-061 | Gezieltes Wiederholungstraining | Wiederholungstraining anhand tatsächlich eigener Fehler und weiter publizierter Fragen anbieten. | [Original §61, Z. 1440](sources/TASK_19_ORIGINAL.md?plain=1#L1440) |
| <a id="t19-062"></a>T19-062 | Matchabschluss | Verwende den grundlegenden Matchabschluss aus Task 18. | [Original §62, Z. 1459](sources/TASK_19_ORIGINAL.md?plain=1#L1459) |
| <a id="t19-063"></a>T19-063 | Training und Ranked trennen | Training und Botresultate von Ranglisten und sonstiger kompetitiver Wertung trennen. | [Original §63, Z. 1480](sources/TASK_19_ORIGINAL.md?plain=1#L1480) |
| <a id="t19-072"></a>T19-072 | Dashboard-Integration | Zeige bei fehlendem freigegebenem Fragenbestand einen ehrlichen Verfügbarkeitszustand. | [Original §72, Z. 1662](sources/TASK_19_ORIGINAL.md?plain=1#L1662) |
| <a id="t19-073"></a>T19-073 | Wissensuniversum-Integration | Verwende vorhandene Navigation und Kategorie-Detailansichten. | [Original §73, Z. 1681](sources/TASK_19_ORIGINAL.md?plain=1#L1681) |
| <a id="t19-074"></a>T19-074 | Spielmodusübersicht | Kennzeichne noch nicht implementierte Modi weiterhin korrekt. | [Original §74, Z. 1697](sources/TASK_19_ORIGINAL.md?plain=1#L1697) |

## Optionale Anforderungen und Richtwerte

| Kennung | Option, Bedingung oder Richtwert | Herkunft | Zugehörige Anforderung |
| --- | --- | --- | --- |
| <a id="t19-013-e1"></a>T19-013-e1 | Die konkreten vorgeschlagenen Standardlängen sind Richtwerte innerhalb der Engine-Grenzen. | [Original §13, Z. 286](sources/TASK_19_ORIGINAL.md?plain=1#L286) | [T19-013](#t19-013) |
| <a id="t19-017-e1"></a>T19-017-e1 | Die empfohlenen Zeitwerte sind Ausgangswerte. | [Original §17, Z. 373](sources/TASK_19_ORIGINAL.md?plain=1#L373) | [T19-017](#t19-017) |
| <a id="t19-023-e1"></a>T19-023-e1 | Die Trefferwerte des Originalauftrags sind anfängliche, versionierbare Balancing-Richtwerte. | [Original §23, Z. 526](sources/TASK_19_ORIGINAL.md?plain=1#L526) | [T19-023](#t19-023) |

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-049"></a>T19-049 | Bot-Difficulty-Empfehlung | Optionale Empfehlung aus abgeschlossenen Duellen ableiten. Auswahl bleibt bei Spielenden. Technische Statistik kennt die letzten fünf Duelle. | [Original §49, Z. 1184](sources/TASK_19_ORIGINAL.md?plain=1#L1184) |
| <a id="t19-054"></a>T19-054 | Eigene Trainings-Presets | Optionale persönliche Vorlagen mit Namensgebung, Laden, Bearbeiten, Entfernen, Begrenzung und serverseitiger Validierung, falls sinnvoll integrierbar. 19.1 bietet lokale Browser-Vorlagen. Die Serververwaltung und Bearbeitung sind weiterhin offen. | [Original §54, Z. 1300](sources/TASK_19_ORIGINAL.md?plain=1#L1300) |
| <a id="t19-060"></a>T19-060 | Fragewiederholungen begrenzen | Jüngste Fragen kontrolliert berücksichtigen und bei kleinem Pool Wiederverwendung zulassen. Aktuell ziehen die letzten drei abgeschlossenen eigenen Trainingsmatches bereits gesehene Fragen in der Auswahl nach hinten. Ein unabhängiger Einzeltest des Bevorzugungspfads fehlt. | [Original §60, Z. 1420](sources/TASK_19_ORIGINAL.md?plain=1#L1420) |

## Technische Anforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-004"></a>T19-004 | Vorhandene Dokumentation | Passe die tatsächlichen Dateipfade an das Repository an. | [Original §4, Z. 62](sources/TASK_19_ORIGINAL.md?plain=1#L62) |
| <a id="t19-005"></a>T19-005 | Arbeitsumgebung | Verwende die bestehende technische Architektur: | [Original §5, Z. 91](sources/TASK_19_ORIGINAL.md?plain=1#L91) |
| <a id="t19-010"></a>T19-010 | Trainingsmodus-Registry | Zentrale Registry pro Modus mit IDs, Anzeigenamen, Regeln, zulässigen Optionen, Teilnehmerzahl und Verfügbarkeit. | [Original §10, Z. 214](sources/TASK_19_ORIGINAL.md?plain=1#L214) |
| <a id="t19-020"></a>T19-020 | Bot-System | Entwickle eine modulare serverseitige Bot Engine. | [Original §20, Z. 431](sources/TASK_19_ORIGINAL.md?plain=1#L431) |
| <a id="t19-021"></a>T19-021 | Bot-Teilnehmermodell | Verwende die bestehende Teilnehmerstruktur. | [Original §21, Z. 457](sources/TASK_19_ORIGINAL.md?plain=1#L457) |
| <a id="t19-022"></a>T19-022 | Bot-Schwierigkeitsstufen | Mindestens fünf unterscheidbare Schwierigkeitsstufen von ROOKIE bis MINDMASTER. | [Original §22, Z. 478](sources/TASK_19_ORIGINAL.md?plain=1#L478) |
| <a id="t19-023"></a>T19-023 | Bot-Genauigkeit | Zentrale versionierte Trefferwahrscheinlichkeiten nach Bot- und Frageschwierigkeit. Beispielwerte im Original sind Balancing-Startwerte für vier Optionen. | [Original §23, Z. 526](sources/TASK_19_ORIGINAL.md?plain=1#L526) |
| <a id="t19-024"></a>T19-024 | Kategoriebezogene Wissensprofile | Jeder Bot soll unterschiedliche Wissensstärken und Schwächen besitzen können. | [Original §24, Z. 577](sources/TASK_19_ORIGINAL.md?plain=1#L577) |
| <a id="t19-029"></a>T19-029 | Bot-Antwortgeschwindigkeit | Antwortdauer an Schwierigkeitsstufe und Persönlichkeit binden. Zeit bleibt innerhalb der serverseitig zulässigen Grenzen. | [Original §29, Z. 786](sources/TASK_19_ORIGINAL.md?plain=1#L786) |
| <a id="t19-030"></a>T19-030 | Realistische Antwortzeitverteilung | Die Antwortzeiten sollen nicht vollständig vorhersehbar sein. | [Original §30, Z. 812](sources/TASK_19_ORIGINAL.md?plain=1#L812) |
| <a id="t19-031"></a>T19-031 | Bot-Antwortentscheidungen | Entwickle einen nachvollziehbaren Bot-Answer-Planner. | [Original §31, Z. 830](sources/TASK_19_ORIGINAL.md?plain=1#L830) |
| <a id="t19-033"></a>T19-033 | Auswahl falscher Antworten | Wenn ein Bot falsch antwortet, muss eine tatsächlich falsche und zulässige Antwortoption gewählt werden. | [Original §33, Z. 865](sources/TASK_19_ORIGINAL.md?plain=1#L865) |
| <a id="t19-034"></a>T19-034 | Bot-Timeouts | Keine nachträgliche Bot-Antwort nach der Deadline. | [Original §34, Z. 882](sources/TASK_19_ORIGINAL.md?plain=1#L882) |
| <a id="t19-035"></a>T19-035 | Bot-Risikoverhalten | Verwende diese Eigenschaften ausschliesslich innerhalb nachvollziehbarer Simulationsregeln. | [Original §35, Z. 902](sources/TASK_19_ORIGINAL.md?plain=1#L902) |
| <a id="t19-037"></a>T19-037 | Bot-Entscheidungen fixieren | Entscheidung pro Bot und Runde fixieren. Wiederaufnahme darf Entscheidung und Zeitpunkt nicht unkontrolliert neu würfeln. | [Original §37, Z. 948](sources/TASK_19_ORIGINAL.md?plain=1#L948) |
| <a id="t19-038"></a>T19-038 | Bot-Scheduler | Der Bot-Scheduler muss: | [Original §38, Z. 965](sources/TASK_19_ORIGINAL.md?plain=1#L965) |
| <a id="t19-039"></a>T19-039 | Bot-Antwortabgabe | Bot-Antworten serverseitig und über dieselbe Deadline-, Zustands- und Antwortlogik verbuchen wie menschliche Antworten. | [Original §39, Z. 982](sources/TASK_19_ORIGINAL.md?plain=1#L982) |
| <a id="t19-040"></a>T19-040 | Bot-Punkte | Berücksichtige: | [Original §40, Z. 999](sources/TASK_19_ORIGINAL.md?plain=1#L999) |
| <a id="t19-065"></a>T19-065 | Datenbankmodell | Überprüfe die bestehenden Prisma-Modelle aus Task 16 und 17. | [Original §65, Z. 1515](sources/TASK_19_ORIGINAL.md?plain=1#L1515) |
| <a id="t19-066"></a>T19-066 | Migrationen | Erstelle notwendige Prisma-Migrationen kontrolliert. | [Original §66, Z. 1537](sources/TASK_19_ORIGINAL.md?plain=1#L1537) |
| <a id="t19-067"></a>T19-067 | Bot-Versionierung | Bot-Konfigurationen müssen versioniert werden. | [Original §67, Z. 1555](sources/TASK_19_ORIGINAL.md?plain=1#L1555) |
| <a id="t19-068"></a>T19-068 | Recovery und Serverneustart | Laufende Trainingseinheiten und Botaufträge nach Neustart sicher anhand persistierter Zustände fortsetzen. | [Original §68, Z. 1571](sources/TASK_19_ORIGINAL.md?plain=1#L1571) |
| <a id="t19-069"></a>T19-069 | Mehrere Backend-Instanzen | Doppelte Bot-Verarbeitung bei mehreren Backend-Instanzen verhindern. Lokale Konkurrenztests liegen vor, Betriebsabnahme offen. | [Original §69, Z. 1593](sources/TASK_19_ORIGINAL.md?plain=1#L1593) |
| <a id="t19-070"></a>T19-070 | API-Integration | Erstelle beziehungsweise erweitere geeignete API-Verträge. | [Original §70, Z. 1610](sources/TASK_19_ORIGINAL.md?plain=1#L1610) |
| <a id="t19-071"></a>T19-071 | Shared-Verträge | Ergänze die notwendigen Shared-Verträge. | [Original §71, Z. 1636](sources/TASK_19_ORIGINAL.md?plain=1#L1636) |

## Designanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-009"></a>T19-009 | Trainingszentrum – visuelle Gestaltung | Verwende: | [Original §9, Z. 193](sources/TASK_19_ORIGINAL.md?plain=1#L193) |
| <a id="t19-025"></a>T19-025 | Bot-Persönlichkeiten | Mindestens zwölf eigenständige Persönlichkeiten mit stabilen IDs, Stärken, Schwächen und wiedererkennbarer Gestaltung. | [Original §25, Z. 599](sources/TASK_19_ORIGINAL.md?plain=1#L599) |
| <a id="t19-026"></a>T19-026 | Bot-Charakterprofile | Verwende stabile technische Kennungen. | [Original §26, Z. 728](sources/TASK_19_ORIGINAL.md?plain=1#L728) |
| <a id="t19-027"></a>T19-027 | Bot-Avatare | Erstelle für die zwölf Bot-Persönlichkeiten eigene visuelle Avatare. | [Original §27, Z. 751](sources/TASK_19_ORIGINAL.md?plain=1#L751) |
| <a id="t19-028"></a>T19-028 | Bot-Schwächen | Jeder spezialisierte Bot soll neben Stärken auch nachvollziehbare Schwächen besitzen. | [Original §28, Z. 770](sources/TASK_19_ORIGINAL.md?plain=1#L770) |
| <a id="t19-045"></a>T19-045 | Gegner-Vergleich | Entwickle eine optionale Vergleichsansicht für Bot-Persönlichkeiten. | [Original §45, Z. 1100](sources/TASK_19_ORIGINAL.md?plain=1#L1100) |
| <a id="t19-046"></a>T19-046 | Bot-Personality-Theming | Jede Bot-Persönlichkeit soll einen passenden visuellen Akzent besitzen können. | [Original §46, Z. 1118](sources/TASK_19_ORIGINAL.md?plain=1#L1118) |
| <a id="t19-047"></a>T19-047 | Bot-Status während des Matches | Zeige geeignete tatsächliche Bot-Zustände. | [Original §47, Z. 1141](sources/TASK_19_ORIGINAL.md?plain=1#L1141) |
| <a id="t19-048"></a>T19-048 | Bot-Persönlichkeit während des Matches | Diese Reaktionen müssen ausschliesslich auf tatsächlich freigegebenen Matchereignissen basieren. | [Original §48, Z. 1163](sources/TASK_19_ORIGINAL.md?plain=1#L1163) |
| <a id="t19-075"></a>T19-075 | Responsive Gestaltung | Berücksichtige: | [Original §75, Z. 1723](sources/TASK_19_ORIGINAL.md?plain=1#L1723) |
| <a id="t19-076"></a>T19-076 | Barrierefreiheit | Keyboard, Zustandsbezeichnungen, Fokus, Kontrast, Touch und reduzierte Bewegung berücksichtigen. Manuelle Geräteabnahme bleibt offen. | [Original §76, Z. 1748](sources/TASK_19_ORIGINAL.md?plain=1#L1748) |

## Sicherheitsanforderungen und Datenschutz

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-032"></a>T19-032 | Umgang mit Lösungsdaten | Lösungsdaten und internen Seed im Server halten. Botentscheidungen geben sie nicht an Clients weiter. | [Original §32, Z. 851](sources/TASK_19_ORIGINAL.md?plain=1#L851) |
| <a id="t19-036"></a>T19-036 | Keine dynamische Manipulation | Ein Bot soll entsprechend seiner fixierten Persönlichkeit und Schwierigkeitsstufe spielen. | [Original §36, Z. 930](sources/TASK_19_ORIGINAL.md?plain=1#L930) |
| <a id="t19-077"></a>T19-077 | Sicherheitsanforderungen | Verhindere insbesondere: | [Original §77, Z. 1766](sources/TASK_19_ORIGINAL.md?plain=1#L1766) |
| <a id="t19-078"></a>T19-078 | Ressourcenbegrenzung | Definiere sinnvolle Grenzen für: | [Original §78, Z. 1785](sources/TASK_19_ORIGINAL.md?plain=1#L1785) |
| <a id="t19-079"></a>T19-079 | Datenschutz | Eigene Trainingsresultate in Export und bestehende Anonymisierung einbeziehen. Interne Bot-Pläne und Lösungen bleiben privat. | [Original §79, Z. 1802](sources/TASK_19_ORIGINAL.md?plain=1#L1802) |

## Abnahmekriterien und Prüfpflichten

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-080"></a>T19-080 | Bot-Balancing-Simulationen | Erstelle umfangreiche reproduzierbare Simulationen. | [Original §80, Z. 1818](sources/TASK_19_ORIGINAL.md?plain=1#L1818) |
| <a id="t19-081"></a>T19-081 | Balancing-Abnahme | Überprüfe insbesondere: | [Original §81, Z. 1841](sources/TASK_19_ORIGINAL.md?plain=1#L1841) |
| <a id="t19-082"></a>T19-082 | Unit-Tests der Bot Engine | Verwende deterministische Testdaten. | [Original §82, Z. 1859](sources/TASK_19_ORIGINAL.md?plain=1#L1859) |
| <a id="t19-083"></a>T19-083 | Unit-Tests der Trainingskonfiguration | Unit-Tests der Trainingskonfiguration | [Original §83, Z. 1883](sources/TASK_19_ORIGINAL.md?plain=1#L1883) |
| <a id="t19-084"></a>T19-084 | Integrationstests | Verwende isolierte Testdatenbanken und kontrollierte Testfragen. | [Original §84, Z. 1903](sources/TASK_19_ORIGINAL.md?plain=1#L1903) |
| <a id="t19-085"></a>T19-085 | Parallelitäts- und Recovery-Tests | Überprüfe konsistente Zustände und eindeutige Punktevergabe. | [Original §85, Z. 1926](sources/TASK_19_ORIGINAL.md?plain=1#L1926) |
| <a id="t19-086"></a>T19-086 | Vollständige Matchsimulationen | Erstelle mindestens folgende automatisierte Matchsimulationen: | [Original §86, Z. 1942](sources/TASK_19_ORIGINAL.md?plain=1#L1942) |
| <a id="t19-087"></a>T19-087 | Browser-End-to-End-Tests | Erstelle beziehungsweise erweitere die vorhandenen Playwright-Tests. | [Original §87, Z. 1990](sources/TASK_19_ORIGINAL.md?plain=1#L1990) |
| <a id="t19-088"></a>T19-088 | Responsive Browserprüfungen | Berücksichtige: | [Original §88, Z. 2017](sources/TASK_19_ORIGINAL.md?plain=1#L2017) |
| <a id="t19-089"></a>T19-089 | Visuelle Screenshots | Repräsentative Browser-Screenshots für wesentliche Training- und Bot-Zustände erstellen. | [Original §89, Z. 2037](sources/TASK_19_ORIGINAL.md?plain=1#L2037) |
| <a id="t19-090"></a>T19-090 | Performance | Führe abgestufte technische Prüfungen durch, soweit die Umgebung geeignet ist. | [Original §90, Z. 2064](sources/TASK_19_ORIGINAL.md?plain=1#L2064) |
| <a id="t19-091"></a>T19-091 | Regressionstests | Führe sämtliche relevanten bestehenden Projektprüfungen aus. | [Original §91, Z. 2090](sources/TASK_19_ORIGINAL.md?plain=1#L2090) |
| <a id="t19-092"></a>T19-092 | Continuous Integration | CI-Anforderungen und tatsächlich verfügbare Ausführung getrennt führen. Lokale Matrix liegt vor, Actions wurden auf Wunsch ausgesetzt. | [Original §92, Z. 2123](sources/TASK_19_ORIGINAL.md?plain=1#L2123) |
| <a id="t19-093"></a>T19-093 | Dokumentation | Erstelle beziehungsweise aktualisiere: | [Original §93, Z. 2144](sources/TASK_19_ORIGINAL.md?plain=1#L2144) |
| <a id="t19-095"></a>T19-095 | GitHub-Sicherung | Sichere während der Entwicklung regelmässig nachvollziehbare Zwischenstände. | [Original §95, Z. 2244](sources/TASK_19_ORIGINAL.md?plain=1#L2244) |
| <a id="t19-096"></a>T19-096 | Verbindliche Abnahmekriterien | Verbindliche Abnahme je Originalkriterium. Technisch geprüfte Fixture-Matches und aktiv freigegebenes Trainingsangebot getrennt bewerten. | [Original §96, Z. 2299](sources/TASK_19_ORIGINAL.md?plain=1#L2299) |
| <a id="t19-098"></a>T19-098 | Abschlussbericht | Erstelle einen vollständigen technischen Abschlussbericht. | [Original §98, Z. 2372](sources/TASK_19_ORIGINAL.md?plain=1#L2372) |
| <a id="t19-099"></a>T19-099 | Projektfortschritt | Projektfortschritt | [Original §99, Z. 2469](sources/TASK_19_ORIGINAL.md?plain=1#L2469) |
| <a id="t19-100"></a>T19-100 | Abschlussanweisung | Implementiere anschliessend das vollständige Trainingszentrum sowie die serverseitige Bot Engine. | [Original §100, Z. 2485](sources/TASK_19_ORIGINAL.md?plain=1#L2485) |

## Abgrenzung und Übergaben

§94 und §97 lassen ausführlichen Matchabschluss, öffentliche Multiplayermatches, Ranked, XP, Kontolevel, Achievements, Währungen und weitergehende Personalisierung bei späteren Tasks.

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t19-064"></a>T19-064 | Vorbereitung von XP | Nachvollziehbare Ereignisse als spätere XP-Grundlage vorbereiten. Keine aktuelle Vergabe von XP, Leveln, Achievements oder Währungen. | [Original §64, Z. 1495](sources/TASK_19_ORIGINAL.md?plain=1#L1495) |
| <a id="t19-094"></a>T19-094 | Vorbereitung späterer Aufgaben | Die neue Architektur soll geeignete Erweiterungspunkte bieten. | [Original §94, Z. 2190](sources/TASK_19_ORIGINAL.md?plain=1#L2190) |
| <a id="t19-097"></a>T19-097 | Nicht Bestandteil von Task 19 | Implementiere noch nicht: | [Original §97, Z. 2346](sources/TASK_19_ORIGINAL.md?plain=1#L2346) |

## Verbindliche Einzelkriterien aus Abschnitt 96

Die Formulierungen stammen aus dem Originalauftrag. Die Links führen zum funktionalen Abschnitt. Die zentrale Matrix enthält Implementierung, Tests und Status je Kriterium.

| Kennung | Originalkriterium | Herkunft | Fachanforderung |
| --- | --- | --- | --- |
| <a id="t19-096-001"></a>T19-096.001 | Die tatsächlichen vorherigen Entwicklungsstände geprüft wurden. | [§96 · Z. 2303](sources/TASK_19_ORIGINAL.md?plain=1#L2303) | [T19-004](#t19-004) |
| <a id="t19-096-002"></a>T19-096.002 | Das Trainingszentrum funktioniert. | [§96 · Z. 2304](sources/TASK_19_ORIGINAL.md?plain=1#L2304) | [T19-008](#t19-008) |
| <a id="t19-096-003"></a>T19-096.003 | Schnelltraining tatsächlich gestartet werden kann. | [§96 · Z. 2305](sources/TASK_19_ORIGINAL.md?plain=1#L2305) | [T19-011](#t19-011) |
| <a id="t19-096-004"></a>T19-096.004 | Individuelle Trainingskonfigurationen funktionieren. | [§96 · Z. 2306](sources/TASK_19_ORIGINAL.md?plain=1#L2306) | [T19-012](#t19-012) |
| <a id="t19-096-005"></a>T19-096.005 | Themenbezogenes Training funktioniert. | [§96 · Z. 2307](sources/TASK_19_ORIGINAL.md?plain=1#L2307) | [T19-015](#t19-015) |
| <a id="t19-096-006"></a>T19-096.006 | Schwierigkeitsauswahl funktioniert. | [§96 · Z. 2308](sources/TASK_19_ORIGINAL.md?plain=1#L2308) | [T19-016](#t19-016) |
| <a id="t19-096-007"></a>T19-096.007 | Die bestehende Game Engine verwendet wird. | [§96 · Z. 2309](sources/TASK_19_ORIGINAL.md?plain=1#L2309) | [T19-007](#t19-007) |
| <a id="t19-096-008"></a>T19-096.008 | Die bestehende Scoring Engine verwendet wird. | [§96 · Z. 2310](sources/TASK_19_ORIGINAL.md?plain=1#L2310) | [T19-019](#t19-019) |
| <a id="t19-096-009"></a>T19-096.009 | Die bestehende Matchoberfläche verwendet wird. | [§96 · Z. 2311](sources/TASK_19_ORIGINAL.md?plain=1#L2311) | [T19-008](#t19-008) |
| <a id="t19-096-010"></a>T19-096.010 | Solo-Matches vollständig funktionieren. | [§96 · Z. 2312](sources/TASK_19_ORIGINAL.md?plain=1#L2312) | [T19-012](#t19-012) |
| <a id="t19-096-011"></a>T19-096.011 | Bot-Duelle vollständig funktionieren. | [§96 · Z. 2313](sources/TASK_19_ORIGINAL.md?plain=1#L2313) | [T19-041](#t19-041) |
| <a id="t19-096-012"></a>T19-096.012 | Bot-Arena innerhalb der definierten Teilnehmergrenzen funktioniert. | [§96 · Z. 2314](sources/TASK_19_ORIGINAL.md?plain=1#L2314) | [T19-042](#t19-042) |
| <a id="t19-096-013"></a>T19-096.013 | Mindestens fünf Bot-Schwierigkeitsstufen vorhanden sind. | [§96 · Z. 2315](sources/TASK_19_ORIGINAL.md?plain=1#L2315) | [T19-022](#t19-022) |
| <a id="t19-096-014"></a>T19-096.014 | Mindestens zwölf eigenständige Bot-Persönlichkeiten vorhanden sind. | [§96 · Z. 2316](sources/TASK_19_ORIGINAL.md?plain=1#L2316) | [T19-025](#t19-025) |
| <a id="t19-096-015"></a>T19-096.015 | Bot-Wissensprofile nachvollziehbar sind. | [§96 · Z. 2317](sources/TASK_19_ORIGINAL.md?plain=1#L2317) | [T19-024](#t19-024) |
| <a id="t19-096-016"></a>T19-096.016 | Bot-Antwortzeiten nachvollziehbar sind. | [§96 · Z. 2318](sources/TASK_19_ORIGINAL.md?plain=1#L2318) | [T19-029](#t19-029) |
| <a id="t19-096-017"></a>T19-096.017 | Bot-Antworten serverseitig verarbeitet werden. | [§96 · Z. 2319](sources/TASK_19_ORIGINAL.md?plain=1#L2319) | [T19-039](#t19-039) |
| <a id="t19-096-018"></a>T19-096.018 | Bots eindeutig als Computergegner gekennzeichnet sind. | [§96 · Z. 2320](sources/TASK_19_ORIGINAL.md?plain=1#L2320) | [T19-047](#t19-047) |
| <a id="t19-096-019"></a>T19-096.019 | Bots keine Spielregeln umgehen. | [§96 · Z. 2321](sources/TASK_19_ORIGINAL.md?plain=1#L2321) | [T19-036](#t19-036) |
| <a id="t19-096-020"></a>T19-096.020 | Bot-Antwortentscheidungen versioniert beziehungsweise reproduzierbar sind. | [§96 · Z. 2322](sources/TASK_19_ORIGINAL.md?plain=1#L2322) | [T19-037](#t19-037) |
| <a id="t19-096-021"></a>T19-096.021 | Bot-Scheduler funktioniert. | [§96 · Z. 2323](sources/TASK_19_ORIGINAL.md?plain=1#L2323) | [T19-038](#t19-038) |
| <a id="t19-096-022"></a>T19-096.022 | Doppelte Bot-Antworten verhindert werden. | [§96 · Z. 2324](sources/TASK_19_ORIGINAL.md?plain=1#L2324) | [T19-039](#t19-039) |
| <a id="t19-096-023"></a>T19-096.023 | Recovery funktioniert. | [§96 · Z. 2325](sources/TASK_19_ORIGINAL.md?plain=1#L2325) | [T19-068](#t19-068) |
| <a id="t19-096-024"></a>T19-096.024 | Training und Ranked klar getrennt sind. | [§96 · Z. 2326](sources/TASK_19_ORIGINAL.md?plain=1#L2326) | [T19-063](#t19-063) |
| <a id="t19-096-025"></a>T19-096.025 | Trainingsstatistiken tatsächliche Daten verwenden. | [§96 · Z. 2327](sources/TASK_19_ORIGINAL.md?plain=1#L2327) | [T19-055](#t19-055) |
| <a id="t19-096-026"></a>T19-096.026 | Erneutes Spielen funktioniert. | [§96 · Z. 2328](sources/TASK_19_ORIGINAL.md?plain=1#L2328) | [T19-059](#t19-059) |
| <a id="t19-096-027"></a>T19-096.027 | Dashboard-Integration funktioniert. | [§96 · Z. 2329](sources/TASK_19_ORIGINAL.md?plain=1#L2329) | [T19-072](#t19-072) |
| <a id="t19-096-028"></a>T19-096.028 | Wissensuniversum-Integration funktioniert. | [§96 · Z. 2330](sources/TASK_19_ORIGINAL.md?plain=1#L2330) | [T19-073](#t19-073) |
| <a id="t19-096-029"></a>T19-096.029 | Responsive Oberflächen vorhanden sind. | [§96 · Z. 2331](sources/TASK_19_ORIGINAL.md?plain=1#L2331) | [T19-075](#t19-075) |
| <a id="t19-096-030"></a>T19-096.030 | Balancing-Simulationen durchgeführt wurden. | [§96 · Z. 2332](sources/TASK_19_ORIGINAL.md?plain=1#L2332) | [T19-080](#t19-080) |
| <a id="t19-096-031"></a>T19-096.031 | Relevante Unit-Tests erfolgreich sind. | [§96 · Z. 2333](sources/TASK_19_ORIGINAL.md?plain=1#L2333) | [T19-082](#t19-082) |
| <a id="t19-096-032"></a>T19-096.032 | Relevante Integrationstests erfolgreich sind. | [§96 · Z. 2334](sources/TASK_19_ORIGINAL.md?plain=1#L2334) | [T19-084](#t19-084) |
| <a id="t19-096-033"></a>T19-096.033 | Mindestens ein vollständiges Bot-Duell im Browser erfolgreich getestet wurde. | [§96 · Z. 2335](sources/TASK_19_ORIGINAL.md?plain=1#L2335) | [T19-087](#t19-087) |
| <a id="t19-096-034"></a>T19-096.034 | Aussagekräftige Screenshots vorhanden sind. | [§96 · Z. 2336](sources/TASK_19_ORIGINAL.md?plain=1#L2336) | [T19-089](#t19-089) |
| <a id="t19-096-035"></a>T19-096.035 | Sicherheitsanforderungen erfüllt sind. | [§96 · Z. 2337](sources/TASK_19_ORIGINAL.md?plain=1#L2337) | [T19-077](#t19-077) |
| <a id="t19-096-036"></a>T19-096.036 | Die Dokumentation aktualisiert wurde. | [§96 · Z. 2338](sources/TASK_19_ORIGINAL.md?plain=1#L2338) | [T19-093](#t19-093) |
| <a id="t19-096-037"></a>T19-096.037 | Extern blockierte Prüfungen dokumentiert wurden. | [§96 · Z. 2339](sources/TASK_19_ORIGINAL.md?plain=1#L2339) | [T19-098](#t19-098) |
| <a id="t19-096-038"></a>T19-096.038 | Sämtliche tatsächlichen Änderungen auf GitHub gesichert wurden. | [§96 · Z. 2340](sources/TASK_19_ORIGINAL.md?plain=1#L2340) | [T19-095](#t19-095) |

## Tatsächliche Freigabegrenzen am Prüfbasisstand

Technische Referenzabläufe laufen mit autorisierten Testfixtures. Die reguläre Datenbank hat 0 publizierte Fragen. 19.1 ergänzt benannte Vorlagen lokal am Gerät. Serverseitige Speicherung, Bearbeiten vorhandener Vorlagen und geräteübergreifende Verfügbarkeit sind davon nicht belegt.

[Abnahmematrix](REQUIREMENTS_MATRIX.md#task-19)

### Ergänzung Task 19.2

T19.2-33 bestätigt die kontogebundene Speicherung nachträglich als Pflicht. Sie ist im Produktstand ab 43a6134 umgesetzt. Frühere Hinweise zu lokal gespeicherten Vorlagen beziehen sich auf 19.1. [Prüfstand](../acceptance/TASK_19.md)

## Gestalterische Revision MC-009-R1 · 10. Dezember 2026

Bei Änderungen dieser Task gelten [DESIGN.md](../../DESIGN.md) und der [autorisierte Redesign-Auftrag](sources/GLOBAL_ANTI_SLOP_REDESIGN_WORK_ORDER.md). Sie ersetzen frühere Stilvorgaben für Farbwelt, Effekte, Typografie und Komposition. Die dokumentierten funktionalen Abnahmekriterien und Sicherheitsverträge gelten weiterhin.

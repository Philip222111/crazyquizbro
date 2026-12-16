# Task 16 · Serverseitige Game Engine und autoritative Match-Zustandsmaschine

**Quellenstatus: vollständiger Originalauftrag archiviert.** Die folgenden Kurzfassungen ordnen den Originalauftrag nach Art. Der Originalwortlaut mit Bedingungen, Grenzen, Beispielen und Auftragsreihenfolge bleibt vollständig erhalten. [Originalauftrag](sources/TASK_16_ORIGINAL.md) · [Einzelpunkte und Nachweise](matrix/TASK_16_DETAIL.md)

## Ursprüngliches Ziel

Ein wiederherstellbares, deterministisches und serverautoritatives Matchfundament am tatsächlichen Referenzmatch belegen.

## Abhängigkeiten

Task 14 für veröffentlichte Fragenrevisionen, Task 15 für den Contentvertrag, Auth, PostgreSQL und bestehende Shared-Verträge.

## Tatsächliche Herkunft

Primärquelle ist der ursprüngliche Projektauftrag aus der Chat-Anlage. Die Herkunft jeder Zeile ist mit nummeriertem Originalabschnitt und Zeile angegeben. Sekundärquellen zeigen die tatsächliche Umsetzung und Abnahme. [Technische Abnahme](../ACCEPTANCE_TASK_16.md) · [Stabilisierung](../PROJECT_STABILIZATION_TASK_19_1.md)

## Ziel und Kontext

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-001"></a>T16-001 | Deine Rolle | Entwickle keine isolierte Wegwerfimplementierung für einen einzelnen Quizmodus. | [Original §1, Z. 4](sources/TASK_16_ORIGINAL.md?plain=1#L4) |
| <a id="t16-002"></a>T16-002 | Repository und Entwicklungsstand | Entwicklungsgrundlage: | [Original §2, Z. 16](sources/TASK_16_ORIGINAL.md?plain=1#L16) |

## Funktionsanforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-011"></a>T16-011 | Referenzmatch | Interner authentifizierter Single-Choice-Referenzmatch. 10 Fragen, 15 s Antwort, 3 s Vorbereitung und 4 s Auflösung sind konfigurierbare Richtwerte. | [Original §11, Z. 296](sources/TASK_16_ORIGINAL.md?plain=1#L296) |
| <a id="t16-012"></a>T16-012 | Match-Zustandsmaschine | Explizite Matchmaschine mit erlaubten Aktionen, Folgezuständen, Voraussetzungen, Seiteneffekten, persistierten Ereignissen und terminalen Zuständen. | [Original §12, Z. 317](sources/TASK_16_ORIGINAL.md?plain=1#L317) |
| <a id="t16-013"></a>T16-013 | Runden-Zustandsmaschine | Explizite Rundenmaschine mit fixierter Fragenrevision und autoritativen Zeitmarken. Pro Runde genau eine reguläre Auflösung. | [Original §13, Z. 350](sources/TASK_16_ORIGINAL.md?plain=1#L350) |
| <a id="t16-014"></a>T16-014 | Teilnehmer-Zustände | Teilnahme, Bereitschaft, Antwortaktivität, Fortschritt und getrennte Verbindungszustände modellieren. Vollständiger Multiplayer-Reconnect folgt später. | [Original §14, Z. 390](sources/TASK_16_ORIGINAL.md?plain=1#L390) |
| <a id="t16-015"></a>T16-015 | Match-Erstellung | Implementiere einen serverseitigen Prozess zur Erstellung eines Matches. | [Original §15, Z. 420](sources/TASK_16_ORIGINAL.md?plain=1#L420) |
| <a id="t16-016"></a>T16-016 | Fragenverfügbarkeit | Nur geeignete publizierte Fragen erlauben und zu kleinen Bestand nachvollziehbar ablehnen. | [Original §16, Z. 444](sources/TASK_16_ORIGINAL.md?plain=1#L444) |
| <a id="t16-017"></a>T16-017 | Serverseitige Fragenauswahl | Entwickle eine zentrale Fragenauswahlkomponente. | [Original §17, Z. 467](sources/TASK_16_ORIGINAL.md?plain=1#L467) |
| <a id="t16-018"></a>T16-018 | Faire Zufallsauswahl | Serverzufall, testbarer Zufall, reproduzierbare Auswahl und keine Wiederholung pro Match. Seed bleibt vor unberechtigten Clients verborgen. | [Original §18, Z. 488](sources/TASK_16_ORIGINAL.md?plain=1#L488) |
| <a id="t16-019"></a>T16-019 | Fragenrevisionen fixieren | Jeder Match muss die konkret ausgewählten Fragenrevisionen fixieren. | [Original §19, Z. 508](sources/TASK_16_ORIGINAL.md?plain=1#L508) |
| <a id="t16-020"></a>T16-020 | Antwortreihenfolge | Bei geeigneten Fragetypen soll die Reihenfolge der Antwortoptionen serverseitig gemischt werden können. | [Original §20, Z. 530](sources/TASK_16_ORIGINAL.md?plain=1#L530) |
| <a id="t16-033"></a>T16-033 | Antwortauswertung | Implementiere die grundlegende serverseitige Antwortauswertung. | [Original §33, Z. 813](sources/TASK_16_ORIGINAL.md?plain=1#L813) |
| <a id="t16-034"></a>T16-034 | Vorbereitung des Punktesystems | In Task 16 soll die Engine bereits einen geeigneten Bewertungsvertrag bereitstellen. | [Original §34, Z. 837](sources/TASK_16_ORIGINAL.md?plain=1#L837) |
| <a id="t16-035"></a>T16-035 | Antwortfreigabe und Auflösungsphase | Die korrekte Antwort darf erst dann offengelegt werden, wenn die betreffende Runde verbindlich geschlossen wurde. | [Original §35, Z. 868](sources/TASK_16_ORIGINAL.md?plain=1#L868) |
| <a id="t16-036"></a>T16-036 | Timeout-Verhalten | Wenn ein Teilnehmer innerhalb des gültigen Zeitfensters keine Antwort abgibt, muss dies eindeutig behandelt werden. | [Original §36, Z. 889](sources/TASK_16_ORIGINAL.md?plain=1#L889) |
| <a id="t16-037"></a>T16-037 | Rundenfortschritt | Implementiere den kontrollierten Übergang zur nächsten Runde. | [Original §37, Z. 901](sources/TASK_16_ORIGINAL.md?plain=1#L901) |
| <a id="t16-038"></a>T16-038 | Matchabschluss | Regulären Matchabschluss genau einmal persistieren und zeitlich vom blossen Clientabschluss unterscheiden. | [Original §38, Z. 920](sources/TASK_16_ORIGINAL.md?plain=1#L920) |
| <a id="t16-039"></a>T16-039 | Matchabbruch | Implementiere kontrollierte Abbruchmöglichkeiten. | [Original §39, Z. 943](sources/TASK_16_ORIGINAL.md?plain=1#L943) |
| <a id="t16-044"></a>T16-044 | REST API | Erstelle geeignete serverseitige Schnittstellen für die Engine. | [Original §44, Z. 1080](sources/TASK_16_ORIGINAL.md?plain=1#L1080) |
| <a id="t16-050"></a>T16-050 | Technisches Testlabor | Erstelle bei Bedarf eine kleine entwicklungsinterne Möglichkeit, die Game Engine kontrolliert zu testen. | [Original §50, Z. 1247](sources/TASK_16_ORIGINAL.md?plain=1#L1247) |

## Optionale Anforderungen und Richtwerte

| Kennung | Option, Bedingung oder Richtwert | Herkunft | Zugehörige Anforderung |
| --- | --- | --- | --- |
| <a id="t16-011-e1"></a>T16-011-e1 | Die Zahlen des internen Referenzmatches sind konfigurierbare Ausgangswerte. | [Original §11, Z. 296](sources/TASK_16_ORIGINAL.md?plain=1#L296) | [T16-011](#t16-011) |
| <a id="t16-021-e1"></a>T16-021-e1 | Weitere einfache Fragetypen sind bei vollständiger Unterstützung und vertretbarer Integration optional. | [Original §21, Z. 544](sources/TASK_16_ORIGINAL.md?plain=1#L544) | [T16-021](#t16-021) |

## Technische Anforderungen

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-003"></a>T16-003 | Vorherige Aufgaben überprüfen | Überprüfe zusätzlich: | [Original §3, Z. 34](sources/TASK_16_ORIGINAL.md?plain=1#L34) |
| <a id="t16-004"></a>T16-004 | Arbeitsumgebung | Erstelle einen geeigneten Entwicklungsbranch: | [Original §4, Z. 77](sources/TASK_16_ORIGINAL.md?plain=1#L77) |
| <a id="t16-005"></a>T16-005 | Hauptziel | Entwickle eine zentrale Game Engine, die einen Quizmatch vollständig serverseitig verwalten kann. | [Original §5, Z. 111](sources/TASK_16_ORIGINAL.md?plain=1#L111) |
| <a id="t16-006"></a>T16-006 | Architekturprinzipien | Architekturprinzipien für Serverautorität, Determinismus, Erweiterbarkeit, Zustandskonsistenz, Ereignisse, Testbarkeit, Sicherheit und Recovery. | [Original §6, Z. 140](sources/TASK_16_ORIGINAL.md?plain=1#L140) |
| <a id="t16-007"></a>T16-007 | Modulstruktur | Erstelle eine nachvollziehbare Modulstruktur innerhalb des bestehenden Backend-Projekts. | [Original §7, Z. 176](sources/TASK_16_ORIGINAL.md?plain=1#L176) |
| <a id="t16-008"></a>T16-008 | Match-Identität | Berücksichtige: | [Original §8, Z. 214](sources/TASK_16_ORIGINAL.md?plain=1#L214) |
| <a id="t16-009"></a>T16-009 | Matchkonfiguration | Typisierte Matchkonfiguration mit serverseitiger Validierung von Modus, Fragenzahl, Themen, Stufen, Fragetyp, Zeitfenstern, Teilnehmenden und Regelsatzgrenzen. | [Original §9, Z. 240](sources/TASK_16_ORIGINAL.md?plain=1#L240) |
| <a id="t16-010"></a>T16-010 | Spielmodus-Architektur | Bereite eine erweiterbare Registry beziehungsweise Schnittstelle für Spielmodusregeln vor. | [Original §10, Z. 269](sources/TASK_16_ORIGINAL.md?plain=1#L269) |
| <a id="t16-021"></a>T16-021 | Fragentyp-Registry | Erweiterbarer Fragetypvertrag und mindestens Single Choice vollständig autoritativ. Weitere Typen sind nur bei tatsächlich unterstütztem Pfad optional. | [Original §21, Z. 544](sources/TASK_16_ORIGINAL.md?plain=1#L544) |
| <a id="t16-026"></a>T16-026 | Autoritative Zeitverwaltung | Vertraue niemals einer vom Client gemeldeten Antwortzeit. | [Original §26, Z. 661](sources/TASK_16_ORIGINAL.md?plain=1#L661) |
| <a id="t16-027"></a>T16-027 | Deadline-Regeln | Ablaufgrenze anhand von Serverzeit eindeutig, inkl. Deadline-Grenzfälle. Zeit des Clients darf den Entscheid nicht beeinflussen. | [Original §27, Z. 681](sources/TASK_16_ORIGINAL.md?plain=1#L681) |
| <a id="t16-028"></a>T16-028 | Clock-Abstraktion | Entwickle eine kontrollierbare Zeitabstraktion für die Game Engine. | [Original §28, Z. 702](sources/TASK_16_ORIGINAL.md?plain=1#L702) |
| <a id="t16-029"></a>T16-029 | Scheduler | Fällige Übergänge anhand persistierter Zustände erkennen und auslösen. Die Verarbeitung bleibt bei doppelter Arbeit konsistent. | [Original §29, Z. 720](sources/TASK_16_ORIGINAL.md?plain=1#L720) |
| <a id="t16-030"></a>T16-030 | Wiederherstellung nach Serverneustart | Die Engine muss aktive Matchzustände nach einem Serverneustart erkennen können. | [Original §30, Z. 741](sources/TASK_16_ORIGINAL.md?plain=1#L741) |
| <a id="t16-031"></a>T16-031 | Horizontale Skalierbarkeit | Konkurrierende Instanzen am gleichen persistierten Zustand koordinieren. Lokal belegt, produktionsnahe Skalierung offen. | [Original §31, Z. 768](sources/TASK_16_ORIGINAL.md?plain=1#L768) |
| <a id="t16-032"></a>T16-032 | Zustandsversionierung | Jeder Matchzustand soll eine nachvollziehbare Version besitzen. | [Original §32, Z. 792](sources/TASK_16_ORIGINAL.md?plain=1#L792) |
| <a id="t16-040"></a>T16-040 | Persistenz | Verwende das bestehende Prisma- und PostgreSQL-Datenmodell. | [Original §40, Z. 973](sources/TASK_16_ORIGINAL.md?plain=1#L973) |
| <a id="t16-041"></a>T16-041 | Datenbankmigrationen | Erstelle notwendige Prisma-Migrationen. | [Original §41, Z. 1004](sources/TASK_16_ORIGINAL.md?plain=1#L1004) |
| <a id="t16-042"></a>T16-042 | Matchereignisse | Entwickle typisierte Matchereignisse. | [Original §42, Z. 1026](sources/TASK_16_ORIGINAL.md?plain=1#L1026) |
| <a id="t16-043"></a>T16-043 | Ereigniskonsistenz | Ein erfolgreich gespeicherter Matchzustand darf nicht unkontrolliert ohne zugehörige Ereignisinformation bleiben. | [Original §43, Z. 1062](sources/TASK_16_ORIGINAL.md?plain=1#L1062) |
| <a id="t16-046"></a>T16-046 | Fehlerverträge | Verwende konsistente API-Fehlercodes. | [Original §46, Z. 1136](sources/TASK_16_ORIGINAL.md?plain=1#L1136) |
| <a id="t16-048"></a>T16-048 | Öffentliche Match-Snapshots | Entwickle einen öffentlichen Match-Snapshot. | [Original §48, Z. 1191](sources/TASK_16_ORIGINAL.md?plain=1#L1191) |
| <a id="t16-049"></a>T16-049 | Shared-Verträge | Ergänze geeignete typisierte Verträge im bestehenden Shared-Package. | [Original §49, Z. 1217](sources/TASK_16_ORIGINAL.md?plain=1#L1217) |
| <a id="t16-051"></a>T16-051 | Observability und Logging | Vermeide: | [Original §51, Z. 1278](sources/TASK_16_ORIGINAL.md?plain=1#L1278) |

## Designanforderungen

Der Originalauftrag weist hierfür keine eigenen Abschnitte aus. Einzelbedingungen und Beispiele sind an den jeweiligen Fachabschnitten nachgewiesen.

## Sicherheitsanforderungen und Datenschutz

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-022"></a>T16-022 | Öffentliche Fragenprojektion | Eigene öffentliche Projektion für aktive Fragen. Lösungen, Korrektmarker, Erklärung, redaktionelle Informationen, zukünftige Fragen und Seed bleiben bis zum zulässigen Zeitpunkt privat. | [Original §22, Z. 567](sources/TASK_16_ORIGINAL.md?plain=1#L567) |
| <a id="t16-023"></a>T16-023 | Antwortannahme | Implementiere eine serverseitige Antwortannahme. | [Original §23, Z. 599](sources/TASK_16_ORIGINAL.md?plain=1#L599) |
| <a id="t16-024"></a>T16-024 | Verbindliche Antwortabgabe | Verwende zunächst folgende Standardregel: | [Original §24, Z. 628](sources/TASK_16_ORIGINAL.md?plain=1#L628) |
| <a id="t16-025"></a>T16-025 | Idempotenz | Mutierende Aktionen gegen Wiederholung absichern. Identische Wiederholung verwendet die ursprüngliche Annahme, widersprüchliche Aktion wird abgelehnt. | [Original §25, Z. 640](sources/TASK_16_ORIGINAL.md?plain=1#L640) |
| <a id="t16-045"></a>T16-045 | Autorisierung | Überprüfe insbesondere: | [Original §45, Z. 1108](sources/TASK_16_ORIGINAL.md?plain=1#L1108) |
| <a id="t16-052"></a>T16-052 | Sicherheitsmassnahmen | Berücksichtige bereits die späteren Anti-Cheat-Anforderungen. | [Original §52, Z. 1306](sources/TASK_16_ORIGINAL.md?plain=1#L1306) |
| <a id="t16-053"></a>T16-053 | Ressourcenbegrenzung | Verhindere unkontrollierten Ressourcenverbrauch. | [Original §53, Z. 1330](sources/TASK_16_ORIGINAL.md?plain=1#L1330) |

## Abnahmekriterien und Prüfpflichten

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-054"></a>T16-054 | Unit-Tests der Zustandsmaschine | Erstelle umfangreiche deterministische Tests. | [Original §54, Z. 1350](sources/TASK_16_ORIGINAL.md?plain=1#L1350) |
| <a id="t16-055"></a>T16-055 | Unit-Tests der Fragenauswahl | Verwende kleine kontrollierte Fixtures. | [Original §55, Z. 1375](sources/TASK_16_ORIGINAL.md?plain=1#L1375) |
| <a id="t16-056"></a>T16-056 | Unit-Tests der Antwortannahme | Die genaue zeitliche Erwartung muss mit der definierten Deadline-Regel übereinstimmen. | [Original §56, Z. 1394](sources/TASK_16_ORIGINAL.md?plain=1#L1394) |
| <a id="t16-057"></a>T16-057 | Datenbank-Integrationstests | Verwende eine isolierte Testdatenbank. | [Original §57, Z. 1416](sources/TASK_16_ORIGINAL.md?plain=1#L1416) |
| <a id="t16-058"></a>T16-058 | Parallelitäts- und Race-Condition-Tests | Überprüfe, dass keine widersprüchlichen Zustände entstehen. | [Original §58, Z. 1440](sources/TASK_16_ORIGINAL.md?plain=1#L1440) |
| <a id="t16-059"></a>T16-059 | Vollständige Matchsimulation | Erstelle mindestens eine vollständige automatisierte Matchsimulation. | [Original §59, Z. 1459](sources/TASK_16_ORIGINAL.md?plain=1#L1459) |
| <a id="t16-060"></a>T16-060 | Performance-Prüfung | Führe eine realistische technische Basisprüfung der Engine durch. | [Original §60, Z. 1487](sources/TASK_16_ORIGINAL.md?plain=1#L1487) |
| <a id="t16-061"></a>T16-061 | Regressionstests | Führe sämtliche relevanten vorhandenen Prüfungen aus. | [Original §61, Z. 1517](sources/TASK_16_ORIGINAL.md?plain=1#L1517) |
| <a id="t16-062"></a>T16-062 | Continuous Integration | Lokale Prüfungen und CI-Integration dokumentieren. Die später erbetene Actions-Pause hebt den Originalwortlaut nicht auf. | [Original §62, Z. 1553](sources/TASK_16_ORIGINAL.md?plain=1#L1553) |
| <a id="t16-064"></a>T16-064 | Dokumentation | Erstelle beziehungsweise aktualisiere: | [Original §64, Z. 1616](sources/TASK_16_ORIGINAL.md?plain=1#L1616) |
| <a id="t16-065"></a>T16-065 | GitHub-Sicherung | Sichere während der Entwicklung regelmässig sinnvolle Zwischenstände. | [Original §65, Z. 1680](sources/TASK_16_ORIGINAL.md?plain=1#L1680) |
| <a id="t16-066"></a>T16-066 | Verbindliche Abnahmekriterien | Verbindliche Abnahmekriterien | [Original §66, Z. 1734](sources/TASK_16_ORIGINAL.md?plain=1#L1734) |
| <a id="t16-068"></a>T16-068 | Abschlussbericht | Erstelle einen ausführlichen technischen Abschlussbericht. | [Original §68, Z. 1799](sources/TASK_16_ORIGINAL.md?plain=1#L1799) |
| <a id="t16-069"></a>T16-069 | Projektfortschritt | Projektfortschritt | [Original §69, Z. 1876](sources/TASK_16_ORIGINAL.md?plain=1#L1876) |
| <a id="t16-070"></a>T16-070 | Abschlussanweisung | Entwickle die zentrale Game Engine vollständig serverseitig. | [Original §70, Z. 1892](sources/TASK_16_ORIGINAL.md?plain=1#L1892) |

## Abgrenzung und Übergaben

§63 und §67: volles Scoring folgt in Task 17, Match-UI in Task 18, Training in Task 19, Ergebnisdarstellung in Task 20 und öffentlicher Multiplayer mit Lobbys/Reconnection erst in späteren Tasks.

| Kennung | Originalabschnitt | Anforderung oder Gegenstand | Herkunft |
| --- | --- | --- | --- |
| <a id="t16-047"></a>T16-047 | WebSocket-Vorbereitung | Typisierte Ereignisse für spätere WebSocket-Auslieferung vorbereiten. Die öffentliche Multiplayer-Auslieferung erfolgt später. | [Original §47, Z. 1164](sources/TASK_16_ORIGINAL.md?plain=1#L1164) |
| <a id="t16-063"></a>T16-063 | Vorbereitung zukünftiger Tasks | Die Architektur muss folgende Erweiterungspunkte bereitstellen: | [Original §63, Z. 1574](sources/TASK_16_ORIGINAL.md?plain=1#L1574) |
| <a id="t16-067"></a>T16-067 | Nicht Bestandteil von Task 16 | Implementiere noch nicht: | [Original §67, Z. 1775](sources/TASK_16_ORIGINAL.md?plain=1#L1775) |

## Verbindliche Einzelkriterien aus Abschnitt 66

Die Formulierungen stammen aus dem Originalauftrag. Die Links führen zum funktionalen Abschnitt. Die zentrale Matrix enthält Implementierung, Tests und Status je Kriterium.

| Kennung | Originalkriterium | Herkunft | Fachanforderung |
| --- | --- | --- | --- |
| <a id="t16-066-001"></a>T16-066.001 | Der vorherige Entwicklungsstand überprüft wurde. | [§66 · Z. 1738](sources/TASK_16_ORIGINAL.md?plain=1#L1738) | [T16-003](#t16-003) |
| <a id="t16-066-002"></a>T16-066.002 | Eine zentrale serverseitige Game Engine vorhanden ist. | [§66 · Z. 1739](sources/TASK_16_ORIGINAL.md?plain=1#L1739) | [T16-007](#t16-007) |
| <a id="t16-066-003"></a>T16-066.003 | Eine explizite Match-Zustandsmaschine vorhanden ist. | [§66 · Z. 1740](sources/TASK_16_ORIGINAL.md?plain=1#L1740) | [T16-012](#t16-012) |
| <a id="t16-066-004"></a>T16-066.004 | Eine explizite Runden-Zustandsmaschine vorhanden ist. | [§66 · Z. 1741](sources/TASK_16_ORIGINAL.md?plain=1#L1741) | [T16-013](#t16-013) |
| <a id="t16-066-005"></a>T16-066.005 | Teilnehmerzustände verwaltet werden. | [§66 · Z. 1742](sources/TASK_16_ORIGINAL.md?plain=1#L1742) | [T16-014](#t16-014) |
| <a id="t16-066-006"></a>T16-066.006 | Matchkonfigurationen serverseitig validiert werden. | [§66 · Z. 1743](sources/TASK_16_ORIGINAL.md?plain=1#L1743) | [T16-009](#t16-009) |
| <a id="t16-066-007"></a>T16-066.007 | Fragen serverseitig ausgewählt werden. | [§66 · Z. 1744](sources/TASK_16_ORIGINAL.md?plain=1#L1744) | [T16-017](#t16-017) |
| <a id="t16-066-008"></a>T16-066.008 | Nur zulässige Fragen in tatsächlichen Matches verwendet werden. | [§66 · Z. 1745](sources/TASK_16_ORIGINAL.md?plain=1#L1745) | [T16-016](#t16-016) |
| <a id="t16-066-009"></a>T16-066.009 | Fragenrevisionen fixiert werden. | [§66 · Z. 1746](sources/TASK_16_ORIGINAL.md?plain=1#L1746) | [T16-019](#t16-019) |
| <a id="t16-066-010"></a>T16-066.010 | Mindestens Single Choice vollständig unterstützt wird. | [§66 · Z. 1747](sources/TASK_16_ORIGINAL.md?plain=1#L1747) | [T16-021](#t16-021) |
| <a id="t16-066-011"></a>T16-066.011 | Öffentliche Fragenprojektionen keine Lösungen enthalten. | [§66 · Z. 1748](sources/TASK_16_ORIGINAL.md?plain=1#L1748) | [T16-022](#t16-022) |
| <a id="t16-066-012"></a>T16-066.012 | Antwortannahme vollständig serverseitig kontrolliert wird. | [§66 · Z. 1749](sources/TASK_16_ORIGINAL.md?plain=1#L1749) | [T16-023](#t16-023) |
| <a id="t16-066-013"></a>T16-066.013 | Verbindliche Antworten nicht dupliziert werden können. | [§66 · Z. 1750](sources/TASK_16_ORIGINAL.md?plain=1#L1750) | [T16-025](#t16-025) |
| <a id="t16-066-014"></a>T16-066.014 | Zeitlimits serverseitig kontrolliert werden. | [§66 · Z. 1751](sources/TASK_16_ORIGINAL.md?plain=1#L1751) | [T16-026](#t16-026) |
| <a id="t16-066-015"></a>T16-066.015 | Deadline-Grenzfälle getestet sind. | [§66 · Z. 1752](sources/TASK_16_ORIGINAL.md?plain=1#L1752) | [T16-027](#t16-027) |
| <a id="t16-066-016"></a>T16-066.016 | Timeouts korrekt behandelt werden. | [§66 · Z. 1753](sources/TASK_16_ORIGINAL.md?plain=1#L1753) | [T16-036](#t16-036) |
| <a id="t16-066-017"></a>T16-066.017 | Rundenauswertung funktioniert. | [§66 · Z. 1754](sources/TASK_16_ORIGINAL.md?plain=1#L1754) | [T16-033](#t16-033) |
| <a id="t16-066-018"></a>T16-066.018 | Automatischer Rundenfortschritt funktioniert. | [§66 · Z. 1755](sources/TASK_16_ORIGINAL.md?plain=1#L1755) | [T16-037](#t16-037) |
| <a id="t16-066-019"></a>T16-066.019 | Regulärer Matchabschluss funktioniert. | [§66 · Z. 1756](sources/TASK_16_ORIGINAL.md?plain=1#L1756) | [T16-038](#t16-038) |
| <a id="t16-066-020"></a>T16-066.020 | Kontrollierter Matchabbruch funktioniert. | [§66 · Z. 1757](sources/TASK_16_ORIGINAL.md?plain=1#L1757) | [T16-039](#t16-039) |
| <a id="t16-066-021"></a>T16-066.021 | Matchzustände dauerhaft gespeichert werden. | [§66 · Z. 1758](sources/TASK_16_ORIGINAL.md?plain=1#L1758) | [T16-040](#t16-040) |
| <a id="t16-066-022"></a>T16-066.022 | Serverneustarts kontrolliert behandelt werden können. | [§66 · Z. 1759](sources/TASK_16_ORIGINAL.md?plain=1#L1759) | [T16-030](#t16-030) |
| <a id="t16-066-023"></a>T16-066.023 | Konkurrierende Zustandstransitionen abgesichert sind. | [§66 · Z. 1760](sources/TASK_16_ORIGINAL.md?plain=1#L1760) | [T16-058](#t16-058) |
| <a id="t16-066-024"></a>T16-066.024 | Öffentliche Match-Snapshots funktionieren. | [§66 · Z. 1761](sources/TASK_16_ORIGINAL.md?plain=1#L1761) | [T16-048](#t16-048) |
| <a id="t16-066-025"></a>T16-066.025 | Berechtigungsprüfungen vorhanden sind. | [§66 · Z. 1762](sources/TASK_16_ORIGINAL.md?plain=1#L1762) | [T16-045](#t16-045) |
| <a id="t16-066-026"></a>T16-066.026 | Relevante Ereignisse erzeugt werden. | [§66 · Z. 1763](sources/TASK_16_ORIGINAL.md?plain=1#L1763) | [T16-042](#t16-042) |
| <a id="t16-066-027"></a>T16-066.027 | Eine vollständige automatisierte Matchsimulation erfolgreich ausgeführt wurde. | [§66 · Z. 1764](sources/TASK_16_ORIGINAL.md?plain=1#L1764) | [T16-059](#t16-059) |
| <a id="t16-066-028"></a>T16-066.028 | Relevante Unit- und Integrationstests vorhanden sind. | [§66 · Z. 1765](sources/TASK_16_ORIGINAL.md?plain=1#L1765) | [T16-054](#t16-054) |
| <a id="t16-066-029"></a>T16-066.029 | Bestehende Funktionen nicht beschädigt wurden. | [§66 · Z. 1766](sources/TASK_16_ORIGINAL.md?plain=1#L1766) | [T16-061](#t16-061) |
| <a id="t16-066-030"></a>T16-066.030 | Extern blockierte Prüfungen dokumentiert wurden. | [§66 · Z. 1767](sources/TASK_16_ORIGINAL.md?plain=1#L1767) | [T16-068](#t16-068) |
| <a id="t16-066-031"></a>T16-066.031 | Die Architektur dokumentiert wurde. | [§66 · Z. 1768](sources/TASK_16_ORIGINAL.md?plain=1#L1768) | [T16-064](#t16-064) |
| <a id="t16-066-032"></a>T16-066.032 | Der vollständige Quellcode auf GitHub gesichert wurde. | [§66 · Z. 1769](sources/TASK_16_ORIGINAL.md?plain=1#L1769) | [T16-065](#t16-065) |

## Tatsächliche Freigabegrenzen am Prüfbasisstand

Der Referenzpfad läuft im Entwicklungs-/Testschema mit publizierten Fixtures. Der reguläre redaktionelle Bestand enthält 0 publizierte Fragen. Öffentliches Gameplay ist von der Laborabnahme getrennt.

[Abnahmematrix](REQUIREMENTS_MATRIX.md#task-16)
